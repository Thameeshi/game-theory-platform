/* View: Clean Game Arcade & Practice Labs (Direct Friendly Links + Clear Back Nav) */
(function (global) {
  let filter = 'all';

  function render(root) {
    const C = global.GT_COURSE;
    const prefix = GTRouter.isHTTP ? '/' : '';
    const items = [];
    C.weeks.forEach(w => {
      const gSlug = w.game.url.split('/').pop().replace('.html', '');
      items.push({
        kind: 'game', week: w.num, title: w.game.title, desc: w.game.desc, time: w.game.time + ' min',
        img: GTStore.topicArt(w.num),
        href: GTRouter.isHTTP ? '/games/' + gSlug : w.game.url
      });
      if (w.secondaryGame) {
        const g2Slug = w.secondaryGame.url.split('/').pop().replace('.html', '');
        items.push({
          kind: 'game', week: w.num, title: w.secondaryGame.title, desc: w.secondaryGame.desc, time: w.secondaryGame.time + ' min',
          img: GTStore.topicArt(w.num),
          href: GTRouter.isHTTP ? '/games/' + g2Slug : w.secondaryGame.url
        });
      }
      const lSlug = w.tool.url.split('/').pop().replace('.html', '');
      items.push({
        kind: 'lab', week: w.num, title: w.tool.title, desc: w.tool.desc, time: w.tool.time + ' min',
        img: GTStore.topicArt(w.num),
        href: GTRouter.isHTTP ? '/labs/' + lSlug : w.tool.url
      });
    });

    const shown = items.filter(it => filter === 'all' || it.kind === filter);

    root.innerHTML = `
      <div class="breadcrumb"><button data-go="/">Home</button><span class="sep">/</span><span>Arcade</span></div>
      <div class="section-head" style="margin-top:0;">
        <div>
          <h2 style="font-size:1.65rem;">Interactive Games &amp; Strategy Labs</h2>
          <p>Click any card to open fullscreen with its own built-in <strong>← Back to Arcade</strong> bar.</p>
        </div>
      </div>

      <div class="filter-row">
        <button class="fpill ${filter==='all'?'active':''}" data-f="all">All Activities (18)</button>
        <button class="fpill ${filter==='game'?'active':''}" data-f="game">Playable Games (10)</button>
        <button class="fpill ${filter==='lab'?'active':''}" data-f="lab">Interactive Labs (8)</button>
      </div>

      <div class="grid g-3">
        ${shown.map(it => `
          <a class="card card-link cover-card" href="${it.href}" style="color:inherit;text-decoration:none;">
            <div class="cover-img">
              <img src="${prefix}${it.img}" alt="${GTGame.esc(it.title)}">
              <span class="cover-pill">${it.kind === 'game' ? 'Game · W' + it.week : 'Lab · W' + it.week}</span>
            </div>
            <div class="cover-body">
              <h3>${GTGame.esc(it.title)}</h3>
              <p>${GTGame.esc(it.desc)}</p>
              <div class="flex justify-between items-center mt-1">
                <span class="chip ${it.kind==='game'?'chip-amber':'chip-teal'}">${it.kind==='game' ? '▶ Play Now' : '✦ Open Lab'}</span>
                <span class="small muted">${it.time}</span>
              </div>
            </div>
          </a>
        `).join('')}
      </div>
    `;

    root.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
      filter = b.getAttribute('data-f');
      render(root);
    }));
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.arcade = render;
})(window);
