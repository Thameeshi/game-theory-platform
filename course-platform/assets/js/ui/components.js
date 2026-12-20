/* Shared UI building blocks: icons, avatar, progress ring, step colours, links */
(function (g) {
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    game: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
    flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 15h10"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 21 2M16 7l3 3M19 4l2 2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    arrow: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    external: '<path d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };

  const STEPS = [
    { key: 'play',     label: 'Play',     emoji: '🎮', color: '#f59e0b', soft: '#fff7ed' },
    { key: 'reflect',  label: 'Reflect',  emoji: '💭', color: '#8b5cf6', soft: '#f5f3ff' },
    { key: 'learn',    label: 'Learn',    emoji: '📘', color: '#3b82f6', soft: '#eff6ff' },
    { key: 'practice', label: 'Practice', emoji: '🧪', color: '#14b8a6', soft: '#f0fdfa' },
    { key: 'discuss',  label: 'Discuss',  emoji: '💬', color: '#22c55e', soft: '#f0fdf4' }
  ];

  function icon(name, size) {
    size = size || 20;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (P[name] || '') + '</svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function initials(name) {
    return String(name || '?').split(/\s+/).filter(w => /[A-Za-z]/.test(w[0] || '')).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
  }
  function avatar(name, color, size) {
    size = size || 42;
    return '<span class="avatar" style="width:' + size + 'px;height:' + size + 'px;background:' + color + ';font-size:' + Math.round(size * 0.38) + 'px">' + esc(initials(name)) + '</span>';
  }
  function ring(pct, size, stroke, color, label, sub) {
    size = size || 120; stroke = stroke || 12; color = color || '#4f46e5';
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    const h = size / 2;
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px">'
      + '<svg width="' + size + '" height="' + size + '">'
      + '<circle cx="' + h + '" cy="' + h + '" r="' + r + '" style="stroke:#e5e9f2" stroke-width="' + stroke + '" fill="none"/>'
      + '<circle cx="' + h + '" cy="' + h + '" r="' + r + '" style="stroke:' + color + ';transition:stroke-dashoffset .8s ease" stroke-width="' + stroke + '" fill="none" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + h + ' ' + h + ')"/>'
      + '</svg><div class="ring-label"><b>' + (label != null ? label : pct + '%') + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div></div>';
  }
  function stepDots(p, weekId) {
    return '<span class="sdots">' + STEPS.map(st => '<span class="sdot" title="' + st.label + '" style="background:' + (p.completedStages[weekId + ':' + st.key] ? st.color : '#e5e9f2') + '"></span>').join('') + '</span>';
  }
  function stat(num, label, iconName, color, soft, go) {
    return '<div class="stat' + (go ? ' stat-click" data-go="' + go : '') + '" style="--k:' + color + ';--ks:' + soft + '">'
      + '<div class="stat-ic">' + icon(iconName, 28) + '</div>'
      + '<div><div class="stat-num">' + num + '</div><div class="stat-label">' + esc(label) + '</div></div></div>';
  }
  function empty(emoji, title, text) {
    return '<div class="empty"><div>' + emoji + '</div><b>' + esc(title) + '</b>' + (text ? '<p>' + esc(text) + '</p>' : '') + '</div>';
  }
  function short(t, n) {
    n = n || 90; t = String(t || '');
    const i = t.indexOf('. ');
    let s = i > 0 && i < n ? t.slice(0, i + 1) : t;
    return s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  }
  const prefix = () => (g.GTRouter && g.GTRouter.isHTTP ? '/' : '');
  const slug = url => url.split('/').pop().replace('.html', '');
  const gameHref = url => (g.GTRouter.isHTTP ? '/games/' + slug(url) : url);
  const labHref = url => (g.GTRouter.isHTTP ? '/labs/' + slug(url) : url);
  const roleColor = role => ((g.GTAuth && g.GTAuth.ROLES[role]) || { color: '#64748b' }).color;

  g.GTUI = { STEPS, icon, esc, initials, avatar, ring, stepDots, stat, empty, short, prefix, gameHref, labHref, roleColor };
})(window);
