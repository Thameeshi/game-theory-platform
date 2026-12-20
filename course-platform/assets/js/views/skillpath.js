/* View: Clean Colour-Coded Weeks List (/curriculum) */
(function (global) {
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];
  let topicFilter = 'all';
  let openSet = new Set(['w1']);

  function render(root) {
    const C = global.GT_COURSE;
    const s = GTStore.load();
    const prefix = GTRouter.isHTTP ? '/' : '';

    const topics = [
      ['all', 'All'], ['1.', 'Foundations'], ['2.', 'Equilibrium'],
      ['3.', 'Cooperation'], ['4.', 'Sequential'], ['5.', 'Business & IT']
    ];
    const shown = C.weeks.filter(w => {
      if (s.publishedWeeks && s.publishedWeeks[w.id] === false && s.role === 'student') return false;
      return topicFilter === 'all' || w.majorTopic.startsWith(topicFilter);
    });

    root.innerHTML = `
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.55rem;">8-Week Path</h2><p>Tap any week to see its 5 colour-coded steps.</p></div>
        <div class="flex gap-1">
          <button class="btn btn-outline btn-sm" id="expAllBtn">Expand All</button>
          <button class="btn btn-outline btn-sm" id="colAllBtn">Collapse</button>
        </div>
      </div>

      <div class="filter-row">
        ${topics.map(([k, lbl]) => `<button class="fpill ${topicFilter===k?'active':''}" data-tf="${k}">${lbl}</button>`).join('')}
      </div>

      <div>
        ${shown.map(w => {
          const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
          const pct = Math.round((wd / 5) * 100);
          const isOpen = openSet.has(w.id);
          const gHref = GTRouter.isHTTP ? '/games/' + w.game.url.split('/').pop().replace('.html','') : w.game.url;
          const lHref = GTRouter.isHTTP ? '/labs/' + w.tool.url.split('/').pop().replace('.html','') : w.tool.url;

          return `
            <div class="curr-card ${isOpen?'open':''}">
              <button class="curr-head" data-toggle="${w.id}">
                <img class="curr-thumb" src="${prefix}${GTStore.topicArt(w.num)}" alt="Week ${w.num}">
                <div class="curr-meta">
                  <div class="flex gap-1 items-center flex-wrap">
                    <span class="chip ${wd===5?'chip-green':'chip-teal'}">${wd===5 ? '✓ Done' : 'Week ' + w.num}</span>
                    <span class="chip">${w.totalMinutes} min</span>
                  </div>
                  <h3>${GTGame.esc(w.title)}</h3>
                  <div class="flex items-center gap-1" style="max-width:220px;">
                    <div class="pbar" style="flex:1;"><i style="width:${pct}%"></i></div>
                    <span class="small muted">${wd}/5</span>
                  </div>
                </div>
                <span class="curr-chev">▾</span>
              </button>

              <div class="curr-body">
                <div class="curr-flow">
                  <a class="step-tile cc-play" href="${gHref}">
                    <strong>🎮 Play ${s.completedStages[w.id+':play']?'✓':''}</strong>
                    <span>Game</span>
                  </a>
                  <button class="step-tile cc-reflect" data-go="/lessons/${w.num}">
                    <strong>💭 Reflect ${s.completedStages[w.id+':reflect']?'✓':''}</strong>
                    <span>${w.journal ? 'Journal' : 'Think'}</span>
                  </button>
                  <a class="step-tile cc-learn" href="${prefix}${w.pdf}" target="_blank">
                    <strong>📘 Learn ${s.completedStages[w.id+':learn']?'✓':''}</strong>
                    <span>Notes PDF</span>
                  </a>
                  <a class="step-tile cc-practice" href="${lHref}">
                    <strong>🧪 Practice ${s.completedStages[w.id+':practice']?'✓':''}</strong>
                    <span>Lab &amp; Quiz</span>
                  </a>
                  <button class="step-tile cc-discuss" data-go="/lessons/${w.num}">
                    <strong>💬 Discuss ${s.completedStages[w.id+':discuss']?'✓':''}</strong>
                    <span>Forum</span>
                  </button>
                </div>
                <button class="btn btn-primary btn-sm" data-go="/lessons/${w.num}">Open Week ${w.num} →</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    `;

    root.querySelectorAll('[data-tf]').forEach(b => b.addEventListener('click', () => { topicFilter = b.getAttribute('data-tf'); render(root); }));
    root.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-toggle');
      openSet.has(id) ? openSet.delete(id) : openSet.add(id);
      render(root);
    }));
    root.querySelector('#expAllBtn').addEventListener('click', () => { shown.forEach(w => openSet.add(w.id)); render(root); });
    root.querySelector('#colAllBtn').addEventListener('click', () => { openSet.clear(); render(root); });
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.curriculum = render;
})(window);
