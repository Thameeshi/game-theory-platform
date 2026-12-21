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

router.get('/overview', optionalAuth, (req, res) => {
  const settingsMap = getWeekSettingsMap();
  const isStaff = req.user && ['instructor', 'admin'].includes(req.user.role);
  const weeks = WEEKS.map((w) => {
    const s = settingsMap[w.id] || {
      isPublished: true,
      windowStatus: 'open',
      dropinSchedule: '',
      dropinUrl: '',
      recordingNote: '',
    };
    return { ...w, ...s };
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

  return res.json({ week: { ...week, ...s } });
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
