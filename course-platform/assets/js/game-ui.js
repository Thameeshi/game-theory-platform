/* Shared helper utilities for standalone HTML5 games & tools */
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
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function svgBarChart(data, opts) {
    opts = opts || {};
    const w = opts.width || 560;
    const h = opts.height || 180;
    const pad = 28;
    const maxVal = Math.max(1, ...data.map(d => d.value));
    const bw = (w - pad * 2) / Math.max(1, data.length);
    const bars = data.map((d, i) => {
      const bh = ((h - pad * 2) * d.value) / maxVal;
      const x = pad + i * bw + 3;
      const y = h - pad - bh;
      const fill = d.color || '#1e3a5f';
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(4, bw - 6).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + fill + '"/>'
        + '<text x="' + (x + Math.max(4, bw - 6) / 2).toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="10" fill="#52657d">' + esc(d.label) + '</text>'
        + (d.showVal !== false ? '<text x="' + (x + Math.max(4, bw - 6) / 2).toFixed(1) + '" y="' + Math.max(12, y - 4).toFixed(1) + '" text-anchor="middle" font-size="10" fill="#142235" font-weight="bold">' + d.value + '</text>' : '');
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="background:#fff;border:1px solid #d5dfec;border-radius:8px;">'
      + '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) + '" stroke="#b6c6db"/>'
      + bars + '</svg>';
  }

  global.GTGame = { notifyParent, esc, svgBarChart };
})(window);
