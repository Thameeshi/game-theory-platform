import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { ENV } from '../config/env.js';

export function buildSecurityMiddleware() {
  const helmetMiddleware = helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'", ...ENV.CORS_ORIGINS],
        frameAncestors: ["'self'", 'https://*.moodlecloud.com', 'https://*.moodle.org', 'http://localhost:8080'],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });

  const corsMiddleware = cors((req, cb) => {
    const origin = req.header('Origin');
    const host = req.header('Host');
    let allowed = false;

    if (!origin) {
      allowed = true;
    } else if (ENV.CORS_ORIGINS.includes(origin) || ENV.CORS_ORIGINS.includes('*')) {
      allowed = true;
    } else if (host && (origin === `https://${host}` || origin === `http://${host}`)) {
      // Always permit same-origin requests when deployed on Render, Railway, Fly.io, or custom domain
      allowed = true;
    } else if (ENV.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      allowed = true;
    }

    if (!allowed) {
      return cb(new Error('Origin not allowed by CORS policy'));
    }

    return cb(null, {
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });
  });

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 800,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please pause and try again shortly.' },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many login attempts. Please wait 15 minutes.' },
  });

  return { helmetMiddleware, corsMiddleware, apiLimiter, authLimiter };
}
