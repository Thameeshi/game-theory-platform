import { Router } from 'express';
import { z } from 'zod';
import { db, logAudit } from '../db/database.js';
import { WEEKS, QUIZZES } from '../db/curriculum.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { getUserProgressSummary } from '../services/grading.js';

const router = Router();
router.use(requireAuth, requireRole('instructor', 'admin'));

function friendlySubmissionTitle(row) {
  if (row.kind === 'journal') {
    if (row.ref_id === 'j1') return 'Reflective Journal 1';
    if (row.ref_id === 'j2') return 'Reflective Journal 2';
    return 'Reflective Journal';
  }
  if (row.kind === 'wiki') return row.ref_id || 'Group Strategy Report';
  return row.ref_id || 'Final Capstone Case Study';
}

router.get('/analytics', (_req, res) => {
  const students = db
    .prepare(
      "SELECT id, username, email, full_name, nickname, index_number, is_active, created_at, last_login_at FROM users WHERE role = 'student' ORDER BY full_name"
    )
    .all();

  const cohort = students.map((s) => {
    const summary = getUserProgressSummary(s.id);
    return {
      ...s,
      completionPct: summary.completion.pct,
      doneSteps: summary.completion.done,
      badgeCount: summary.badges.length,
      grade: summary.grade,
      completedStages: summary.completedStages,
    };
  });

  const preScores = cohort.map((c) => c.grade.diagnostic.prePct).filter((v) => v !== null);
  const postScores = cohort.map((c) => c.grade.diagnostic.postPct).filter((v) => v !== null);
  const grades = cohort.map((c) => c.grade.total);
  const avg = (arr) => (arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10 : null);

  const surveyAvg = db
    .prepare(
      'SELECT COUNT(*) AS count, ROUND(AVG(engagement),1) AS engagement, ROUND(AVG(usability),1) AS usability, ROUND(AVG(enjoyment),1) AS enjoyment, ROUND(AVG(mobile_ease),1) AS mobileEase FROM surveys'
    )
    .get();

  const surveyComments = db
    .prepare(
      "SELECT s.comment, s.engagement, s.usability, s.enjoyment, s.mobile_ease, s.submitted_at, u.nickname FROM surveys s JOIN users u ON u.id = s.user_id WHERE s.comment != '' ORDER BY s.submitted_at DESC LIMIT 10"
    )
    .all();

  const matRows = db.prepare('SELECT week_id, COUNT(*) AS c FROM week_materials GROUP BY week_id').all();
  const matMap = Object.fromEntries(matRows.map((r) => [r.week_id, r.c]));
  const pubRows = db.prepare('SELECT week_id, is_published FROM week_settings').all();
  const pubMap = Object.fromEntries(pubRows.map((r) => [r.week_id, Boolean(r.is_published)]));

  // Weekly engagement breakdown across all 8 weeks
  const weeklyProgress = WEEKS.map((w) => {
    const completedStudents = cohort.filter((st) =>
      ['play', 'reflect', 'learn', 'practice', 'discuss'].every((k) => Boolean(st.completedStages[`${w.id}:${k}`]))
    ).length;
    const activeStudents = cohort.filter((st) =>
      ['play', 'reflect', 'learn', 'practice', 'discuss'].some((k) => Boolean(st.completedStages[`${w.id}:${k}`]))
    ).length;
    return {
      weekId: w.id,
      weekNum: w.num,
      title: w.title,
      completedStudents,
      activeStudents,
      totalStudents: cohort.length,
      materialCount: matMap[w.id] || 0,
      isPublished: pubMap[w.id] !== false,
    };
  });

  // Pending submissions preview for the Lecturer To-Do list
  const pJournals = db
    .prepare(
      "SELECT 'journal' AS kind, j.id, j.journal_id AS ref_id, j.week_id, u.full_name, j.updated_at FROM journals j JOIN users u ON u.id = j.user_id WHERE j.score IS NULL ORDER BY j.updated_at DESC"
    )
    .all();
  const pWikis = db
    .prepare(
      "SELECT 'wiki' AS kind, w.id, w.strategy_name AS ref_id, 'w5' AS week_id, u.full_name, w.updated_at FROM wiki_reports w JOIN users u ON u.id = w.user_id WHERE w.score IS NULL ORDER BY w.updated_at DESC"
    )
    .all();
  const pCaps = db
    .prepare(
      "SELECT 'capstone' AS kind, c.id, c.title AS ref_id, 'w8' AS week_id, u.full_name, c.updated_at FROM capstones c JOIN users u ON u.id = c.user_id WHERE c.score IS NULL ORDER BY c.updated_at DESC"
    )
    .all();
  const pendingItems = [...pJournals, ...pWikis, ...pCaps].map((r) => ({
    ...r,
    displayTitle: friendlySubmissionTitle(r),
  }));

  // Discussion weeks where students posted but no lecturer has replied yet
  const forumStats = db
    .prepare(`
      SELECT f.week_id,
             SUM(CASE WHEN u.role = 'student' THEN 1 ELSE 0 END) AS student_posts,
             SUM(CASE WHEN u.role IN ('instructor', 'admin') THEN 1 ELSE 0 END) AS staff_posts
      FROM forum_posts f
      JOIN users u ON u.id = f.user_id
      GROUP BY f.week_id
    `)
    .all();
  const unansweredWeeks = forumStats
    .filter((f) => f.student_posts > 0 && f.staff_posts === 0)
    .map((f) => {
      const w = WEEKS.find((x) => x.id === f.week_id);
      return { weekId: f.week_id, weekNum: w?.num || 1, title: w?.title || f.week_id, studentPosts: f.student_posts };
    });

  const materialsCount = db.prepare('SELECT COUNT(*) AS c FROM week_materials').get().c;
  const publishedWeeksCount = WEEKS.filter((w) => pubMap[w.id] !== false).length;

  return res.json({
    cohort,
    weeklyProgress,
    pendingGradingCount: pendingItems.length,
    pendingItems: pendingItems.slice(0, 6),
    unansweredWeeks,
    materialsCount,
    publishedWeeksCount,
    classAvgGrade: avg(grades) ?? 0,
    pilotEvaluation: {
      studentCount: cohort.length,
      avgPreTest: preScores.length ? Math.round(avg(preScores)) : null,
      avgPostTest: postScores.length ? Math.round(avg(postScores)) : null,
      avgGain:
        preScores.length && postScores.length ? Math.round(avg(postScores) - avg(preScores)) : null,
      survey: surveyAvg,
      surveyComments,
    },
  });
});

