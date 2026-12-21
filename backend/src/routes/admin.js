import fs from 'node:fs';
import { Router } from 'express';
import { z } from 'zod';
import { ENV } from '../config/env.js';
import { db, logAudit } from '../db/database.js';
import { COURSE_META, ASSESSMENTS, WEEKS } from '../db/curriculum.js';
import { hashPassword, requireAuth, requireRole, sanitizeUser } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));

router.get('/overview', (_req, res) => {
  const roleCounts = db
    .prepare('SELECT role, COUNT(*) AS count, SUM(is_active) AS active FROM users GROUP BY role')
    .all();

  const countTable = (tbl) => db.prepare(`SELECT COUNT(*) AS c FROM ${tbl}`).get().c;
  let dbSizeKb = 0;
  try {
    dbSizeKb = Math.round(fs.statSync(ENV.DB_PATH).size / 1024);
  } catch {
    dbSizeKb = 0;
  }

  return res.json({
    system: {
      nodeVersion: process.version,
      uptimeSeconds: Math.round(process.uptime()),
      environment: ENV.NODE_ENV,
      databaseEngine: 'SQLite (WAL Mode)',
      databaseSizeKb: dbSizeKb,
    },
    roles: roleCounts,
    records: {
      users: countTable('users'),
      quizAttempts: countTable('quiz_attempts'),
      gameScores: countTable('game_scores'),
      forumPosts: countTable('forum_posts'),
      journals: countTable('journals'),
      wikiReports: countTable('wiki_reports'),
      capstones: countTable('capstones'),
      announcements: countTable('announcements'),
      auditLogs: countTable('audit_logs'),
    },
    course: {
      meta: COURSE_META,
      assessments: ASSESSMENTS,
      publishedWeeks: db.prepare('SELECT COUNT(*) AS c FROM week_settings WHERE is_published = 1').get().c,
      totalWeeks: WEEKS.length,
    },
  });
});

router.get('/users', (_req, res) => {
  const rows = db.prepare('SELECT * FROM users ORDER BY role, full_name').all();
  return res.json({ users: rows.map(sanitizeUser) });
});

const createUserSchema = z.object({
  username: z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_.-]+$/),
  email: z.string().trim().email(),
  fullName: z.string().trim().min(2).max(80),
  nickname: z.string().trim().min(2).max(28),
  indexNumber: z.string().trim().max(24).optional(),
  role: z.enum(['student', 'instructor', 'admin']),
  password: z.string().min(8).max(128),
});

router.post('/users', validateBody(createUserSchema), (req, res) => {
  const { username, email, fullName, nickname, indexNumber, role, password } = req.validated;
  const exists = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
  if (exists) return res.status(409).json({ error: 'Username or email already exists.' });

  const { hash, salt } = hashPassword(password);
  const info = db
    .prepare(
      'INSERT INTO users (username, email, full_name, nickname, index_number, role, password_hash, password_salt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(username, email, fullName, nickname, indexNumber || '', role, hash, salt);

  const created = sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid));
  logAudit(req.user.id, 'admin.user_create', created.username, req.ip, { role });
  return res.status(201).json({ user: created });
});

const patchUserSchema = z.object({
  role: z.enum(['student', 'instructor', 'admin']).optional(),
  isActive: z.boolean().optional(),
  fullName: z.string().trim().min(2).max(80).optional(),
  indexNumber: z.string().trim().max(24).optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

router.patch('/users/:id', validateBody(patchUserSchema), (req, res) => {
  const id = Number(req.params.id);
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!target) return res.status(404).json({ error: 'User not found.' });

  if (id === req.user.id && req.validated.isActive === false) {
    return res.status(400).json({ error: 'Cannot deactivate your own admin account.' });
  }
  if (id === req.user.id && req.validated.role && req.validated.role !== 'admin') {
    return res.status(400).json({ error: 'Cannot remove admin role from your own active session.' });
  }

  if (req.validated.role) {
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(req.validated.role, id);
  }
  if (typeof req.validated.isActive === 'boolean') {
    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(req.validated.isActive ? 1 : 0, id);
  }
  if (req.validated.fullName) {
    db.prepare('UPDATE users SET full_name = ? WHERE id = ?').run(req.validated.fullName, id);
  }
  if (typeof req.validated.indexNumber === 'string') {
    db.prepare('UPDATE users SET index_number = ? WHERE id = ?').run(req.validated.indexNumber, id);
  }
  if (req.validated.newPassword) {
    const { hash, salt } = hashPassword(req.validated.newPassword);
    db.prepare('UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?').run(hash, salt, id);
  }

  const updated = sanitizeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(id));
  const auditMeta = { ...req.validated };
  if (auditMeta.newPassword) auditMeta.newPassword = '[REDACTED]';
  logAudit(req.user.id, 'admin.user_update', updated.username, req.ip, auditMeta);
  return res.json({ user: updated });
});

router.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own admin account.' });
  }
  const existing = db.prepare('SELECT username FROM users WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'User not found.' });

  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  logAudit(req.user.id, 'admin.user_delete', existing.username, req.ip);
  return res.json({ ok: true });
});

router.get('/audit-logs', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  let logs = db
    .prepare(`
      SELECT l.id, l.action, l.target, l.ip, l.meta_json, l.created_at, u.username, u.full_name, u.role
      FROM audit_logs l
      LEFT JOIN users u ON u.id = l.user_id
      ORDER BY l.id DESC
      LIMIT 150
    `)
    .all();

  if (q) {
    logs = logs.filter(
      (l) =>
        l.action.toLowerCase().includes(q) ||
        (l.target || '').toLowerCase().includes(q) ||
        (l.username || '').toLowerCase().includes(q)
    );
  }
  return res.json({ logs });
});

router.get('/backup.json', (req, res) => {
  const snapshot = {
    exportedAt: new Date().toISOString(),
    exportedBy: req.user.username,
    course: COURSE_META,
    weekSettings: db.prepare('SELECT * FROM week_settings').all(),
    users: db.prepare('SELECT * FROM users').all().map(sanitizeUser),
    announcements: db.prepare('SELECT * FROM announcements').all(),
    recentAuditLogs: db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100').all(),
  };

  logAudit(req.user.id, 'admin.backup_export', 'system_snapshot', req.ip);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="IM2204-Equilibrium-System-Backup.json"');
  return res.send(JSON.stringify(snapshot, null, 2));
});

export default router;
