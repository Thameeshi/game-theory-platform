/* View: Simple, Visual, Zero-Confusion Home Screen */
(function (global) {
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];

  function render(root) {
    const C = global.GT_COURSE;
    const s = GTStore.load();
    const prefix = GTRouter.isHTTP ? '/' : '';

    let done = 0, nextW = C.weeks[0], found = false;
    C.weeks.forEach(w => {
      if (s.publishedWeeks && s.publishedWeeks[w.id] === false && s.role === 'student') return;
      const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
      done += wd;
      if (!found && wd < 5) { nextW = w; found = true; }
    });
    const pct = Math.round((done / 40) * 100);
    const latest = (s.announcements || [])[0];

    root.innerHTML = `
      <!-- Clear First-Time Action Hero -->
      <section class="hero" style="padding:1.85rem 2rem;margin-bottom:1.25rem;">
        <div>
          <span class="hero-eyebrow">${done === 0 ? 'Start Here' : pct + '% Complete'}</span>
          <h1 style="margin-bottom:0.5rem;">${done === 0 ? 'Play Week 1 to start.' : 'Continue Week ' + nextW.num + '.'}</h1>
          <p style="margin-bottom:1.25rem;font-size:1rem;">${GTGame.esc(nextW.title)} · <strong>${GTGame.esc(nextW.game.title)}</strong></p>
          <div class="flex flex-wrap gap-1">
            <button class="btn btn-primary" data-go="/lessons/${nextW.num}">
              ${done === 0 ? '▶ Start Week 1' : '▶ Continue Week ' + nextW.num}
            </button>
            <button class="btn btn-outline" data-go="/arcade">All Games</button>
          </div>
          ${done > 0 ? `<div class="pbar mt-2" style="max-width:300px;"><i style="width:${pct}%"></i></div>` : ''}
        </div>
        <div class="hero-img">
          <img src="${prefix}assets/img/hero.jpg" alt="Game Theory">
        </div>
      </section>

      ${latest ? `
        <div style="background:var(--blue-soft);border:1px solid #bfdbfe;border-radius:12px;padding:0.75rem 1rem;margin-bottom:1.25rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <span class="small" style="color:#1e3a8a;"><strong>Notice:</strong> ${GTGame.esc(latest.title)} — ${GTGame.esc(latest.body)}</span>
          <span class="chip chip-blue">${latest.ts}</span>
        </div>` : ''}

      <!-- 4 Colour-Coded Quick Tiles -->
      <div class="quick-tiles">
        <button class="qtile cc-play" data-go="/arcade">
          <div class="qi">🎮</div>
          <div><strong>Games</strong><span>10 interactive</span></div>
        </button>
        <button class="qtile cc-practice" data-go="/labs">
          <div class="qi">🧪</div>
          <div><strong>Labs</strong><span>8 exercises</span></div>
        </button>
        <button class="qtile cc-learn" data-go="/resources">
          <div class="qi">📄</div>
          <div><strong>Notes</strong><span>10 PDFs</span></div>
        </button>
        <button class="qtile cc-discuss" data-go="/progress">
          <div class="qi">🏆</div>
          <div><strong>Progress</strong><span>${pct}% done</span></div>
        </button>
      </div>

      <!-- Clean 8-Week Grid -->
      <div class="section-head" style="margin-top:0.5rem;">
        <h2>Your 8 Weeks</h2>
        <button class="btn btn-outline btn-sm" data-go="/curriculum">Full View →</button>
      </div>
      <div class="grid g-4">
        ${C.weeks.map(w => {
          const isHidden = s.publishedWeeks && s.publishedWeeks[w.id] === false;
          if (isHidden && s.role === 'student') return '';
          const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
          return `
            <div class="card card-link cover-card" data-go="/lessons/${w.num}">
              <div class="cover-img">
                <img src="${prefix}${GTStore.topicArt(w.num)}" alt="Week ${w.num}">
                <span class="cover-pill ${wd===5?'done':''}">${isHidden ? 'Draft' : wd===5 ? '✓ Done' : 'W' + w.num}</span>
              </div>
              <div class="cover-body" style="padding:0.9rem;">
                <h3 style="font-size:0.95rem;">${GTGame.esc(w.title)}</h3>
                <div class="pbar"><i style="width:${Math.round((wd/5)*100)}%"></i></div>
              </div>
            </div>`;
        }).join('')}
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.home = render;
})(window);
