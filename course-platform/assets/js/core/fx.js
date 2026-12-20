/* Canvas2D FX Engine: Confetti Celebrations + Interactive Hero Strategic Network */
(function (global) {
  let parts = [];
  let rafId = null;

  function burst(x, y, count) {
    const canvas = document.getElementById('fx-canvas');
    if (!canvas) return;
    canvas.width = global.innerWidth;
    canvas.height = global.innerHeight;
    const colors = ['#14b8a6', '#38bdf8', '#f59e0b', '#fbbf24', '#6366f1', '#10b981', '#f43f5e'];
    const cx = x != null ? x : canvas.width / 2;
    const cy = y != null ? y : canvas.height * 0.34;
    const n = count || 58;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3 + Math.random() * 8;
      parts.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 3.5,
        sz: 5 + Math.random() * 6,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.25,
        col: colors[i % colors.length],
        life: 75 + Math.random() * 35
      });
    }
    if (!rafId) loop();
  }

  function loop() {
    const canvas = document.getElementById('fx-canvas');
    if (!canvas) { rafId = null; return; }
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts = parts.filter(p => p.life > 0);
    parts.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.vx *= 0.985;
      p.rot += p.vr;
      p.life--;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 45));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.col;
      ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.6);
      ctx.restore();
    });
    if (parts.length > 0) rafId = requestAnimationFrame(loop);
    else { ctx.clearRect(0, 0, canvas.width, canvas.height); rafId = null; }
  }

  /* Subtle interactive graph network inside hero stage */
  let heroTimer = null;
  function mountHeroGraph(canvas) {
    if (!canvas) return;
    if (heroTimer) cancelAnimationFrame(heroTimer);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    const mouse = { x: -999, y: -999 };
    const nodes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00055,
      vy: (Math.random() - 0.5) * 0.00055,
      r: 2 + (i % 3),
      gold: i % 5 === 0
    }));

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = Math.max(300, Math.floor(rect.width));
      h = canvas.height = Math.max(200, Math.floor(rect.height));
    }
    resize();
    global.addEventListener('resize', resize);
    canvas.parentElement.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.parentElement.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });

    function tick() {
      if (!document.body.contains(canvas)) return;
      ctx.clearRect(0, 0, w, h);
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
        if (n.y < 0.04 || n.y > 0.96) n.vy *= -1;
      });
      for (let i = 0; i < nodes.length; i++) {
        const ax = nodes[i].x * w, ay = nodes[i].y * h;
        for (let j = i + 1; j < nodes.length; j++) {
          const bx = nodes[j].x * w, by = nodes[j].y * h;
          const d = Math.hypot(ax - bx, ay - by);
          if (d < 135) {
            ctx.strokeStyle = 'rgba(94,234,212,' + ((1 - d / 135) * 0.24).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          }
        }
        const dm = Math.hypot(ax - mouse.x, ay - mouse.y);
        if (dm < 160) {
          ctx.strokeStyle = 'rgba(251,191,36,' + ((1 - dm / 160) * 0.55).toFixed(3) + ')';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = nodes[i].gold ? '#fbbf24' : '#5eead4';
        ctx.beginPath(); ctx.arc(ax, ay, nodes[i].r, 0, Math.PI * 2); ctx.fill();
      }
      heroTimer = requestAnimationFrame(tick);
    }
    tick();
  }

  /* Animated SVG progress ring markup */
  function progressRingSVG(pct, size, stroke, label) {
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const off = circ * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">'
      + '<defs><linearGradient id="gtRingG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#fbbf24"/></linearGradient></defs>'
      + '<circle cx="' + (size/2) + '" cy="' + (size/2) + '" r="' + r + '" stroke="rgba(148,163,184,0.2)" stroke-width="' + stroke + '" fill="none"/>'
      + '<circle cx="' + (size/2) + '" cy="' + (size/2) + '" r="' + r + '" stroke="url(#gtRingG)" stroke-width="' + stroke + '" fill="none" stroke-linecap="round" '
      + 'stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + (size/2) + ' ' + (size/2) + ')" style="transition:stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1);"/>'
      + '<text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" fill="#f8fafc" font-size="' + Math.round(size * 0.22) + '" font-weight="900">' + (label != null ? label : (pct + '%')) + '</text>'
      + '</svg>';
  }

  global.GTFx = { burst, mountHeroGraph, progressRingSVG };
})(window);
