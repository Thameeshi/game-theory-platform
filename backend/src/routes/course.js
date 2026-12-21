import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/database.js';
import {
  COURSE_META,
  CLOS,
  ASSESSMENTS,
  SOLO_RUBRIC,
  LEARNING_THEORIES,
  BADGES,
  WEEKS,
  QUIZZES,
} from '../db/curriculum.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { awardWeekBadgeIfComplete, getUserProgressSummary } from '../services/grading.js';

const router = Router();

function getWeekSettingsMap() {
  const rows = db
    .prepare('SELECT week_id, is_published, window_status, dropin_schedule, dropin_url, recording_note FROM week_settings')
    .all();
  return Object.fromEntries(
    rows.map((r) => [
      r.week_id,
      {
        isPublished: Boolean(r.is_published),
        windowStatus: r.window_status || 'open',
        dropinSchedule: r.dropin_schedule || '',
        dropinUrl: r.dropin_url || '',
        recordingNote: r.recording_note || '',
      },
    ])
  );
}

function getMaterialCountMap() {
  const rows = db.prepare('SELECT week_id, COUNT(*) AS c FROM week_materials GROUP BY week_id').all();
  return Object.fromEntries(rows.map((r) => [r.week_id, r.c]));
}

function getMaterialsForWeek(weekId) {
  return db
    .prepare(
      `SELECT m.id, m.week_id, m.author_id, m.title, m.kind, m.description, m.url, m.created_at,
              u.full_name AS author_name, u.role AS author_role
       FROM week_materials m
       JOIN users u ON u.id = m.author_id
       WHERE m.week_id = ?
       ORDER BY m.created_at DESC, m.id DESC`
    )
    .all(weekId);
}

router.get('/overview', optionalAuth, (req, res) => {
  const settingsMap = getWeekSettingsMap();
  const matCountMap = getMaterialCountMap();
  const isStaff = req.user && ['instructor', 'admin'].includes(req.user.role);
  const weeks = WEEKS.map((w) => {
    const s = settingsMap[w.id] || {
      isPublished: true,
      windowStatus: 'open',
      dropinSchedule: '',
      dropinUrl: '',
      recordingNote: '',
    };
    return { ...w, ...s, materialCount: matCountMap[w.id] || 0 };
  }).filter((w) => isStaff || w.isPublished);

  return res.json({
    meta: COURSE_META,
    clos: CLOS,
    assessments: ASSESSMENTS,
    soloRubric: SOLO_RUBRIC,
    learningTheories: LEARNING_THEORIES,
    badges: BADGES,
    weeks,
  });
});

router.get('/materials', requireAuth, (req, res) => {
  const weekId = req.query.weekId;
  if (weekId && /^w[1-8]$/.test(String(weekId))) {
    return res.json({ materials: getMaterialsForWeek(String(weekId)) });
  }
  const rows = db
    .prepare(
      `SELECT m.id, m.week_id, m.author_id, m.title, m.kind, m.description, m.url, m.created_at,
              u.full_name AS author_name, u.role AS author_role
       FROM week_materials m
       JOIN users u ON u.id = m.author_id
       ORDER BY m.created_at DESC, m.id DESC
       LIMIT 100`
    )
    .all();
  return res.json({ materials: rows });
});

const sharedMaterialSchema = z.object({
  weekId: z.string().regex(/^w[1-8]$/),
  title: z.string().trim().min(2, 'Title is required').max(120),
  kind: z.enum(['note', 'slides', 'pdf', 'video', 'link']).default('note'),
  description: z.string().trim().max(1000).default(''),
  url: z
    .string()
    .trim()
    .max(500)
    .default('')
    .refine((v) => !v || /^https?:\/\//i.test(v), 'Link must start with http:// or https://'),
});

function fetchMaterialById(id) {
  return db
    .prepare(
      `SELECT m.id, m.week_id, m.author_id, m.title, m.kind, m.description, m.url, m.created_at,
              u.full_name AS author_name, u.role AS author_role
       FROM week_materials m
       JOIN users u ON u.id = m.author_id
       WHERE m.id = ?`
    )
    .get(id);
}

// CREATE (Student or Lecturer)
router.post('/materials', requireAuth, validateBody(sharedMaterialSchema), (req, res) => {
  const { weekId, title, kind, description, url } = req.validated;
  const info = db
    .prepare('INSERT INTO week_materials (week_id, author_id, title, kind, description, url) VALUES (?, ?, ?, ?, ?, ?)')
    .run(weekId, req.user.id, title, kind, description, url);
  return res.status(201).json({ material: fetchMaterialById(Number(info.lastInsertRowid)) });
});

// UPDATE (Owner or Lecturer/Admin)
router.put('/materials/:id', requireAuth, validateBody(sharedMaterialSchema), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id, author_id FROM week_materials WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Note not found' });

  const isStaff = ['instructor', 'admin'].includes(req.user.role);
  if (!isStaff && existing.author_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only edit your own notes.' });
  }

  const { weekId, title, kind, description, url } = req.validated;
  db.prepare(
    'UPDATE week_materials SET week_id = ?, title = ?, kind = ?, description = ?, url = ? WHERE id = ?'
  ).run(weekId, title, kind, description, url, id);
  return res.json({ material: fetchMaterialById(id) });
});

