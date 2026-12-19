// hud.js — lit instruments, compass, progress, menus, garage, results and launch screen.
import { W, H, PALETTE, TIERS, UPGRADES, MAX_LEVEL, upgradeCost, CONTENT_LINE, MOON_DISTANCE, clamp, zoneAt } from './config.js';
import { MISSIONS } from './missions.js';
import { drawEggspress } from './aircraft.js';

function rr(ctx, x, y, w, h, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function text(ctx, s, x, y, size, color, align, weight) {
  ctx.font = (weight || 800) + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align || 'center'; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function pill(ctx, x, y, w, label, value, accent) {
  rr(ctx, x, y, w, 52, 16, 'rgba(33,50,74,0.82)');
  ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(x + 24, y + 26, 9, 0, Math.PI * 2); ctx.fill();
  text(ctx, label, x + 42, y + 21, 12, '#BFE9FF', 'left', 700);
  text(ctx, value, x + 42, y + 43, 23, '#FFF4DC', 'left', 900);
}
function dial(ctx, cx, cy, r, frac, label, value, unit, color) {
  ctx.fillStyle = 'rgba(33,50,74,0.88)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#FFF4DC'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    ctx.strokeStyle = i % 5 === 0 ? '#FFF4DC' : 'rgba(255,244,220,0.55)'; ctx.lineWidth = i % 5 === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13));
    ctx.lineTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7)); ctx.stroke();
  }
  ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r - 17, Math.PI * 0.75, Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5); ctx.stroke();
  const na = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = PALETTE.red; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * (r - 20), cy + Math.sin(na) * (r - 20)); ctx.stroke();
  ctx.fillStyle = PALETTE.gold; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, value, cx, cy + r * 0.52, 25, '#FFF4DC', 'center', 900);
  text(ctx, label + ' ' + unit, cx, cy + r * 0.52 + 17, 11, '#BFE9FF', 'center', 700);
}
function bar(ctx, x, y, w, frac, label, color, value) {
  text(ctx, label, x, y - 6, 13, '#FFF4DC', 'left', 800);
  if (value) text(ctx, value, x + w, y - 6, 13, '#FFF4DC', 'right', 800);
  rr(ctx, x, y, w, 17, 9, 'rgba(33,50,74,0.85)');
  if (frac > 0.01) rr(ctx, x + 2, y + 2, (w - 4) * clamp(frac, 0, 1), 13, 7, color);
}
export function drawHUD(ctx, G) {
  const f = G.f;
  G.buttons = [];
  pill(ctx, 18, 16, 176, 'DISTANCE', Math.round(f.z).toLocaleString('en-US') + ' m', PALETTE.turq);
  pill(ctx, 206, 16, 132, 'COINS', '● ' + f.coins, PALETTE.gold);
  pill(ctx, 350, 16, 142, 'SCORE', f.score.toLocaleString('en-US'), PALETTE.orange);
  // Compass strip with heading — instruments a pilot actually flies.
  rr(ctx, 504, 14, 280, 56, 16, 'rgba(33,50,74,0.82)');
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let d = -60; d <= 60; d += 15) {
    const heading = ((Math.round(f.heading / 15) * 15 + d) % 360 + 360) % 360;
    const x = 644 + (d - (f.heading % 15)) * 2.0;
    if (x < 518 || x > 770) continue;
    const label = heading % 45 === 0 ? dirs[heading / 45] : String(heading);
    text(ctx, label, x, 40, heading % 45 === 0 ? 17 : 12, heading === 0 ? PALETTE.gold : '#DFF4FF', 'center', 800);
    ctx.fillStyle = '#DFF4FF'; ctx.fillRect(x - 1, 48, 2, 8);
  }
  ctx.fillStyle = PALETTE.red; ctx.beginPath();
  ctx.moveTo(644, 66); ctx.lineTo(636, 54); ctx.lineTo(652, 54); ctx.closePath(); ctx.fill();
  text(ctx, 'HDG ' + String(Math.round(f.heading)).padStart(3, '0') + '°', 644, 88, 14, '#FFF4DC', 'center', 900);
  // Zone + combo, right side.
  pill(ctx, 796, 16, 300, 'ZONE', zoneAt(f.z).name, PALETTE.purple);
  for (const [id, x, label] of [['pause', 1108, '❚❚'], ['mute', 1172, G.save.muted ? '✕' : '♪']]) {
    rr(ctx, x, 16, 52, 52, 16, 'rgba(33,50,74,0.82)');
    text(ctx, label, x + 26, 52, 24, '#FFF4DC');
    G.buttons.push({ id, x, y: 16, w: 52, h: 52 });
  }
  if (f.combo > 1) {
    rr(ctx, 796, 78, 300, 44, 14, 'rgba(233,75,69,0.9)');
    text(ctx, 'COMBO x' + f.combo, 946, 108, 24, '#FFF4DC', 'center', 900);
  }
  // Lit dials bottom-left, fuel + overdrive bottom-right.
  dial(ctx, 92, 618, 72, f.speed / 170, 'SPEED', String(Math.round(f.speed * 1.94)), 'kt', PALETTE.turq);
  dial(ctx, 238, 618, 72, f.y / 340, 'ALTITUDE', String(Math.round(f.y)), 'm', PALETTE.gold);
  rr(ctx, 946, 584, 316, 118, 18, 'rgba(33,50,74,0.82)');
  bar(ctx, 968, 626, 272, f.fuel / f.fuelMax, '⛽ FUEL', f.fuel < 22 ? PALETTE.red : PALETTE.orange, Math.round(f.fuel) + '');
  bar(ctx, 968, 676, 272, f.overdrive > 0 ? f.overdrive / 6 : f.overdriveMeter / 100,
    f.overdrive > 0 ? '★ ROOSTER OVERDRIVE!' : '★ OVERDRIVE  [F]', PALETTE.gold,
    f.overdrive > 0 ? f.overdrive.toFixed(1) + 's' : Math.round(f.overdriveMeter) + '%');
  // FARM → MOON progress.
  const px = 372, pw = 536;
  rr(ctx, px - 14, 648, pw + 28, 56, 16, 'rgba(33,50,74,0.78)');
  text(ctx, '🐔 FARM', px, 672, 14, '#FFF4DC', 'left', 800);
  text(ctx, 'MOON 🌙', px + pw, 672, 14, '#FFF4DC', 'right', 800);
  rr(ctx, px, 682, pw, 10, 5, 'rgba(255,244,220,0.3)');
  rr(ctx, px, 682, pw * clamp(f.z / MOON_DISTANCE, 0, 1), 10, 5, PALETTE.gold);
  const marks = [[0, 'HILLS'], [1700, 'GARDEN'], [3400, 'STORM'], [5100, 'STRATO'], [6800, 'SPACE']];
  for (const [z, name] of marks)
    text(ctx, name, px + pw * z / MOON_DISTANCE, 640, 11, 'rgba(255,244,220,0.92)', 'center', 700);
  if (G.banner && G.bannerT > 0) {
    // Slim banner tucked under the compass so it never covers the ring ahead.
    ctx.globalAlpha = clamp(G.bannerT, 0, 1);
    rr(ctx, 390, 126, 500, 40, 20, 'rgba(233,75,69,0.92)');
    text(ctx, G.banner, 640, 153, 21, '#FFF4DC', 'center', 900);
    ctx.globalAlpha = 1;
  }
  if (f.stall) {
    rr(ctx, 490, 178, 300, 44, 14, 'rgba(233,75,69,0.95)');
    text(ctx, '⚠ STALL — DIVE! (S)', 640, 207, 24, '#FFF4DC', 'center', 900);
  }
  text(ctx, 'A/D steer · W/S pitch · SPACE boost · SHIFT throttle · Q/E roll · R loop · F overdrive · P pause', 640, 716, 13, 'rgba(255,244,220,0.85)', 'center', 600);
}
function bigButton(ctx, G, id, x, y, w, h, label, color, size) {
  rr(ctx, x, y + 5, w, h, 20, 'rgba(33,50,74,0.35)');
  rr(ctx, x, y, w, h, 20, color);
  text(ctx, label, x + w / 2, y + h / 2 + (size || 28) * 0.36, size || 28, '#FFF4DC', 'center', 900);
  G.buttons.push({ id, x, y, w, h });
}
export function drawMenu(ctx, G) {
  G.buttons = [];
  // Title block over the live misty-hills scene.
  ctx.textAlign = 'center';
  ctx.font = '900 76px system-ui, sans-serif';
  ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(33,50,74,0.9)';
  ctx.strokeText('CHICKEN SPACE', 640, 108);
  ctx.fillStyle = '#FFF4DC'; ctx.fillText('CHICKEN SPACE', 640, 108);
  ctx.strokeText('PROGRAM', 640, 182);
  ctx.fillStyle = PALETTE.gold; ctx.fillText('PROGRAM', 640, 182);
  rr(ctx, 430, 200, 420, 40, 20, 'rgba(33,50,74,0.82)');
  text(ctx, '— Road to the Moon —', 640, 228, 24, PALETTE.turq, 'center', 800);
  rr(ctx, 262, 252, 756, 36, 18, 'rgba(33,50,74,0.72)');
  text(ctx, CONTENT_LINE, 640, 277, 19, '#FFF4DC', 'center', 700);
  drawEggspress(ctx, 640, 448, 1.18, { tier: G.save.tier, t: G.t, bank: Math.sin(G.t * 0.9) * 0.06 });
  bigButton(ctx, G, 'launch', 470, 580, 340, 68, '🚀  LAUNCH!', PALETTE.red, 34);
  bigButton(ctx, G, 'garage', 190, 592, 240, 56, '🔧 GARAGE', PALETTE.purple, 24);
  bigButton(ctx, G, 'missions', 850, 592, 240, 56, '🎯 MISSIONS', '#2E9E8B', 24);
  pill(ctx, 18, 16, 190, 'BEST DISTANCE', Math.round(G.save.bestDistance) + ' m', PALETTE.turq);
  pill(ctx, 1072, 16, 190, 'COINS BANK', '● ' + G.save.coins, PALETTE.gold);
  text(ctx, TIERS[G.save.tier].name + '  ·  drag to aim the slingshot, then fly: A/D steer · W/S pitch · SPACE boost · F overdrive', 640, 706, 16, 'rgba(255,244,220,0.95)', 'center', 700);
}
export function drawLaunch(ctx, G) {
  G.buttons = [];
  const L = G.launch;
  rr(ctx, 330, 26, 620, 64, 18, 'rgba(33,50,74,0.85)');
  text(ctx, '🎯 DRAG BACK TO AIM — RELEASE TO LAUNCH!', 640, 54, 24, '#FFF4DC', 'center', 900);
  text(ctx, 'Land the needle in the GOLD zone for a PERFECT LAUNCH', 640, 78, 16, PALETTE.gold, 'center', 700);
  // Power meter with sweet spot.
  rr(ctx, 340, 636, 600, 34, 17, 'rgba(33,50,74,0.85)');
  rr(ctx, 340 + 600 * 0.72, 640, 600 * 0.16, 26, 12, PALETTE.gold);
  rr(ctx, 344, 640, 592 * L.power, 26, 12, L.perfect ? PALETTE.gold : PALETTE.red);
  text(ctx, L.perfect ? '★ PERFECT ZONE ★' : 'POWER ' + Math.round(L.power * 100) + '%', 640, 660, 19, '#21324A', 'center', 900);
  bigButton(ctx, G, 'menu', 24, 24, 130, 50, '← MENU', PALETTE.purple, 20);
  pill(ctx, 1072, 16, 190, 'COINS BANK', '● ' + G.save.coins, PALETTE.gold);
}
export function drawGarage(ctx, G) {
  G.buttons = [];
  rr(ctx, 70, 30, 1140, 660, 26, 'rgba(33,50,74,0.94)');
  text(ctx, '🔧 THE EGGSPRESS GARAGE', 640, 82, 40, '#FFF4DC', 'center', 900);
  text(ctx, 'Evolution tier ' + (G.save.tier + 1) + '/8 — ' + TIERS[G.save.tier].name + '   ·   ● ' + G.save.coins + ' coins', 640, 116, 21, PALETTE.gold, 'center', 800);
  drawEggspress(ctx, 300, 268, 0.92, { tier: G.save.tier, t: G.t });
  // Evolution strip: all 8 tiers, current highlighted.
  for (let i = 0; i < 8; i++) {
    const x = 112 + i * 62, y = 408;
    rr(ctx, x - 29, y - 34, 58, 78, 12, i === G.save.tier ? PALETTE.gold : 'rgba(255,244,220,0.14)');
    ctx.save(); ctx.translate(x, y + 4); ctx.scale(0.16, 0.16);
    ctx.restore();
    drawEggspress(ctx, x, y + 2, 0.155, { tier: i, t: 0 });
    text(ctx, String(i + 1), x, y + 38, 14, i === G.save.tier ? '#21324A' : '#FFF4DC', 'center', 900);
  }
  text(ctx, 'Cardboard → Wood → Classic → Racer → Golden → Jet → Cosmic → Galactic', 330, 478, 13, '#BFE9FF', 'center', 700);
  // 8 upgrade cards.
  UPGRADES.forEach((def, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 600 + col * 300, y = 140 + row * 104;
    const level = G.save.upgrades[def.id];
    rr(ctx, x, y, 284, 92, 16, 'rgba(255,244,220,0.1)');
    ctx.fillStyle = PALETTE.gold; ctx.beginPath(); ctx.arc(x + 34, y + 34, 20, 0, Math.PI * 2); ctx.fill();
    text(ctx, def.icon, x + 34, y + 43, 22, '#21324A', 'center', 900);
    text(ctx, def.name, x + 64, y + 29, 17, '#FFF4DC', 'left', 800);
    text(ctx, def.desc, x + 64, y + 50, 13, '#BFE9FF', 'left', 600);
    for (let k = 0; k < MAX_LEVEL; k++)
      rr(ctx, x + 64 + k * 17, y + 64, 13, 10, 3, k < level ? PALETTE.green : 'rgba(255,244,220,0.25)');
    if (level >= MAX_LEVEL) text(ctx, 'MAX', x + 252, y + 44, 18, PALETTE.green, 'center', 900);
    else {
      const cost = upgradeCost(def, level);
      const afford = G.save.coins >= cost;
      rr(ctx, x + 212, y + 54, 60, 32, 11, afford ? PALETTE.red : 'rgba(255,244,220,0.2)');
      text(ctx, '●' + cost, x + 242, y + 76, 16, '#FFF4DC', 'center', 900);
      if (afford) G.buttons.push({ id: 'buy:' + def.id, x: x + 212, y: y + 54, w: 60, h: 32 });
    }
  });
  bigButton(ctx, G, 'launch', 470, 592, 340, 62, '🚀  LAUNCH!', PALETTE.red, 30);
  bigButton(ctx, G, 'menu', 110, 600, 200, 52, '← MENU', PALETTE.purple, 22);
  text(ctx, 'Upgrades evolve The Eggspress every 4 total levels.', 330, 508, 14, '#BFE9FF', 'center', 600);
}
export function drawMissions(ctx, G) {
  G.buttons = [];
  rr(ctx, 190, 36, 900, 648, 26, 'rgba(33,50,74,0.94)');
  text(ctx, '🎯 SORTIE MISSIONS', 640, 92, 40, '#FFF4DC', 'center', 900);
  MISSIONS.forEach((m, i) => {
    const y = 128 + i * 58;
    const done = G.save.missionsDone.includes(m.id);
    rr(ctx, 240, y, 800, 48, 14, done ? 'rgba(146,211,110,0.3)' : 'rgba(255,244,220,0.1)');
    text(ctx, done ? '✔' : '☆', 278, y + 33, 26, done ? PALETTE.green : PALETTE.gold, 'center', 900);
    text(ctx, m.name, 310, y + 32, 21, '#FFF4DC', 'left', 800);
    text(ctx, m.goal, 560, y + 32, 18, '#BFE9FF', 'left', 600);
    text(ctx, '● ' + m.reward, 1006, y + 32, 20, PALETTE.gold, 'right', 900);
  });
  bigButton(ctx, G, 'launch', 470, 604, 340, 60, '🚀  LAUNCH!', PALETTE.red, 30);
  bigButton(ctx, G, 'menu', 240, 610, 190, 50, '← MENU', PALETTE.purple, 21);
}
export function drawResults(ctx, G) {
  G.buttons = [];
  const f = G.f, r = G.results || {};
  rr(ctx, 290, 44, 700, 560, 28, 'rgba(33,50,74,0.94)');
  const title = f.rating === 'CRASH' ? '💥 CRASH LANDING!' : '🛬 ' + f.rating;
  text(ctx, title, 640, 112, 44, f.rating === 'CRASH' ? PALETTE.orange : PALETTE.green, 'center', 900);
  drawEggspress(ctx, 640, 226, 0.72, { tier: G.save.tier, t: G.t, mood: f.rating === 'CRASH' ? 'dizzy' : 'happy', bank: f.rating === 'CRASH' ? 0.5 : 0 });
  const rows = [
    ['Distance', Math.round(f.z).toLocaleString('en-US') + ' m' + (r.newBest ? '  ★ NEW BEST!' : '')],
    ['Max altitude', Math.round(f.maxAltitude) + ' m'],
    ['Coins collected', '● ' + f.coins + '  (bank ● ' + G.save.coins + ')'],
    ['Golden rings', String(f.rings) + '   ·   Stunts ' + f.stunts + '   ·   Best combo x' + f.bestCombo],
    ['Zone reached', zoneAt(f.z).name],
    ['TOTAL SCORE', f.score.toLocaleString('en-US')]
  ];
  rows.forEach(([label, value], i) => {
    const y = 338 + i * 40;
    text(ctx, label, 380, y, 21, '#BFE9FF', 'left', 700);
    text(ctx, value, 900, y, 23, i === rows.length - 1 ? PALETTE.gold : '#FFF4DC', 'right', 900);
  });
  if (r.missions && r.missions.length)
    text(ctx, '🎯 Mission complete: ' + r.missions.map(m => m.name + ' (+●' + m.reward + ')').join(' · '), 640, 590, 19, PALETTE.green, 'center', 800);
  bigButton(ctx, G, 'retry', 330, 620, 290, 62, '↻ FLY AGAIN', PALETTE.red, 28);
  bigButton(ctx, G, 'garage', 660, 620, 290, 62, '🔧 GARAGE', PALETTE.purple, 28);
}
export function drawPause(ctx, G) {
  G.buttons = [];
  ctx.fillStyle = 'rgba(20,26,61,0.55)'; ctx.fillRect(0, 0, W, H);
  rr(ctx, 440, 220, 400, 280, 24, 'rgba(33,50,74,0.96)');
  text(ctx, '⏸ PAUSED', 640, 292, 42, '#FFF4DC', 'center', 900);
  bigButton(ctx, G, 'resume', 510, 326, 260, 56, '▶ RESUME', PALETTE.red, 26);
  bigButton(ctx, G, 'menu', 510, 398, 260, 56, '← MENU', PALETTE.purple, 26);
}
