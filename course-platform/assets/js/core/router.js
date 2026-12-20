/* Lightweight Hash-Based SPA Router */
(function (global) {
  function parseHash() {
    const raw = (global.location.hash || '#/').replace(/^#/, '');
    const [pathPart, queryPart] = raw.split('?');
    const parts = pathPart.split('/').filter(Boolean);
    const params = {};
    if (queryPart) {
      new URLSearchParams(queryPart).forEach((v, k) => { params[k] = v; });
    }
    return { path: '/' + parts.join('/'), parts, params };
  }

  function go(hash) {
    if (global.GTSfx) global.GTSfx.nav();
    global.location.hash = hash;
  }

  global.GTRouter = { parseHash, go };
})(window);
