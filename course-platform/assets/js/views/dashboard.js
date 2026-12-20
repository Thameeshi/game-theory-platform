/* View: Home Dashboard */
(function (global) {
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];

  function render(root) {
    const C = global.GT_COURSE;
    const s = GTStore.load();
    const xp = GTStore.computeXP(s);
    const grade = GTStore.computeGrade(s);
    const unlocked = Object.keys(s.badges || {}).length;

    let doneTotal = 0;
    let nextWeek = C.weeks[0];
    let foundNext = false;
    C.weeks.forEach(w => {
      const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
      doneTotal += wd;
      if (!foundNext && wd < 5) { nextWeek = w; foundNext = true; }
    });
    const pct = Math.round((doneTotal / 40) * 100);

    root.innerHTML = `
      <section class="hero-stage">
        <img class="hero-art" src="assets/img/hero.jpg" alt="3D isometric Game Theory strategic arena">
        <div class="hero-scrim"></div>
        <canvas class="hero-canvas" id="heroNetCanvas"></canvas>
        <div class="hero-content">
          <div class="hero-kicker"><span class="pulse-dot"></span> IS 4000 · Interactive Strategy Lab · Group 01</div>
          <h1>Master <span class="grad-text">Game Theory</span> by Playing First.</h1>
          <p>An interactive, low-bandwidth 8-week learning studio built for IT &amp; Management undergraduates. Explore 10 playable simulations, 8 visual strategy labs, and instant-feedback mastery quizzes.</p>
          <div class="hero-cta">
            <button class="btn btn-brand" data-go="#/week/${nextWeek.id}">▶ ${doneTotal > 0 ? 'Continue Week ' + nextWeek.num : 'Start Week 1'}</button>
            <button class="btn btn-gold" data-go="#/arcade">🕹 Launch Game Arcade</button>
            <button class="btn btn-glass" data-go="#/path">Explore Skill Path</button>
          </div>
        </div>
        <div class="hero-side">
          <div class="hero-ring-card">
            ${GTFx.progressRingSVG(pct, 134, 12, pct + '%')}
            <strong>Course Mastery</strong>
            <span>${doneTotal} / 40 stages · Level ${xp.level}</span>
          </div>
        </div>
      </section>

      <div class="grid g-4 mb-2">
        <div class="glass-card kpi-card">
          <div class="kpi-icon" style="background:var(--brand-soft);color:var(--brand);">⚡</div>
          <div><div class="kpi-val">${xp.total.toLocaleString()} XP</div><div class="kpi-lbl">Level ${xp.level} Strategist</div></div>
        </div>
        <div class="glass-card kpi-card">
          <div class="kpi-icon" style="background:var(--gold-soft);color:var(--gold);">🔥</div>
          <div><div class="kpi-val">${s.streak} Day${s.streak===1?'':'s'}</div><div class="kpi-lbl">Active Study Streak</div></div>
        </div>
        <div class="glass-card kpi-card">
          <div class="kpi-icon" style="background:var(--emerald-soft);color:var(--emerald);">📊</div>
          <div><div class="kpi-val">${grade.total}%</div><div class="kpi-lbl">Weighted Grade (/100%)</div></div>
        </div>
        <div class="glass-card kpi-card">
          <div class="kpi-icon" style="background:var(--indigo-soft);color:var(--indigo);">🏆</div>
          <div><div class="kpi-val">${unlocked} / ${C.badges.length}</div><div class="kpi-lbl">Trophies Unlocked</div></div>
        </div>
      </div>

      <div class="section-hdr">
        <div><h2>Featured Playable Simulations</h2><p>Jump straight into an interactive challenge — runs 100% offline.</p></div>
        <button class="btn btn-surface btn-sm" data-go="#/arcade">View All 18 →</button>
      </div>
      <div class="grid g-3 mb-2">
        ${[
          { title: 'Tit-for-Tat Tournament', sub: 'Week 5 · Repeated Games', desc: 'Design your own rule-based strategy and battle 6 iconic bots in a live round-robin tournament.', img: 'assets/img/topic3.jpg', url: 'games/w5-tit-for-tat-tournament.html', tag: 'Most Popular', time: '35m' },
          { title: 'Best-Response Matrix Lab', sub: 'Week 2 · Nash Equilibrium', desc: 'Click optimal responses across 3 levelled puzzles and watch Nash equilibrium cells ignite in real time.', img: 'assets/img/topic2.jpg', url: 'tools/w2-best-response-matrix.html', tag: 'Signature Tool', time: '30m' },
          { title: 'Guard the Servers', sub: 'Week 8 · Cybersecurity', desc: 'Protect 3 valued servers against an adaptive attacker AI — then swap roles and try breaching your own defence!', img: 'assets/img/topic5.jpg', url: 'games/w8-guard-the-servers.html', tag: 'Role Swap', time: '20m' }
        ].map(f => `
          <article class="glass-card interactive media-card" data-launch="${f.url}" data-title="${GTGame.esc(f.title)}">
            <div class="media-thumb">
              <img src="${f.img}" alt="${GTGame.esc(f.title)}">
              <div class="overlay-grad"></div>
              <span class="media-badge gold">${f.tag}</span>
              <span class="media-duration">⏱ ${f.time}</span>
            </div>
            <div class="media-body">
              <span class="small muted" style="font-weight:700;">${f.sub}</span>
              <h3>${GTGame.esc(f.title)}</h3>
              <p>${GTGame.esc(f.desc)}</p>
              <div class="tag-row"><span class="tag teal">Play Now ↗</span></div>
            </div>
          </article>
        `).join('')}
      </div>

      <div class="section-hdr">
        <div><h2>8-Week Learning Modules</h2><p>Every week blends Play → Reflect → Learn → Practice → Discuss.</p></div>
        <button class="btn btn-surface btn-sm" data-go="#/path">Visual Skill Path →</button>
      </div>
      <div class="grid g-4">
        ${C.weeks.map(w => {
          const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
          const wp = Math.round((wd / 5) * 100);
          return `
            <article class="glass-card interactive media-card" data-go="#/week/${w.id}">
              <div class="media-thumb">
                <img src="${GTStore.topicArt(w.num)}" alt="Week ${w.num} cover">
                <div class="overlay-grad"></div>
                <span class="media-badge ${wd===5?'done':''}">${wd===5 ? '✓ Mastered' : 'Week ' + w.num}</span>
                <span class="media-duration">${w.totalMinutes} min</span>
              </div>
              <div class="media-body">
                <h3>${GTGame.esc(w.title)}</h3>
                <p>${GTGame.esc(w.game.title)}</p>
                <div class="mini-progress"><i style="width:${wp}%"></i></div>
                <div class="flex justify-between small muted"><span>${wd}/5 stages</span><span>CLOs ${w.clos.join(',')}</span></div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    GTFx.mountHeroGraph(document.getElementById('heroNetCanvas'));
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.dashboard = render;
})(window);
