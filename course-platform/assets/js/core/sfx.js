/* Synthesized Web Audio API Sound Engine (Zero external MP3 downloads!) */
(function (global) {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function enabled() {
    try { return GTStore.load().sfxOn !== false; } catch (e) { return true; }
  }

  function tone(freq, dur, type, vol, delay) {
    if (!enabled()) return;
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  global.GTSfx = {
    click: () => tone(520, 0.055, 'triangle', 0.035),
    nav: () => tone(420, 0.06, 'sine', 0.028),
    ok: () => { tone(523.25, 0.11, 'sine', 0.05, 0); tone(659.25, 0.16, 'sine', 0.05, 0.09); },
    err: () => { tone(220, 0.14, 'sawtooth', 0.03, 0); tone(185, 0.18, 'sawtooth', 0.025, 0.1); },
    win: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'triangle', 0.055, i * 0.085));
    },
    badge: () => {
      [587.33, 783.99, 987.77, 1174.66].forEach((f, i) => tone(f, 0.26, 'sine', 0.05, i * 0.075));
    }
  };
})(window);
