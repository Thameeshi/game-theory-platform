/* Main Platform Controller v3.0 */
(function (global) {
  function setActive(name) {
    document.querySelectorAll('[data-nav]').forEach(el => el.classList.toggle('active', el.getAttribute('data-nav') === name));
  }

  function renderRoute() {
    const root = document.getElementById('appRoot');
    const r = GTRouter.parse();
    const top = r.parts[0] || '';
    if (top === 'curriculum' || top === 'path') { setActive('curriculum'); GTViews.curriculum(root); }
    else if (top === 'lessons' || top === 'week') { setActive('curriculum'); GTViews.lesson(root, r.parts[1] || '1'); }
    else if (top === 'arcade') { setActive('arcade'); GTViews.arcade(root); }
    else if (top === 'progress' || top === 'analytics') { setActive('progress'); GTViews.progress(root); }
    else if (top === 'resources' || top === 'library') { setActive('resources'); GTViews.resources(root); }
    else if (top === 'api-explorer') { setActive(''); GTViews.api(root); }
    else { setActive('home'); GTViews.home(root); }
    global.scrollTo({ top: 0, behavior: 'smooth' });
    updateDemoBtn();
  }

  function updateDemoBtn() {
    const btn = document.getElementById('demoBtn');
    const on = !!GTStore.load().demoMode;
    btn.textContent = on ? 'Demo ON (Reset)' : 'Demo Data';
    btn.className = 'btn btn-sm ' + (on ? 'btn-soft' : 'btn-outline');
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-go]');
    if (el) { e.preventDefault(); GTRouter.go(el.getAttribute('data-go')); }
  });

  document.addEventListener('DOMContentLoaded', async () => {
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

    const online = await GTAPI.checkHealth();
    const badge = document.getElementById('apiBadge');
    const txt = document.getElementById('apiTxt');
    badge.classList.toggle('online', online);
    txt.textContent = online ? 'API Connected' : 'Offline Mode';

    global.onGTRoute = renderRoute;
    renderRoute();
  });
})(window);
