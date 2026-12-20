/* View: Clean 8-Week Curriculum Roadmap */
(function (global) {
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];

  function render(root) {
    const C = global.GT_COURSE;
    const s = GTStore.load();
    const prefix = GTRouter.isHTTP ? '/' : '';

    root.innerHTML = `
      <div class="breadcrumb"><button data-go="/">Home</button><span class="sep">/</span><span>Curriculum</span></div>
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.65rem;">Course Curriculum (8 Weeks)</h2><p>5 major topics sequenced from foundational intuition to real-world IT &amp; business strategy.</p></div>
        <span class="chip chip-teal">100% Assessment · 6 CLOs</span>
      </div>

      <div class="card mb-2" style="padding:1rem;">
        <img src="${prefix}assets/svg/course-map.svg" alt="8-Week course roadmap">
      </div>

      <div class="grid g-2">
        ${C.weeks.map(w => {
          const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
          return `
            <div class="card card-link" data-go="/lessons/${w.num}" style="display:flex;gap:1rem;align-items:center;">
              <img src="${prefix}${GTStore.topicArt(w.num)}" alt="Week ${w.num}" style="width:118px;height:86px;object-fit:cover;border-radius:10px;flex-shrink:0;">
              <div style="flex:1;min-width:0;">
                <div class="flex gap-1 items-center flex-wrap mb-1">
                  <span class="chip ${wd===5?'chip-green':'chip-teal'}">${wd===5 ? '✓ Complete' : 'Week ' + w.num}</span>
                  <span class="chip">${w.totalMinutes} min</span>
                  <span class="chip">CLOs ${w.clos.join(', ')}</span>
                </div>
                <h3 style="margin:0 0 0.2rem;font-size:1.03rem;color:var(--navy);">${GTGame.esc(w.title)}</h3>
                <p class="small muted" style="margin:0 0 0.45rem;">Game: <strong>${GTGame.esc(w.game.title)}</strong></p>
                <div class="pbar"><i style="width:${Math.round((wd/5)*100)}%"></i></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.curriculum = render;
})(window);
