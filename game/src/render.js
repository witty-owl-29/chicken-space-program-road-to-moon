// render.js — chase-camera pseudo-3D scene: sky, misty hills, river, cloud sea, storm, course objects.
import { W, H, PALETTE, clamp, lerp, hash, mixColor, zoneAt, zoneBlend } from './config.js';
import { riverX } from './world.js';
import { drawEggspress } from './aircraft.js';

export function projector(G) {
  const f = G.f, cam = G.cam;
  const horizon = 348 + clamp((f.y - cam.y) * 1.1, -46, 46) + f.pitch * 26;
  return {
    horizon,
    project(x, y, z) {
      const dz = z - f.z;
      const s = 700 / (dz + 34);
      return { x: W / 2 + (x - cam.x) * s, y: horizon - (y - cam.y) * s, s, dz };
    }
  };
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); ctx.fill();
}
function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
export function drawSky(ctx, G) {
  const blend = zoneBlend(G.f.z);
  const top = mixColor(blend.a.skyTop, blend.b.skyTop, blend.t);
  const bot = mixColor(blend.a.skyBot, blend.b.skyBot, blend.t);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(0.62, bot); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const zone = zoneAt(G.f.z).id;
  if (zone === 'space' || zone === 'strato') {
    for (let i = 0; i < 130; i++) {
      const x = hash(i * 3.1) * W, y = hash(i * 7.7) * 430;
      ctx.globalAlpha = 0.35 + hash(i) * 0.65;
      ellipse(ctx, x, y, 1.6, 1.6, '#FFF4DC');
    }
    ctx.globalAlpha = 1;
  }
  // Sun with soft halo (the Moon takes over in space, drawn in the course).
  if (zone !== 'space') {
    const sx = 1085 - (G.cam.x * 0.7), sy = 104;
    ellipse(ctx, sx, sy, 74, 74, 'rgba(255,200,87,0.28)');
    ellipse(ctx, sx, sy, 46, 46, PALETTE.gold);
    ellipse(ctx, sx - 12, sy - 12, 30, 30, '#FFD98A');
  }
  // Distant rounded hills, two misty layers, parallax with travel.
  drawCloudBanks(ctx, G, zone);
  drawHillLayer(ctx, G, 392, 120, zone === 'space' ? '#2A3160' : '#7FBF72', 0.012);
  ctx.fillStyle = zone === 'space' ? 'rgba(20,26,61,0.25)' : 'rgba(223,244,255,0.5)';
  ctx.fillRect(0, 330, W, 46);
  drawHillLayer(ctx, G, 430, 92, zone === 'space' ? '#39406E' : '#5FA85C', 0.03);
  if (zone === 'misty' || zone === 'garden') {
    ctx.fillStyle = 'rgba(223,244,255,0.42)'; ctx.fillRect(0, 398, W, 34);
  }
  // Snow-capped rounded peaks far left/right (never sharp).
  if (zone !== 'space') for (const px of [120, 1160]) {
    ctx.fillStyle = '#7FB8A8'; ctx.beginPath();
    ctx.moveTo(px - 150, 400); ctx.quadraticCurveTo(px, 196, px + 150, 400); ctx.closePath(); ctx.fill();
    // Snow cap hugs the peak curve (apex y≈298): same dome, scalloped snow line.
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath();
    ctx.moveTo(px - 56, 318); ctx.quadraticCurveTo(px, 282, px + 56, 318);
    ctx.quadraticCurveTo(px + 38, 306, px + 20, 320);
    ctx.quadraticCurveTo(px, 308, px - 20, 320);
    ctx.quadraticCurveTo(px - 38, 306, px - 56, 318); ctx.fill();
  }
}
// Merged cloud banks: continuous flat layered strata across the sky,
// cream tops with teal shadow undersides, flowing into a storm bank right.
function drawCloudBanks(ctx, G, zone) {
  if (zone === 'space' || zone === 'strato') return;
  const drift = (G.f.z * 0.05 + G.cam.x * 1.4) % 320;
  const strata = [
    { y: 214, h: 16, a: 0.22 }, { y: 264, h: 20, a: 0.3 }
  ];
  for (const st of strata) {
    for (let x = -360; x < W + 360; x += 150) {
      const cx = x - drift + Math.sin((x + st.y) * 0.01) * 22;
      const storm = Math.max(0, Math.min(1, (cx - 820) / 380));
      const top = mixColor('#FFF4DC', '#78839F', storm * 0.8);
      const under = mixColor('#BFE3F2', '#4A5878', storm * 0.85);
      ctx.globalAlpha = st.a;
      ellipse(ctx, cx, st.y + 7, 128, st.h, under);
      ellipse(ctx, cx - 34, st.y - 4, 92, st.h * 0.92, top);
      ellipse(ctx, cx + 52, st.y - 1, 84, st.h * 0.8, top);
    }
  }
  ctx.globalAlpha = 1;
}
function drawHillLayer(ctx, G, baseY, amp, color, parallax) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 32) {
    const wx = x + G.f.z * parallax * 10 + G.cam.x * 2.2;
    const y = baseY - Math.abs(Math.sin(wx * 0.004)) * amp - Math.sin(wx * 0.011) * 18;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}
