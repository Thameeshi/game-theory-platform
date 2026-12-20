/* Shared helper utilities + AUTO BACK-NAV BAR + v4 per-user progress sync */
(function (global) {
  function saveToActiveStudent(payload) {
    try {
      const sess = JSON.parse(localStorage.getItem('gt_session_v4') || 'null');
      const state = JSON.parse(localStorage.getItem('gt_lms_v4') || 'null');
      if (!sess || !state || !state.users) return;
      const u = state.users.find(x => x.username === sess.username);
      if (!u || u.role !== 'student') return;
      state.progress = state.progress || {};
      const p = state.progress[u.username] = Object.assign({ completedStages: {}, quizScores: {}, journals: {}, wiki: null, capstone: null, badges: {} }, state.progress[u.username] || {});
      const today = new Date().toISOString().slice(0, 10);
      if (payload.badgeId && !p.badges[payload.badgeId]) p.badges[payload.badgeId] = today;
      if (payload.weekId && payload.completeStage) {
        p.completedStages[payload.weekId + ':' + payload.completeStage] = true;
        const core = ['play', 'reflect', 'learn', 'practice', 'discuss'];
        if (core.every(k => p.completedStages[payload.weekId + ':' + k])) {
          if (!p.badges['b_' + payload.weekId]) p.badges['b_' + payload.weekId] = today;
        }
      }
      localStorage.setItem('gt_lms_v4', JSON.stringify(state));
    } catch (e) {}
  }

  function notifyParent(payload) {
    try {
      if (global.parent && global.parent !== global) {
        global.parent.postMessage(Object.assign({ type: 'gt-game-event' }, payload), '*');
      } else {
        saveToActiveStudent(payload);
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
      const fill = d.color || '#2563eb';
      return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(4, bw - 6).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="5" fill="' + fill + '"/>'
        + '<text x="' + (x + Math.max(4, bw - 6) / 2).toFixed(1) + '" y="' + (h - 9) + '" text-anchor="middle" font-size="11" fill="#5b6b82" font-weight="600">' + esc(d.label) + '</text>'
        + (d.showVal !== false ? '<text x="' + (x + Math.max(4, bw - 6) / 2).toFixed(1) + '" y="' + Math.max(13, y - 5).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#1e3a6e" font-weight="800">' + d.value + '</text>' : '');
    }).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" style="background:#faf8f5;border:1.5px solid #e7e4de;border-radius:14px;">'
      + '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) + '" stroke="#cbd5e1"/>'
      + bars + '</svg>';
  }

  /* Inject clean light Back Navigation Bar at the top when viewed standalone */
  function injectTopNav() {
    if (document.querySelector('.gt-topnav')) return;
    if (global.self !== global.top) return;
    const isTool = location.pathname.includes('/tools/') || location.pathname.includes('/labs/');
    const label = (document.title || 'Activity').replace(/^W\d+\s*(Tool)?:\s*/i, '');
    const wkMatch = location.pathname.match(/w([1-8])/);
    const wkNum = wkMatch ? wkMatch[1] : null;
    const isHTTP = location.protocol.startsWith('http');
    const homeURL = isHTTP ? '/' : '../index.html#/';
    const backURL = isTool ? (isHTTP ? '/labs' : '../index.html#/labs') : (isHTTP ? '/games' : '../index.html#/games');
    const lessonURL = wkNum ? (isHTTP ? ('/lessons/' + wkNum) : ('../index.html#/lessons/' + wkNum)) : (isHTTP ? '/course' : '../index.html#/course');
    const lessonLabel = wkNum ? ('Week ' + wkNum + ' Lesson') : 'All Weeks';

    const bar = document.createElement('nav');
    bar.className = 'gt-topnav';
    bar.innerHTML =
      '<div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">'
      + '<a class="gt-back-btn" href="' + backURL + '">← Back to ' + (isTool ? 'Labs' : 'Games') + '</a>'
      + '<a class="gt-back-btn" href="' + lessonURL + '">' + lessonLabel + '</a>'
      + '</div>'
      + '<div class="gt-crumb">' + (isTool ? 'Lab' : 'Game') + ' · <strong>' + esc(label) + '</strong></div>'
      + '<a class="gt-back-btn" href="' + homeURL + '">Home</a>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectTopNav);
  else injectTopNav();

  global.GTGame = { notifyParent, esc, svgBarChart };
})(window);