router.get('/students/:id', (req, res) => {
  const id = Number(req.params.id);
  const student = db
    .prepare(
      "SELECT id, username, email, full_name, nickname, index_number, is_active, created_at, last_login_at FROM users WHERE id = ? AND role = 'student'"
    )
    .get(id);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const summary = getUserProgressSummary(id);
  const quizAttempts = db
    .prepare('SELECT id, quiz_id, score, total, pct, created_at FROM quiz_attempts WHERE user_id = ? ORDER BY created_at DESC')
    .all(id);
  const gameScores = db
    .prepare('SELECT id, game_slug, week_id, score, metric_label, created_at FROM game_scores WHERE user_id = ? ORDER BY created_at DESC')
    .all(id);
  const journals = db.prepare('SELECT * FROM journals WHERE user_id = ?').all(id);
  const wiki = db.prepare('SELECT * FROM wiki_reports WHERE user_id = ?').get(id) || null;
  const capstone = db.prepare('SELECT * FROM capstones WHERE user_id = ?').get(id) || null;
  const forumPosts = db
    .prepare('SELECT id, week_id, body, created_at FROM forum_posts WHERE user_id = ? ORDER BY created_at DESC')
    .all(id);

  return res.json({
    student,
    summary,
    quizAttempts,
    gameScores,
    journals,
    wiki,
    capstone,
    forumPosts,
  });
});

