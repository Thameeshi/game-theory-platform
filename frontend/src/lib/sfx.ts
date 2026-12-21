class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensure() {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.045, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  click() {
    this.tone(540, 0.06, 'triangle', 0.03);
  }

  success() {
    this.tone(523.25, 0.14, 'sine', 0.05, 0);
    this.tone(659.25, 0.16, 'sine', 0.05, 0.08);
    this.tone(783.99, 0.24, 'triangle', 0.055, 0.16);
  }

  alert() {
    this.tone(280, 0.15, 'sawtooth', 0.03, 0);
    this.tone(220, 0.2, 'sawtooth', 0.03, 0.1);
  }

  flip() {
    this.tone(420, 0.07, 'sine', 0.035, 0);
    this.tone(620, 0.08, 'sine', 0.035, 0.05);
  }
}

export const sfx = new SoundEngine();
