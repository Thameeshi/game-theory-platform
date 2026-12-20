/* View: Game Arcade & Interactive Strategy Labs */
(function (global) {
  let activeFilter = 'all';

  function buildCatalog() {
    const C = global.GT_COURSE;
    const list = [];
    const topicGroup = n => n===1?'foundations':n<=3?'equilibrium':n<=5?'dilemmas':n===6?'sequential':'business';
    C.weeks.forEach(w => {
      list.push({
        id: w.id + '_game', kind: 'game', group: topicGroup(w.num), week: w.num,
        title: w.game.title, desc: w.game.desc, url: w.game.url, time: w.game.time + ' min',
        img: GTStore.topicArt(w.num), badge: 'Game · W' + w.num
      });
      if (w.secondaryGame) {
        list.push({
          id: w.id + '_game2', kind: 'game', group: topicGroup(w.num), week: w.num,
          title: w.secondaryGame.title, desc: w.secondaryGame.desc, url: w.secondaryGame.url, time: w.secondaryGame.time + ' min',
          img: GTStore.topicArt(w.num), badge: 'Bonus Game · W' + w.num
        });
      }
      list.push({
        id: w.id + '_tool', kind: 'tool', group: topicGroup(w.num), week: w.num,
        title: w.tool.title, desc: w.tool.desc, url: w.tool.url, time: w.tool.time + ' min',
        img: GTStore.topicArt(w.num), badge: 'Lab Tool · W' + w.num
      });
    });
    return list;
  }

  function render(root) {
    const catalog = buildCatalog();
    const s = GTStore.load();
    const filters = [
      ['all', 'All (18)'],
      ['game', '🕹 Games (10)'],
      ['tool', '🧪 Practice Labs (8)'],
      ['foundations', 'Foundations'],
      ['equilibrium', 'Equilibrium & Mixed'],
      ['dilemmas', 'Dilemmas & Repeated'],
      ['sequential', 'Sequential Trees'],
      ['business', 'Business & Security']
    ];
    const items = catalog.filter(it => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'game' || activeFilter === 'tool') return it.kind === activeFilter;
      return it.group === activeFilter;
    });

    root.innerHTML = `
      <div class="section-hdr" style="margin-top:0.2rem;">
        <div>
          <h2 style="font-size:1.65rem;">Interactive Game Arcade &amp; Strategy Labs</h2>
          <p>Launch any simulation inside the Theatre modal or open fullscreen — lightweight HTML5, zero lag.</p>
        </div>
        <span class="tag gold">10 Games + 8 Interactive Labs</span>
      </div>
      <div class="filter-bar">
        ${filters.map(f => `<button class="filter-pill ${activeFilter===f[0]?'active':''}" data-flt="${f[0]}">${f[1]}</button>`).join('')}
      </div>
      <div class="grid g-3">
        ${items.map(it => {
          const plays = (s.playsCount || {})['w' + it.week] || 0;
          return `
            <article class="glass-card interactive media-card" data-launch="${it.url}" data-title="${GTGame.esc(it.title)}">
              <div class="media-thumb">
                <img src="${it.img}" alt="${GTGame.esc(it.title)}">
                <div class="overlay-grad"></div>
                <span class="media-badge ${it.kind==='game'?'gold':''}">${it.badge}</span>
                <span class="media-duration">⏱ ${it.time}</span>
              </div>
              <div class="media-body">
                <h3>${GTGame.esc(it.title)}</h3>
                <p>${GTGame.esc(it.desc)}</p>
                <div class="flex justify-between items-center mt-1">
                  <span class="tag ${it.kind==='game'?'gold':'teal'}">${it.kind==='game'?'▶ Play Simulation':'✦ Open Lab'}</span>
                  <span class="small muted">${plays > 0 ? plays + 'x played' : 'New'}</span>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    root.querySelectorAll('[data-flt]').forEach(btn => btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-flt');
      if (global.GTSfx) global.GTSfx.click();
      render(root);
    }));
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.arcade = render;
})(window);