router.get('/gradebook.csv', (_req, res) => {
  const students = db
    .prepare("SELECT id, full_name, email, index_number FROM users WHERE role = 'student' ORDER BY index_number, full_name")
    .all();

  const header = [
    'Index Number',
    'Student Name',
    'Email',
    'Completion %',
    'Quizzes (20%)',
    'Journals (15%)',
    'Forums (10%)',
    'Mid-Course Test (10%)',
    'Group Wiki (15%)',
    'Capstone (30%)',
    'Total Grade %',
    'Pre-Test %',
    'Post-Test %',
  ];

  const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const lines = [header.map(esc).join(',')];

  for (const s of students) {
    const sum = getUserProgressSummary(s.id);
    const b = sum.grade.breakdown;
    lines.push(
      [
        s.index_number || '—',
        s.full_name,
        s.email,
        sum.completion.pct,
        b.quizzes.earned,
        b.journals.earned,
        b.forums.earned,
        b.midtest.earned,
        b.wiki.earned,
        b.capstone.earned,
        sum.grade.total,
        sum.grade.diagnostic.prePct ?? '',
        sum.grade.diagnostic.postPct ?? '',
      ]
        .map(esc)
        .join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="IM2204-Cohort-Gradebook.csv"');
  return res.send(lines.join('\n'));
});

router.get('/question-bank', (_req, res) => {
  const stats = db
    .prepare('SELECT quiz_id, COUNT(*) AS attempts, ROUND(AVG(pct), 1) AS avg_pct FROM quiz_attempts GROUP BY quiz_id')
    .all();
  const statMap = Object.fromEntries(stats.map((s) => [s.quiz_id, s]));

  const quizzes = Object.values(QUIZZES).map((q) => ({
    ...q,
    totalAttempts: statMap[q.id]?.attempts ?? 0,
    classAvgPct: statMap[q.id]?.avg_pct ?? null,
  }));

  return res.json({
    totalQuestions: quizzes.reduce((acc, q) => acc + q.questions.length, 0),
    quizzes,
  });
});

router.get('/submissions', (_req, res) => {
  const journals = db
    .prepare(`
      SELECT 'journal' AS kind, j.id, j.user_id, j.journal_id AS ref_id, j.week_id, j.content, j.word_count,
             j.solo_level, j.score, j.feedback, j.updated_at, u.full_name, u.index_number
      FROM journals j JOIN users u ON u.id = j.user_id
      ORDER BY j.score IS NOT NULL, j.updated_at DESC
    `)
    .all();

  const wikis = db
    .prepare(`
      SELECT 'wiki' AS kind, w.id, w.user_id, w.strategy_name AS ref_id, 'w5' AS week_id, w.body AS content,
             0 AS word_count, NULL AS solo_level, w.score, w.feedback, w.updated_at, u.full_name, u.index_number, w.group_name
      FROM wiki_reports w JOIN users u ON u.id = w.user_id
      ORDER BY w.score IS NOT NULL, w.updated_at DESC
    `)
    .all();

  const capstones = db
    .prepare(`
      SELECT 'capstone' AS kind, c.id, c.user_id, c.title AS ref_id, 'w8' AS week_id, c.content, c.word_count,
             c.solo_level, c.score, c.feedback, c.updated_at, u.full_name, u.index_number, c.scenario, c.concepts_used
      FROM capstones c JOIN users u ON u.id = c.user_id
      ORDER BY c.score IS NOT NULL, c.updated_at DESC
    `)
    .all();

  const all = [...journals, ...wikis, ...capstones].map((row) => ({
    ...row,
    display_title: friendlySubmissionTitle(row),
  }));
  return res.json({ submissions: all });
});

const materialSchema = z.object({
  weekId: z.string().regex(/^w[1-8]$/),
  title: z.string().trim().min(2).max(120),
  kind: z.enum(['note', 'slides', 'pdf', 'video', 'link']).default('note'),
  description: z.string().trim().max(1000).default(''),
  url: z
    .string()
    .trim()
    .max(500)
    .default('')
    .refine((v) => !v || /^https?:\/\//i.test(v), 'Link must start with http:// or https://'),
});

router.post('/materials', validateBody(materialSchema), (req, res) => {
  const { weekId, title, kind, description, url } = req.validated;
  const info = db
    .prepare('INSERT INTO week_materials (week_id, author_id, title, kind, description, url) VALUES (?, ?, ?, ?, ?, ?)')
    .run(weekId, req.user.id, title, kind, description, url);
  const created = db
    .prepare(
      `SELECT m.id, m.week_id, m.title, m.kind, m.description, m.url, m.created_at,
              u.full_name AS author_name, u.role AS author_role
       FROM week_materials m JOIN users u ON u.id = m.author_id
       WHERE m.id = ?`
    )
    .get(Number(info.lastInsertRowid));
  logAudit(req.user.id, 'lecturer.material_add', `${weekId}:${title}`, req.ip, { kind });
  return res.status(201).json({ material: created });
});

router.delete('/materials/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM week_materials WHERE id = ?').run(id);
  logAudit(req.user.id, 'lecturer.material_delete', String(id), req.ip);
  return res.json({ ok: true });
});

const gradeSchema = z.object({
  kind: z.enum(['journal', 'wiki', 'capstone']),
  id: z.number().int().positive(),
  score: z.number().min(0).max(100),
  soloLevel: z.string().max(40).optional(),
  feedback: z.string().trim().max(1000).default(''),
});

router.post('/grade', validateBody(gradeSchema), (req, res) => {
  const { kind, id, score, soloLevel, feedback } = req.validated;
  if (kind === 'journal') {
    db.prepare('UPDATE journals SET score = ?, solo_level = ?, feedback = ?, graded_by = ? WHERE id = ?').run(
      score,
      soloLevel || null,
      feedback,
      req.user.id,
      id
    );
  } else if (kind === 'wiki') {
    db.prepare('UPDATE wiki_reports SET score = ?, feedback = ?, graded_by = ? WHERE id = ?').run(
      score,
      feedback,
      req.user.id,
      id
    );
  } else {
    db.prepare('UPDATE capstones SET score = ?, solo_level = ?, feedback = ?, graded_by = ? WHERE id = ?').run(
      score,
      soloLevel || null,
      feedback,
      req.user.id,
      id
    );
  }

  logAudit(req.user.id, 'lecturer.grade', `${kind}:${id}`, req.ip, { score, soloLevel });
  return res.json({ ok: true });
});

const annSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(5).max(1500),
  pinned: z.boolean().default(false),
});

