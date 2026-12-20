/* LocalStorage State Manager + Demo Mode Seeder + Moodle postMessage bridge */
(function (global) {
  const KEY = 'gt_course_state_v1';

  const DEFAULT_STATE = {
    demoMode: false,
    studentName: 'Student Learner',
    completedStages: {},   // { "w1:play": true, ... }
    quizScores: {},        // { "q1": { best: 4, total: 5, attempts: 1, history: [4] } }
    journals: {},          // { "j1": { text: "", submitted: false, score: null } }
    forums: {},            // { "w1": [ { author, role, text, ts } ] }
    wiki: { groupName: 'Group 01', strategyName: '', body: '', updatedAt: null },
    capstone: { scenario: 'pricing', text: '', submitted: false, peerChecked: false, score: null },
    survey: { submitted: false, ratings: {}, comment: '' },
    polls: {},             // { "w1_char": "Strategist" }
    badges: {},            // { "b_w1": "2026-12-20" }
    gameStats: {},         // { "coin_race_beat_ai": true, ... }
    gallery: [
      { author: 'Nadeesha K.', title: 'WhatsApp vs Telegram', text: 'Everyone stays on WhatsApp because switching alone means missing class notices — classic two-equilibrium lock-in.' },
      { author: 'Tharindu M.', title: 'Driving Side', text: 'Left side in Sri Lanka is a pure coordination equilibrium: nobody gains by switching alone!' }
    ]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return Object.assign(clone(DEFAULT_STATE), parsed);
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    return state;
  }

  function toast(msg) {
    let root = document.getElementById('toast-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'toast-root';
      document.body.appendChild(root);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => { el.remove(); }, 3200);
  }

  function unlockBadge(id, label) {
    const s = load();
    if (!s.badges[id]) {
      s.badges[id] = new Date().toISOString().slice(0, 10);
      save(s);
      toast('Badge unlocked: ' + (label || id));
    }
  }

  function markStageDone(weekId, stageKey) {
    const s = load();
    s.completedStages[weekId + ':' + stageKey] = true;
    save(s);
    const badgeMap = {
      w1: ['b_w1', 'First Move'],
      w2: ['b_w2', 'Equilibrium Hunter'],
      w3: ['b_w3', 'Unpredictable'],
      w4: ['b_w4', 'Midway Strategist'],
      w5: ['b_w5', 'Tournament Tactician'],
      w6: ['b_w6', 'Tree Thinker'],
      w7: ['b_w7', 'Master Negotiator'],
      w8: ['b_w8', 'Game Theory Finisher']
    };
    const core = ['play', 'reflect', 'learn', 'practice', 'discuss'];
    if (core.every(k => s.completedStages[weekId + ':' + k]) && badgeMap[weekId]) {
      unlockBadge(badgeMap[weekId][0], badgeMap[weekId][1]);
    }
    return s;
  }

  function seedDemo() {
    const s = clone(DEFAULT_STATE);
    s.demoMode = true;
    s.studentName = 'Demo Student (225199Z)';
    ['w1','w2','w3','w4','w5','w6'].forEach(w => {
      ['welcome','diagnostic','recap','play','reflect','learn','practice','journal','midtest','group','discuss'].forEach(k => {
        s.completedStages[w + ':' + k] = true;
      });
    });
    s.completedStages['w7:play'] = true;
    s.completedStages['w7:reflect'] = true;
    s.quizScores = {
      pretest: { best: 4, total: 10, attempts: 1, history: [4] },
      w2_recap: { best: 5, total: 5, attempts: 1, history: [5] },
      q1: { best: 5, total: 5, attempts: 2, history: [3, 5] },
      q2: { best: 5, total: 6, attempts: 1, history: [5] },
      q3: { best: 4, total: 5, attempts: 1, history: [4] },
      midtest: { best: 12, total: 15, attempts: 1, history: [12] },
      q4: { best: 5, total: 6, attempts: 2, history: [4, 5] },
      q5: { best: 5, total: 6, attempts: 1, history: [5] }
    };
    s.journals = {
      j1: {
        submitted: true,
        score: 82,
        text: 'Penalty Shootout changed how I think about predictable habits. When I kicked left three times in a row, the adaptive goalkeeper immediately dived left. In IT security, fixed firewall check schedules or reused tokens create the exact same vulnerability—randomising our defence forces the attacker to guess.'
      },
      j2: {
        submitted: true,
        score: 86,
        text: 'In our last group sprint I warned a teammate I would drop their feature if they missed Friday. Because we needed that feature for Monday’s demo, everyone knew my threat was not credible—just like an incumbent threatening a price war that also hurts them. Next time I will set smaller earlier milestones backed by a realistic fallback.'
      }
    };
    s.wiki = {
      groupName: 'Group 01',
      strategyName: 'Forgiving-TFT Shield',
      body: 'Our strategy cooperates on round 1, copies the partner’s previous move, and forgives one isolated defection after two mutual cooperations. Against Always Defect it capped losses quickly; against Tit-for-Tat and Grudger it captured steady mutual 5-point rounds across the tournament.',
      updatedAt: '2026-12-18'
    };
    s.forums = {
      w1: [
        { author: 'Kavindi P.', role: 'Student', text: 'Choosing which seat to take before a crowded lab is a game—I want power sockets without sitting too close to the front!', ts: '2026-12-09' },
        { author: 'Demo Student', role: 'Student', text: 'Agree! Adding hostel Wi-Fi bandwidth at night: everyone downloading HD hurts everyone else.', ts: '2026-12-10' }
      ],
      w4: [
        { author: 'Rohan S.', role: 'Student', text: 'Group assignments are classic PD. Clear peer-rated milestones act as a payoff changer.', ts: '2026-12-14' }
      ]
    };
    s.badges = {
      b_w1: '2026-12-09', b_w2: '2026-12-11', b_w3: '2026-12-12',
      b_w4: '2026-12-14', b_w5: '2026-12-16', b_w6: '2026-12-18'
    };
    s.polls = { w1_char: 'The Strategist (thinks 2 steps ahead)', w5_name: 'Forgiving-TFT Shield' };
    save(s);
    return s;
  }

  function reset() {
    localStorage.removeItem(KEY);
    return clone(DEFAULT_STATE);
  }

  function computeGrade(state) {
    const q = state.quizScores;
    const quizKeys = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];
    let quizSum = 0;
    let quizDone = 0;
    quizKeys.forEach(k => {
      if (q[k] && q[k].total > 0) {
        quizSum += q[k].best / q[k].total;
        quizDone++;
      }
    });
    const quizzesPct = (quizSum / 6) * 20;

    const j1 = state.journals.j1 && state.journals.j1.submitted ? (state.journals.j1.score != null ? state.journals.j1.score / 100 : 0.8) : 0;
    const j2 = state.journals.j2 && state.journals.j2.submitted ? (state.journals.j2.score != null ? state.journals.j2.score / 100 : 0.8) : 0;
    const journalsPct = ((j1 + j2) / 2) * 15;

    const forumWeeks = Object.keys(state.forums || {}).filter(w => (state.forums[w] || []).length > 0).length;
    const forumPct = (Math.min(8, forumWeeks) / 8) * 10;

    const midPct = q.midtest && q.midtest.total > 0 ? (q.midtest.best / q.midtest.total) * 10 : 0;

    const wikiPct = state.wiki && state.wiki.body && state.wiki.body.trim().length > 20 ? 12.75 : 0; // 85% placeholder until graded

    const capPct = state.capstone && state.capstone.submitted ? (state.capstone.score != null ? (state.capstone.score / 100) * 30 : 25.5) : 0;

    return {
      quizzes: round2(quizzesPct),
      journals: round2(journalsPct),
      forums: round2(forumPct),
      midtest: round2(midPct),
      wiki: round2(wikiPct),
      capstone: round2(capPct),
      total: round2(quizzesPct + journalsPct + forumPct + midPct + wikiPct + capPct),
      quizDone: quizDone
    };
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  // Listen for completion messages from embedded HTML5 games
  global.addEventListener('message', function (ev) {
    if (!ev.data || ev.data.type !== 'gt-game-event') return;
    if (ev.data.badgeId) unlockBadge(ev.data.badgeId, ev.data.badgeLabel);
    if (ev.data.statKey) {
      const s = load();
      s.gameStats[ev.data.statKey] = ev.data.statVal;
      save(s);
    }
    if (ev.data.completeStage && ev.data.weekId) {
      markStageDone(ev.data.weekId, ev.data.completeStage);
      if (typeof global.onGTStateChange === 'function') global.onGTStateChange();
    }
  });

  global.GTStore = {
    load, save, seedDemo, reset, toast,
    unlockBadge, markStageDone, computeGrade
  };
})(window);
