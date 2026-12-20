/* Main App Controller v3.1 — Proper Sidebar + Top App Bar + Search (No API Badge) */
(function (global) {
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.add('hidden');
  }
  function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarOverlay').classList.remove('hidden');
  }

  function refreshChrome(activeNav, activeWeekId) {
    const C = global.GT_COURSE;
    const s = GTStore.load();
    let totalDone = 0;
    const weeksHTML = C.weeks.map(w => {
      const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
      totalDone += wd;
      const isDone = wd === 5;
      const isAct = activeWeekId === w.id;
      return `<button class="sb-week-btn ${isDone?'done':''} ${isAct?'active':''}" data-go="/lessons/${w.num}">
        <span class="sb-week-dot">${isDone ? '✓' : 'W' + w.num}</span>
        <span class="sb-week-title">${GTGame.esc(w.title)}</span>
      </button>`;
    }).join('');
    document.getElementById('sbWeeks').innerHTML = weeksHTML;

    const pct = Math.round((totalDone / 40) * 100);
    document.getElementById('sbPct').textContent = pct + '%';
    document.getElementById('sbBar').style.width = pct + '%';
    document.getElementById('sbSteps').textContent = `${totalDone} of 40 steps done`;
    document.getElementById('tbProgress').textContent = `${pct}% Done`;
    document.getElementById('tbBadges').textContent = `🏆 ${Object.keys(s.badges || {}).length}`;

    const demoBtn = document.getElementById('demoBtn');
    demoBtn.textContent = s.demoMode ? 'Demo ON (Reset)' : 'Demo Data';
    demoBtn.className = 'btn btn-sm ' + (s.demoMode ? 'btn-soft' : 'btn-outline');

    document.querySelectorAll('[data-nav]').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-nav') === activeNav);
    });
  }

  function renderRoute() {
    const root = document.getElementById('appRoot');
    const r = GTRouter.parse();
    const top = r.parts[0] || '';
    const titleEl = document.getElementById('tbTitle');
    let nav = 'home', wkId = null;

    if (top === 'curriculum' || top === 'path') {
      nav = 'curriculum'; titleEl.textContent = 'Interactive Curriculum'; GTViews.curriculum(root);
    } else if (top === 'lessons' || top === 'week') {
      nav = 'curriculum';
      const num = r.parts[1] || '1';
      const wObj = global.GT_COURSE.weeks.find(x => x.id === num || String(x.num) === num) || global.GT_COURSE.weeks[0];
      wkId = wObj.id;
      titleEl.textContent = `Week ${wObj.num}: ${wObj.title}`;
      GTViews.lesson(root, wObj.num);
    } else if (top === 'arcade') {
      nav = 'arcade'; titleEl.textContent = 'Game Arcade'; GTViews.arcade(root, 'game');
    } else if (top === 'labs') {
      nav = 'labs'; titleEl.textContent = 'Practice Labs'; GTViews.arcade(root, 'lab');
    } else if (top === 'progress' || top === 'analytics') {
      nav = 'progress'; titleEl.textContent = 'My Progress & Gradebook'; GTViews.progress(root);
    } else if (top === 'resources' || top === 'library') {
      nav = 'resources'; titleEl.textContent = 'PDF Library & Team'; GTViews.resources(root);
    } else {
      nav = 'home'; titleEl.textContent = 'Home'; GTViews.home(root);
    }

    refreshChrome(nav, wkId);
    closeSidebar();
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function buildSearchIndex() {
    const C = global.GT_COURSE;
    const list = [
      { label: 'Home Dashboard', tag: 'Page', route: '/' },
      { label: 'Interactive Curriculum (Weeks 1–8)', tag: 'Page', route: '/curriculum' },
      { label: 'Game Arcade (10 Games)', tag: 'Page', route: '/arcade' },
      { label: 'Practice Labs (8 Labs)', tag: 'Page', route: '/labs' },
      { label: 'My Progress & Gradebook', tag: 'Page', route: '/progress' },
      { label: 'PDF Resources Library', tag: 'Page', route: '/resources' }
    ];
    C.weeks.forEach(w => {
      list.push({ label: `Week ${w.num}: ${w.title}`, tag: 'Lesson', route: `/lessons/${w.num}` });
      const gSlug = w.game.url.split('/').pop().replace('.html', '');
      list.push({ label: w.game.title, tag: 'Game · W' + w.num, href: GTRouter.isHTTP ? '/games/' + gSlug : w.game.url });
      if (w.secondaryGame) {
        const g2 = w.secondaryGame.url.split('/').pop().replace('.html', '');
        list.push({ label: w.secondaryGame.title, tag: 'Game · W' + w.num, href: GTRouter.isHTTP ? '/games/' + g2 : w.secondaryGame.url });
      }
      const lSlug = w.tool.url.split('/').pop().replace('.html', '');
      list.push({ label: w.tool.title, tag: 'Lab · W' + w.num, href: GTRouter.isHTTP ? '/labs/' + lSlug : w.tool.url });
    });
    return list;
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-go]');
    if (el) { e.preventDefault(); GTRouter.go(el.getAttribute('data-go')); }
    const drop = document.getElementById('searchDrop');
    if (drop && !e.target.closest('.tb-search-wrap')) drop.classList.add('hidden');
  });

  document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('menuBtn').addEventListener('click', openSidebar);
    document.getElementById('sbClose').addEventListener('click', closeSidebar);
    document.getElementById('sidebarOverlay').addEventListener('click', closeSidebar);

    document.getElementById('demoBtn').addEventListener('click', async () => {
      if (GTStore.load().demoMode) {
        GTStore.reset();
        if (GTAPI.isOnline()) await GTAPI.resetProgress();
        GTStore.toast('Demo data cleared.');
      } else {
        GTStore.seedDemo();
        if (GTAPI.isOnline()) await GTAPI.seedDemo();
        GTStore.toast('Demo learner profile loaded!', true);
      }
      renderRoute();
    });

    const inp = document.getElementById('globalSearch');
    const drop = document.getElementById('searchDrop');
    const idx = buildSearchIndex();
    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      if (!q) { drop.classList.add('hidden'); return; }
      const hits = idx.filter(it => it.label.toLowerCase().includes(q) || it.tag.toLowerCase().includes(q)).slice(0, 8);
      drop.innerHTML = hits.length ? hits.map(it =>
        it.route
          ? `<button class="search-item" data-go="${it.route}"><span>${GTGame.esc(it.label)}</span><span class="chip">${it.tag}</span></button>`
          : `<a class="search-item" href="${it.href}"><span>${GTGame.esc(it.label)}</span><span class="chip chip-teal">${it.tag}</span></a>`
      ).join('') : `<div class="small muted" style="padding:0.65rem;">No matches found.</div>`;
      drop.classList.remove('hidden');
    });

    await GTAPI.checkHealth();
    global.onGTRoute = renderRoute;
    global.GTAppRefresh = () => {
      const r = GTRouter.parse();
      const top = r.parts[0] || '';
      refreshChrome(top === 'lessons' ? 'curriculum' : (top || 'home'), null);
    };
    renderRoute();
  });
})(window);