router.post('/announcements', validateBody(annSchema), (req, res) => {
  const { title, body, pinned } = req.validated;
  const info = db
    .prepare('INSERT INTO announcements (author_id, title, body, pinned) VALUES (?, ?, ?, ?)')
    .run(req.user.id, title, body, pinned ? 1 : 0);
  logAudit(req.user.id, 'lecturer.announcement', String(info.lastInsertRowid), req.ip);
  return res.status(201).json({ id: Number(info.lastInsertRowid) });
});

router.delete('/announcements/:id', (req, res) => {
  db.prepare('DELETE FROM announcements WHERE id = ?').run(Number(req.params.id));
  logAudit(req.user.id, 'lecturer.announcement_delete', req.params.id, req.ip);
  return res.json({ ok: true });
});

const weekSettingsSchema = z.object({
  isPublished: z.boolean().optional(),
  windowStatus: z.enum(['open', 'scheduled', 'closed']).optional(),
  dropinSchedule: z.string().trim().max(140).optional(),
  dropinUrl: z.string().trim().max(300).optional(),
  recordingNote: z.string().trim().max(500).optional(),
});

router.patch('/weeks/:weekId', validateBody(weekSettingsSchema), (req, res) => {
  const weekId = req.params.weekId;
  if (!/^w[1-8]$/.test(weekId)) return res.status(400).json({ error: 'Invalid weekId' });

  const existing = db.prepare('SELECT * FROM week_settings WHERE week_id = ?').get(weekId) || {
    is_published: 1,
    window_status: 'open',
    dropin_schedule: '',
    dropin_url: '',
    recording_note: '',
  };

  const nextPub =
    typeof req.validated.isPublished === 'boolean' ? (req.validated.isPublished ? 1 : 0) : existing.is_published;
  const nextWindow = req.validated.windowStatus ?? existing.window_status;
  const nextSched = req.validated.dropinSchedule ?? existing.dropin_schedule;
  const nextUrl = req.validated.dropinUrl ?? existing.dropin_url;
  const nextNote = req.validated.recordingNote ?? existing.recording_note;

  db.prepare(`
    INSERT INTO week_settings (week_id, is_published, window_status, dropin_schedule, dropin_url, recording_note, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(week_id)
    DO UPDATE SET is_published = excluded.is_published, window_status = excluded.window_status,
      dropin_schedule = excluded.dropin_schedule, dropin_url = excluded.dropin_url,
      recording_note = excluded.recording_note, updated_at = datetime('now')
  `).run(weekId, nextPub, nextWindow, nextSched, nextUrl, nextNote);

  logAudit(req.user.id, 'course.week_update', weekId, req.ip, req.validated);
  return res.json({ ok: true });
});

router.patch('/weeks/:weekId/publish', (req, res) => {
  const weekId = req.params.weekId;
  if (!/^w[1-8]$/.test(weekId)) return res.status(400).json({ error: 'Invalid weekId' });
  const isPublished = req.body?.isPublished ? 1 : 0;
  db.prepare("UPDATE week_settings SET is_published = ?, updated_at = datetime('now') WHERE week_id = ?").run(
    isPublished,
    weekId
  );
  logAudit(req.user.id, 'course.week_publish', weekId, req.ip, { isPublished: Boolean(isPublished) });
  return res.json({ weekId, isPublished: Boolean(isPublished) });
});

export default router;
