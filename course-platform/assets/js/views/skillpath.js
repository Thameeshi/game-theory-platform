/* View: Interactive Skill Path Map (Duolingo / Brilliant inspired) */
(function (global) {
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];

  function render(root) {
    const C = global.GT_COURSE;
    const s = GTStore.load();
    let currentFound = false;

    const rows = C.weeks.map((w, idx) => {
      const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
      const done = wd === 5;
      const isCurrent = !done && !currentFound;
      if (isCurrent) currentFound = true;
      const leftSide = idx % 2 === 0;
      const cardHTML = `
        <article class="glass-card interactive path-card" data-go="#/week/${w.id}">
          <img src="${GTStore.topicArt(w.num)}" alt="Week ${w.num}">
          <div>
            <div class="tag-row mb-1">
              <span class="tag ${done?'emerald':isCurrent?'gold':'teal'}">${done ? 'Completed' : isCurrent ? 'Up Next' : 'Week ' + w.num}</span>
              <span class="tag">${w.totalMinutes} min</span>
            </div>
            <h3 style="margin:0 0 0.25rem;font-size:0.98rem;font-weight:800;">${GTGame.esc(w.title)}</h3>
            <p class="small muted" style="margin:0 0 0.4rem;">Game: <strong>${GTGame.esc(w.game.title)}</strong></p>
            <div class="mini-progress"><i style="width:${Math.round((wd/5)*100)}%"></i></div>
          </div>
        </article>`;

      return `
        <div class="path-row">
          ${leftSide ? cardHTML : '<div class="path-spacer"></div>'}
          <button class="path-node-btn ${done?'done':isCurrent?'current':''}" data-go="#/week/${w.id}" title="Open Week ${w.num}">
            ${done ? '✓' : 'W' + w.num}
          </button>
          ${leftSide ? '<div class="path-spacer"></div>' : cardHTML}
        </div>`;
    }).join('');

    root.innerHTML = `
      <div class="section-hdr" style="margin-top:0.2rem;">
        <div>
          <h2 style="font-size:1.65rem;">Interactive Learning Path</h2>
          <p>Follow the progression from Foundations (Remember/Understand) to Cybersecurity &amp; Capstone (Evaluate/Create).</p>
        </div>
        <div class="tag-row">
          <span class="tag emerald">✓ Completed</span>
          <span class="tag gold">● Active Focus</span>
          <span class="tag teal">5 Major Topics → 8 Weeks</span>
        </div>
      </div>

      <div class="glass-card mb-2" style="padding:1rem;">
        <img src="assets/svg/course-map.svg" alt="Curriculum roadmap diagram" style="border-radius:12px;">
      </div>

      <div class="path-wrap">
        <div class="path-track">
          <div class="path-spine"></div>
          ${rows}
        </div>
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.path = render;
})(window);
