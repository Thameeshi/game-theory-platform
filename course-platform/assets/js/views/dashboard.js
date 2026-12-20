/* View: Clean Home Page with Clear 3-Step Platform Flow */
(function (global) {
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];

  function render(root) {
    const C = global.GT_COURSE;
    const s = GTStore.load();
    const prefix = GTRouter.isHTTP ? '/' : '';
    let done = 0, nextW = C.weeks[0], found = false;
    C.weeks.forEach(w => {
      const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
      done += wd;
      if (!found && wd < 5) { nextW = w; found = true; }
    });
    const pct = Math.round((done / 40) * 100);

    root.innerHTML = `
      <section class="hero">
        <div>
          <span class="hero-eyebrow">IS 4000 · Interactive Game Theory Course</span>
          <h1>Learn strategic thinking by playing real games.</h1>
          <p>An 8-week, beginner-friendly online course designed for IT &amp; Management undergraduates. No heavy maths first — play the scenario, see why it happens, then master the concept.</p>
          <div class="flex flex-wrap gap-1">
            <button class="btn btn-primary" data-go="/lessons/${nextW.num}">
              ${done > 0 ? 'Continue Week ' + nextW.num + ' →' : 'Start Week 1 →'}
            </button>
            <button class="btn btn-outline" data-go="/arcade">Play Game Arcade</button>
          </div>
          ${done > 0 ? `
            <div style="margin-top:1.15rem;max-width:340px;">
              <div class="flex justify-between small" style="font-weight:700;margin-bottom:0.3rem;">
                <span>Your course progress</span><span>${pct}% (${done}/40)</span>
              </div>
              <div class="pbar"><i style="width:${pct}%"></i></div>
            </div>` : ''}
        </div>
        <div class="hero-img">
          <img src="${prefix}assets/img/hero.jpg" alt="Game theory interactive board illustration">
        </div>
      </section>

      <div class="steps-grid">
        <div class="step-card">
          <div class="step-num">1</div>
          <div><h3>Play a short game</h3><p>Jump straight into an interactive challenge against smart AI bots — takes 5–10 minutes.</p></div>
        </div>
        <div class="step-card">
          <div class="step-num">2</div>
          <div><h3>Understand the idea</h3><p>Read a crisp visual summary, reflect on your choices, and download offline PDF notes.</p></div>
        </div>
        <div class="step-card">
          <div class="step-num">3</div>
          <div><h3>Practice &amp; track mastery</h3><p>Solve interactive labs, take instant-feedback quizzes, and earn badges up to Week 8.</p></div>
        </div>
      </div>

      <div class="section-head">
        <div><h2>Jump Into a Popular Game</h2><p>Every game has crisp graphics, instant feedback, and a clear back button.</p></div>
        <button class="btn btn-outline btn-sm" data-go="/arcade">See all 10 games →</button>
      </div>
      <div class="grid g-3 mb-2">
        ${[
          { num: 3, slug: 'w3-penalty-shootout', title: 'Penalty Shootout', desc: 'Kick past an adaptive AI goalkeeper on a live animated pitch.', img: 'topic2.jpg', tag: 'Arcade Favorite' },
          { num: 6, slug: 'w6-coin-race', title: 'The Coin Race', desc: 'Take 1 or 2 golden coins — can you beat the backward-induction AI?', img: 'topic4.jpg', tag: 'Puzzle' },
          { num: 8, slug: 'w8-guard-the-servers', title: 'Guard the Servers', desc: 'Defend 3 valued servers against an adaptive hacker — then swap roles!', img: 'topic5.jpg', tag: 'Cybersecurity' }
        ].map(g => `
          <a class="card card-link cover-card" href="${GTRouter.isHTTP ? '/games/' + g.slug : 'games/' + g.slug + '.html'}" style="color:inherit;text-decoration:none;">
            <div class="cover-img">
              <img src="${prefix}assets/img/${g.img}" alt="${g.title}">
              <span class="cover-pill">${g.tag}</span>
            </div>
            <div class="cover-body">
              <h3>${g.title}</h3>
              <p>${g.desc}</p>
              <span class="chip chip-teal" style="width:fit-content;">Play Game →</span>
            </div>
          </a>
        `).join('')}
      </div>

      <div class="section-head">
        <div><h2>8-Week Course Curriculum</h2><p>Structured progression from basic strategy to business, auctions &amp; cybersecurity.</p></div>
        <button class="btn btn-outline btn-sm" data-go="/curriculum">Full roadmap →</button>
      </div>
      <div class="grid g-4">
        ${C.weeks.map(w => {
          const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
          return `
            <div class="card card-link cover-card" data-go="/lessons/${w.num}">
              <div class="cover-img">
                <img src="${prefix}${GTStore.topicArt(w.num)}" alt="Week ${w.num}">
                <span class="cover-pill ${wd===5?'done':''}">${wd===5 ? '✓ Done' : 'Week ' + w.num}</span>
              </div>
              <div class="cover-body">
                <h3>${GTGame.esc(w.title)}</h3>
                <p>${GTGame.esc(w.game.title)}</p>
                <div class="pbar"><i style="width:${Math.round((wd/5)*100)}%"></i></div>
                <div class="flex justify-between small muted"><span>${wd}/5 steps</span><span>${w.totalMinutes} min</span></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.home = render;
})(window);
