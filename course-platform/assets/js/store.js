/* Data store v4 — users, sessions, per-user progress, grading, announcements, audit log */
(function (g) {
  const KEY = 'gt_lms_v4';
  const SESSION_KEY = 'gt_session_v4';
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];
  const WORK = [['j1', 'Journal 1'], ['j2', 'Journal 2'], ['wiki', 'Group Report'], ['capstone', 'Capstone']];
  const QUIZ_WEEK = { q1: 1, q2: 2, q3: 3, midtest: 4, q4: 5, q5: 6, q6: 7 };
  const today = () => new Date().toISOString().slice(0, 10);

  function emptyProgress() {
    return { completedStages: {}, quizScores: {}, journals: {}, wiki: null, capstone: null, badges: {} };
  }

  function sampleProgress(weeksDone, ratio, o) {
    const p = emptyProgress();
    const Q = g.GT_QUIZZES || {};
    for (let i = 1; i <= weeksDone; i++) {
      CORE.forEach(k => { p.completedStages['w' + i + ':' + k] = true; });
      p.badges['b_w' + i] = '2026-12-' + String(8 + i).padStart(2, '0');
    }
    Object.keys(QUIZ_WEEK).forEach(k => {
      if (QUIZ_WEEK[k] <= weeksDone && Q[k]) {
        const t = Q[k].questions.length;
        p.quizScores[k] = { best: Math.round(t * ratio), total: t, attempts: 1 };
      }
    });
    const item = (text, score, ts) => ({ text, submitted: true, score: score == null ? null : score, ts });
    if (weeksDone >= 3 && o.j1) p.journals.j1 = item(o.j1, o.j1Score, '2026-12-12');
    if (weeksDone >= 5 && o.wiki) p.wiki = item(o.wiki, o.wikiScore, '2026-12-16');
    if (weeksDone >= 6 && o.j2) p.journals.j2 = item(o.j2, o.j2Score, '2026-12-18');
    if (weeksDone >= 8 && o.cap) p.capstone = Object.assign(item(o.cap, o.capScore, '2026-12-20'), { scenario: 'pricing' });
    if (o.beatMachine) p.badges.b_beat_machine = '2026-12-18';
    return p;
  }

  function seedState() {
    const J1 = 'Penalty Shootout showed me how quickly a predictable habit gets punished. After I shot left three times, the keeper started diving left every time. In IT security the same thing happens when audits always run at the same time — randomising checks keeps attackers guessing.';
    const J1b = 'The Canteen Meet-up surprised me. Without talking, most of us still chose the canteen because it felt like the obvious place at lunch. This is a focal point, and it explains why groups settle on one app or one meeting spot.';
    const WIKI = 'Our strategy "Forgiving Shield" cooperates first, copies the partner’s last move, and forgives one mistake after two good rounds. It lost a little to Always Defect but earned steady 3-point rounds with every cooperative bot, finishing 2nd overall.';
    const J2 = 'I once told a teammate I would drop their feature if it was late, but we needed it for the demo, so everyone knew the threat was empty. Backward induction shows why: carrying out the threat would have hurt me too.';
    const CAP = 'Two online shops in Colombo are stuck in a price war. Using the Prisoner’s Dilemma, repeated games and credible commitments, I recommend matching prices while competing on delivery speed and loyalty rewards. Limitation: the model assumes both shops act rationally.';

    return {
      version: 4,
      users: [
        { username: 'student',    password: 'demo123', name: 'Amaya Silva',       role: 'student',    studentId: '225200A', active: true },
        { username: 'instructor', password: 'demo123', name: 'Dr. Nimal Perera',  role: 'instructor', active: true },
        { username: 'admin',      password: 'demo123', name: 'Asha Wijesinghe',   role: 'admin',      active: true },
        { username: 'kavindi',    password: 'demo123', name: 'Kavindi Perera',    role: 'student',    studentId: '225301B', active: true },
        { username: 'tharindu',   password: 'demo123', name: 'Tharindu Silva',    role: 'student',    studentId: '225302C', active: true },
        { username: 'nadeesha',   password: 'demo123', name: 'Nadeesha Fernando', role: 'student',    studentId: '225303D', active: true },
        { username: 'rohan',      password: 'demo123', name: 'Rohan Jayasuriya',  role: 'student',    studentId: '225304E', active: true }
      ],
      progress: {
        student: emptyProgress(),
        kavindi: sampleProgress(6, 0.85, { j1: J1, j1Score: 84, wiki: WIKI, wikiScore: 88, j2: J2 }),
        tharindu: sampleProgress(3, 0.7, { j1: J1b }),
        nadeesha: sampleProgress(8, 0.95, { j1: J1, j1Score: 92, wiki: WIKI, wikiScore: 90, j2: J2, j2Score: 91, cap: CAP, beatMachine: true }),
        rohan: sampleProgress(1, 0.6, {})
      },
      forums: {
        w1: [
          { author: 'nadeesha', name: 'Nadeesha Fernando', role: 'student', text: 'Hostel Wi-Fi at night is a game too — when everyone streams, everyone gets slower.', ts: '2026-12-11' },
          { author: 'instructor', name: 'Dr. Nimal Perera', role: 'instructor', text: 'Great examples! Try naming the players, their choices and their payoffs.', ts: '2026-12-10' },
          { author: 'kavindi', name: 'Kavindi Perera', role: 'student', text: 'Picking a lab seat near a power socket is a game — everyone wants the same few seats!', ts: '2026-12-10' }
        ],
        w4: [
          { author: 'nadeesha', name: 'Nadeesha Fernando', role: 'student', text: 'Group assignments become a Prisoner’s Dilemma unless peer reviews change the payoffs.', ts: '2026-12-15' }
        ]
      },
      announcements: [
        { id: 1, title: 'Welcome to Stratego Lab!', body: 'Start with Week 1 — play Guess 2/3 of the Average first.', author: 'instructor', authorName: 'Dr. Nimal Perera', ts: today() }
      ],
      materials: [
        { id: 101, week: 'w1', title: 'Week 1 Lecture Slides & Matrix Cheat-Sheet', kind: 'Slide Deck', desc: 'Extra visual walkthrough showing how to convert business stories into 2x2 payoff tables.', fileName: 'W1_Extra_Matrix_Guide.pdf', fileUrl: 'resources/W1_Foundations_Summary_and_Transcript.pdf', isBuiltIn: true, author: 'instructor', authorName: 'Dr. Nimal Perera', ts: today() }
      ],
      publishedWeeks: { w1: true, w2: true, w3: true, w4: true, w5: true, w6: true, w7: true, w8: true },
      audit: [{ ts: today() + ' 09:00', actor: 'system', action: 'Demo course created' }]
    };
  }

  /* ---------- persistence ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.version === 4) {
          if (!Array.isArray(s.materials)) s.materials = seedState().materials;
          return s;
        }
      }
    } catch (e) {}
    const fresh = seedState();
    save(fresh);
    return fresh;
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }
  function audit(actor, action) {
    const s = load();
    s.audit.unshift({ ts: new Date().toISOString().slice(0, 16).replace('T', ' '), actor, action });
    s.audit = s.audit.slice(0, 50);
    save(s);
  }

  /* ---------- auth ---------- */
  function currentUser() {
    try {
      const sess = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      if (!sess) return null;
      const u = load().users.find(x => x.username === sess.username);
      if (!u || !u.active) { localStorage.removeItem(SESSION_KEY); return null; }
      return u;
    } catch (e) { return null; }
  }
  function login(username, password) {
    const uname = String(username || '').trim().toLowerCase();
    const u = load().users.find(x => x.username === uname);
    if (!u || u.password !== password) return { ok: false, error: 'Wrong username or password.' };
    if (!u.active) return { ok: false, error: 'This account is disabled. Please contact the admin.' };
    localStorage.setItem(SESSION_KEY, JSON.stringify({ username: u.username, ts: Date.now() }));
    audit(u.username, 'Signed in as ' + u.role);
    return { ok: true, user: u };
  }
  function logout() { localStorage.removeItem(SESSION_KEY); }

  /* ---------- progress ---------- */
  function progressOf(username) {
    const p = load().progress[username];
    return p ? Object.assign(emptyProgress(), p) : emptyProgress();
  }
  function updateProgress(username, fn) {
    const s = load();
    s.progress[username] = Object.assign(emptyProgress(), s.progress[username] || {});
    fn(s.progress[username], s);
    save(s);
  }
  function weekDone(p, wid) { return CORE.filter(k => p.completedStages[wid + ':' + k]).length; }
  function completion(p) {
    const done = Object.keys(p.completedStages).filter(k => p.completedStages[k]).length;
    return { done, pct: Math.round((done / 40) * 100) };
  }
  function visibleWeeks(user) {
    const s = load();
    return g.GT_COURSE.weeks.filter(w => user.role !== 'student' || s.publishedWeeks[w.id] !== false);
  }

  function unlockBadge(id) {
    const u = currentUser();
    if (!u || u.role !== 'student') return;
    let isNew = false;
    updateProgress(u.username, p => { if (!p.badges[id]) { p.badges[id] = today(); isNew = true; } });
    if (isNew) {
      const meta = (g.GT_COURSE.badges || []).find(b => b.id === id);
      toast('🏆 Badge unlocked: ' + (meta ? meta.title : id), true);
    }
  }
  function markStage(weekId, stage) {
    const u = currentUser();
    if (!u || u.role !== 'student') return false;
    let weekComplete = false;
    updateProgress(u.username, p => {
      p.completedStages[weekId + ':' + stage] = true;
      weekComplete = CORE.every(k => p.completedStages[weekId + ':' + k]);
    });
    if (g.GTSfx) g.GTSfx.ok();
    if (weekComplete) unlockBadge('b_' + weekId);
    return true;
  }
  function saveQuiz(key, score, total) {
    const u = currentUser();
    if (!u || u.role !== 'student') return null;
    let rec = null;
    updateProgress(u.username, p => {
      const prev = p.quizScores[key] || { best: 0, total, attempts: 0 };
      prev.attempts++; prev.best = Math.max(prev.best, score); prev.total = total;
      p.quizScores[key] = prev; rec = prev;
    });
    return rec;
  }
  function workItem(p, key) {
    if (key === 'wiki') return p.wiki;
    if (key === 'capstone') return p.capstone;
    return (p.journals || {})[key];
  }
  function saveWork(key, text, extra) {
    const u = currentUser();
    if (!u || u.role !== 'student') return false;
    updateProgress(u.username, p => {
      const item = Object.assign({ text, submitted: true, score: null, ts: today() }, extra || {});
      if (key === 'wiki') p.wiki = item;
      else if (key === 'capstone') p.capstone = item;
      else p.journals[key] = item;
    });
    return true;
  }

  function forumWeeks(username) {
    const s = load();
    return Object.keys(s.forums).filter(w => (s.forums[w] || []).some(x => x.author === username)).length;
  }
  function computeGrade(username) {
    const p = progressOf(username);
    const q = p.quizScores;
    const ratio = k => (q[k] && q[k].total ? q[k].best / q[k].total : 0);
    const sc = it => (it && it.submitted && typeof it.score === 'number' ? it.score / 100 : 0);
    const r1 = n => Math.round(n * 10) / 10;
    const parts = [
      { key: 'quizzes',  label: 'Quizzes',      max: 20, val: r1((['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].reduce((a, k) => a + ratio(k), 0) / 6) * 20), color: '#14b8a6' },
      { key: 'journals', label: 'Journals',     max: 15, val: r1(((sc(p.journals.j1) + sc(p.journals.j2)) / 2) * 15), color: '#8b5cf6' },
      { key: 'forums',   label: 'Discussion',   max: 10, val: r1((Math.min(8, forumWeeks(username)) / 8) * 10), color: '#22c55e' },
      { key: 'midtest',  label: 'Mid-Test',     max: 10, val: r1(ratio('midtest') * 10), color: '#f59e0b' },
      { key: 'wiki',     label: 'Group Report', max: 15, val: r1(sc(p.wiki) * 15), color: '#3b82f6' },
      { key: 'capstone', label: 'Capstone',     max: 30, val: r1(sc(p.capstone) * 30), color: '#e11d48' }
    ];
    return { parts, total: r1(parts.reduce((a, x) => a + x.val, 0)) };
  }

  /* ---------- instructor ---------- */
  function submissions() {
    const s = load();
    const out = [];
    s.users.filter(u => u.role === 'student').forEach(u => {
      const p = s.progress[u.username];
      if (!p) return;
      WORK.forEach(([key, label]) => {
        const it = workItem(Object.assign(emptyProgress(), p), key);
        if (it && it.submitted) out.push({ username: u.username, name: u.name, key, label, text: it.text, score: typeof it.score === 'number' ? it.score : null, ts: it.ts || '' });
      });
    });
    return out;
  }
  function gradeSubmission(username, key, score) {
    const me = currentUser();
    if (!g.GTAuth.can(me, 'teach')) return false;
    updateProgress(username, p => { const it = workItem(p, key); if (it) it.score = score; });
    const label = (WORK.find(w => w[0] === key) || [key, key])[1];
    audit(me.username, 'Graded ' + label + ' for ' + username + ': ' + score + '/100');
    return true;
  }
  function addAnnouncement(title, body) {
    const me = currentUser();
    if (!g.GTAuth.can(me, 'teach')) return false;
    const s = load();
    s.announcements.unshift({ id: Date.now(), title, body, author: me.username, authorName: me.name, ts: today() });
    save(s);
    audit(me.username, 'Posted announcement "' + title + '"');
    return true;
  }
  function deleteAnnouncement(id) {
    const me = currentUser();
    const s = load();
    const a = s.announcements.find(x => x.id === id);
    if (!a || !(me.role === 'admin' || a.author === me.username)) return false;
    s.announcements = s.announcements.filter(x => x.id !== id);
    save(s);
    audit(me.username, 'Deleted announcement "' + a.title + '"');
    return true;
  }
  function addPost(weekId, text) {
    const me = currentUser();
    if (!me) return false;
    const s = load();
    s.forums[weekId] = s.forums[weekId] || [];
    s.forums[weekId].unshift({ author: me.username, name: me.name, role: me.role, text, ts: today() });
    save(s);
    if (me.role === 'student') markStage(weekId, 'discuss');
    return true;
  }

  function addMaterial(d) {
    const me = currentUser();
    if (!g.GTAuth.can(me, 'teach')) return { ok: false, error: 'Only instructors or admins can upload materials.' };
    const title = String(d.title || '').trim();
    if (!title) return { ok: false, error: 'Please enter a material title.' };
    if (!d.dataUrl && !d.externalUrl && !String(d.notes || '').trim()) {
      return { ok: false, error: 'Please upload a file, paste a link, or add study notes.' };
    }
    const s = load();
    const item = {
      id: Date.now(),
      week: d.week || 'all',
      title,
      kind: d.kind || 'PDF Guide',
      desc: String(d.desc || '').trim(),
      notes: String(d.notes || '').trim(),
      fileName: d.fileName || '',
      mime: d.mime || '',
      dataUrl: d.dataUrl || '',
      externalUrl: String(d.externalUrl || '').trim(),
      author: me.username,
      authorName: me.name,
      ts: today()
    };
    s.materials.unshift(item);
    try {
      save(s);
    } catch (e) {
      return { ok: false, error: 'File is too large for browser storage (keep uploads under 2 MB).' };
    }
    audit(me.username, 'Uploaded material "' + title + '" (' + item.week.toUpperCase() + ')');
    return { ok: true, item };
  }
  function deleteMaterial(id) {
    const me = currentUser();
    const s = load();
    const m = (s.materials || []).find(x => x.id === id);
    if (!m || !(me.role === 'admin' || m.author === me.username)) return false;
    s.materials = s.materials.filter(x => x.id !== id);
    save(s);
    audit(me.username, 'Removed material "' + m.title + '"');
    return true;
  }
  function allMaterials() {
    return load().materials || [];
  }
  function materialsForWeek(weekId) {
    return (load().materials || []).filter(m => m.week === weekId || m.week === 'all');
  }

  /* ---------- admin ---------- */
  function addUser(d) {
    const me = currentUser();
    if (!g.GTAuth.can(me, 'admin')) return { ok: false, error: 'Only admins can add users.' };
    const s = load();
    const username = String(d.username || '').trim().toLowerCase();
    if (!d.name || !d.name.trim()) return { ok: false, error: 'Please enter a full name.' };
    if (!/^[a-z0-9._-]{3,20}$/.test(username)) return { ok: false, error: 'Username must be 3–20 letters or numbers.' };
    if (s.users.some(x => x.username === username)) return { ok: false, error: 'That username is already taken.' };
    if (!d.password || d.password.length < 4) return { ok: false, error: 'Password needs at least 4 characters.' };
    if (!g.GTAuth.ROLES[d.role]) return { ok: false, error: 'Please pick a role.' };
    const user = { username, password: d.password, name: d.name.trim(), role: d.role, active: true };
    if (d.role === 'student') user.studentId = '2259' + String(s.users.length).padStart(2, '0') + 'Z';
    s.users.push(user);
    if (!s.progress[username]) s.progress[username] = emptyProgress();
    save(s);
    audit(me.username, 'Added ' + user.name + ' as ' + d.role);
    return { ok: true };
  }
  function updateUser(username, patch) {
    const me = currentUser();
    if (!g.GTAuth.can(me, 'admin')) return { ok: false, error: 'Only admins can change users.' };
    const s = load();
    const u = s.users.find(x => x.username === username);
    if (!u) return { ok: false, error: 'User not found.' };
    const losingAdmin = (patch.role && patch.role !== 'admin') || patch.active === false;
    if (username === me.username && losingAdmin) return { ok: false, error: 'You can’t remove your own admin access.' };
    const activeAdmins = s.users.filter(x => x.role === 'admin' && x.active).length;
    if (u.role === 'admin' && activeAdmins <= 1 && losingAdmin) return { ok: false, error: 'At least one active admin is required.' };
    const before = u.role;
    Object.assign(u, patch);
    if (!s.progress[u.username]) s.progress[u.username] = emptyProgress();
    save(s);
    if (patch.role) audit(me.username, 'Changed ' + u.name + ': ' + before + ' → ' + u.role);
    if (patch.active !== undefined) audit(me.username, (u.active ? 'Enabled ' : 'Disabled ') + u.name);
    return { ok: true };
  }
  function deleteUser(username) {
    const me = currentUser();
    if (!g.GTAuth.can(me, 'admin')) return { ok: false, error: 'Only admins can delete users.' };
    if (username === me.username) return { ok: false, error: 'You can’t delete your own account.' };
    const s = load();
    const u = s.users.find(x => x.username === username);
    if (!u) return { ok: false, error: 'User not found.' };
    if (u.role === 'admin' && s.users.filter(x => x.role === 'admin' && x.active).length <= 1) return { ok: false, error: 'At least one admin is required.' };
    s.users = s.users.filter(x => x.username !== username);
    delete s.progress[username];
    save(s);
    audit(me.username, 'Deleted user ' + u.name);
    return { ok: true };
  }
  function setWeekPublished(wid, on) {
    const me = currentUser();
    if (!g.GTAuth.can(me, 'admin')) return false;
    const s = load();
    s.publishedWeeks[wid] = !!on;
    save(s);
    audit(me.username, (on ? 'Published ' : 'Hid ') + wid.toUpperCase());
    return true;
  }
  function resetAll() {
    localStorage.removeItem(KEY);
    load();
  }

  /* ---------- ui helpers ---------- */
  function toast(msg, celebrate) {
    let root = document.getElementById('toast-root');
    if (!root) { root = document.createElement('div'); root.id = 'toast-root'; document.body.appendChild(root); }
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    if (celebrate && g.GTFx) g.GTFx.burst();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2800);
  }
  function topicArt(n) {
    if (n === 1) return 'assets/img/topic1.jpg';
    if (n <= 3) return 'assets/img/topic2.jpg';
    if (n <= 5) return 'assets/img/topic3.jpg';
    if (n === 6) return 'assets/img/topic4.jpg';
    return 'assets/img/topic5.jpg';
  }

  /* Events from embedded games & labs */
  g.addEventListener('message', ev => {
    const d = ev.data;
    if (!d || d.type !== 'gt-game-event') return;
    const u = currentUser();
    if (!u || u.role !== 'student') return;
    if (d.badgeId) unlockBadge(d.badgeId);
    if (d.weekId && d.completeStage) markStage(d.weekId, d.completeStage);
    if (typeof g.onGTStateChange === 'function') g.onGTStateChange();
  });

  g.GTStore = {
    CORE, WORK, load, save, audit,
    currentUser, login, logout,
    progressOf, weekDone, completion, visibleWeeks, markStage, unlockBadge, saveQuiz, saveWork, workItem, computeGrade,
    submissions, gradeSubmission, addAnnouncement, deleteAnnouncement, addPost,
    addMaterial, deleteMaterial, allMaterials, materialsForWeek,
    addUser, updateUser, deleteUser, setWeekPublished, resetAll,
    toast, topicArt
  };
})(window);
