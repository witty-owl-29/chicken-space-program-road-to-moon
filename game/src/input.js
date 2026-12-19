// input.js — keyboard, mouse drag launch/steer, and basic touch buttons.
export class Input {
  constructor(canvas) {
    this.keys = {}; this.pressed = {};
    this.mouse = { x: 640, y: 360, down: false, dragX: 0, dragY: 0, startX: 0, startY: 0 };
    this.touch = { left: false, right: false, up: false, down: false, boost: false };
    window.addEventListener('keydown', e => {
      const k = e.key.toLowerCase();
      if (!this.keys[k]) this.pressed[k] = true;
      this.keys[k] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    });
    window.addEventListener('keyup', e => { this.keys[e.key.toLowerCase()] = false; });
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      const c = e.touches ? e.touches[0] : e;
      return { x: (c.clientX - r.left) * 1280 / r.width, y: (c.clientY - r.top) * 720 / r.height };
    };
    canvas.addEventListener('mousedown', e => { const p = pos(e); this.mouse.down = true; this.mouse.startX = p.x; this.mouse.startY = p.y; this.mouse.x = p.x; this.mouse.y = p.y; this.pressed['mouse'] = true; });
    window.addEventListener('mousemove', e => { const p = pos(e); this.mouse.x = p.x; this.mouse.y = p.y; if (this.mouse.down) { this.mouse.dragX = p.x - this.mouse.startX; this.mouse.dragY = p.y - this.mouse.startY; } });
    window.addEventListener('mouseup', () => { if (this.mouse.down) this.pressed['mouseUp'] = true; this.mouse.down = false; });
    canvas.addEventListener('touchstart', e => { const p = pos(e); this.mouse.down = true; this.mouse.startX = p.x; this.mouse.startY = p.y; this.mouse.x = p.x; this.mouse.y = p.y; this.pressed['mouse'] = true; e.preventDefault(); }, { passive: false });
    canvas.addEventListener('touchmove', e => { const p = pos(e); this.mouse.x = p.x; this.mouse.y = p.y; this.mouse.dragX = p.x - this.mouse.startX; this.mouse.dragY = p.y - this.mouse.startY; e.preventDefault(); }, { passive: false });
    canvas.addEventListener('touchend', e => { this.pressed['mouseUp'] = true; this.mouse.down = false; e.preventDefault(); }, { passive: false });
  }
  flight() {
    const k = this.keys;
    return {
      left: !!(k['a'] || k['arrowleft'] || this.touch.left),
      right: !!(k['d'] || k['arrowright'] || this.touch.right),
      up: !!(k['w'] || k['arrowup'] || this.touch.up),
      down: !!(k['s'] || k['arrowdown'] || this.touch.down),
      boost: !!(k[' '] || this.touch.boost),
      throttle: !!(k['shift']),
      mouseSteer: this.mouse.down ? Math.max(-1, Math.min(1, this.mouse.dragX / 180)) : 0,
      mousePitch: this.mouse.down ? Math.max(-1, Math.min(1, -this.mouse.dragY / 180)) : 0
    };
  }
  take(key) { const v = !!this.pressed[key]; delete this.pressed[key]; return v; }
  endFrame() { this.pressed = {}; }
}
