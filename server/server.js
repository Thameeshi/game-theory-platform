#!/usr/bin/env node
/**
 * Stratego Lab — Clean Local Educational Platform Server & REST API (v3.0)
 * Zero external dependencies (built-in Node.js http/fs/path).
 * Run: node server/server.js   →   http://localhost:3000
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'course-platform');
const DB_FILE = path.join(__dirname, 'data', 'db.json');

// Load curriculum & quiz bank from single source of truth
function loadJSData(relPath) {
  const txt = fs.readFileSync(path.join(PUBLIC_DIR, relPath), 'utf8').trim();
  const s = txt.indexOf('{');
  const e = txt.lastIndexOf('}') + 1;
  return JSON.parse(txt.slice(s, e));
}

const COURSE = loadJSData('assets/js/course-data.js');
const QUIZZES = loadJSData('assets/js/quiz-data.js');

const DEFAULT_DB = {
  studentName: 'Student Learner',
  demoMode: false,
  streak: 1,
  completedStages: {},
  quizScores: {},
  journals: {},
  forums: {
    w1: [
      { author: 'Tharindu M.', text: 'Grabbing a seat near the power socket before a lab is definitely a game!', ts: '2026-12-12' },
      { author: 'Nadeesha K.', text: 'Agreed — and hostel Wi-Fi at night feels like everyone fighting over bandwidth.', ts: '2026-12-13' }
    ],
    w4: [
      { author: 'Rohan S.', text: 'Group assignments turn into a Prisoner’s Dilemma unless peer check-ins change the payoffs.', ts: '2026-12-15' }
    ]
  },
  leaderboard: [
    { game: 'penalty', name: 'RandomFox', score: 9, meta: '14% predictable', ts: '2026-12-18' },
    { game: 'penalty', name: 'CoinFlipLK', score: 7, meta: '20% predictable', ts: '2026-12-19' },
    { game: 'servers', name: 'CyberShield', score: 160, meta: 'Low loss', ts: '2026-12-19' },
    { game: 'tft', name: 'ForgivingTFT', score: 258, meta: 'Round-Robin', ts: '2026-12-19' }
  ],
  badges: {},
  polls: {},
  wiki: { groupName: 'Group 01', strategyName: '', body: '', updatedAt: null },
  capstone: { scenario: 'pricing', text: '', submitted: false, peerChecked: false, score: null },
  survey: { submitted: false, ratings: {}, comment: '' }
};

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) { writeDB(DEFAULT_DB); return JSON.parse(JSON.stringify(DEFAULT_DB)); }
    return Object.assign(JSON.parse(JSON.stringify(DEFAULT_DB)), JSON.parse(fs.readFileSync(DB_FILE, 'utf8')));
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

function writeDB(db) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function sendJSON(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 2e6) req.destroy(); });
    req.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); } catch { resolve({}); }
    });
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8'
};

function serveFile(res, filePath) {
  const safe = path.normalize(filePath);
  if (!safe.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(safe, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(safe).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function buildGamesList() {
  const games = [];
  COURSE.weeks.forEach(w => {
    games.push({ slug: path.basename(w.game.url, '.html'), week: w.num, weekId: w.id, title: w.game.title, desc: w.game.desc, time: w.game.time, url: '/games/' + path.basename(w.game.url), rawUrl: w.game.url });
    if (w.secondaryGame) {
      games.push({ slug: path.basename(w.secondaryGame.url, '.html'), week: w.num, weekId: w.id, title: w.secondaryGame.title, desc: w.secondaryGame.desc, time: w.secondaryGame.time, url: '/games/' + path.basename(w.secondaryGame.url), rawUrl: w.secondaryGame.url });
    }
  });
  return games;
}

function buildLabsList() {
  return COURSE.weeks.map(w => ({
    slug: path.basename(w.tool.url, '.html'), week: w.num, weekId: w.id,
    title: w.tool.title, desc: w.tool.desc, time: w.tool.time,
    url: '/labs/' + path.basename(w.tool.url), rawUrl: w.tool.url
  }));
}

function computeSummary(db) {
  const core = ['play', 'reflect', 'learn', 'practice', 'discuss'];
  let done = 0;
  COURSE.weeks.forEach(w => core.forEach(k => { if (db.completedStages[w.id + ':' + k]) done++; }));
  const q = db.quizScores || {};
  const qKeys = ['q1','q2','q3','q4','q5','q6'];
  const qSum = qKeys.reduce((acc, k) => acc + (q[k]?.total ? q[k].best / q[k].total : 0), 0);
  const quizzes = (qSum / 6) * 20;
  const j1 = db.journals.j1?.submitted ? (db.journals.j1.score ?? 85) / 100 : 0;
  const j2 = db.journals.j2?.submitted ? (db.journals.j2.score ?? 85) / 100 : 0;
  const journals = ((j1 + j2) / 2) * 15;
  const fw = Object.keys(db.forums || {}).filter(k => (db.forums[k] || []).length > 0).length;
  const forums = (Math.min(8, fw) / 8) * 10;
  const midtest = q.midtest?.total ? (q.midtest.best / q.midtest.total) * 10 : 0;
  const wiki = db.wiki?.body?.trim().length > 20 ? 12.75 : 0;
  const capstone = db.capstone?.submitted ? ((db.capstone.score ?? 88) / 100) * 30 : 0;
  const total = Math.round((quizzes + journals + forums + midtest + wiki + capstone) * 100) / 100;
  return {
    stagesDone: done, stagesTotal: 40, completionPct: Math.round((done / 40) * 100),
    grade: { quizzes: +quizzes.toFixed(2), journals: +journals.toFixed(2), forums: +forums.toFixed(2), midtest: +midtest.toFixed(2), wiki: +wiki.toFixed(2), capstone: +capstone.toFixed(2), total }
  };
}

function seedDemoDB() {
  const db = JSON.parse(JSON.stringify(DEFAULT_DB));
  db.demoMode = true;
  db.studentName = 'Kavindi Perera (Demo)';
  db.streak = 6;
  ['w1','w2','w3','w4','w5','w6'].forEach(w => {
    ['play','reflect','learn','practice','discuss'].forEach(k => { db.completedStages[w + ':' + k] = true; });
  });
  db.completedStages['w7:play'] = true;
  db.completedStages['w7:reflect'] = true;
  db.quizScores = {
    pretest: { best: 4, total: 10, attempts: 1 },
    q1: { best: 5, total: 5, attempts: 2 },
    q2: { best: 5, total: 6, attempts: 1 },
    q3: { best: 4, total: 5, attempts: 1 },
    midtest: { best: 13, total: 15, attempts: 1 },
    q4: { best: 5, total: 6, attempts: 1 },
    q5: { best: 6, total: 6, attempts: 1 }
  };
  db.journals = {
    j1: { submitted: true, score: 86, text: 'Penalty Shootout proved that predictable habits get exploited immediately by adaptive opponents.' },
    j2: { submitted: true, score: 89, text: 'Backward induction helped me see why an empty threat in our group sprint was never credible.' }
  };
  db.wiki = { groupName: 'Group 01', strategyName: 'Forgiving-TFT Shield', body: 'Starts nice, mirrors last move, forgives isolated mistakes to earn steady mutual payoffs.', updatedAt: '2026-12-19' };
  db.badges = { b_w1: '2026-12-11', b_w2: '2026-12-12', b_w3: '2026-12-13', b_w4: '2026-12-15', b_w5: '2026-12-17', b_w6: '2026-12-19', b_beat_machine: '2026-12-19' };
  writeDB(db);
  return db;
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = urlObj.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  // ============== REST API ROUTES ==============
  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJSON(res, 200, { status: 'ok', service: 'Stratego Lab API', version: '3.0.0', timestamp: new Date().toISOString() });
  }
  if (pathname === '/api/course' && req.method === 'GET') {
    return sendJSON(res, 200, { meta: COURSE.meta, clos: COURSE.clos, assessments: COURSE.assessments, badges: COURSE.badges, theories: COURSE.theories });
  }
  if (pathname === '/api/lessons' && req.method === 'GET') {
    return sendJSON(res, 200, { count: COURSE.weeks.length, lessons: COURSE.weeks });
  }
  const lessonMatch = pathname.match(/^\/api\/lessons\/(\w+)$/);
  if (lessonMatch && req.method === 'GET') {
    const key = lessonMatch[1];
    const w = COURSE.weeks.find(x => x.id === key || String(x.num) === key);
    if (!w) return sendJSON(res, 404, { error: 'Lesson not found' });
    return sendJSON(res, 200, w);
  }
  if (pathname === '/api/games' && req.method === 'GET') {
    const list = buildGamesList();
    return sendJSON(res, 200, { count: list.length, games: list });
  }
  if (pathname === '/api/labs' && req.method === 'GET') {
    const list = buildLabsList();
    return sendJSON(res, 200, { count: list.length, labs: list });
  }
  if (pathname === '/api/resources' && req.method === 'GET') {
    const resDir = path.join(PUBLIC_DIR, 'resources');
    const files = fs.existsSync(resDir) ? fs.readdirSync(resDir).filter(f => f.endsWith('.pdf')).sort() : [];
    return sendJSON(res, 200, { count: files.length, resources: files.map(f => ({ name: f, url: '/resources/' + f })) });
  }
  const qMatch = pathname.match(/^\/api\/quizzes\/(\w+)(\/submit)?$/);
  if (qMatch) {
    const qid = qMatch[1];
    const qz = QUIZZES[qid];
    if (!qz) return sendJSON(res, 404, { error: 'Quiz not found' });
    if (req.method === 'GET' && !qMatch[2]) {
      return sendJSON(res, 200, { id: qid, title: qz.title, timeLimitMin: qz.timeLimitMin, retakes: qz.retakes, questions: qz.questions.map(x => ({ q: x.q, opts: x.opts })) });
    }
    if (req.method === 'POST' && qMatch[2]) {
      const body = await parseBody(req);
      const answers = Array.isArray(body.answers) ? body.answers : [];
      let score = 0;
      const details = qz.questions.map((item, idx) => {
        const correct = Number(answers[idx]) === item.ans;
        if (correct) score++;
        return { index: idx, correct, expected: item.ans, feedback: item.fb };
      });
      const db = readDB();
      const prev = db.quizScores[qid] || { best: 0, total: qz.questions.length, attempts: 0 };
      prev.attempts++; prev.best = Math.max(prev.best, score); prev.total = qz.questions.length;
      db.quizScores[qid] = prev;
      writeDB(db);
      return sendJSON(res, 200, { quizId: qid, score, total: qz.questions.length, best: prev.best, attempts: prev.attempts, details });
    }
  }
  if (pathname === '/api/progress' && req.method === 'GET') {
    const db = readDB();
    return sendJSON(res, 200, { ...db, summary: computeSummary(db) });
  }
  if (pathname === '/api/progress/stage' && req.method === 'POST') {
    const { weekId, stage } = await parseBody(req);
    const db = readDB();
    if (weekId && stage) {
      db.completedStages[`${weekId}:${stage}`] = true;
      const core = ['play', 'reflect', 'learn', 'practice', 'discuss'];
      const bMap = { w1: 'b_w1', w2: 'b_w2', w3: 'b_w3', w4: 'b_w4', w5: 'b_w5', w6: 'b_w6', w7: 'b_w7', w8: 'b_w8' };
      if (core.every(k => db.completedStages[`${weekId}:${k}`]) && bMap[weekId]) {
        db.badges[bMap[weekId]] = new Date().toISOString().slice(0, 10);
      }
      writeDB(db);
    }
    return sendJSON(res, 200, { ok: true, summary: computeSummary(db), badges: db.badges });
  }
  if (pathname === '/api/progress/demo' && req.method === 'POST') {
    const db = seedDemoDB();
    return sendJSON(res, 200, { ...db, summary: computeSummary(db) });
  }
  if (pathname === '/api/progress/reset' && req.method === 'POST') {
    writeDB(DEFAULT_DB);
    return sendJSON(res, 200, { ...DEFAULT_DB, summary: computeSummary(DEFAULT_DB) });
  }
  if (pathname === '/api/leaderboard' && req.method === 'GET') {
    const game = urlObj.searchParams.get('game');
    const db = readDB();
    const list = game ? db.leaderboard.filter(r => r.game === game) : db.leaderboard;
    return sendJSON(res, 200, { leaderboard: list.sort((a, b) => b.score - a.score).slice(0, 20) });
  }
  if (pathname === '/api/leaderboard' && req.method === 'POST') {
    const body = await parseBody(req);
    const db = readDB();
    db.leaderboard.push({
      game: String(body.game || 'general'),
      name: String(body.name || 'Anon').slice(0, 20),
      score: Number(body.score || 0),
      meta: String(body.meta || '').slice(0, 40),
      ts: new Date().toISOString().slice(0, 10)
    });
    writeDB(db);
    return sendJSON(res, 201, { ok: true });
  }
  const fMatch = pathname.match(/^\/api\/forums\/(\w+)$/);
  if (fMatch) {
    const wk = fMatch[1];
    const db = readDB();
    if (req.method === 'GET') return sendJSON(res, 200, { weekId: wk, posts: db.forums[wk] || [] });
    if (req.method === 'POST') {
      const body = await parseBody(req);
      if (!body.text || !String(body.text).trim()) return sendJSON(res, 400, { error: 'Post text required' });
      db.forums[wk] = db.forums[wk] || [];
      const post = { author: String(body.author || db.studentName).slice(0, 40), text: String(body.text).trim().slice(0, 800), ts: new Date().toISOString().slice(0, 10) };
      db.forums[wk].unshift(post);
      db.completedStages[`${wk}:discuss`] = true;
      writeDB(db);
      return sendJSON(res, 201, { ok: true, post, posts: db.forums[wk] });
    }
  }
  if (pathname === '/api/docs' && req.method === 'GET') {
    return sendJSON(res, 200, {
      endpoints: [
        'GET  /api/health',
        'GET  /api/course',
        'GET  /api/lessons',
        'GET  /api/lessons/:weekId',
        'GET  /api/games',
        'GET  /api/labs',
        'GET  /api/resources',
        'GET  /api/quizzes/:quizId',
        'POST /api/quizzes/:quizId/submit',
        'GET  /api/progress',
        'POST /api/progress/stage',
        'POST /api/progress/demo',
        'POST /api/progress/reset',
        'GET  /api/leaderboard?game=penalty',
        'POST /api/leaderboard',
        'GET  /api/forums/:weekId',
        'POST /api/forums/:weekId'
      ]
    });
  }

  // ============== CLEAN FRIENDLY URLS ==============
  const gameClean = pathname.match(/^\/games\/([a-z0-9-]+)$/);
  if (gameClean) return serveFile(res, path.join(PUBLIC_DIR, 'games', gameClean[1] + '.html'));
  const labClean = pathname.match(/^\/labs\/([a-z0-9-]+)$/);
  if (labClean) return serveFile(res, path.join(PUBLIC_DIR, 'tools', labClean[1] + '.html'));

  // Static files
  const directPath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  if (fs.existsSync(directPath) && fs.statSync(directPath).isFile()) {
    return serveFile(res, directPath);
  }

  // SPA fallback for clean routes (/curriculum, /lessons/1, /arcade, /progress, /resources, /api-explorer)
  return serveFile(res, path.join(PUBLIC_DIR, 'index.html'));
});

server.listen(PORT, () => {
  console.log(`\n  Stratego Lab v3.0 — Educational Platform & REST API`);
  console.log(`  App URL:   http://localhost:${PORT}`);
  console.log(`  API Docs:  http://localhost:${PORT}/api/docs`);
  console.log(`  Health:    http://localhost:${PORT}/api/health\n`);
});
