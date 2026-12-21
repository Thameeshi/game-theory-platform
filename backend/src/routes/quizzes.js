import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/database.js';
import { QUIZZES } from '../db/curriculum.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { awardWeekBadgeIfComplete, getUserProgressSummary } from '../services/grading.js';

const router = Router();

// Never leak correct answer indexes before submission!
router.get('/:id', requireAuth, (req, res) => {
  const quiz = QUIZZES[req.params.id];
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const attempts = db
    .prepare('SELECT id, score, total, pct, created_at FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? ORDER BY created_at DESC')
    .all(req.user.id, quiz.id);

  return res.json({
    quiz: {
      id: quiz.id,
      weekId: quiz.weekId,
      title: quiz.title,
      category: quiz.category,
      maxAttempts: quiz.maxAttempts,
      graded: quiz.graded,
      timeLimitMin: quiz.timeLimitMin,
      questions: quiz.questions.map((q, idx) => ({
        index: idx,
        q: q.q,
        opts: q.opts,
      })),
    },
    attempts,
    remainingAttempts: Math.max(0, quiz.maxAttempts - attempts.length),
  });
});

const submitSchema = z.object({
  answers: z.array(z.number().int().min(0).max(10)),
});

router.post('/:id/submit', requireAuth, validateBody(submitSchema), (req, res) => {
  const quiz = QUIZZES[req.params.id];
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const priorCount = db
    .prepare('SELECT COUNT(*) AS c FROM quiz_attempts WHERE user_id = ? AND quiz_id = ?')
    .get(req.user.id, quiz.id).c;

  if (priorCount >= quiz.maxAttempts) {
    return res.status(400).json({
      error: `Maximum attempts (${quiz.maxAttempts}) already used for this assessment.`,
    });
  }

  const { answers } = req.validated;
  if (answers.length !== quiz.questions.length) {
    return res.status(400).json({ error: `Expected ${quiz.questions.length} answers.` });
  }

  let score = 0;
  const review = quiz.questions.map((q, i) => {
    const selected = answers[i];
    const correct = selected === q.ans;
    if (correct) score++;
    return {
      index: i,
      selected,
      correctIndex: q.ans,
      isCorrect: correct,
      feedback: q.fb,
    };
  });

  const total = quiz.questions.length;
  const pct = Math.round((score / total) * 100);

  db.prepare(
    'INSERT INTO quiz_attempts (user_id, quiz_id, score, total, pct, answers_json) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, quiz.id, score, total, pct, JSON.stringify(answers));

  // Auto-mark practice stage complete for weekly quizzes or midtest
  if (quiz.graded) {
    db.prepare('INSERT OR IGNORE INTO stage_progress (user_id, week_id, stage_key) VALUES (?, ?, ?)').run(
      req.user.id,
      quiz.weekId,
      'practice'
    );
  }
  const unlockedBadge = awardWeekBadgeIfComplete(req.user.id, quiz.weekId);

  return res.json({
    score,
    total,
    pct,
    review,
    unlockedBadge,
    remainingAttempts: Math.max(0, quiz.maxAttempts - (priorCount + 1)),
    progress: getUserProgressSummary(req.user.id),
  });
});

export default router;
