import { DatabaseSync } from 'node:sqlite';
import { ENV } from '../config/env.js';

export const db = new DatabaseSync(ENV.DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function ensureColumn(table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      full_name TEXT NOT NULL,
      nickname TEXT NOT NULL,
      index_number TEXT DEFAULT '',
      role TEXT NOT NULL CHECK (role IN ('student', 'instructor', 'admin')) DEFAULT 'student',
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS week_settings (
      week_id TEXT PRIMARY KEY,
      is_published INTEGER NOT NULL DEFAULT 1,
      window_status TEXT NOT NULL DEFAULT 'open',
      dropin_schedule TEXT NOT NULL DEFAULT '',
      dropin_url TEXT NOT NULL DEFAULT '',
      recording_note TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS stage_progress (
      user_id INTEGER NOT NULL,
      week_id TEXT NOT NULL,
      stage_key TEXT NOT NULL,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, week_id, stage_key),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_badges (
      user_id INTEGER NOT NULL,
      badge_id TEXT NOT NULL,
      earned_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, badge_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      quiz_id TEXT NOT NULL,
      score INTEGER NOT NULL,
      total INTEGER NOT NULL,
      pct INTEGER NOT NULL,
      answers_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS game_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      game_slug TEXT NOT NULL,
      week_id TEXT NOT NULL,
      score REAL NOT NULL,
      metric_label TEXT NOT NULL DEFAULT '',
      details_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS forum_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week_id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      parent_id INTEGER,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (parent_id) REFERENCES forum_posts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS journals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      journal_id TEXT NOT NULL,
      week_id TEXT NOT NULL,
      content TEXT NOT NULL,
      word_count INTEGER NOT NULL,
      solo_level TEXT,
      score REAL,
      feedback TEXT DEFAULT '',
      graded_by INTEGER,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, journal_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (graded_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS wiki_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      group_name TEXT NOT NULL,
      strategy_name TEXT NOT NULL,
      body TEXT NOT NULL,
      score REAL,
      feedback TEXT DEFAULT '',
      graded_by INTEGER,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS capstones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      scenario TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      word_count INTEGER NOT NULL,
      concepts_used TEXT NOT NULL DEFAULT '[]',
      peer_reviewed INTEGER NOT NULL DEFAULT 0,
      solo_level TEXT,
      score REAL,
      feedback TEXT DEFAULT '',
      graded_by INTEGER,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS peer_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      capstone_id INTEGER NOT NULL,
      reviewer_id INTEGER NOT NULL,
      clear_game INTEGER NOT NULL DEFAULT 1,
      three_concepts INTEGER NOT NULL DEFAULT 1,
      model_limits INTEGER NOT NULL DEFAULT 1,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (capstone_id, reviewer_id),
      FOREIGN KEY (capstone_id) REFERENCES capstones(id) ON DELETE CASCADE,
      FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS equilibrium_gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      week_id TEXT NOT NULL DEFAULT 'w2',
      title TEXT NOT NULL,
      scenario TEXT NOT NULL,
      equilibrium_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gallery_likes (
      gallery_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      PRIMARY KEY (gallery_id, user_id),
      FOREIGN KEY (gallery_id) REFERENCES equilibrium_gallery(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS poll_votes (
      user_id INTEGER NOT NULL,
      poll_id TEXT NOT NULL,
      option_index INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, poll_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS surveys (
      user_id INTEGER PRIMARY KEY,
      engagement INTEGER NOT NULL,
      usability INTEGER NOT NULL,
      enjoyment INTEGER NOT NULL,
      mobile_ease INTEGER NOT NULL,
      comment TEXT DEFAULT '',
      submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS week_materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week_id TEXT NOT NULL,
      author_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'note',
      description TEXT DEFAULT '',
      url TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT NOT NULL,
      target TEXT DEFAULT '',
      ip TEXT DEFAULT '',
      meta_json TEXT DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_quiz_user ON quiz_attempts(user_id, quiz_id);
    CREATE INDEX IF NOT EXISTS idx_game_slug ON game_scores(game_slug, score DESC);
    CREATE INDEX IF NOT EXISTS idx_forum_week ON forum_posts(week_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_materials_week ON week_materials(week_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_logs(created_at DESC);
  `);

  ensureColumn('week_settings', 'window_status', "TEXT NOT NULL DEFAULT 'open'");
  ensureColumn('week_settings', 'dropin_schedule', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('week_settings', 'dropin_url', "TEXT NOT NULL DEFAULT ''");
  ensureColumn('week_settings', 'recording_note', "TEXT NOT NULL DEFAULT ''");
}

export function logAudit(userId, action, target = '', ip = '', meta = {}) {
  try {
    db.prepare(
      'INSERT INTO audit_logs (user_id, action, target, ip, meta_json) VALUES (?, ?, ?, ?, ?)'
    ).run(userId ?? null, action, target, ip, JSON.stringify(meta));
  } catch {
    // Non-blocking audit logging
  }
}