export function drawGround(ctx, G, P) {
  const zone = zoneAt(G.f.z).id;
  const greens = zone === 'space' ? ['#8E93B8', '#7C82A8'] : zone === 'storm' ? ['#5E9B5C', '#559254'] : ['#84C464', '#7AB95C'];
  let prev = null;
  for (let i = 26; i >= 0; i--) {
    const dz = Math.pow(i / 26, 1.7) * 920;
    const z = G.f.z + dz;
    const seg = Math.floor(z / 46);
    const left = P.project(-300, 0, z), right = P.project(300, 0, z);
    if (prev) {
      ctx.fillStyle = greens[Math.abs(seg) % 2];
      ctx.beginPath();
      ctx.moveTo(left.x, left.y); ctx.lineTo(right.x, right.y);
      ctx.lineTo(prev.right.x, prev.right.y); ctx.lineTo(prev.left.x, prev.left.y);
      ctx.closePath(); ctx.fill();
      // Turquoise river winding through the valley.
      const rx = riverX(z), prx = riverX(prev.z);
      const r1 = P.project(rx - 5, 0.4, z), r2 = P.project(rx + 5, 0.4, z);
      const r3 = P.project(prx + 5, 0.4, prev.z), r4 = P.project(prx - 5, 0.4, prev.z);
      if (zone !== 'space') {
        ctx.fillStyle = PALETTE.turq; ctx.beginPath();
        ctx.moveTo(r1.x, r1.y); ctx.lineTo(r2.x, r2.y); ctx.lineTo(r3.x, r3.y); ctx.lineTo(r4.x, r4.y);
        ctx.closePath(); ctx.fill();
      }
      // Golden farm field patches alternating sides.
      if (Math.abs(seg) % 3 === 0 && zone === 'misty') {
        const side = seg % 2 === 0 ? -1 : 1;
        const a = P.project(side * 52, 0.3, z), b = P.project(side * 150, 0.3, z);
        const c = P.project(side * 150, 0.3, prev.z), d = P.project(side * 52, 0.3, prev.z);
        ctx.fillStyle = 'rgba(255,200,87,0.75)'; ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
      }
    }
    prev = { left, right, z };
  }
  // Merged flat cloud sea: one continuous layered sheet, flowing into the storm.
  if (G.f.z > 1300) drawCloudSea(ctx, G, P);
}
function drawCloudSea(ctx, G, P) {
  for (let row = 13; row >= 0; row--) {
    const z = G.f.z + 46 + row * 64;
    const stormT = clamp((z - 3000) / 900, 0, 1) * (z > 5400 ? clamp((6200 - z) / 800, 0, 1) : 1);
    for (let k = -5; k <= 5; k++) {
      const x = k * 47 + Math.sin(z * 0.01 + k) * 13;
      const p = P.project(x, 62 + Math.sin(k * 2.1 + row) * 4, z);
      if (p.y < P.horizon - 30 || p.y > H + 90) continue;
      const rx = 74 * p.s * 0.55, ry = 17 * p.s * 0.55;
      ellipse(ctx, p.x, p.y, rx, ry, mixColor('#FFFFFF', '#5B6788', stormT * 0.72));
      ellipse(ctx, p.x - rx * 0.32, p.y - ry * 0.5, rx * 0.58, ry * 0.82, mixColor('#FFF4DC', '#78839F', stormT * 0.66));
    }
  }
  // Distant storm wall with lightning and rain shafts, readable hazard.
  const zone = zoneAt(G.f.z).id;
  if (zone === 'misty' || zone === 'garden' || zone === 'storm') {
    const p = P.project(275, 200, G.f.z + 880);
    for (let i = 0; i < 6; i++)
      ellipse(ctx, p.x + (i - 2.5) * 46, p.y + Math.sin(i * 2.4) * 13, 56, 24, 'rgba(61,74,107,0.82)');
    ctx.strokeStyle = 'rgba(120,150,200,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const rx = p.x - 170 + hash(i * 3 + Math.floor(G.t * 3)) * 340;
      ctx.beginPath(); ctx.moveTo(rx, p.y + 26); ctx.lineTo(rx - 12, p.y + 108); ctx.stroke();
    }
    if (Math.sin(G.t * 2.3) > 0.86) {
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4; ctx.beginPath();
      let lx = p.x - 40, ly = p.y + 18; ctx.moveTo(lx, ly);
      for (let i = 0; i < 4; i++) { lx += (i % 2 ? -18 : 22); ly += 30; ctx.lineTo(lx, ly); }
      ctx.stroke();
    }
  }
}
function drawPine(ctx, p, s) {
  const u = p.s * s * 0.68;
  ctx.fillStyle = PALETTE.brown; ctx.fillRect(p.x - 0.7 * u, p.y - 4 * u, 1.4 * u, 4 * u);
  const layers = [[7, 5], [5.4, 10], [3.6, 15]];
  for (const [wdt, top] of layers) {
    ctx.fillStyle = '#2E7D46'; ctx.beginPath();
    ctx.moveTo(p.x - wdt * u, p.y - (top - 5) * u);
    ctx.quadraticCurveTo(p.x, p.y - (top + 4) * u, p.x + wdt * u, p.y - (top - 5) * u);
    ctx.quadraticCurveTo(p.x, p.y - (top - 1.5) * u, p.x - wdt * u, p.y - (top - 5) * u);
    ctx.fill();
  }
}
function drawHouse(ctx, p, s, hue) {
  const u = p.s * s * 0.66;
  const walls = ['#FFF4DC', '#FFE3B3', '#FFD1C2', '#D8F7E8'][hue];
  const roofs = [PALETTE.red, PALETTE.orange, PALETTE.brown, PALETTE.purple][hue];
  roundRect(ctx, p.x - 8 * u, p.y - 9 * u, 16 * u, 9 * u, 1.2 * u, walls);
  ctx.fillStyle = roofs; ctx.beginPath();
  ctx.moveTo(p.x - 10 * u, p.y - 9 * u); ctx.lineTo(p.x, p.y - 16 * u); ctx.lineTo(p.x + 10 * u, p.y - 9 * u); ctx.closePath(); ctx.fill();
  roundRect(ctx, p.x - 2 * u, p.y - 6.5 * u, 4 * u, 6.5 * u, 1.6 * u, PALETTE.brown);
  roundRect(ctx, p.x - 6.6 * u, p.y - 7.4 * u, 3.4 * u, 3.4 * u, 0.8 * u, '#BFE9FF');
  roundRect(ctx, p.x + 3.2 * u, p.y - 7.4 * u, 3.4 * u, 3.4 * u, 0.8 * u, '#BFE9FF');
}
function drawIsland(ctx, p, s, t) {
  const u = p.s * s;
  ctx.fillStyle = '#8A6A4F'; ctx.beginPath();
  ctx.moveTo(p.x - 20 * u, p.y); ctx.quadraticCurveTo(p.x, p.y + 26 * u, p.x + 20 * u, p.y);
  ctx.quadraticCurveTo(p.x, p.y + 7 * u, p.x - 20 * u, p.y); ctx.fill();
  ellipse(ctx, p.x, p.y - 1.5 * u, 21 * u, 5.5 * u, PALETTE.green);
  ellipse(ctx, p.x - 7 * u, p.y - 4 * u, 10 * u, 3.6 * u, '#A8E284');
  // Sky waterfall
  ctx.fillStyle = 'rgba(64,217,207,0.75)';
  ctx.fillRect(p.x + 9 * u, p.y + 1 * u, 3.4 * u, 30 * u);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 4; i++) ellipse(ctx, p.x + 10.7 * u, p.y + (6 + ((t * 14 + i * 8) % 26)) * u, 1.5 * u, 2.6 * u, 'rgba(255,255,255,0.75)');
  drawPine(ctx, { x: p.x - 8 * u, y: p.y - 3 * u, s: p.s }, s * 0.75);
  ellipse(ctx, p.x + 4 * u, p.y - 6 * u, 4.6 * u, 4.6 * u, PALETTE.orange);
  ellipse(ctx, p.x + 4 * u, p.y - 6 * u, 2.4 * u, 2.4 * u, PALETTE.gold);
}
function drawBalloon(ctx, p, s, hue, t) {
  const u = p.s * 0.62;
  const bob = Math.sin(t * 1.4 + p.x) * 1.2 * u;
  const cols = [[PALETTE.red, PALETTE.cream], [PALETTE.turq, PALETTE.gold], [PALETTE.purple, PALETTE.cream], [PALETTE.orange, PALETTE.red], [PALETTE.sky, PALETTE.cream]][hue];
  for (let i = -2; i <= 2; i++)
    ellipse(ctx, p.x + i * 3.4 * u, p.y + bob, 4.6 * u, 10.5 * u, cols[Math.abs(i) % 2]);
  ctx.strokeStyle = PALETTE.brown; ctx.lineWidth = Math.max(1, 0.5 * u);
  ctx.beginPath(); ctx.moveTo(p.x - 5 * u, p.y + 8 * u + bob); ctx.lineTo(p.x - 3 * u, p.y + 14 * u + bob);
  ctx.moveTo(p.x + 5 * u, p.y + 8 * u + bob); ctx.lineTo(p.x + 3 * u, p.y + 14 * u + bob); ctx.stroke();
  roundRect(ctx, p.x - 3.6 * u, p.y + 14 * u + bob, 7.2 * u, 5 * u, 1 * u, PALETTE.brown);
}
function drawRock(ctx, p, s, t) {
  const u = p.s;
  ctx.fillStyle = '#6B7299'; ctx.beginPath();
  const pts = [[-11, 2], [-7, -8], [1, -12], [10, -6], [12, 4], [4, 10], [-6, 9]];
  pts.forEach(([dx, dy], i) => i === 0 ? ctx.moveTo(p.x + dx * u, p.y + dy * u) : ctx.lineTo(p.x + dx * u, p.y + dy * u));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8E93B8'; ctx.beginPath();
  ctx.moveTo(p.x - 7 * u, p.y - 8 * u); ctx.lineTo(p.x + 1 * u, p.y - 12 * u); ctx.lineTo(p.x + 3 * u, p.y - 2 * u); ctx.lineTo(p.x - 4 * u, p.y); ctx.closePath(); ctx.fill();
  ellipse(ctx, p.x + 5 * u, p.y - 4 * u, 2.2 * u, 3.6 * u, PALETTE.purple);
  ellipse(ctx, p.x - 4 * u, p.y + 4 * u, 1.7 * u, 2.8 * u, PALETTE.turq);
}
function drawObject(ctx, G, P, o) {
  const p = P.project(o.x, o.y, o.z);
  if (p.dz < -14 || p.dz > 920) return;
  if (p.dz < 24 && ['pine','house','island','balloon','rock','cloud'].includes(o.type)) return;
  if (p.x < -260 || p.x > W + 260 || p.y < -260 || p.y > H + 260) return;
  const u = p.s, t = G.t;
  if (o.type === 'pine') drawPine(ctx, p, o.s);
  else if (o.type === 'house') drawHouse(ctx, p, o.s, o.hue);
  else if (o.type === 'island') drawIsland(ctx, p, o.s, t);
  else if (o.type === 'balloon') { if (!o.hit) drawBalloon(ctx, p, o.r / 10, o.hue, t); }
  else if (o.type === 'rock') { if (!o.hit) drawRock(ctx, p, 1, t); }
  else if (o.type === 'cloud') {
    const base = o.storm ? 'rgba(70,80,110,0.92)' : 'rgba(255,255,255,0.94)';
    const lite = o.storm ? 'rgba(95,106,140,0.92)' : 'rgba(255,244,220,0.95)';
    ellipse(ctx, p.x, p.y, 30 * u * o.s * 0.62, 6.4 * u * o.s * 0.62, base);
    ellipse(ctx, p.x - 16 * u * o.s * 0.62, p.y - 3.4 * u * o.s * 0.62, 19 * u * o.s * 0.62, 5.4 * u * o.s * 0.62, lite);
    ellipse(ctx, p.x + 17 * u * o.s * 0.62, p.y - 2.6 * u * o.s * 0.62, 17 * u * o.s * 0.62, 4.8 * u * o.s * 0.62, lite);
  } else if (o.type === 'coin' && !o.taken) {
    const spin = Math.abs(Math.cos(t * 4 + o.z * 0.05));
    ellipse(ctx, p.x, p.y, Math.max(1.5, 2.5 * u * spin), 2.5 * u, PALETTE.gold);
    ctx.strokeStyle = '#D99A26'; ctx.lineWidth = Math.max(1, 0.55 * u);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, Math.max(1.2, 1.7 * u * spin), 1.7 * u, 0, 0, Math.PI * 2); ctx.stroke();
    ellipse(ctx, p.x, p.y, Math.max(0.8, 0.8 * u * spin), 0.8 * u, '#FFE9A8');
  } else if (o.type === 'ring') {
    const r = o.r * u;
    ctx.strokeStyle = o.passed ? 'rgba(146,211,110,0.95)' : 'rgba(255,200,87,0.45)';
    ctx.lineWidth = Math.max(4, 5.2 * u);
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 2.6 * u, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = o.passed ? PALETTE.green : PALETTE.gold;
    ctx.lineWidth = Math.max(3, 3.0 * u);
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#FFF4DC'; ctx.lineWidth = Math.max(1, 0.7 * u);
    ctx.setLineDash([2.4 * u, 2.8 * u]); ctx.lineDashOffset = -t * 26;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = t * 2 + i * Math.PI / 2;
      ellipse(ctx, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, Math.max(1.4, 0.9 * u), Math.max(1.4, 0.9 * u), '#FFFFFF');
    }
  } else if (o.type === 'wind') {
    // Ribbon tube: translucent rings + flowing streaks toward the pilot.
    for (let k = 0; k < 5; k++) {
      const q = P.project(o.x + Math.sin((o.z + k * 46) * 0.01) * 4, o.y + Math.cos(k * 1.3) * 3, o.z + k * 46);
      if (q.dz < 0 || q.dz > 920) continue;
      ctx.strokeStyle = o.color; ctx.globalAlpha = 0.5 - k * 0.06;
      ctx.lineWidth = Math.max(2, 1.5 * q.s);
      ctx.beginPath(); ctx.arc(q.x, q.y, o.r * q.s * 0.82, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = o.color; ctx.lineWidth = Math.max(1.6, 0.8 * u);
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + t * 2.4;
      const sx = p.x + Math.cos(a) * o.r * u * 0.6, sy = p.y + Math.sin(a) * o.r * u * 0.6;
      ctx.beginPath(); ctx.moveTo(sx, sy - 3.2 * u); ctx.lineTo(sx, sy + 3.2 * u); ctx.stroke();
    }
  } else if (o.type === 'fuel' && !o.taken) {
    roundRect(ctx, p.x - 2.6 * u, p.y - 3.6 * u, 5.2 * u, 7.2 * u, 1 * u, PALETTE.red);
    roundRect(ctx, p.x - 1.4 * u, p.y - 5 * u, 2.8 * u, 1.8 * u, 0.7 * u, '#21324A');
    ctx.fillStyle = '#FFF4DC'; ctx.font = 'bold ' + Math.max(7, 3.6 * u) + 'px system-ui';
    ctx.textAlign = 'center'; ctx.fillText('F', p.x, p.y + 1.4 * u);
  } else if (o.type === 'egg' && !o.taken) {
    ellipse(ctx, p.x, p.y, 2.8 * u, 3.7 * u, '#FFF4DC');
    ellipse(ctx, p.x - 0.9 * u, p.y - 1.2 * u, 1 * u, 1.5 * u, '#FFFFFF');
    ellipse(ctx, p.x, p.y + 0.6 * u, 1.3 * u, 1.3 * u, PALETTE.gold);
  } else if (o.type === 'star' && !o.taken) {
    ctx.fillStyle = PALETTE.gold; ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5 + t * 1.6;
      const rr = (k % 2 ? 1.7 : 3.8) * u;
      const px = p.x + Math.cos(a) * rr, py = p.y + Math.sin(a) * rr;
      k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (o.type === 'pad') {
    const a = P.project(o.x - 13, 0.5, o.z), b = P.project(o.x + 13, 0.5, o.z);
    const c = P.project(o.x + 13, 0.5, o.z + o.len), d = P.project(o.x - 13, 0.5, o.z + o.len);
    ctx.fillStyle = '#4A5568'; ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#FFF4DC'; ctx.lineWidth = Math.max(1.4, 0.8 * u); ctx.setLineDash([3 * u, 3 * u]);
    const m1 = P.project(o.x, 0.6, o.z), m2 = P.project(o.x, 0.6, o.z + o.len);
    ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke(); ctx.setLineDash([]);
    for (let k = 0; k <= 5; k++) {
      const l1 = P.project(o.x - 13, 1, o.z + k * o.len / 5), l2 = P.project(o.x + 13, 1, o.z + k * o.len / 5);
      ellipse(ctx, l1.x, l1.y, Math.max(1.6, 0.8 * l1.s), Math.max(1.6, 0.8 * l1.s), PALETTE.gold);
      ellipse(ctx, l2.x, l2.y, Math.max(1.6, 0.8 * l2.s), Math.max(1.6, 0.8 * l2.s), PALETTE.gold);
    }
  } else if (o.type === 'moonflag') {
    ellipse(ctx, p.x, p.y, 30 * u, 30 * u, '#E8EAF6');
    ellipse(ctx, p.x - 10 * u, p.y - 8 * u, 7 * u, 7 * u, '#C9CCE0');
    ellipse(ctx, p.x + 12 * u, p.y + 10 * u, 5 * u, 5 * u, '#C9CCE0');
    ctx.strokeStyle = '#FFF4DC'; ctx.lineWidth = Math.max(2, 0.8 * u);
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 28 * u); ctx.lineTo(p.x, p.y - 48 * u); ctx.stroke();
    ctx.fillStyle = PALETTE.red; ctx.beginPath();
    ctx.moveTo(p.x, p.y - 48 * u); ctx.lineTo(p.x + 20 * u, p.y - 42 * u); ctx.lineTo(p.x, p.y - 35 * u); ctx.closePath(); ctx.fill();
    ellipse(ctx, p.x + 7 * u, p.y - 41.5 * u, 2.6 * u, 2.6 * u, PALETTE.cream);
  }
}
export function drawScene(ctx, G) {
  const P = projector(G);
  ctx.save();
  if (G.shake > 0) ctx.translate((hash(Math.floor(G.t * 40)) - 0.5) * G.shake * 14, (hash(Math.floor(G.t * 40) + 9) - 0.5) * G.shake * 10);
  drawSky(ctx, G);
  drawGround(ctx, G, P);
  const visible = G.objs.filter(o => o.z > G.f.z - 30 && o.z < G.f.z + 940 && !(o.type === 'cloud' && Math.floor(o.z / 98) % 2 === 0) && !(o.type === 'pine' && Math.floor(o.z / 42) % 2 === 0));
  visible.sort((a, b) => b.z - a.z);
  for (const o of visible) drawObject(ctx, G, P, o);
  // Speed streaks at boost / overdrive (FOV kick feel).
  if (G.f.boost || G.f.overdrive > 0) {
    ctx.strokeStyle = G.f.overdrive > 0 ? 'rgba(255,200,87,0.65)' : 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 18; i++) {
      const a = hash(i * 7 + Math.floor(G.t * 9)) * Math.PI * 2;
      const r1 = 300 + hash(i + Math.floor(G.t * 9)) * 260;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1 * 0.62);
      ctx.lineTo(W / 2 + Math.cos(a) * (r1 + 64), H / 2 + Math.sin(a) * (r1 + 64) * 0.62);
      ctx.stroke();
    }
  }
  drawParticles(ctx, G, P);
  // V2 flight-path guide: bold chevrons from the plane to the next gold ring.
  const nextRing = G.objs.find(o => o.type === 'ring' && o.z > G.f.z && !o.passed);
  if (nextRing && G.state === 'fly') {
    const rp = P.project(nextRing.x, nextRing.y, nextRing.z);
    const sx = W / 2 + (G.f.x - G.cam.x) * 7.5, sy = 430 - clamp((G.f.y - G.cam.y) * 2.6, -70, 70);
    ctx.strokeStyle = 'rgba(255,200,87,0.95)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.setLineDash([4, 22]); ctx.lineDashOffset = -G.t * 90;
    ctx.beginPath(); ctx.moveTo(sx, sy - 70); ctx.quadraticCurveTo((sx + rp.x) / 2, Math.min(sy, rp.y) - 60, rp.x, rp.y); ctx.stroke();
    ctx.setLineDash([]);
    const ang = Math.atan2(rp.y - (sy - 70), rp.x - sx);
    ctx.fillStyle = PALETTE.gold; ctx.beginPath();
    ctx.moveTo(rp.x + Math.cos(ang) * 26, rp.y + Math.sin(ang) * 26);
    ctx.lineTo(rp.x + Math.cos(ang + 2.6) * 24, rp.y + Math.sin(ang + 2.6) * 24);
    ctx.lineTo(rp.x + Math.cos(ang - 2.6) * 24, rp.y + Math.sin(ang - 2.6) * 24);
    ctx.closePath(); ctx.fill();
  }
  // The Eggspress, chase view, a touch small so rings feel roomy.
  const px = W / 2 + (G.f.x - G.cam.x) * 7.5;
  const py = 466 - clamp((G.f.y - G.cam.y) * 2.6, -70, 70) + Math.sin(G.t * 2.2) * 3;
  G.planeScreen = { x: px, y: py };
  // Soft shadow on the ground far below sells altitude.
  const sh = P.project(G.f.x, 0, G.f.z + 26);
  ellipse(ctx, sh.x, Math.min(H - 24, sh.y), clamp(90 - G.f.y * 0.22, 26, 90), clamp(16 - G.f.y * 0.04, 5, 16), 'rgba(33,50,74,0.28)');
  ellipse(ctx, px, py, 150, 92, 'rgba(255,244,220,0.20)');
  if (!G.hidePlane) drawEggspress(ctx, px, py, G.planeScale || 1.14, {
    bank: G.f.bank * 0.62, pitch: G.f.pitch, tier: G.save.tier, t: G.t,
    overdrive: G.f.overdrive > 0, boost: G.f.boost, roll: G.f.roll, view: 'rear',
    mood: G.state === 'results' && G.f.rating === 'CRASH' ? 'dizzy' : 'happy'
  });
  drawPopups(ctx, G);
  ctx.restore();
}
function drawParticles(ctx, G, P) {
  for (const pt of G.particles) {
    const p = P.project(pt.x, pt.y, pt.z);
    if (p.dz < -10) continue;
    ctx.globalAlpha = clamp(pt.life, 0, 1);
    ellipse(ctx, p.x, p.y, Math.max(1.4, pt.r * p.s), Math.max(1.4, pt.r * p.s), pt.color);
  }
  ctx.globalAlpha = 1;
}
function drawPopups(ctx, G) {
  ctx.textAlign = 'center';
  for (const pop of G.popups) {
    ctx.globalAlpha = clamp(pop.life, 0, 1);
    ctx.font = '900 ' + pop.size + 'px system-ui, sans-serif';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(33,50,74,0.85)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;
}
export function burst(G, x, y, z, color, n, spread) {
  for (let i = 0; i < n; i++) {
    G.particles.push({
      x, y, z, r: 0.7 + hash(G.t * 100 + i) * 1.1, life: 0.9,
      vx: (hash(i * 3 + G.t) - 0.5) * (spread || 18),
      vy: (hash(i * 5 + G.t) - 0.3) * (spread || 18),
      vz: (hash(i * 7 + G.t) - 0.5) * 10, color
    });
  }
}
