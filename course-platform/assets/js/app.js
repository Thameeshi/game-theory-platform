/* Main App Controller v3.2 — Clean Student Flow + Live RBAC */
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

    // RBAC sidebar visibility
    const rbac = document.getElementById('rbacSection');
    const navAdmin = document.getElementById('navAdmin');
    if (rbac) rbac.classList.toggle('hidden', s.role === 'student');
    if (navAdmin) navAdmin.classList.toggle('hidden', s.role !== 'admin');

    const roleSel = document.getElementById('roleSwitch');
    if (roleSel) {
      roleSel.value = s.role;
      roleSel.className = 'role-select role-' + s.role;
    }

    let totalDone = 0;
    const weeksHTML = C.weeks.map(w => {
      if (s.publishedWeeks && s.publishedWeeks[w.id] === false && s.role === 'student') return '';
      const wd = CORE.filter(k => s.completedStages[w.id + ':' + k]).length;
      totalDone += wd;
      return `<button class="sb-week-btn ${wd===5?'done':''} ${activeWeekId===w.id?'active':''}" data-go="/lessons/${w.num}">
        <span class="sb-week-dot">${wd===5 ? '✓' : 'W' + w.num}</span>
        <span class="sb-week-title">${GTGame.esc(w.title)}</span>
      </button>`;
    }).join('');
    document.getElementById('sbWeeks').innerHTML = weeksHTML;

    const pct = Math.round((totalDone / 40) * 100);
    document.getElementById('sbPct').textContent = pct + '%';
    document.getElementById('sbBar').style.width = pct + '%';
    document.getElementById('tbBadges').textContent = `🏆 ${Object.keys(s.badges || {}).length}`;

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
      nav = 'curriculum'; titleEl.textContent = 'Weeks'; GTViews.curriculum(root);
    } else if (top === 'lessons' || top === 'week') {
      nav = 'curriculum';
      const num = r.parts[1] || '1';
      const wObj = global.GT_COURSE.weeks.find(x => x.id === num || String(x.num) === num) || global.GT_COURSE.weeks[0];
      wkId = wObj.id; titleEl.textContent = `Week ${wObj.num}`;
      GTViews.lesson(root, wObj.num);
    } else if (top === 'arcade') {
      nav = 'arcade'; titleEl.textContent = 'Games'; GTViews.arcade(root, 'game');
    } else if (top === 'labs') {
      nav = 'labs'; titleEl.textContent = 'Labs'; GTViews.arcade(root, 'lab');
    } else if (top === 'progress' || top === 'analytics') {
      nav = 'progress'; titleEl.textContent = 'Progress'; GTViews.progress(root);
    } else if (top === 'resources' || top === 'library') {
      nav = 'resources'; titleEl.textContent = 'Notes'; GTViews.resources(root);
    } else if (top === 'instructor') {
      nav = 'instructor'; titleEl.textContent = 'Class & Grading'; GTViews.instructor(root);
    } else if (top === 'admin') {
      nav = 'admin'; titleEl.textContent = 'Admin Roles'; GTViews.admin(root);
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
      { label: 'Home', tag: 'Page', route: '/' },
      { label: '8-Week Curriculum', tag: 'Page', route: '/curriculum' },
      { label: 'Games (10)', tag: 'Page', route: '/arcade' },
      { label: 'Practice Labs (8)', tag: 'Page', route: '/labs' },
      { label: 'Progress & Badges', tag: 'Page', route: '/progress' },
      { label: 'PDF Notes', tag: 'Page', route: '/resources' }
    ];
    C.weeks.forEach(w => {
      list.push({ label: `Week ${w.num}: ${w.title}`, tag: 'Week', route: `/lessons/${w.num}` });
      const gSlug = w.game.url.split('/').pop().replace('.html', '');
      list.push({ label: w.game.title, tag: 'Game', href: GTRouter.isHTTP ? '/games/' + gSlug : w.game.url });
      if (w.secondaryGame) {
        const g2 = w.secondaryGame.url.split('/').pop().replace('.html', '');
        list.push({ label: w.secondaryGame.title, tag: 'Game', href: GTRouter.isHTTP ? '/games/' + g2 : w.secondaryGame.url });
      }
      const lSlug = w.tool.url.split('/').pop().replace('.html', '');
      list.push({ label: w.tool.title, tag: 'Lab', href: GTRouter.isHTTP ? '/labs/' + lSlug : w.tool.url });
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

    document.getElementById('roleSwitch').addEventListener('change', e => {
      const role = e.target.value;
      GTStore.setRole(role);
      GTStore.toast('Switched role to ' + role.charAt(0).toUpperCase() + role.slice(1));
      const r = GTRouter.parse();
      if (role === 'student' && (r.parts[0] === 'instructor' || r.parts[0] === 'admin')) GTRouter.go('/');
      else if (role === 'instructor' && r.parts[0] === 'admin') GTRouter.go('/instructor');
      else renderRoute();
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
      ).join('') : `<div class="small muted" style="padding:0.6rem;">No matches.</div>`;
      drop.classList.remove('hidden');
    });

    await GTAPI.checkHealth();
    global.onGTRoute = renderRoute;
    global.GTAppRefresh = renderRoute;
    renderRoute();
  });
})(window);
