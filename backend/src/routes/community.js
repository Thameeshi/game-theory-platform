import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/database.js';
import { WEEKS } from '../db/curriculum.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { awardWeekBadgeIfComplete, getUserProgressSummary } from '../services/grading.js';

const router = Router();

// ===== ANNOUNCEMENTS =====
router.get('/announcements', requireAuth, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT a.id, a.title, a.body, a.pinned, a.created_at, u.full_name AS author_name, u.role AS author_role
      FROM announcements a
      JOIN users u ON u.id = a.author_id
      ORDER BY a.pinned DESC, a.created_at DESC
      LIMIT 25
    `)
    .all();
  return res.json({ announcements: rows });
});

// ===== FORUMS SUMMARY & THREADS =====
router.get('/forums', requireAuth, (req, res) => {
  const stats = db
    .prepare(`
      SELECT f.week_id,
             COUNT(*) AS total_posts,
             SUM(CASE WHEN u.role IN ('instructor', 'admin') THEN 1 ELSE 0 END) AS staff_replies,
             SUM(CASE WHEN f.user_id = ? THEN 1 ELSE 0 END) AS my_posts,
             MAX(f.created_at) AS last_post_at
      FROM forum_posts f
      JOIN users u ON u.id = f.user_id
      GROUP BY f.week_id
    `)
    .all(req.user.id);
  const map = Object.fromEntries(stats.map((s) => [s.week_id, s]));

  const boards = WEEKS.map((w) => ({
    weekId: w.id,
    weekNum: w.num,
    title: w.title,
    prompt: w.forumPrompt,
    totalPosts: map[w.id]?.total_posts ?? 0,
    staffReplies: map[w.id]?.staff_replies ?? 0,
    myPosts: map[w.id]?.my_posts ?? 0,
    lastPostAt: map[w.id]?.last_post_at ?? null,
  }));

  return res.json({ boards });
});

router.get('/forums/:weekId', requireAuth, (req, res) => {
  const posts = db
    .prepare(`
      SELECT f.id, f.week_id, f.parent_id, f.body, f.created_at, u.full_name, u.nickname, u.role, f.user_id
      FROM forum_posts f
      JOIN users u ON u.id = f.user_id
      WHERE f.week_id = ?
      ORDER BY f.created_at ASC
      LIMIT 200
    `)
    .all(req.params.weekId);
  return res.json({ posts });
});

const forumSchema = z.object({
  body: z.string().trim().min(5, 'Post must be at least 5 characters').max(1500),
  parentId: z.number().int().positive().nullable().optional(),
});

router.post('/forums/:weekId', requireAuth, validateBody(forumSchema), (req, res) => {
  const weekId = req.params.weekId;
  if (!/^w[1-8]$/.test(weekId)) return res.status(400).json({ error: 'Invalid weekId' });

  const { body, parentId } = req.validated;
  const info = db
    .prepare('INSERT INTO forum_posts (week_id, user_id, parent_id, body) VALUES (?, ?, ?, ?)')
    .run(weekId, req.user.id, parentId ?? null, body);

  if (req.user.role === 'student') {
    db.prepare('INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, ?, ?)').run(
      req.user.id,
      weekId,
      'discuss'
    );
  }
  const unlockedBadge = req.user.role === 'student' ? awardWeekBadgeIfComplete(req.user.id, weekId) : null;

  const post = db
    .prepare(`
      SELECT f.id, f.week_id, f.parent_id, f.body, f.created_at, u.full_name, u.nickname, u.role, f.user_id
      FROM forum_posts f JOIN users u ON u.id = f.user_id WHERE f.id = ?
    `)
    .get(info.lastInsertRowid);

  return res.status(201).json({ post, unlockedBadge, progress: getUserProgressSummary(req.user.id) });
});

router.delete('/forums/post/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT user_id FROM forum_posts WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Post not found' });
  if (existing.user_id !== req.user.id && !['instructor', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Not authorized to delete this post' });
  }
  db.prepare('DELETE FROM forum_posts WHERE id = ?').run(id);
  return res.json({ ok: true });
});

// ===== JOURNALS =====
router.get('/journals', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM journals WHERE user_id = ?').all(req.user.id);
  return res.json({ journals: rows });
});

const journalSchema = z.object({
  journalId: z.enum(['j1', 'j2']),
  weekId: z.enum(['w3', 'w6']),
  content: z.string().trim().min(40, 'Please write a thoughtful reflection (at least 40 characters)').max(4000),
});

router.post('/journals', requireAuth, validateBody(journalSchema), (req, res) => {
  const { journalId, weekId, content } = req.validated;
  const wordCount = content.split(/\s+/).filter(Boolean).length;
  db.prepare(`
    INSERT INTO journals (user_id, journal_id, week_id, content, word_count, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(user_id, journal_id)
    DO UPDATE SET content = excluded.content, word_count = excluded.word_count, updated_at = datetime('now')
  `).run(req.user.id, journalId, weekId, content, wordCount);

  db.prepare('INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, ?, ?)').run(
    req.user.id,
    weekId,
    'reflect'
  );
  const unlockedBadge = awardWeekBadgeIfComplete(req.user.id, weekId);
  const row = db.prepare('SELECT * FROM journals WHERE user_id = ? AND journal_id = ?').get(req.user.id, journalId);
  return res.json({ journal: row, unlockedBadge, progress: getUserProgressSummary(req.user.id) });
});

// ===== GROUP STRATEGY WIKI (WEEK 5) =====
router.get('/wiki', requireAuth, (req, res) => {
  const mine = db.prepare('SELECT * FROM wiki_reports WHERE user_id = ?').get(req.user.id) || null;
  const gallery = db
    .prepare(`
      SELECT w.id, w.group_name, w.strategy_name, w.body, w.score, w.feedback, w.updated_at, u.full_name, u.nickname
      FROM wiki_reports w JOIN users u ON u.id = w.user_id
      ORDER BY w.updated_at DESC
    `)
    .all();
  return res.json({ mine, gallery });
});

const wikiSchema = z.object({
  groupName: z.string().trim().min(2).max(60),
  strategyName: z.string().trim().min(2).max(60),
  body: z.string().trim().min(40).max(5000),
});

router.post('/wiki', requireAuth, validateBody(wikiSchema), (req, res) => {
  const { groupName, strategyName, body } = req.validated;
  db.prepare(`
    INSERT INTO wiki_reports (user_id, group_name, strategy_name, body, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(user_id)
    DO UPDATE SET group_name = excluded.group_name, strategy_name = excluded.strategy_name, body = excluded.body, updated_at = datetime('now')
  `).run(req.user.id, groupName, strategyName, body);

  db.prepare("INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, 'w5', 'discuss')").run(
    req.user.id
  );
  const unlockedBadge = awardWeekBadgeIfComplete(req.user.id, 'w5');
  const mine = db.prepare('SELECT * FROM wiki_reports WHERE user_id = ?').get(req.user.id);
  return res.json({ mine, unlockedBadge, progress: getUserProgressSummary(req.user.id) });
});

// ===== CAPSTONE & PEER REVIEW (WEEK 8) =====
router.get('/capstone', requireAuth, (req, res) => {
  const mine = db.prepare('SELECT * FROM capstones WHERE user_id = ?').get(req.user.id) || null;
  const reviewsReceived = mine
    ? db
        .prepare(
          `SELECT pr.*, u.nickname AS reviewer_nickname
           FROM peer_reviews pr JOIN users u ON u.id = pr.reviewer_id
           WHERE pr.capstone_id = ? ORDER BY pr.created_at DESC`
        )
        .all(mine.id)
    : [];
  return res.json({ capstone: mine, reviewsReceived });
});

const capstoneSchema = z.object({
  scenario: z.enum(['pricing', 'patching', 'platform']),
  title: z.string().trim().min(5).max(140),
  content: z.string().trim().min(100, 'Capstone must be at least 100 characters').max(12000),
  conceptsUsed: z.array(z.string().max(60)).default([]),
});

router.post('/capstone', requireAuth, validateBody(capstoneSchema), (req, res) => {
  const { scenario, title, content, conceptsUsed } = req.validated;
  const wordCount = content.split(/\s+/).filter(Boolean).length;
  db.prepare(`
    INSERT INTO capstones (user_id, scenario, title, content, word_count, concepts_used, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(user_id)
    DO UPDATE SET scenario = excluded.scenario, title = excluded.title, content = excluded.content,
      word_count = excluded.word_count, concepts_used = excluded.concepts_used, updated_at = datetime('now')
  `).run(req.user.id, scenario, title, content, wordCount, JSON.stringify(conceptsUsed));

  db.prepare("INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, 'w8', 'practice')").run(
    req.user.id
  );
  const unlockedBadge = awardWeekBadgeIfComplete(req.user.id, 'w8');
  const mine = db.prepare('SELECT * FROM capstones WHERE user_id = ?').get(req.user.id);
  return res.json({ capstone: mine, unlockedBadge, progress: getUserProgressSummary(req.user.id) });
});

router.get('/capstones/peers', requireAuth, (req, res) => {
  const peers = db
    .prepare(`
      SELECT c.id, c.scenario, c.title, c.content, c.word_count, c.concepts_used, c.updated_at,
             u.nickname AS author_nickname,
             (SELECT COUNT(*) FROM peer_reviews pr WHERE pr.capstone_id = c.id) AS review_count,
             (SELECT comment FROM peer_reviews pr WHERE pr.capstone_id = c.id AND pr.reviewer_id = ?) AS my_review
      FROM capstones c
      JOIN users u ON u.id = c.user_id
      WHERE c.user_id != ?
      ORDER BY c.updated_at DESC
      LIMIT 10
    `)
    .all(req.user.id, req.user.id);
  return res.json({ peers });
});

const peerReviewSchema = z.object({
  clearGame: z.boolean().default(true),
  threeConcepts: z.boolean().default(true),
  modelLimits: z.boolean().default(true),
  comment: z.string().trim().min(15, 'Write a helpful peer comment (at least 15 characters)').max(1200),
});

router.post('/capstones/:id/review', requireAuth, validateBody(peerReviewSchema), (req, res) => {
  const capstoneId = Number(req.params.id);
  const cap = db.prepare('SELECT id, user_id FROM capstones WHERE id = ?').get(capstoneId);
  if (!cap) return res.status(404).json({ error: 'Capstone draft not found' });
  if (cap.user_id === req.user.id) return res.status(400).json({ error: 'Cannot peer-review your own draft' });

  const { clearGame, threeConcepts, modelLimits, comment } = req.validated;
  db.prepare(`
    INSERT INTO peer_reviews (capstone_id, reviewer_id, clear_game, three_concepts, model_limits, comment)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(capstone_id, reviewer_id)
    DO UPDATE SET clear_game = excluded.clear_game, three_concepts = excluded.three_concepts,
      model_limits = excluded.model_limits, comment = excluded.comment
  `).run(capstoneId, req.user.id, clearGame ? 1 : 0, threeConcepts ? 1 : 0, modelLimits ? 1 : 0, comment);

  db.prepare('UPDATE capstones SET peer_reviewed = 1 WHERE id = ?').run(capstoneId);
  db.prepare("INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, 'w8', 'discuss')").run(
    req.user.id
  );
  awardWeekBadgeIfComplete(req.user.id, 'w8');

  return res.json({ ok: true });
});

// ===== EQUILIBRIUM OF THE WEEK GALLERY (ENJOYMENT ACTIVITY) =====
router.get('/gallery', requireAuth, (req, res) => {
  const items = db
    .prepare(`
      SELECT g.id, g.week_id, g.title, g.scenario, g.equilibrium_note, g.created_at,
             u.nickname,
             (SELECT COUNT(*) FROM gallery_likes gl WHERE gl.gallery_id = g.id) AS likes,
             EXISTS(SELECT 1 FROM gallery_likes gl WHERE gl.gallery_id = g.id AND gl.user_id = ?) AS liked_by_me
      FROM equilibrium_gallery g
      JOIN users u ON u.id = g.user_id
      ORDER BY likes DESC, g.created_at DESC
      LIMIT 30
    `)
    .all(req.user.id);
  return res.json({ items: items.map((x) => ({ ...x, liked_by_me: Boolean(x.liked_by_me) })) });
});

const gallerySchema = z.object({
  weekId: z.string().regex(/^w[1-8]$/).default('w2'),
  title: z.string().trim().min(4).max(100),
  scenario: z.string().trim().min(15).max(800),
  equilibriumNote: z.string().trim().max(400).default(''),
});

router.post('/gallery', requireAuth, validateBody(gallerySchema), (req, res) => {
  const { weekId, title, scenario, equilibriumNote } = req.validated;
  db.prepare(
    'INSERT INTO equilibrium_gallery (user_id, week_id, title, scenario, equilibrium_note) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, weekId, title, scenario, equilibriumNote);
  return res.status(201).json({ ok: true });
});

router.post('/gallery/:id/like', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const exists = db.prepare('SELECT 1 FROM gallery_likes WHERE gallery_id = ? AND user_id = ?').get(id, req.user.id);
  if (exists) {
    db.prepare('DELETE FROM gallery_likes WHERE gallery_id = ? AND user_id = ?').run(id, req.user.id);
  } else {
    db.prepare('INSERT OR IGNORE INTO gallery_likes (gallery_id, user_id) VALUES (?, ?)').run(id, req.user.id);
  }
  return res.json({ ok: true });
});

// ===== POLLS =====
router.get('/polls/:pollId', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT option_index, COUNT(*) AS votes FROM poll_votes WHERE poll_id = ? GROUP BY option_index')
    .all(req.params.pollId);
  const mine = db
    .prepare('SELECT option_index FROM poll_votes WHERE user_id = ? AND poll_id = ?')
    .get(req.user.id, req.params.pollId);
  return res.json({
    counts: Object.fromEntries(rows.map((r) => [r.option_index, r.votes])),
    myVote: mine ? mine.option_index : null,
  });
});

const pollSchema = z.object({ optionIndex: z.number().int().min(0).max(10) });

router.post('/polls/:pollId', requireAuth, validateBody(pollSchema), (req, res) => {
  const pollId = req.params.pollId;
  db.prepare(`
    INSERT INTO poll_votes (user_id, poll_id, option_index)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, poll_id) DO UPDATE SET option_index = excluded.option_index
  `).run(req.user.id, pollId, req.validated.optionIndex);

  const rows = db
    .prepare('SELECT option_index, COUNT(*) AS votes FROM poll_votes WHERE poll_id = ? GROUP BY option_index')
    .all(pollId);
  return res.json({
    counts: Object.fromEntries(rows.map((r) => [r.option_index, r.votes])),
    myVote: req.validated.optionIndex,
  });
});

// ===== PILOT EVALUATION SURVEY =====
router.get('/survey', requireAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM surveys WHERE user_id = ?').get(req.user.id) || null;
  return res.json({ survey: row });
});

const surveySchema = z.object({
  engagement: z.number().int().min(1).max(5),
  usability: z.number().int().min(1).max(5),
  enjoyment: z.number().int().min(1).max(5),
  mobileEase: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
});

router.post('/survey', requireAuth, validateBody(surveySchema), (req, res) => {
  const { engagement, usability, enjoyment, mobileEase, comment } = req.validated;
  db.prepare(`
    INSERT INTO surveys (user_id, engagement, usability, enjoyment, mobile_ease, comment)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id)
    DO UPDATE SET engagement = excluded.engagement, usability = excluded.usability,
      enjoyment = excluded.enjoyment, mobile_ease = excluded.mobile_ease, comment = excluded.comment, submitted_at = datetime('now')
  `).run(req.user.id, engagement, usability, enjoyment, mobileEase, comment || '');
  return res.json({ ok: true });
});

export default router;
