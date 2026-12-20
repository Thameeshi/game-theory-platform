/* Unified Client Store v2 — Progress, XP, Streaks, Theme, SFX, Badges & Moodle Bridge */
(function (global) {
  const KEY = 'gt_course_state_v1';

  const DEFAULT_STATE = {
    demoMode: false,
    role: 'student', // 'student' | 'instructor' | 'admin'
    theme: 'light',
    sfxOn: true,
    studentName: 'Student',
    streak: 1,
    publishedWeeks: { w1:true, w2:true, w3:true, w4:true, w5:true, w6:true, w7:true, w8:true },
    announcements: [
      { title: 'Welcome! Start with Week 1', body: 'Play Guess 2/3 of the Average first — it takes 5 minutes.', ts: '2026-12-20' }
    ],
    classRoster: [
      { id: '225101X', name: 'Kavindi Perera', role: 'student', progress: 78, quizAvg: 88, status: 'Capstone Submitted' },
      { id: '225119J', name: 'Tharindu Silva', role: 'student', progress: 65, quizAvg: 81, status: 'Journal 2 Pending' },
      { id: '225118F', name: 'Nadeesha K.', role: 'student', progress: 92, quizAvg: 94, status: 'Completed' },
      { id: '225071D', name: 'Rohan Fernando', role: 'student', progress: 50, quizAvg: 74, status: 'In Progress' }
    ],
    completedStages: {},
    quizScores: {},
    journals: {},
    forums: {},
    wiki: { groupName: 'Group 01', strategyName: '', body: '', updatedAt: null },
    capstone: { scenario: 'pricing', text: '', submitted: false, peerChecked: false, score: null },
    survey: { submitted: false, ratings: {}, comment: '' },
    polls: {},
    badges: {},
    gameStats: {},
    playsCount: {},
    gallery: [
      { author: 'Nadeesha K.', title: 'WhatsApp vs Telegram', text: 'Everyone stays on WhatsApp because switching alone means missing class notices — classic two-equilibrium lock-in.' },
      { author: 'Tharindu M.', title: 'Left-Side Driving', text: 'Pure coordination equilibrium: nobody gains by switching sides alone!' }
    ]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT_STATE);
      return Object.assign(clone(DEFAULT_STATE), JSON.parse(raw));
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    return state;
  }

  function toast(msg, celebrate) {
    let root = document.getElementById('toast-stack');
    if (!root) {
      root = document.createElement('div');
      root.id = 'toast-stack';
      document.body.appendChild(root);
    }
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = msg;
    root.appendChild(el);
    if (celebrate && global.GTFx) global.GTFx.burst();
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(28px)'; setTimeout(() => el.remove(), 260); }, 3200);
  }

  function computeXP(s) {
    const stages = Object.keys(s.completedStages || {}).length * 50;
    const quizXP = Object.values(s.quizScores || {}).reduce((acc, q) => acc + (q.best * 20), 0);
    const badgeXP = Object.keys(s.badges || {}).length * 120;
    const playsXP = Object.values(s.playsCount || {}).reduce((acc, c) => acc + c * 15, 0);
    const writeXP = (s.journals.j1?.submitted ? 150 : 0) + (s.journals.j2?.submitted ? 150 : 0) + (s.capstone?.submitted ? 300 : 0);
    const total = stages + quizXP + badgeXP + playsXP + writeXP;
    const level = Math.floor(total / 500) + 1;
    const inLevel = total % 500;
    return { total, level, inLevel, pct: Math.round((inLevel / 500) * 100) };
  }

  function topicArt(weekNum) {
    if (weekNum === 1) return 'assets/img/topic1.jpg';
    if (weekNum === 2 || weekNum === 3) return 'assets/img/topic2.jpg';
    if (weekNum === 4 || weekNum === 5) return 'assets/img/topic3.jpg';
    if (weekNum === 6) return 'assets/img/topic4.jpg';
    return 'assets/img/topic5.jpg';
  }

  function recordPlay(id) {
    const s = load();
    s.playsCount = s.playsCount || {};
    s.playsCount[id] = (s.playsCount[id] || 0) + 1;
    save(s);
  }

  function unlockBadge(id, label) {
    const s = load();
    if (!s.badges[id]) {
      s.badges[id] = new Date().toISOString().slice(0, 10);
      save(s);
      if (global.GTSfx) global.GTSfx.badge();
      toast('🏆 Badge Unlocked: ' + (label || id), true);
    }
  }

  function markStageDone(weekId, stageKey) {
    const s = load();
    const isNew = !s.completedStages[weekId + ':' + stageKey];
    s.completedStages[weekId + ':' + stageKey] = true;
    save(s);
    if (isNew && global.GTSfx) global.GTSfx.ok();
    const badgeMap = {
      w1: ['b_w1', 'First Move'], w2: ['b_w2', 'Equilibrium Hunter'], w3: ['b_w3', 'Unpredictable'],
      w4: ['b_w4', 'Midway Strategist'], w5: ['b_w5', 'Tournament Tactician'], w6: ['b_w6', 'Tree Thinker'],
      w7: ['b_w7', 'Master Negotiator'], w8: ['b_w8', 'Game Theory Finisher']
    };
    const core = ['play', 'reflect', 'learn', 'practice', 'discuss'];
    if (core.every(k => s.completedStages[weekId + ':' + k]) && badgeMap[weekId]) {
      unlockBadge(badgeMap[weekId][0], badgeMap[weekId][1]);
    }
    return s;
  }

  function seedDemo() {
    const prev = load();
    const s = clone(DEFAULT_STATE);
    s.theme = prev.theme;
    s.sfxOn = prev.sfxOn;
    s.demoMode = true;
    s.streak = 6;
    s.studentName = 'Kavindi Perera (Demo)';
    ['w1','w2','w3','w4','w5','w6'].forEach(w => {
      ['play','reflect','learn','practice','discuss'].forEach(k => { s.completedStages[w + ':' + k] = true; });
    });
    s.completedStages['w7:play'] = true;
    s.completedStages['w7:reflect'] = true;
    s.quizScores = {
      pretest: { best: 4, total: 10, attempts: 1, history: [4] },
      w2_recap: { best: 5, total: 5, attempts: 1, history: [5] },
      q1: { best: 5, total: 5, attempts: 2, history: [3, 5] },
      q2: { best: 5, total: 6, attempts: 1, history: [5] },
      q3: { best: 4, total: 5, attempts: 1, history: [4] },
      midtest: { best: 13, total: 15, attempts: 1, history: [13] },
      q4: { best: 5, total: 6, attempts: 2, history: [4, 5] },
      q5: { best: 6, total: 6, attempts: 1, history: [6] }
    };
    s.journals = {
      j1: { submitted: true, score: 86, text: 'Penalty Shootout changed how I think about predictable habits. When I kicked left three times in a row, the adaptive goalkeeper immediately dived left. In IT security, fixed audit schedules create the exact same vulnerability—randomising our checks forces attackers to guess.' },
      j2: { submitted: true, score: 89, text: 'In our sprint I threatened to drop a teammate’s feature if they missed Friday. Because Monday’s demo needed it, the threat wasn’t credible—just like an incumbent threatening a price war that hurts itself. Setting smaller earlier milestones creates a credible commitment.' }
    };
    s.wiki = {
      groupName: 'Group 01', strategyName: 'Forgiving-TFT Shield',
      body: 'Cooperates on round 1, mirrors the partner’s last move, and forgives an isolated defection after two mutual cooperations. Capped losses against Always Defect while capturing steady (3,3) streams with cooperative bots.',
      updatedAt: '2026-12-19'
    };
    s.forums = {
      w1: [
        { author: 'Tharindu M.', text: 'Choosing which lab seat to grab before lectures is a game—everyone competes for power sockets!', ts: '2026-12-11' },
        { author: 'Kavindi Perera', text: 'So true! And hostel Wi-Fi at 9 PM is basically a multi-player game over bandwidth.', ts: '2026-12-12' }
      ],
      w4: [{ author: 'Rohan S.', text: 'Group assignments become Prisoner’s Dilemmas unless peer ratings change the payoffs.', ts: '2026-12-15' }]
    };
    s.badges = {
      b_w1: '2026-12-11', b_w2: '2026-12-12', b_w3: '2026-12-13',
      b_w4: '2026-12-15', b_w5: '2026-12-17', b_w6: '2026-12-19', b_beat_machine: '2026-12-19'
    };
    s.playsCount = { w1: 3, w2: 2, w3: 4, w4: 2, w5: 5, w6: 3, w7: 1, w8: 1 };
    s.polls = { w1_char: 'The Strategist (thinks 2 steps ahead)', w5_name: 'Forgiving-TFT Shield' };
    save(s);
    return s;
  }

  function reset() {
    const prev = load();
    const fresh = clone(DEFAULT_STATE);
    fresh.theme = prev.theme;
    fresh.sfxOn = prev.sfxOn;
    save(fresh);
    return fresh;
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  function computeGrade(state) {
    const q = state.quizScores || {};
    const quizKeys = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
    let quizSum = 0, quizDone = 0;
    quizKeys.forEach(k => { if (q[k] && q[k].total > 0) { quizSum += q[k].best / q[k].total; quizDone++; } });
    const quizzesPct = (quizSum / 6) * 20;
    const j1 = state.journals.j1?.submitted ? ((state.journals.j1.score ?? 82) / 100) : 0;
    const j2 = state.journals.j2?.submitted ? ((state.journals.j2.score ?? 82) / 100) : 0;
    const journalsPct = ((j1 + j2) / 2) * 15;
    const forumWeeks = Object.keys(state.forums || {}).filter(w => (state.forums[w] || []).length > 0).length;
    const forumPct = (Math.min(8, forumWeeks) / 8) * 10;
    const midPct = q.midtest?.total > 0 ? (q.midtest.best / q.midtest.total) * 10 : 0;
    const wikiPct = state.wiki?.body?.trim().length > 20 ? 12.75 : 0;
    const capPct = state.capstone?.submitted ? (((state.capstone.score ?? 86) / 100) * 30) : 0;
    return {
      quizzes: round2(quizzesPct), journals: round2(journalsPct), forums: round2(forumPct),
      midtest: round2(midPct), wiki: round2(wikiPct), capstone: round2(capPct),
      total: round2(quizzesPct + journalsPct + forumPct + midPct + wikiPct + capPct), quizDone
    };
  }

  global.addEventListener('message', ev => {
    if (!ev.data || ev.data.type !== 'gt-game-event') return;
    if (ev.data.badgeId) unlockBadge(ev.data.badgeId, ev.data.badgeLabel);
    if (ev.data.weekId) recordPlay(ev.data.weekId);
    if (ev.data.statKey) {
      const s = load(); s.gameStats[ev.data.statKey] = ev.data.statVal; save(s);
    }
    if (ev.data.completeStage && ev.data.weekId) {
      markStageDone(ev.data.weekId, ev.data.completeStage);
      if (typeof global.onGTStateChange === 'function') global.onGTStateChange();
    }
  });

  function setRole(role) {
    const s = load();
    s.role = ['student', 'instructor', 'admin'].includes(role) ? role : 'student';
    if (s.role === 'student') s.studentName = s.demoMode ? 'Kavindi Perera' : 'Student';
    if (s.role === 'instructor') s.studentName = 'Instructor';
    if (s.role === 'admin') s.studentName = 'Admin';
    save(s);
    return s;
  }

  global.GTStore = {
    load, save, seedDemo, reset, toast, unlockBadge, markStageDone,
    computeGrade, computeXP, topicArt, recordPlay, setRole
  };
})(window);
