// audio.js — WebAudio synth: engine hum, wind, coin ding, overdrive roar, crash, simple music loop.
export class GameAudio {
  constructor() { this.ctx = null; this.muted = false; this.musicTimer = 0; this.note = 0; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination);
      this.engineOsc = this.ctx.createOscillator(); this.engineOsc.type = 'sawtooth';
      this.engineFilter = this.ctx.createBiquadFilter(); this.engineFilter.type = 'lowpass'; this.engineFilter.frequency.value = 420;
      this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0;
      this.engineOsc.connect(this.engineFilter).connect(this.engineGain).connect(this.master);
      this.engineOsc.start();
      const len = this.ctx.sampleRate; const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.wind = this.ctx.createBufferSource(); this.wind.buffer = buf; this.wind.loop = true;
      this.windFilter = this.ctx.createBiquadFilter(); this.windFilter.type = 'bandpass'; this.windFilter.frequency.value = 700;
      this.windGain = this.ctx.createGain(); this.windGain.gain.value = 0;
      this.wind.connect(this.windFilter).connect(this.windGain).connect(this.master); this.wind.start();
    } catch (e) { this.ctx = null; }
  }
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.5; }
  update(speed, flying, overdrive, dt) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.engineOsc.frequency.setTargetAtTime(55 + speed * 1.5 + (overdrive ? 60 : 0), t, 0.08);
    this.engineGain.gain.setTargetAtTime(flying ? 0.045 : 0, t, 0.15);
    this.windGain.gain.setTargetAtTime(flying ? Math.min(0.14, speed / 700) : 0, t, 0.2);
    this.windFilter.frequency.setTargetAtTime(450 + speed * 7, t, 0.2);
    this.musicTimer -= dt;
    if (flying && this.musicTimer <= 0) {
      this.musicTimer = 0.42;
      const scale = [262, 294, 330, 392, 440, 523, 587, 659];
      this.tone(scale[[0, 2, 4, 2, 5, 4, 2, 1][this.note % 8]], 0.34, 'triangle', 0.035);
      this.note++;
    }
  }
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  coin() { this.tone(1180, 0.09, 'sine', 0.07); setTimeout(() => this.tone(1560, 0.14, 'sine', 0.06), 55); }
  ring() { [660, 880, 1100].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'triangle', 0.07), i * 70)); }
  launch(perfect) { this.tone(perfect ? 520 : 300, 0.5, 'sawtooth', 0.06, perfect ? 1180 : 700); }
  overdrive() { this.tone(180, 1.1, 'sawtooth', 0.1, 920); this.tone(90, 1.1, 'square', 0.05, 460); }
  crash() { this.tone(140, 0.45, 'square', 0.1, 45); }
  stunt() { this.tone(740, 0.22, 'triangle', 0.06, 1180); }
  click() { this.tone(840, 0.06, 'sine', 0.04); }
}
