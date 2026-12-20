/* Shared helper utilities + AUTO BACK-NAV BAR for every standalone Game & Lab */
(function (global) {
  function notifyParent(payload) {
    try {
      if (global.parent && global.parent !== global) {
        global.parent.postMessage(Object.assign({ type: 'gt-game-event' }, payload), '*');
      }
    } catch (e) {}
    try {
      if (payload.badgeId) {
        const raw = localStorage.getItem('gt_course_state_v1');
        if (raw) {
          const s = JSON.parse(raw);
          s.badges = s.badges || {};
          if (!s.badges[payload.badgeId]) {
            s.badges[payload.badgeId] = new Date().toISOString().slice(0, 10);
            localStorage.setItem('gt_course_state_v1', JSON.stringify(s));
          }
        }
      }
    } catch (e) {}
    try {
      if (location.protocol.startsWith('http') && payload.weekId && payload.completeStage) {
        fetch('/api/progress/stage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ weekId: payload.weekId, stage: payload.completeStage })
        }).catch(() => {});
      }
    } catch (e) {}
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function svgBarChart(data, opts) {
    opts = opts || {};
    const w = opts.width || 560, h = opts.height || 180, pad = 28;
    const maxVal = Math.max(1, ...data.map(d => d.value));
    const bw = (w - pad * 2) / Math.max(1, data.length);
    const bars = data.map((d, i) => {
      const bh = ((h - pad * 2) * d.value) / maxVal;
      const x = pad + i * bw + 3, y = h - pad - bh;
      const fill = d.color || '#14284b';
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(4, bw - 6).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="' + fill + '"/>'
        + '<text x="' + (x + Math.max(4, bw - 6) / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="10" fill="#64748b">' + esc(d.label) + '</text>'
        + (d.showVal !== false ? '<text x="' + (x + Math.max(4, bw - 6) / 2).toFixed(1) + '" y="' + Math.max(12, y - 4).toFixed(1) + '" text-anchor="middle" font-size="10" fill="#0f172a" font-weight="bold">' + d.value + '</text>' : '');
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">'
      + '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) + '" stroke="#cbd5e1"/>'
      + bars + '</svg>';
  }

  /* Inject clean consistent Back Navigation Bar at the top of every game/lab when viewed standalone */
  function injectTopNav() {
    if (document.querySelector('.gt-topnav')) return;
    if (global.self !== global.top) return; // inside lesson iframe, parent already has nav!
    const isTool = location.pathname.includes('/tools/') || location.pathname.includes('/labs/');
    const label = (document.title || 'Activity').replace(/^W\d+\s*(Tool)?:\s*/i, '');
    const wkMatch = location.pathname.match(/w([1-8])/);
    const wkNum = wkMatch ? wkMatch[1] : '1';
    const isHTTP = location.protocol.startsWith('http');
    const homeURL = isHTTP ? '/' : '../index.html';
    const arcadeURL = isHTTP ? '/arcade' : '../index.html#/arcade';
    const lessonURL = isHTTP ? ('/lessons/' + wkNum) : ('../index.html#/week/w' + wkNum);

    const bar = document.createElement('nav');
    bar.className = 'gt-topnav';
    bar.innerHTML =
      '<div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">'
      + '<a class="gt-back-btn" href="' + arcadeURL + '">← Back to Arcade</a>'
      + '<a class="gt-back-btn" href="' + lessonURL + '">Week ' + wkNum + ' Lesson</a>'
      + '</div>'
      + '<div class="gt-crumb">' + (isTool ? 'Lab' : 'Game') + ' / <strong>' + esc(label) + '</strong></div>'
      + '<a class="gt-back-btn" href="' + homeURL + '">Home</a>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectTopNav);
  else injectTopNav();

  global.GTGame = { notifyParent, esc, svgBarChart };
})(window);
