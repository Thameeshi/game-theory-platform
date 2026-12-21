import { Router } from 'express';
import { z } from 'zod';
import { db, logAudit } from '../db/database.js';
import { hashPassword, verifyPassword, signToken, sanitizeUser, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { ENV } from '../config/env.js';

const router = Router();

const registerSchema = z.object({
  username: z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_.-]+$/, 'Only letters, numbers, _, ., - allowed'),
  email: z.string().trim().email().max(120),
  fullName: z.string().trim().min(2).max(80),
  nickname: z.string().trim().min(2).max(28).optional(),
  indexNumber: z.string().trim().max(24).optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

const loginSchema = z.object({
  identifier: z.string().trim().min(2).max(120),
  password: z.string().min(1).max(128),
});

function setAuthCookie(res, token) {
  res.cookie('eq_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: ENV.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.post('/register', validateBody(registerSchema), (req, res) => {
  const { username, email, fullName, nickname, indexNumber, password } = req.validated;
  const existing = db
    .prepare('SELECT id FROM users WHERE username = ? OR email = ?')
    .get(username, email);
  if (existing) {
    return res.status(409).json({ error: 'Username or email is already registered.' });
  }

  const { hash, salt } = hashPassword(password);
  const safeNick = nickname || username;
  const info = db
    .prepare(
      `INSERT INTO users (username, email, full_name, nickname, index_number, role, password_hash, password_salt)
       VALUES (?, ?, ?, ?, ?, 'student', ?, ?)`
    )
    .run(username, email, fullName, safeNick, indexNumber || '', hash, salt);

  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  const user = sanitizeUser(row);
  const token = signToken(row);
  setAuthCookie(res, token);
  logAudit(user.id, 'auth.register', user.username, req.ip);

  return res.status(201).json({ user, token });
});

router.post('/login', validateBody(loginSchema), (req, res) => {
  const { identifier, password } = req.validated;
  const row = db
    .prepare('SELECT * FROM users WHERE (username = ? OR email = ?) AND is_active = 1')
    .get(identifier, identifier);

  if (!row || !verifyPassword(password, row.password_hash, row.password_salt)) {
    logAudit(null, 'auth.login_failed', identifier, req.ip);
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(row.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(row.id);
  const user = sanitizeUser(updated);
  const token = signToken(updated);
  setAuthCookie(res, token);
  logAudit(user.id, 'auth.login', user.username, req.ip, { role: user.role });

  return res.json({ user, token });
});

router.post('/logout', (req, res) => {
  res.clearCookie('eq_token');
  return res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

export default router;
