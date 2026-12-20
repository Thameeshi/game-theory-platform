/* Stratego Lab — Main SPA Controller */
(function (global) {
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
  }

  function refreshHUD() {
    const s = GTStore.load();
    const xp = GTStore.computeXP(s);
    const demoBtn = document.getElementById('demoBtn');
    if (demoBtn) {
      demoBtn.textContent = s.demoMode ? '★ Demo ON' : 'Demo Mode';
      demoBtn.classList.toggle('active', !!s.demoMode);
    }
    const streakEl = document.getElementById('hudStreak');
    if (streakEl) streakEl.textContent = '🔥 ' + s.streak + 'd';
    const xpEl = document.getElementById('hudXP');
    if (xpEl) xpEl.textContent = '⚡ ' + xp.total.toLocaleString() + ' XP';
    const lvlEl = document.getElementById('sideLvl');
    if (lvlEl) lvlEl.textContent = 'Level ' + xp.level;
    const xpSide = document.getElementById('sideXPPct');
    if (xpSide) xpSide.textContent = xp.inLevel + ' / 500 XP';
    const bar = document.getElementById('sideXPBar');
    if (bar) bar.style.width = xp.pct + '%';
    const sfxBtn = document.getElementById('sfxBtn');
    if (sfxBtn) {
      sfxBtn.classList.toggle('on', s.sfxOn !== false);
      sfxBtn.textContent = s.sfxOn !== false ? '🔊' : '🔇';
    }
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn) themeBtn.textContent = s.theme === 'light' ? '🌙' : '☀️';
  }

  function setActiveNav(routeName) {
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-nav') === routeName);
    });
  }

  function renderRoute() {
    const root = document.getElementById('viewRoot');
    const r = GTRouter.parseHash();
    const top = r.parts[0] || '';
    // Restart entrance animation
    root.style.animation = 'none';
    void root.offsetWidth;
    root.style.animation = '';

    if (top === 'path') {
      setActiveNav('path'); GTViews.path(root);
    } else if (top === 'arcade') {
      setActiveNav('arcade'); GTViews.arcade(root);
    } else if (top === 'analytics') {
      setActiveNav('analytics'); GTViews.analytics(root);
    } else if (top === 'library') {
      setActiveNav('library'); GTViews.library(root);
    } else if (top === 'week') {
      setActiveNav('path'); GTViews.week(root, r.parts[1] || 'w1');
    } else {
      setActiveNav('home'); GTViews.dashboard(root);
    }
    global.scrollTo({ top: 0, behavior: 'smooth' });
    refreshHUD();
  }

  /* Theatre Modal Launcher */
  function openTheatre(url, title) {
    if (global.GTSfx) global.GTSfx.click();
    const m = document.getElementById('theatreModal');
    document.getElementById('theatreTitle').textContent = title || 'Interactive Simulation';
    document.getElementById('theatreFrame').src = url;
    document.getElementById('theatreExt').href = url;
    m.classList.remove('hidden');
  }
  function closeTheatre() {
    const m = document.getElementById('theatreModal');
    document.getElementById('theatreFrame').src = 'about:blank';
    m.classList.add('hidden');
    refreshHUD();
  }

  /* Command Palette (Cmd+K / Ctrl+K) */
  function buildCmdItems(q) {
    const C = global.GT_COURSE;
    const all = [
      { label: 'Home Dashboard', hint: 'View', action: () => GTRouter.go('#/') },
      { label: 'Interactive Skill Path (Weeks 1–8)', hint: 'View', action: () => GTRouter.go('#/path') },
      { label: 'Game Arcade (10 Games + 8 Labs)', hint: 'View', action: () => GTRouter.go('#/arcade') },
      { label: 'Analytics, Gradebook & Badges', hint: 'View', action: () => GTRouter.go('#/analytics') },
      { label: 'Low-Data PDF Library & Team', hint: 'View', action: () => GTRouter.go('#/library') }
    ];
    C.weeks.forEach(w => {
      all.push({ label: `Week ${w.num}: ${w.title}`, hint: 'Lesson', action: () => GTRouter.go('#/week/' + w.id) });
      all.push({ label: `Play: ${w.game.title}`, hint: 'Game · W' + w.num, action: () => openTheatre(w.game.url, w.game.title) });
      if (w.secondaryGame) all.push({ label: `Play: ${w.secondaryGame.title}`, hint: 'Game · W' + w.num, action: () => openTheatre(w.secondaryGame.url, w.secondaryGame.title) });
      all.push({ label: `Lab: ${w.tool.title}`, hint: 'Tool · W' + w.num, action: () => openTheatre(w.tool.url, w.tool.title) });
    });
    const ql = (q || '').trim().toLowerCase();
    return ql ? all.filter(it => it.label.toLowerCase().includes(ql) || it.hint.toLowerCase().includes(ql)) : all;
  }

  function openCmd() {
    const m = document.getElementById('cmdModal');
    const inp = document.getElementById('cmdInput');
    m.classList.remove('hidden');
    inp.value = '';
    renderCmdList('');
    setTimeout(() => inp.focus(), 30);
  }
  function closeCmd() { document.getElementById('cmdModal').classList.add('hidden'); }
  function renderCmdList(q) {
    const items = buildCmdItems(q);
    const list = document.getElementById('cmdList');
    list.innerHTML = items.length ? items.map((it, i) =>
      `<button class="cmd-item" data-cmd="${i}"><span>${GTGame.esc(it.label)}</span><span class="tag">${GTGame.esc(it.hint)}</span></button>`
    ).join('') : '<div class="small muted" style="padding:1rem;text-align:center;">No matches found.</div>';
    list.querySelectorAll('[data-cmd]').forEach(btn => btn.addEventListener('click', () => {
      const it = items[Number(btn.getAttribute('data-cmd'))];
      closeCmd(); it.action();
    }));
  }

  /* Global Delegated Clicks */
  document.addEventListener('click', e => {
    const goEl = e.target.closest('[data-go]');
    if (goEl) { e.preventDefault(); GTRouter.go(goEl.getAttribute('data-go')); return; }
    const launchEl = e.target.closest('[data-launch]');
    if (launchEl) {
      e.preventDefault();
      openTheatre(launchEl.getAttribute('data-launch'), launchEl.getAttribute('data-title'));
      return;
    }
  });

  function init() {
    const s = GTStore.load();
    applyTheme(s.theme || 'dark');

    document.getElementById('demoBtn').addEventListener('click', () => {
      const cur = GTStore.load();
      if (cur.demoMode) { GTStore.reset(); GTStore.toast('Demo Mode OFF — progress cleared.'); }
      else { GTStore.seedDemo(); if (global.GTSfx) global.GTSfx.win(); GTStore.toast('★ Demo Mode ON — rich learner profile loaded!', true); }
      renderRoute();
    });

    document.getElementById('themeBtn').addEventListener('click', () => {
      const cur = GTStore.load();
      cur.theme = cur.theme === 'light' ? 'dark' : 'light';
      GTStore.save(cur); applyTheme(cur.theme); refreshHUD();
      if (global.GTSfx) global.GTSfx.click();
    });

    document.getElementById('sfxBtn').addEventListener('click', () => {
      const cur = GTStore.load();
      cur.sfxOn = cur.sfxOn === false;
      GTStore.save(cur); refreshHUD();
      if (cur.sfxOn && global.GTSfx) global.GTSfx.ok();
    });

    document.getElementById('searchBtn').addEventListener('click', openCmd);
    document.getElementById('cmdInput').addEventListener('input', e => renderCmdList(e.target.value));
    document.getElementById('cmdModal').addEventListener('click', e => { if (e.target.id === 'cmdModal') closeCmd(); });
    document.getElementById('theatreClose').addEventListener('click', closeTheatre);
    document.getElementById('theatreModal').addEventListener('click', e => { if (e.target.id === 'theatreModal') closeTheatre(); });

    global.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); }
      if (e.key === 'Escape') { closeCmd(); closeTheatre(); }
    });

    global.addEventListener('hashchange', renderRoute);
    global.onGTStateChange = () => refreshHUD();
    global.GTApp = { refreshHUD, openTheatre, closeTheatre };
    renderRoute();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
