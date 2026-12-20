/* Custom Duotone Geometric SVG Emblem Kit (Blue + Orange) — Zero generic emojis! */
(function (g) {
  // Custom crafted duotone geometric icons (#2563eb royal blue + #f97316 vibrant orange)
  const EMBLEMS = {
    home: '<path d="M3 11.2 12 3l9 8.2V20a1.5 1.5 0 0 1-1.5 1.5H15v-6.5H9v6.5H4.5A1.5 1.5 0 0 1 3 20z" fill="#2563eb" opacity=".2"/><path d="M3 11.2 12 3l9 8.2" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="9.5" y="13.5" width="5" height="7.5" rx="1.2" fill="#f97316"/>',
    book: '<rect x="4" y="3.5" width="16" height="17" rx="3" fill="#2563eb" opacity=".18" stroke="#2563eb" stroke-width="2"/><path d="M9 3.5v17" stroke="#2563eb" stroke-width="2"/><rect x="12" y="7.5" width="5" height="2.4" rx="1.2" fill="#f97316"/><rect x="12" y="12" width="4" height="2.2" rx="1.1" fill="#2563eb"/>',
    game: '<polygon points="12,2.5 21,7.5 21,16.5 12,21.5 3,16.5 3,7.5" fill="#2563eb" opacity=".18" stroke="#2563eb" stroke-width="2"/><polygon points="10,8.2 16.5,12 10,15.8" fill="#f97316"/>',
    flask: '<polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" fill="#2563eb" opacity=".15" stroke="#2563eb" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="#f97316"/><circle cx="12" cy="12" r="1.6" fill="#fff"/>',
    file: '<path d="M6 3h8l5 5v12.5A1.5 1.5 0 0 1 17.5 22h-11A1.5 1.5 0 0 1 5 20.5V4.5A1.5 1.5 0 0 1 6.5 3z" fill="#2563eb" opacity=".18" stroke="#2563eb" stroke-width="2"/><path d="M14 3v5h5" fill="#f97316"/><rect x="8.2" y="11.5" width="7.6" height="2" rx="1" fill="#2563eb"/><rect x="8.2" y="15.5" width="5.2" height="2" rx="1" fill="#f97316"/>',
    upload: '<rect x="3" y="13.5" width="18" height="7.5" rx="2.5" fill="#2563eb" opacity=".2" stroke="#2563eb" stroke-width="2"/><path d="M12 15.5V4M7.5 8.5 12 4l4.5 4.5" stroke="#f97316" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
    trophy: '<path d="M7 4h10v6a5 5 0 0 1-10 0z" fill="#f97316" opacity=".25" stroke="#f97316" stroke-width="2"/><path d="M12 15v5M8.5 20h7" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="9" r="2" fill="#f97316"/>',
    chart: '<rect x="4" y="12" width="4" height="8" rx="1.5" fill="#2563eb" opacity=".45"/><rect x="10" y="8" width="4" height="12" rx="1.5" fill="#2563eb"/><rect x="16" y="4" width="4" height="16" rx="1.5" fill="#f97316"/>',
    users: '<circle cx="9.5" cy="8" r="3.6" fill="#2563eb" opacity=".25" stroke="#2563eb" stroke-width="2"/><path d="M3.5 19.5c.8-3.2 3-4.8 6-4.8s5.2 1.6 6 4.8" stroke="#2563eb" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="9" r="2.6" fill="#f97316"/><path d="M16.5 14.8c2 .3 3.4 1.5 4 3.7" stroke="#f97316" stroke-width="2" stroke-linecap="round"/>',
    check: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="#2563eb" opacity=".18" stroke="#2563eb" stroke-width="2"/><path d="m8 12.2 2.8 2.8 5.6-5.8" stroke="#f97316" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    megaphone: '<path d="M4 10.5v3a1.5 1.5 0 0 0 1.5 1.5H8l7 4V5l-7 4H5.5A1.5 1.5 0 0 0 4 10.5z" fill="#2563eb" opacity=".2" stroke="#2563eb" stroke-width="2" stroke-linejoin="round"/><path d="M18.2 9.2a4.5 4.5 0 0 1 0 5.6" stroke="#f97316" stroke-width="2.4" stroke-linecap="round"/>',
    key: '<circle cx="8" cy="14.5" r="4.5" fill="#f97316" opacity=".25" stroke="#f97316" stroke-width="2.2"/><path d="M11.5 11.2 20 3M16.5 6.5 19.5 9.5" stroke="#2563eb" stroke-width="2.3" stroke-linecap="round"/>',
    settings: '<circle cx="12" cy="12" r="8" fill="#2563eb" opacity=".15" stroke="#2563eb" stroke-width="2" stroke-dasharray="4 3"/><circle cx="12" cy="12" r="3.4" fill="#f97316"/>',
    shield: '<path d="M12 2.5 19.5 5.5v6c0 5.1-3.3 8.5-7.5 10-4.2-1.5-7.5-4.9-7.5-10v-6z" fill="#2563eb" opacity=".2" stroke="#2563eb" stroke-width="2" stroke-linejoin="round"/><path d="m9 12 2.2 2.2 4.2-4.4" stroke="#f97316" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    student: '<polygon points="12,3 22,8.5 12,14 2,8.5" fill="#2563eb" opacity=".22" stroke="#2563eb" stroke-width="2" stroke-linejoin="round"/><path d="M6.5 11.5v5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-5" stroke="#2563eb" stroke-width="2"/><circle cx="20" cy="14" r="2" fill="#f97316"/>',
    instructor: '<rect x="3" y="4" width="18" height="12" rx="3" fill="#2563eb" opacity=".18" stroke="#2563eb" stroke-width="2"/><path d="M8 20h8M12 16v4" stroke="#2563eb" stroke-width="2" stroke-linecap="round"/><polygon points="10,7.5 15.5,10 10,12.5" fill="#f97316"/>',
    admin: '<polygon points="12,2.5 20.5,6.8 19,16.5 12,21.5 5,16.5 3.5,6.8" fill="#f97316" opacity=".22" stroke="#f97316" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="#2563eb"/>',
    reflect: '<circle cx="12" cy="11" r="7" fill="#2563eb" opacity=".18" stroke="#2563eb" stroke-width="2"/><path d="M9.5 20h5" stroke="#f97316" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="11" r="2.5" fill="#f97316"/>',
    discuss: '<rect x="3" y="4" width="14" height="11" rx="3.5" fill="#2563eb" opacity=".2" stroke="#2563eb" stroke-width="2"/><rect x="9" y="10" width="12" height="9" rx="3" fill="#f97316" opacity=".88"/>',
    match: '<rect x="3.5" y="4.5" width="9" height="12" rx="2.5" fill="#2563eb" opacity=".22" stroke="#2563eb" stroke-width="2"/><rect x="11.5" y="7.5" width="9" height="12" rx="2.5" fill="#f97316" opacity=".9"/>',
    logout: '<path d="M10 20H5.5A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4H10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M15 16l4.5-4L15 8M19 12H9" stroke="#f97316" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    menu: '<path d="M3 6.5h18M3 12h13M3 17.5h18" stroke="#1d4ed8" stroke-width="2.4" stroke-linecap="round"/>',
    arrow: '<path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    play: '<polygon points="6,4 20,12 6,20" fill="currentColor"/>',
    trash: '<path d="M4 6h16M9 6V4h6v2M18 6l-1 14H7L6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    external: '<path d="M14 4h6v6M10 14 20 4M20 14v5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V5.5A1.5 1.5 0 0 1 5.5 4H10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    download: '<path d="M20 15.5v3.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-3.5M7.5 10.5 12 15l4.5-4.5M12 15V3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="3" fill="#f97316" opacity=".25" stroke="#f97316" stroke-width="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke="#2563eb" stroke-width="2.2"/>'
  };

  // All 5 lesson steps harmonized cleanly in Blue + Orange shades
  const STEPS = [
    { key: 'play',     label: 'Play',     icon: 'game',    color: '#f97316', soft: '#fff2e8' },
    { key: 'reflect',  label: 'Reflect',  icon: 'reflect', color: '#1d4ed8', soft: '#e8f1ff' },
    { key: 'learn',    label: 'Learn',    icon: 'book',    color: '#0f2554', soft: '#eef4ff' },
    { key: 'practice', label: 'Practice', icon: 'flask',   color: '#ea580c', soft: '#ffedd5' },
    { key: 'discuss',  label: 'Discuss',  icon: 'discuss', color: '#2563eb', soft: '#dbeafe' }
  ];

  function icon(name, size) {
    size = size || 22;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' + (EMBLEMS[name] || EMBLEMS.game) + '</svg>';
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
    size = size || 120; stroke = stroke || 12; color = color || '#2563eb';
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    const h = size / 2;
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px">'
      + '<svg width="' + size + '" height="' + size + '">'
      + '<circle cx="' + h + '" cy="' + h + '" r="' + r + '" style="stroke:#dce6f5" stroke-width="' + stroke + '" fill="none"/>'
      + '<circle cx="' + h + '" cy="' + h + '" r="' + r + '" style="stroke:' + color + ';transition:stroke-dashoffset .8s ease" stroke-width="' + stroke + '" fill="none" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + h + ' ' + h + ')"/>'
      + '</svg><div class="ring-label"><b>' + (label != null ? label : pct + '%') + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div></div>';
  }
  function stepDots(p, weekId) {
    return '<span class="sdots">' + STEPS.map(st => '<span class="sdot" title="' + st.label + '" style="background:' + (p.completedStages[weekId + ':' + st.key] ? st.color : '#dce6f5') + '"></span>').join('') + '</span>';
  }
  function stat(num, label, iconName, color, soft, go) {
    return '<div class="stat' + (go ? ' stat-click" data-go="' + go : '') + '" style="--k:' + color + ';--ks:' + soft + '">'
      + '<div class="stat-ic">' + icon(iconName, 28) + '</div>'
      + '<div><div class="stat-num">' + num + '</div><div class="stat-label">' + esc(label) + '</div></div></div>';
  }
  function empty(iconName, title, text) {
    return '<div class="empty"><div>' + icon(iconName, 44) + '</div><b>' + esc(title) + '</b>' + (text ? '<p>' + esc(text) + '</p>' : '') + '</div>';
  }
  function short(t, n) {
    n = n || 88; t = String(t || '');
    const i = t.indexOf('. ');
    let s = i > 0 && i < n ? t.slice(0, i + 1) : t;
    return s.length > n ? s.slice(0, n - 1).trim() + '…' : s;
  }
  const prefix = () => (g.GTRouter && g.GTRouter.isHTTP ? '/' : '');
  const slug = url => url.split('/').pop().replace('.html', '');
  const gameHref = url => (g.GTRouter.isHTTP ? '/games/' + slug(url) : url);
  const labHref = url => (g.GTRouter.isHTTP ? '/labs/' + slug(url) : url);
  const roleColor = role => ((g.GTAuth && g.GTAuth.ROLES[role]) || { color: '#2563eb' }).color;

  g.GTUI = { STEPS, icon, esc, initials, avatar, ring, stepDots, stat, empty, short, prefix, gameHref, labHref, roleColor };
})(window);
