import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'node:fs';
import path from 'node:path';
import { FRONTEND_DIST } from './config/env.js';
import { initSchema } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import { buildSecurityMiddleware } from './middleware/security.js';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/course.js';
import quizRoutes from './routes/quizzes.js';
import gameRoutes from './routes/games.js';
import communityRoutes from './routes/community.js';
import instructorRoutes from './routes/instructor.js';
import adminRoutes from './routes/admin.js';
import moodleRoutes from './routes/moodle.js';

export function createApp() {
  initSchema();
  seedDatabase();

  const app = express();
  const { helmetMiddleware, corsMiddleware, apiLimiter, authLimiter } = buildSecurityMiddleware();

  app.set('trust proxy', 1);
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      platform: 'Equilibrium LMS — IM 2204 Strategic Thinking & Game Theory',
      database: 'SQLite (WAL mode)',
      security: ['Helmet CSP', 'JWT + HttpOnly Cookie', 'scrypt+timingSafeEqual', 'RBAC', 'Zod', 'Rate Limiting'],
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api', apiLimiter);
  app.use('/api/course', courseRoutes);
  app.use('/api/quizzes', quizRoutes);
  app.use('/api/games', gameRoutes);
  app.use('/api/community', communityRoutes);
  app.use('/api/instructor', instructorRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/moodle', moodleRoutes);

  // Serve built React frontend in production / single-command mode
  if (fs.existsSync(FRONTEND_DIST)) {
    app.use(express.static(FRONTEND_DIST, { index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({
      error: status >= 500 ? 'Internal server error' : err.message,
    });
  });

  return app;
}
