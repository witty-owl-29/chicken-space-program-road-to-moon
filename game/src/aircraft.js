// aircraft.js — Captain Cluck and The Eggspress, drawn fresh in canvas paths (chase view).
import { PALETTE, TIERS } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function wingShape(ctx, side, s, color, trim) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(side * 18 * s, 6 * s);
  ctx.quadraticCurveTo(side * 105 * s, -26 * s, side * 172 * s, -34 * s);
  ctx.quadraticCurveTo(side * 182 * s, -18 * s, side * 168 * s, -2 * s);
  ctx.quadraticCurveTo(side * 95 * s, 22 * s, side * 20 * s, 26 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = trim; ctx.beginPath();
  ctx.moveTo(side * 150 * s, -31 * s);
  ctx.quadraticCurveTo(side * 182 * s, -18 * s, side * 168 * s, -2 * s);
  ctx.quadraticCurveTo(side * 148 * s, 4 * s, side * 140 * s, -8 * s);
  ctx.closePath(); ctx.fill();
}
function goldenEnergyWing(ctx, side, s, t) {
  for (let layer = 0; layer < 3; layer++) {
    const flap = Math.sin(t * 9 - layer * 0.7) * 14 * s;
    ctx.fillStyle = ['rgba(255,200,87,0.92)', 'rgba(255,149,86,0.82)', 'rgba(255,244,220,0.9)'][layer];
    ctx.beginPath();
    ctx.moveTo(side * 24 * s, -6 * s);
    for (let f = 0; f < 5; f++) {
      const fx = side * (70 + f * 52 - layer * 16) * s;
      const fy = (-58 - f * 17 + layer * 20) * s + flap * (f / 4);
      ctx.quadraticCurveTo(fx - side * 26 * s, fy - 30 * s, fx, fy);
      ctx.quadraticCurveTo(fx - side * 8 * s, fy + 26 * s, side * (52 + f * 40) * s, (16 - layer * 6) * s);
    }
    ctx.quadraticCurveTo(side * 40 * s, 30 * s, side * 24 * s, -6 * s);
    ctx.fill();
  }
}
export function drawCaptainCluck(ctx, s, t, mood) {
  // Head: big, alive, readable at thumbnail size.
  ellipse(ctx, 0, -66 * s, 34 * s, 36 * s, '#FFF4DC');
  ellipse(ctx, -30 * s, -52 * s, 11 * s, 16 * s, '#FFF4DC');
  ellipse(ctx, 30 * s, -52 * s, 11 * s, 16 * s, '#FFF4DC');
  // Comb
  ctx.fillStyle = PALETTE.red;
  for (let i = -1; i <= 1; i++) ellipse(ctx, i * 13 * s, (-104 + Math.abs(i) * 6) * s, 10 * s, 13 * s, PALETTE.red);
  // Leather helmet with stitching
  ctx.fillStyle = PALETTE.brown; ctx.beginPath();
  ctx.ellipse(0, -78 * s, 36 * s, 30 * s, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.strokeStyle = '#FFF4DC'; ctx.lineWidth = 2.4 * s; ctx.setLineDash([5 * s, 4 * s]);
  ctx.beginPath(); ctx.ellipse(0, -78 * s, 31 * s, 25 * s, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.setLineDash([]);
  ellipse(ctx, -35 * s, -70 * s, 8 * s, 14 * s, PALETTE.brown);
  ellipse(ctx, 35 * s, -70 * s, 8 * s, 14 * s, PALETTE.brown);
  // Goggles pushed up on the helmet, sky reflection
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 16 * s, -92 * s, 14 * s, 12 * s, '#58B9F3');
    ctx.strokeStyle = '#5C3A22'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.ellipse(side * 16 * s, -92 * s, 14 * s, 12 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(side * 16 * s - 7 * s, -98 * s); ctx.lineTo(side * 16 * s + 3 * s, -88 * s); ctx.stroke();
  }
  // Eyes + beak
  const blink = Math.sin(t * 1.7) > 0.985 ? 0.15 : 1;
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 14 * s, -66 * s, 7.5 * s, 8.5 * s * blink, '#21324A');
    if (blink > 0.5) ellipse(ctx, side * 14 * s - 2 * s, -69 * s, 2.4 * s, 2.4 * s, '#FFFFFF');
  }
  ctx.fillStyle = PALETTE.orange; ctx.beginPath();
  ctx.moveTo(-10 * s, -54 * s); ctx.lineTo(10 * s, -54 * s); ctx.lineTo(0, -40 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(233,75,69,0.55)';
  ellipse(ctx, -24 * s, -52 * s, 7 * s, 4.5 * s, 'rgba(233,75,69,0.45)');
  ellipse(ctx, 24 * s, -52 * s, 7 * s, 4.5 * s, 'rgba(233,75,69,0.45)');
  if (mood === 'dizzy') {
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3 * s;
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + i * 2.1, x = Math.cos(a) * 44 * s, y = -92 * s + Math.sin(a) * 12 * s;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const aa = -Math.PI / 2 + k * (Math.PI * 4 / 5);
        const px = x + Math.cos(aa) * 8 * s, py = y + Math.sin(aa) * 8 * s;
        k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
  }
}
// Rear 3/4 Captain Cluck for the chase camera: back of the leather helmet,
// head turned a little so one eye, the beak tip and the goggles still peek out.
export function drawCaptainCluckRear(ctx, s, t, mood) {
  ellipse(ctx, 4 * s, -66 * s, 33 * s, 35 * s, '#FFF4DC');
  ellipse(ctx, -26 * s, -52 * s, 9 * s, 13 * s, '#F3E3C2');
  ellipse(ctx, 30 * s, -50 * s, 10 * s, 14 * s, '#FFF4DC');
  // Helmet back panel + dome (the part the chase camera actually sees)
  ellipse(ctx, -9 * s, -68 * s, 25 * s, 31 * s, PALETTE.brown);
  ctx.fillStyle = PALETTE.brown; ctx.beginPath();
  ctx.ellipse(2 * s, -78 * s, 34 * s, 26 * s, 0, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
  // Stitching: dome seam + centre seam down the back of the helmet
  ctx.strokeStyle = '#FFF4DC'; ctx.lineWidth = 2.4 * s; ctx.setLineDash([5 * s, 4 * s]);
  ctx.beginPath(); ctx.ellipse(2 * s, -78 * s, 29 * s, 21 * s, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12 * s, -96 * s);
  ctx.quadraticCurveTo(-20 * s, -68 * s, -14 * s, -42 * s); ctx.stroke();
  ctx.setLineDash([]);
  ellipse(ctx, -31 * s, -58 * s, 8 * s, 15 * s, '#6E452B');
  ellipse(ctx, 32 * s, -62 * s, 7 * s, 12 * s, PALETTE.brown);
  // Comb peeking over the turned side of the helmet
  ellipse(ctx, 19 * s, -103 * s, 9 * s, 12 * s, PALETTE.red);
  ellipse(ctx, 31 * s, -96 * s, 8 * s, 10 * s, PALETTE.red);
  // Goggle strap across the helmet, both lenses riding up on the turned side
  ctx.strokeStyle = '#5C3A22'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30 * s, -82 * s);
  ctx.quadraticCurveTo(2 * s, -94 * s, 33 * s, -86 * s); ctx.stroke();
  for (const [gx, gy, gr] of [[10, -91, 10], [28, -86, 11.5]]) {
    ellipse(ctx, gx * s, gy * s, gr * s, (gr - 1.5) * s, '#58B9F3');
    ctx.strokeStyle = '#5C3A22'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.ellipse(gx * s, gy * s, gr * s, (gr - 1.5) * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo((gx - 5) * s, (gy - 5) * s); ctx.lineTo((gx + 3) * s, (gy + 4) * s); ctx.stroke();
  }
  // Face peek: one live eye, beak tip and blush on the turned cheek
  const blink = Math.sin(t * 1.7) > 0.985 ? 0.15 : 1;
  ellipse(ctx, 25 * s, -64 * s, 7 * s, 8.5 * s * blink, '#21324A');
  if (blink > 0.5) ellipse(ctx, 23 * s, -67 * s, 2.6 * s, 2.6 * s, '#FFFFFF');
  ctx.fillStyle = PALETTE.orange; ctx.beginPath();
  ctx.moveTo(29 * s, -56 * s); ctx.lineTo(49 * s, -47 * s); ctx.lineTo(28 * s, -39 * s); ctx.closePath(); ctx.fill();
  ellipse(ctx, 19 * s, -49 * s, 6.5 * s, 4.5 * s, 'rgba(233,75,69,0.45)');
  // Red scarf wrap at the neck, tying into the streaming tails
  ellipse(ctx, 2 * s, -35 * s, 27 * s, 10.5 * s, PALETTE.red);
  ellipse(ctx, 2 * s, -38.5 * s, 24 * s, 4 * s, PALETTE.gold);
  if (mood === 'dizzy') {
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3 * s;
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + i * 2.1, x = Math.cos(a) * 44 * s, y = -92 * s + Math.sin(a) * 12 * s;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const aa = -Math.PI / 2 + k * (Math.PI * 4 / 5);
        const px = x + Math.cos(aa) * 8 * s, py = y + Math.sin(aa) * 8 * s;
        k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
  }
}
export function drawEggspress(ctx, x, y, s, opts) {
  const o = Object.assign({ bank: 0, pitch: 0, tier: 2, t: 0, overdrive: false, boost: false, mood: 'happy', roll: 0, view: 'front' }, opts || {});
  const tier = TIERS[o.tier] || TIERS[2];
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.bank + o.roll); ctx.scale(s, s * (1 - Math.abs(o.pitch) * 0.08));
  ctx.translate(0, o.pitch * 18);
  if (o.overdrive) { goldenEnergyWing(ctx, -1, 1, o.t); goldenEnergyWing(ctx, 1, 1, o.t); }
  // Rainbow exhaust in overdrive, flame in boost
  if (o.overdrive || o.boost) {
    const cols = o.overdrive ? ['#E94B45', '#FF9556', '#FFC857', '#92D36E', '#40D9CF', '#8962E8'] : ['#FF9556', '#FFC857'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c; ctx.globalAlpha = 0.85 - i * 0.09; ctx.beginPath();
      const wdt = (26 - i * 3), len = (o.overdrive ? 150 : 82) + Math.sin(o.t * 31 + i) * 14;
      ctx.moveTo(-wdt, 58); ctx.quadraticCurveTo(0, 58 + len, wdt, 58); ctx.closePath(); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  if (o.view === 'rear') {
    // Chase view from behind-above: cherry-red wing tops, egg back, tail
    // nearest the camera, red scarf streaming back toward the viewer.
    wingShape(ctx, -1, 1, tier.wing, tier.accent);
    wingShape(ctx, 1, 1, tier.wing, tier.accent);
    for (const side of [-1, 1]) {
      // Sunlit leading-edge band + egg roundel on the wing top
      ctx.strokeStyle = 'rgba(255,244,220,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(side * 30, -2);
      ctx.quadraticCurveTo(side * 105, -28, side * 164, -32); ctx.stroke();
      ellipse(ctx, side * 108, -8, 17, 17, '#FFF4DC');
      ellipse(ctx, side * 108, -8, 9, 11, PALETTE.gold);
    }
    if (tier.prop === 'jet' || tier.prop === 'rocket') {
      for (const side of [-1, 1]) {
        ellipse(ctx, side * 82, 16, 15, 24, tier.accent);
        ellipse(ctx, side * 82, 34, 10, 8, '#21324A');
      }
    }
    // Wheels tucked under the wings
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#5C3A22'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(side * 28, 52); ctx.lineTo(side * 42, 74); ctx.stroke();
      ellipse(ctx, side * 44, 80, 11.5, 11.5, '#21324A');
      ellipse(ctx, side * 44, 80, 5.5, 5.5, PALETTE.gold);
    }
    // Egg fuselage back: cream shell, shaded flanks, cherry-red spine stripe
    const grad = ctx.createLinearGradient(-46, -40, 46, 66);
    grad.addColorStop(0, tier.body); grad.addColorStop(1, tier.accent === '#FFF4DC' ? '#E8D9B8' : tier.body);
    ctx.fillStyle = grad; ctx.beginPath(); ctx.ellipse(0, 14, 47, 56, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 14, 47, 56, 0, 0, Math.PI * 2); ctx.clip();
    const flank = ctx.createLinearGradient(-47, 0, 47, 0);
    flank.addColorStop(0, 'rgba(33,50,74,0.22)'); flank.addColorStop(0.32, 'rgba(33,50,74,0)');
    flank.addColorStop(0.68, 'rgba(33,50,74,0)'); flank.addColorStop(1, 'rgba(33,50,74,0.22)');
    ctx.fillStyle = flank; ctx.fillRect(-47, -42, 94, 112);
    ctx.fillStyle = PALETTE.red; ctx.beginPath();
    ctx.moveTo(-8, -36); ctx.quadraticCurveTo(0, -42, 8, -36);
    ctx.quadraticCurveTo(10, 20, 13, 62); ctx.lineTo(-13, 62);
    ctx.quadraticCurveTo(-10, 20, -8, -36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    for (let i = 0; i < 4; i++) ellipse(ctx, 0, -18 + i * 20, 3.2, 3.2, PALETTE.gold);
    ctx.restore();
    // Horizontal stabilizer, cherry red with cream tips, closest to camera
    ctx.fillStyle = tier.wing; ctx.beginPath();
    ctx.moveTo(-80, 64); ctx.quadraticCurveTo(0, 42, 80, 64);
    ctx.quadraticCurveTo(0, 78, -80, 64); ctx.closePath(); ctx.fill();
    for (const side of [-1, 1]) ellipse(ctx, side * 70, 62, 11, 6, '#FFF4DC');
    // Scarf tails streaming toward the camera over the wing roots
    for (const side of [-1, 1]) {
      const wave = Math.sin(o.t * 11 + side * 2) * 7;
      const wave2 = Math.sin(o.t * 11 + side * 2 - 1.2) * 10;
      // Deep red with a cream outline so the scarf reads against the red wings,
      // tails dropping below the trailing edge toward the camera.
      ctx.fillStyle = '#C62F2B'; ctx.beginPath();
      ctx.moveTo(side * 11, -46);
      ctx.quadraticCurveTo(side * 70, -12 + wave, side * 98, 38 + wave2);
      ctx.quadraticCurveTo(side * 58, 48 + wave, side * 16, -18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#FFF4DC'; ctx.lineWidth = 3.4; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,244,220,0.85)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(side * 22, -33);
      ctx.quadraticCurveTo(side * 60, -2 + wave, side * 88, 36 + wave2); ctx.stroke();
      // Gold fringe band at the fluttering tip
      ctx.fillStyle = PALETTE.gold; ctx.beginPath();
      ctx.moveTo(side * 84, 22 + wave2 * 0.8); ctx.lineTo(side * 98, 38 + wave2);
      ctx.lineTo(side * 80, 46 + wave * 0.8); ctx.lineTo(side * 70, 30 + wave * 0.8);
      ctx.closePath(); ctx.fill();
    }
    // Vertical tail fin with gold egg emblem, bottom centre nearest camera
    ctx.fillStyle = PALETTE.red; ctx.beginPath();
    ctx.moveTo(-11, 80); ctx.quadraticCurveTo(-15, 34, 0, 24);
    ctx.quadraticCurveTo(15, 34, 11, 80); ctx.quadraticCurveTo(0, 88, -11, 80);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, 56, 7.5, 9.5, PALETTE.gold);
    ellipse(ctx, 0, 56, 3.6, 4.6, '#FFF4DC');
    // Leather cockpit rim + Captain Cluck from behind, head turned
    ellipse(ctx, 0, -31, 40, 16, PALETTE.brown);
    ellipse(ctx, 0, -33, 32, 11, '#5C3A22');
    drawCaptainCluckRear(ctx, 0.92, o.t, o.mood);
    ctx.restore();
    return;
  }
  // Scarf flowing behind, both sides
  for (const side of [-1, 1]) {
    ctx.fillStyle = PALETTE.red; ctx.beginPath();
    const wave = Math.sin(o.t * 11 + side) * 9;
    ctx.moveTo(side * 16, -42);
    ctx.quadraticCurveTo(side * 78, -52 + wave, side * 118, -30 + wave * 1.6);
    ctx.quadraticCurveTo(side * 72, -14 + wave, side * 18, -20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.gold; ctx.fillRect(side > 0 ? 106 : -120, -36 + wave * 1.6, 14, 7);
  }
  wingShape(ctx, -1, 1, tier.wing, tier.accent);
  wingShape(ctx, 1, 1, tier.wing, tier.accent);
  // Wing roundels: egg emblem
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 108, -8, 17, 17, '#FFF4DC');
    ellipse(ctx, side * 108, -8, 9, 11, PALETTE.gold);
  }
  // Jet / rocket pods on higher tiers
  if (tier.prop === 'jet' || tier.prop === 'rocket') {
    for (const side of [-1, 1]) {
      ellipse(ctx, side * 82, 16, 15, 24, tier.accent);
      ellipse(ctx, side * 82, 34, 10, 8, '#21324A');
    }
  }
  // Tail fin + stabilizer (nearest camera, big and iconic)
  ctx.fillStyle = tier.wing; ctx.beginPath();
  ctx.moveTo(-58, 52); ctx.quadraticCurveTo(0, 34, 58, 52); ctx.quadraticCurveTo(0, 66, -58, 52); ctx.fill();
  ctx.fillStyle = PALETTE.red; ctx.beginPath();
  ctx.moveTo(-9, 62); ctx.quadraticCurveTo(-12, 6, 0, -2); ctx.quadraticCurveTo(14, 8, 10, 62); ctx.closePath(); ctx.fill();
  ellipse(ctx, 0, 30, 8, 10, PALETTE.gold);
  // Egg fuselage
  const grad = ctx.createLinearGradient(-46, -40, 46, 66);
  grad.addColorStop(0, tier.body); grad.addColorStop(1, tier.accent === '#FFF4DC' ? '#E8D9B8' : tier.body);
  ctx.fillStyle = grad; ctx.beginPath(); ctx.ellipse(0, 14, 47, 56, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.red; ctx.beginPath(); ctx.ellipse(0, 44, 44, 15, 0, 0, Math.PI); ctx.fill();
  ellipse(ctx, 0, 62, 17, 9, '#21324A'); // exhaust
  // Cockpit rim + Captain Cluck
  ellipse(ctx, 0, -30, 40, 17, tier.accent);
  drawCaptainCluck(ctx, 0.92, o.t, o.mood);
  // Wheels
  for (const side of [-1, 1]) {
    ctx.strokeStyle = '#5C3A22'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(side * 26, 52); ctx.lineTo(side * 38, 78); ctx.stroke();
    ellipse(ctx, side * 40, 84, 13, 13, '#21324A');
    ellipse(ctx, side * 40, 84, 6, 6, PALETTE.gold);
  }
  ctx.restore();
}
