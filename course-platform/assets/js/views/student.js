/* Views: Clean Student Screens (Home, Weeks, Games, Labs, Notes, My Progress) */
(function (g) {
  function studentHome(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const p = S.progressOf(user.username);
    const comp = S.completion(p);
    const grade = S.computeGrade(user.username);
    const badgesCount = Object.keys(p.badges || {}).length;
    const totalBadges = (g.GT_COURSE.badges || []).length;
    const nextW = weeks.find(w => S.weekDone(p, w.id) < 5) || weeks[0];
    const nextDone = nextW ? S.weekDone(p, nextW.id) : 0;
    const notice = (S.load().announcements || [])[0];
    const firstName = user.name.split(' ')[0];

    root.innerHTML = `
      <div class="hello">
        <h1>Hi ${U.esc(firstName)} 👋</h1>
        <p class="lead">${comp.done === 0 ? 'Ready to start? Jump into Week 1 below.' : 'Pick up right where you left off.'}</p>
      </div>

      ${nextW ? `
        <section class="next-card">
          <img src="${U.prefix()}${S.topicArt(nextW.num)}" alt="Week ${nextW.num}">
          <div class="next-body">
            <span class="eyebrow">${nextDone === 0 && comp.done === 0 ? 'Start Here · Week ' + nextW.num : 'Up Next · Week ' + nextW.num}</span>
            <h2>${U.esc(nextW.title)}</h2>
            <div class="step-strip">
              ${U.STEPS.map(st => {
                const on = !!p.completedStages[nextW.id + ':' + st.key];
                return `<span class="step-pill ${on ? 'on' : ''}" style="--sc:${st.color};--ss:${st.soft}">${st.emoji} ${st.label}${on ? ' ✓' : ''}</span>`;
              }).join('')}
            </div>
            <button class="btn btn-lg" data-go="/lessons/${nextW.num}">
              ${U.icon('play', 18)} ${nextDone > 0 ? 'Continue Week ' + nextW.num : 'Start Week ' + nextW.num}
            </button>
          </div>
        </section>` : U.empty('📚', 'No weeks published yet', 'Check back soon!')}

      <div class="kpi-row">
        <div class="kpi kpi-click" data-go="/progress">
          ${U.ring(comp.pct, 74, 8, '#4f46e5', comp.pct + '%')}
          <div><b>${comp.done} / 40 steps</b><span>Course progress</span></div>
        </div>
        <div class="kpi kpi-click" data-go="/progress">
          <div class="kpi-icon" style="background:#fef3c7;color:#b45309">🏆</div>
          <div><b>${badgesCount} / ${totalBadges}</b><span>Badges earned</span></div>
        </div>
        <div class="kpi kpi-click" data-go="/progress">
          <div class="kpi-icon" style="background:#ecfdf5;color:#059669">📊</div>
          <div><b>${grade.total}%</b><span>Current grade</span></div>
        </div>
      </div>

      ${notice ? `
        <div class="notice">
          ${U.icon('megaphone', 24)}
          <div><b>${U.esc(notice.title)}</b><span>${U.esc(notice.body)}</span></div>
          <small>${U.esc(notice.ts)}</small>
        </div>` : ''}

      <div class="sec-head">
        <h3>All Weeks</h3>
        <button class="link-btn" data-go="/weeks">See full list →</button>
      </div>
      <div class="week-tiles">
        ${weeks.map(w => {
          const wd = S.weekDone(p, w.id);
          const isDone = wd === 5;
          const isCur = nextW && w.id === nextW.id && !isDone;
          return `<button class="week-tile ${isDone ? 'done' : isCur ? 'current' : ''}" data-go="/lessons/${w.num}">
            <span class="wt-num">${isDone ? '✓' : w.num}</span>
            <span class="wt-title">${U.esc(w.title)}</span>
            ${U.stepDots(p, w.id)}
          </button>`;
        }).join('')}
      </div>`;
  }

  function weeksView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const p = S.progressOf(user.username);
    const isStudent = user.role === 'student';

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Course Weeks</h1>
          <p class="lead">Every week follows the same 5 colour-coded steps.</p>
        </div>
      </div>

      <div class="legend">
        ${U.STEPS.map(st => `<span class="legend-item"><i style="background:${st.color}"></i>${st.emoji} ${st.label}</span>`).join('')}
      </div>

      <div class="week-list">
        ${weeks.map(w => {
          const wd = S.weekDone(p, w.id);
          const pub = S.load().publishedWeeks[w.id] !== false;
          return `<button class="week-row" data-go="/lessons/${w.num}">
            <img src="${U.prefix()}${S.topicArt(w.num)}" alt="Week ${w.num}">
            <div class="wr-main">
              <span class="wr-week">Week ${w.num}</span>
              <b>${U.esc(w.title)}</b>
              ${isStudent ? U.stepDots(p, w.id) : `<span class="muted">${U.esc(w.game.title)}</span>`}
            </div>
            ${!pub
              ? '<span class="chip chip-amber">Hidden</span>'
              : isStudent
                ? `<span class="chip ${wd === 5 ? 'chip-green' : wd > 0 ? 'chip-blue' : 'chip-gray'}">${wd === 5 ? 'Done ✓' : wd + ' / 5'}</span>`
                : `<span class="chip chip-gray">${w.totalMinutes} min</span>`}
            ${U.icon('arrow', 22)}
          </button>`;
        }).join('')}
      </div>`;
  }

  function gamesView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const cards = [];
    weeks.forEach(w => {
      cards.push({ week: w.num, title: w.game.title, desc: U.short(w.game.desc, 78), href: U.gameHref(w.game.url), img: S.topicArt(w.num) });
      if (w.secondaryGame) {
        cards.push({ week: w.num, title: w.secondaryGame.title, desc: U.short(w.secondaryGame.desc, 78), href: U.gameHref(w.secondaryGame.url), img: S.topicArt(w.num) });
      }
    });

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Playable Games</h1>
          <p class="lead">Learn strategic thinking hands-on. Click any game to play.</p>
        </div>
        <span class="chip chip-amber">🎮 ${cards.length} Games</span>
      </div>

      <div class="media-grid">
        ${cards.map(c => `
          <a class="media" href="${c.href}">
            <div class="media-img">
              <img src="${U.prefix()}${c.img}" alt="${U.esc(c.title)}">
              <span class="media-tag" style="background:#f59e0b">Week ${c.week}</span>
            </div>
            <div class="media-body">
              <b>${U.esc(c.title)}</b>
              <span>${U.esc(c.desc)}</span>
              <div class="media-cta" style="color:#d97706">Play Game →</div>
            </div>
          </a>`).join('')}
      </div>`;
  }

  function labsView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Practice Labs</h1>
          <p class="lead">Interactive visual exercises to test each week’s idea.</p>
        </div>
        <span class="chip chip-green">🧪 ${weeks.length} Labs</span>
      </div>

      <div class="media-grid">
        ${weeks.map(w => `
          <a class="media" href="${U.labHref(w.tool.url)}">
            <div class="media-img">
              <img src="${U.prefix()}${S.topicArt(w.num)}" alt="${U.esc(w.tool.title)}">
              <span class="media-tag" style="background:#14b8a6">Week ${w.num}</span>
            </div>
            <div class="media-body">
              <b>${U.esc(w.tool.title)}</b>
              <span>${U.esc(U.short(w.tool.desc, 78))}</span>
              <div class="media-cta" style="color:#0d9488">Open Lab →</div>
            </div>
          </a>`).join('')}
      </div>`;
  }

  function notesView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const items = [
      { title: 'Course Syllabus', sub: 'Overview & grading weights', url: 'resources/Course_Syllabus_and_Assessment_Plan.pdf' },
      ...weeks.map(w => ({ title: 'Week ' + w.num + ' · ' + w.title, sub: 'Summary & examples', url: w.pdf })),
      { title: 'Marking Rubrics', sub: 'How written work is graded', url: 'resources/SOLO_Marking_Rubrics_and_Survey.pdf' }
    ];

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Study Notes (PDF)</h1>
          <p class="lead">Lightweight guides you can read offline anytime.</p>
        </div>
        <span class="chip chip-blue">📘 ${items.length} PDFs</span>
      </div>

      <div class="note-list">
        ${items.map(it => `
          <div class="note-row">
            <div class="note-ic" style="background:#eff6ff;color:#2563eb">${U.icon('file', 24)}</div>
            <div><b>${U.esc(it.title)}</b><span>${U.esc(it.sub)}</span></div>
            <a class="btn btn-sm btn-ghost" href="${U.prefix()}${it.url}" target="_blank">${U.icon('download', 16)} Open</a>
          </div>`).join('')}
      </div>`;
  }

  function progressView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const p = S.progressOf(user.username);
    const comp = S.completion(p);
    const grade = S.computeGrade(user.username);
    const badges = g.GT_COURSE.badges || [];
    const earned = Object.keys(p.badges || {}).length;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>My Progress</h1>
          <p class="lead">Your overall score, written work and badges.</p>
        </div>
      </div>

      <div class="prog-top">
        <div class="card prog-ring">
          ${U.ring(Math.round(grade.total), 160, 14, '#4f46e5', grade.total + '%', 'Overall grade')}
          <p class="muted" style="margin:0">${comp.done} of 40 lesson steps done</p>
        </div>
        <div class="card">
          <div class="card-head"><h3>Grade Breakdown</h3><span class="chip chip-blue">Out of 100%</span></div>
          ${grade.parts.map(pt => {
            const pct = Math.min(100, Math.round((pt.val / pt.max) * 100));
            return `<div class="bar-row">
              <header><span>${pt.label}</span><span>${pt.val}% / ${pt.max}%</span></header>
              <div class="bar"><i style="width:${pct}%;background:${pt.color}"></i></div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card mt work-list">
        <div class="card-head"><h3>Written Work</h3></div>
        ${S.WORK.map(([key, label]) => {
          const it = S.workItem(p, key);
          const chip = !it || !it.submitted
            ? '<span class="chip chip-gray">Not submitted</span>'
            : typeof it.score === 'number'
              ? `<span class="chip chip-green">Graded: ${it.score}/100</span>`
              : '<span class="chip chip-amber">Waiting for grade</span>';
          const wk = key === 'j1' ? 3 : key === 'wiki' ? 5 : key === 'j2' ? 6 : 8;
          return `<div class="li">
            <div class="li-main"><b>${label}</b><span>Week ${wk}</span></div>
            ${chip}
            <button class="btn btn-sm btn-ghost" data-go="/lessons/${wk}">Open</button>
          </div>`;
        }).join('')}
      </div>

      <div class="sec-head">
        <h3>Badges (${earned} / ${badges.length})</h3>
      </div>
      <div class="badge-grid">
        ${badges.map(b => {
          const dt = (p.badges || {})[b.id];
          return `<div class="badge ${dt ? '' : 'locked'}">
            <div class="badge-ic">${b.icon}</div>
            <div><b>${U.esc(b.title)}</b><span>${dt ? 'Earned ' + dt : U.short(b.criteria, 48)}</span></div>
          </div>`;
        }).join('')}
      </div>`;
  }

  g.GTViews = g.GTViews || {};
  g.GTViews.studentHome = studentHome;
  g.GTViews.weeks = weeksView;
  g.GTViews.games = gamesView;
  g.GTViews.labs = labsView;
  g.GTViews.notes = notesView;
  g.GTViews.progress = progressView;
})(window);