// DELETE (Owner or Lecturer/Admin)
router.delete('/materials/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id, author_id FROM week_materials WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Note not found' });

  const isStaff = ['instructor', 'admin'].includes(req.user.role);
  if (!isStaff && existing.author_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only delete your own notes.' });
  }

  db.prepare('DELETE FROM week_materials WHERE id = ?').run(id);
  return res.json({ ok: true });
});

router.get('/weeks/:num', requireAuth, (req, res) => {
  const num = Number(req.params.num);
  const week = WEEKS.find((w) => w.num === num);
  if (!week) return res.status(404).json({ error: 'Week not found' });

  const settingsMap = getWeekSettingsMap();
  const s = settingsMap[week.id] || {
    isPublished: true,
    windowStatus: 'open',
    dropinSchedule: '',
    dropinUrl: '',
    recordingNote: '',
  };
  if (!s.isPublished && req.user.role === 'student') {
    return res.status(403).json({ error: 'This module has not been published yet.' });
  }

  return res.json({ week: { ...week, ...s, materials: getMaterialsForWeek(week.id) } });
});

router.get('/progress', requireAuth, (req, res) => {
  return res.json(getUserProgressSummary(req.user.id));
});

router.get('/my-assessments', requireAuth, (req, res) => {
  const userId = req.user.id;
  const attempts = db
    .prepare('SELECT quiz_id, score, total, pct, created_at FROM quiz_attempts WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId);

  const quizzes = Object.values(QUIZZES).map((q) => {
    const mine = attempts.filter((a) => a.quiz_id === q.id);
    const bestPct = mine.length ? Math.max(...mine.map((a) => a.pct)) : null;
    return {
      id: q.id,
      weekId: q.weekId,
      title: q.title,
      category: q.category,
      graded: q.graded,
      maxAttempts: q.maxAttempts,
      timeLimitMin: q.timeLimitMin,
      questionCount: q.questions.length,
      attemptsUsed: mine.length,
      bestPct,
      lastAttemptAt: mine[0]?.created_at || null,
    };
  });

  const journals = db.prepare('SELECT * FROM journals WHERE user_id = ?').all(userId);
  const wiki = db.prepare('SELECT * FROM wiki_reports WHERE user_id = ?').get(userId) || null;
  const capstone = db.prepare('SELECT * FROM capstones WHERE user_id = ?').get(userId) || null;
  const peerReviews = capstone
    ? db
        .prepare(
          `SELECT pr.*, u.nickname AS reviewer_nickname
           FROM peer_reviews pr JOIN users u ON u.id = pr.reviewer_id
           WHERE pr.capstone_id = ? ORDER BY pr.created_at DESC`
        )
        .all(capstone.id)
    : [];

  return res.json({
    quizzes,
    journals,
    wiki,
    capstone,
    peerReviews,
  });
});

const stageSchema = z.object({
  weekId: z.string().regex(/^w[1-8]$/),
  stageKey: z.enum(['play', 'reflect', 'learn', 'practice', 'discuss']),
});

router.post('/progress/stage', requireAuth, validateBody(stageSchema), (req, res) => {
  const { weekId, stageKey } = req.validated;
  db.prepare('INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, ?, ?)').run(
    req.user.id,
    weekId,
    stageKey
  );
  const unlockedBadge = awardWeekBadgeIfComplete(req.user.id, weekId);
  return res.json({
    ok: true,
    unlockedBadge,
    progress: getUserProgressSummary(req.user.id),
  });
});

export default router;
