import { db } from '../db/database.js';
import { WEEKS } from '../db/curriculum.js';

const WEEKLY_QUIZ_IDS = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
const CORE_STAGES = ['play', 'reflect', 'learn', 'practice', 'discuss'];

export function awardWeekBadgeIfComplete(userId, weekId) {
  const rows = db
    .prepare('SELECT stage_key FROM stage_progress WHERE user_id = ? AND week_id = ?')
    .all(userId, weekId);
  const done = new Set(rows.map((r) => r.stage_key));
  const allComplete = CORE_STAGES.every((s) => done.has(s));
  if (allComplete) {
    const badgeId = 'b_' + weekId;
    db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)').run(userId, badgeId);
    return badgeId;
  }
  return null;
}

export function awardBadge(userId, badgeId) {
  db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)').run(userId, badgeId);
}

/**
 * Computes exact Part 2 100% assessment grade breakdown:
 * - Weekly Quizzes 1-6: 20% (highest attempt counts)
 * - Reflective Journals 1 & 2: 15% (7.5% each)
 * - Forum Participation: 10% (weekly posts across 8 weeks)
 * - Mid-Course Test (W4): 10%
 * - Group Strategy Report Wiki (W5): 15%
 * - Final Capstone Case Study (W8): 30%
 */
export function computeStudentGrade(userId) {
  // 1. Weekly quizzes (20%)
  let quizSum = 0;
  const quizBest = {};
  for (const qid of WEEKLY_QUIZ_IDS) {
    const best = db
      .prepare('SELECT MAX(pct) AS best FROM quiz_attempts WHERE user_id = ? AND quiz_id = ?')
      .get(userId, qid)?.best;
    quizBest[qid] = best ?? null;
    quizSum += best ?? 0;
  }
  const quizzesAvg = quizSum / WEEKLY_QUIZ_IDS.length;
  const quizzesWeighted = (quizzesAvg / 100) * 20;

  // 2. Journals (15% = 7.5% each)
  const jRows = db.prepare('SELECT journal_id, score FROM journals WHERE user_id = ?').all(userId);
  const jMap = Object.fromEntries(jRows.map((r) => [r.journal_id, r.score]));
  const j1 = jMap.j1 ?? 0;
  const j2 = jMap.j2 ?? 0;
  const journalsWeighted = ((j1 + j2) / 200) * 15;

  // 3. Forum participation (10%) — credit up to 16 posts/replies (2 per week target)
  const forumCount = db.prepare('SELECT COUNT(*) AS c FROM forum_posts WHERE user_id = ?').get(userId)?.c || 0;
  const forumPct = Math.min(100, Math.round((forumCount / 8) * 100));
  const forumsWeighted = (forumPct / 100) * 10;

  // 4. Mid-course test (10%)
  const midPct =
    db.prepare("SELECT MAX(pct) AS best FROM quiz_attempts WHERE user_id = ? AND quiz_id = 'midtest'").get(userId)
      ?.best ?? null;
  const midWeighted = ((midPct ?? 0) / 100) * 10;

  // 5. Wiki group report (15%)
  const wikiScore = db.prepare('SELECT score FROM wiki_reports WHERE user_id = ?').get(userId)?.score ?? null;
  const wikiWeighted = ((wikiScore ?? 0) / 100) * 15;

  // 6. Capstone (30%)
  const capScore = db.prepare('SELECT score FROM capstones WHERE user_id = ?').get(userId)?.score ?? null;
  const capWeighted = ((capScore ?? 0) / 100) * 30;

  // Diagnostics (0% — ADDIE evaluation)
  const prePct =
    db.prepare("SELECT MAX(pct) AS best FROM quiz_attempts WHERE user_id = ? AND quiz_id = 'pretest'").get(userId)
      ?.best ?? null;
  const postPct =
    db.prepare("SELECT MAX(pct) AS best FROM quiz_attempts WHERE user_id = ? AND quiz_id = 'posttest'").get(userId)
      ?.best ?? null;

  const total = Math.round((quizzesWeighted + journalsWeighted + forumsWeighted + midWeighted + wikiWeighted + capWeighted) * 10) / 10;

  return {
    total,
    breakdown: {
      quizzes: { weight: 20, earned: round1(quizzesWeighted), avgPct: Math.round(quizzesAvg), perQuiz: quizBest },
      journals: { weight: 15, earned: round1(journalsWeighted), j1: jMap.j1 ?? null, j2: jMap.j2 ?? null },
      forums: { weight: 10, earned: round1(forumsWeighted), posts: forumCount, pct: forumPct },
      midtest: { weight: 10, earned: round1(midWeighted), pct: midPct },
      wiki: { weight: 15, earned: round1(wikiWeighted), score: wikiScore },
      capstone: { weight: 30, earned: round1(capWeighted), score: capScore },
    },
    diagnostic: {
      prePct,
      postPct,
      gain: prePct !== null && postPct !== null ? postPct - prePct : null,
    },
  };
}

export function getUserProgressSummary(userId) {
  const stageRows = db
    .prepare('SELECT week_id, stage_key, completed_at FROM stage_progress WHERE user_id = ?')
    .all(userId);
  const completedStages = {};
  for (const r of stageRows) {
    completedStages[`${r.week_id}:${r.stage_key}`] = r.completed_at;
  }

  const badges = db
    .prepare('SELECT badge_id, earned_at FROM user_badges WHERE user_id = ? ORDER BY earned_at DESC')
    .all(userId);

  const totalSteps = WEEKS.length * CORE_STAGES.length;
  const doneSteps = stageRows.filter((r) => CORE_STAGES.includes(r.stage_key)).length;

  return {
    completedStages,
    badges,
    completion: {
      done: doneSteps,
      total: totalSteps,
      pct: Math.round((doneSteps / totalSteps) * 100),
    },
    grade: computeStudentGrade(userId),
  };
}

function round1(n) {
  return Math.round(n * 10) / 10;
}
