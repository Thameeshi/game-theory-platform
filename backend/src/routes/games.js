import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/database.js';
import { WEEKS } from '../db/curriculum.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { awardBadge, awardWeekBadgeIfComplete, getUserProgressSummary } from '../services/grading.js';

const router = Router();

router.get('/', optionalAuth, (req, res) => {
  const myScores = req.user
    ? db
        .prepare(
          'SELECT game_slug, MAX(score) AS best_score, COUNT(*) AS plays FROM game_scores WHERE user_id = ? GROUP BY game_slug'
        )
        .all(req.user.id)
    : [];
  const scoreMap = Object.fromEntries(myScores.map((s) => [s.game_slug, s]));

  const games = [];
  for (const w of WEEKS) {
    const p1 = scoreMap[w.game.slug];
    games.push({
      ...w.game,
      weekId: w.id,
      weekNum: w.num,
      majorTopic: w.majorTopic,
      accent: w.accent,
      isPrimary: true,
      bestScore: p1?.best_score ?? null,
      plays: p1?.plays ?? 0,
    });
    if (w.secondaryGame) {
      const p2 = scoreMap[w.secondaryGame.slug];
      games.push({
        ...w.secondaryGame,
        weekId: w.id,
        weekNum: w.num,
        majorTopic: w.majorTopic,
        accent: w.accent,
        isPrimary: false,
        bestScore: p2?.best_score ?? null,
        plays: p2?.plays ?? 0,
      });
    }
  }
  return res.json({ games });
});

router.get('/:slug/leaderboard', optionalAuth, (req, res) => {
  const rows = db
    .prepare(`
      SELECT gs.id, u.nickname, gs.score, gs.metric_label, gs.created_at
      FROM game_scores gs
      JOIN users u ON u.id = gs.user_id
      WHERE gs.game_slug = ?
      ORDER BY gs.score DESC, gs.created_at DESC
      LIMIT 12
    `)
    .all(req.params.slug);
  return res.json({ leaderboard: rows });
});

const scoreSchema = z.object({
  weekId: z.string().regex(/^w[1-8]$/),
  score: z.number().min(-1000).max(100000),
  metricLabel: z.string().trim().max(80).default(''),
  details: z.record(z.any()).optional(),
  badgeId: z.string().max(40).optional(),
});

router.post('/:slug/score', requireAuth, validateBody(scoreSchema), (req, res) => {
  const { weekId, score, metricLabel, details, badgeId } = req.validated;
  const slug = req.params.slug;

  db.prepare(
    'INSERT INTO game_scores (user_id, game_slug, week_id, score, metric_label, details_json) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, slug, weekId, score, metricLabel, JSON.stringify(details || {}));

  db.prepare('INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, ?, ?)').run(
    req.user.id,
    weekId,
    'play'
  );

  if (badgeId === 'b_beat_machine') {
    awardBadge(req.user.id, 'b_beat_machine');
  }
  const weekBadge = awardWeekBadgeIfComplete(req.user.id, weekId);

  return res.status(201).json({
    ok: true,
    unlockedBadge: badgeId || weekBadge,
    progress: getUserProgressSummary(req.user.id),
  });
});

export default router;
