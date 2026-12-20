/* Dual-mode Router: Clean History URLs on http://localhost:3000, Hash URLs on file:// */
(function (global) {
  const isHTTP = location.protocol === 'http:' || location.protocol === 'https:';

  function parse() {
    let raw = isHTTP ? location.pathname : (location.hash || '#/').replace(/^#/, '');
    if (!raw || raw === '/') return { path: '/', parts: [] };
    const clean = raw.split('?')[0].replace(/\/+$/, '');
    const parts = clean.split('/').filter(Boolean);
    return { path: '/' + parts.join('/'), parts };
  }

  function go(routePath) {
    const p = routePath.startsWith('/') ? routePath : '/' + routePath;
    if (isHTTP) {
      if (location.pathname !== p) history.pushState({}, '', p);
      if (typeof global.onGTRoute === 'function') global.onGTRoute();
    } else if (location.hash === '#' + p) {
      if (typeof global.onGTRoute === 'function') global.onGTRoute();
    } else {
      location.hash = '#' + p;
    }
  }

  if (isHTTP) global.addEventListener('popstate', () => { if (typeof global.onGTRoute === 'function') global.onGTRoute(); });
  else global.addEventListener('hashchange', () => { if (typeof global.onGTRoute === 'function') global.onGTRoute(); });

  global.GTRouter = { parse, go, isHTTP };
})(window);
