/* View: Interactive Curriculum Accordion with Topic Filters & 5-Step Flow */
(function (global) {
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];
  let topicFilter = 'all';
  let openSet = new Set(['w1']);

  function render(root) {
    const C = global.GT_COURSE;
    const s = GTStore.load();
    const prefix = GTRouter.isHTTP ? '/' : '';

    const topics = [
      ['all', 'All Topics (8W)'],
      ['1.', '1. Foundations'],
      ['2.', '2. Dominance & Nash'],
      ['3.', '3. PD & Repeated'],
      ['4.', '4. Sequential'],
      ['5.', '5. Business & IT']
    ];

    const shown = C.weeks.filter(w => topicFilter === 'all' || w.majorTopic.startsWith(topicFilter));

    root.innerHTML = `
      <div class="breadcrumb"><button data-go="/">Home</button><span class="sep">/</span><span>Curriculum</span></div>

      <div class="section-head" style="margin-top:0;">
        <div>
          <h2 style="font-size:1.6rem;">Interactive Course Curriculum</h2>
          <p>Click any week to expand its 5-step flow (<strong>Play → Reflect → Learn → Practice → Discuss</strong>) and jump straight in.</p>
        </div>
        <div class="flex gap-1">
          <button class="btn btn-outline btn-sm" id="expAllBtn">Expand All</button>
          <button class="btn btn-outline btn-sm" id="colAllBtn">Collapse All</button>
        </div>
      </div>

      <div class="filter-row">
        ${topics.map(([k, lbl]) => `<button class="fpill ${topicFilter===k?'active':''}" data-tf="${k}">${lbl}</button>`).join('')}
      </div>

      <div id="currList">
        ${shown.map(w => {
          const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
          const pct = Math.round((wd / 5) * 100);
          const isOpen = openSet.has(w.id);
          const gSlug = w.game.url.split('/').pop().replace('.html', '');
          const lSlug = w.tool.url.split('/').pop().replace('.html', '');
          const gHref = GTRouter.isHTTP ? '/games/' + gSlug : w.game.url;
          const lHref = GTRouter.isHTTP ? '/labs/' + lSlug : w.tool.url;

          return `
            <div class="curr-card ${isOpen?'open':''}" data-wc="${w.id}">
              <button class="curr-head" data-toggle="${w.id}">
                <img class="curr-thumb" src="${prefix}${GTStore.topicArt(w.num)}" alt="Week ${w.num}">
                <div class="curr-meta">
                  <div class="flex gap-1 items-center flex-wrap">
                    <span class="chip ${wd===5?'chip-green':'chip-teal'}">${wd===5 ? '✓ Mastered' : 'Week ' + w.num}</span>
                    <span class="chip">${GTGame.esc(w.majorTopic)}</span>
                    <span class="chip">${w.totalMinutes} min</span>
                    <span class="chip chip-blue">CLOs ${w.clos.join(', ')}</span>
                  </div>
                  <h3>${GTGame.esc(w.title)}</h3>
                  <div class="flex items-center gap-1" style="max-width:260px;">
                    <div class="pbar" style="flex:1;"><i style="width:${pct}%"></i></div>
                    <span class="small muted" style="font-weight:700;">${wd}/5</span>
                  </div>
                </div>
                <span class="curr-chev">▾</span>
              </button>

              <div class="curr-body">
                <p style="margin:0;color:var(--text-2);font-size:0.92rem;"><strong>Lesson Aim:</strong> ${GTGame.esc(w.aim)}</p>
                <div class="curr-flow">
                  <a class="flow-box ${s.completedStages[w.id+':play']?'done':''}" href="${gHref}" style="text-decoration:none;">
                    <strong>1. Play ${s.completedStages[w.id+':play']?'✓':''}</strong>
                    <span>${GTGame.esc(w.game.title)}</span>
                  </a>
                  <button class="flow-box ${s.completedStages[w.id+':reflect']?'done':''}" data-go="/lessons/${w.num}">
                    <strong>2. Reflect ${s.completedStages[w.id+':reflect']?'✓':''}</strong>
                    <span>${w.journal ? 'Graded Journal' : 'Guided prompts'}</span>
                  </button>
                  <a class="flow-box ${s.completedStages[w.id+':learn']?'done':''}" href="${prefix}${w.pdf}" target="_blank" style="text-decoration:none;">
                    <strong>3. Learn ${s.completedStages[w.id+':learn']?'✓':''}</strong>
                    <span>Video + PDF notes</span>
                  </a>
                  <a class="flow-box ${s.completedStages[w.id+':practice']?'done':''}" href="${lHref}" style="text-decoration:none;">
                    <strong>4. Practice ${s.completedStages[w.id+':practice']?'✓':''}</strong>
                    <span>${GTGame.esc(w.tool.title.split(' ').slice(0,3).join(' '))}</span>
                  </a>
                  <button class="flow-box ${s.completedStages[w.id+':discuss']?'done':''}" data-go="/lessons/${w.num}">
                    <strong>5. Discuss ${s.completedStages[w.id+':discuss']?'✓':''}</strong>
                    <span>Forum &amp; Fun</span>
                  </button>
                </div>
                <div class="flex gap-1 flex-wrap">
                  <button class="btn btn-primary btn-sm" data-go="/lessons/${w.num}">Open Week ${w.num} Lesson →</button>
                  <a class="btn btn-outline btn-sm" href="${gHref}">▶ Play Game</a>
                  <a class="btn btn-outline btn-sm" href="${lHref}">✦ Open Lab</a>
                  <a class="btn btn-outline btn-sm" href="${prefix}${w.pdf}" target="_blank">📄 Download PDF</a>
                </div>
              </div>
            </div>`;
        }).join('')}
      </div>

      <div class="card mt-2">
        <h3 style="margin:0 0 0.65rem;color:var(--navy);">Course Learning Outcomes (Bloom's Taxonomy Progression)</h3>
        <div class="grid g-2">
          ${C.clos.map(c => `
            <div style="padding:0.75rem 0.9rem;border:1px solid var(--border);border-radius:10px;background:#f8fafc;">
              <div class="flex justify-between items-center mb-1">
                <strong style="color:var(--navy);">CLO ${c.id}</strong>
                <span class="chip chip-teal">${c.bloom}</span>
              </div>
              <p class="small muted" style="margin:0 0 0.35rem;">${GTGame.esc(c.text)}</p>
              <div class="flex gap-1 flex-wrap">${c.weeks.map(n => `<button class="chip" style="border:0;cursor:pointer;" data-go="/lessons/${n}">Week ${n}</button>`).join('')}</div>
            </div>`).join('')}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-tf]').forEach(b => b.addEventListener('click', () => {
      topicFilter = b.getAttribute('data-tf'); render(root);
    }));
    root.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-toggle');
      openSet.has(id) ? openSet.delete(id) : openSet.add(id);
      render(root);
    }));
    root.querySelector('#expAllBtn').addEventListener('click', () => {
      shown.forEach(w => openSet.add(w.id)); render(root);
    });
    root.querySelector('#colAllBtn').addEventListener('click', () => {
      openSet.clear(); render(root);
    });
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.curriculum = render;
})(window);
