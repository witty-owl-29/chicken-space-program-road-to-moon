// main.js — CHICKEN SPACE PROGRAM: game state, slingshot launch, main loop, screen flow.
import { W, H, PALETTE, UPGRADES, MAX_LEVEL, upgradeCost, clamp } from './config.js';
import { loadSave, storeSave, tierFromUpgrades } from './save.js';
import { buildWorld, countCoins } from './world.js';
import { newFlight, stepFlight, launchVelocity } from './physics.js';
import { Input } from './input.js';
import { GameAudio } from './audio.js';
import { drawScene, burst } from './render.js';
import { drawHUD, drawMenu, drawLaunch, drawGarage, drawMissions, drawResults, drawPause } from './hud.js';
import { updateCourse, addStunt, banner, popup } from './gameplay.js';
import { evaluateMissions } from './missions.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const G = {
  state: 'menu', t: 0, save: loadSave(), audio: new GameAudio(),
  objs: buildWorld(7), particles: [], popups: [], buttons: [],
  cam: { x: 0, y: 50 }, shake: 0, banner: '', bannerT: 0,
  launch: { power: 0.45, angle: 0.62, perfect: false, dragging: false },
  results: null, shotMode: false, hidePlane: false, planeScale: 0.98, inWind: null
};
G.f = newFlight(G.save);
Object.assign(G.f, { z: 120, y: 58, speed: 62, coins: 0 });
G.audio.setMuted(G.save.muted);
const input = new Input(canvas);
console.log('CHICKEN SPACE PROGRAM coins on course:', countCoins(G.objs));

function resetFlight() {
  G.objs = buildWorld(7 + G.save.flights);
  G.f = newFlight(G.save);
  G.particles = []; G.popups = []; G.shake = 0; G.results = null;
  G.cam = { x: 0, y: 42 };
  G.launch = { power: 0.45, angle: 0.62, perfect: false, dragging: false };
}
function goLaunch() { resetFlight(); G.state = 'launch'; G.audio.ensure(); G.audio.click(); }
function doLaunch() {
  const L = G.launch;
  const v = launchVelocity(L.power, L.angle, G.save, L.perfect);
  G.f.speed = v.speed; G.f.vy = v.vy; G.f.y = 40; G.f.z = 0;
  G.state = 'fly';
  banner(G, L.perfect ? '★ PERFECT LAUNCH! ★' : '🚀 LAUNCH!');
  if (L.perfect) { G.f.overdriveMeter = Math.min(100, G.f.overdriveMeter + 25); popup(G, 'PERFECT LAUNCH +BOOST', '#FFC857', 34); }
  burst(G, 0, 34, 4, '#FFF4DC', 30, 20);
  G.audio.launch(L.perfect);
}
G.finishRun = function () {
  const f = G.f;
  const run = { distance: f.z, coins: f.coins, rings: f.rings, altitude: f.maxAltitude, stunts: f.stunts, combo: f.bestCombo };
  const newBest = f.z > G.save.bestDistance;
  G.save.bestDistance = Math.max(G.save.bestDistance, f.z);
  G.save.bestAltitude = Math.max(G.save.bestAltitude, f.maxAltitude);
  G.save.coins += f.coins; G.save.totalCoins += f.coins; G.save.flights++;
  const missions = evaluateMissions(G.save, run);
  G.save.tier = tierFromUpgrades(G.save);
  G.results = { newBest, missions };
  storeSave(G.save);
};
function activateOverdrive() {
  const f = G.f;
  if (G.state !== 'fly' || f.overdrive > 0) return false;
  if (f.overdriveMeter < 60) { popup(G, 'OVERDRIVE NEEDS 60% — STUNT!', '#FFF4DC', 26); return false; }
  f.overdrive = 5 + G.save.upgrades.overdrive * 0.6;
  f.overdriveMeter = 0; G.shake = Math.max(G.shake, 0.45);
  banner(G, '★ ROOSTER OVERDRIVE! ★');
  burst(G, f.x, f.y, f.z + 6, '#FFC857', 40, 30);
  G.audio.overdrive();
  return true;
}
function handleButton(id) {
  G.audio.ensure(); G.audio.click();
  if (id === 'launch' || id === 'retry') goLaunch();
  else if (id === 'garage') G.state = 'garage';
  else if (id === 'missions') G.state = 'missions';
  else if (id === 'menu') { G.state = 'menu'; resetFlight(); Object.assign(G.f, { z: 120, y: 58, speed: 62 }); }
  else if (id === 'pause') { if (G.state === 'fly') G.state = 'pause'; }
  else if (id === 'resume') G.state = 'fly';
  else if (id === 'mute') { G.save.muted = !G.save.muted; G.audio.setMuted(G.save.muted); storeSave(G.save); }
  else if (id.startsWith('buy:')) {
    const def = UPGRADES.find(u => 'buy:' + u.id === id);
    const level = G.save.upgrades[def.id];
    const cost = upgradeCost(def, level);
    if (level < MAX_LEVEL && G.save.coins >= cost) {
      G.save.coins -= cost; G.save.upgrades[def.id]++;
      const oldTier = G.save.tier;
      G.save.tier = tierFromUpgrades(G.save);
      if (G.save.tier > oldTier) banner(G, 'EVOLVED!');
      storeSave(G.save); G.audio.ring();
    }
  }
}
function updateLaunch(dt) {
  const L = G.launch;
  G.f.z = 0; G.f.y = 40; G.f.x = 0; G.cam = { x: 0, y: 36 };
  if (input.mouse.down && input.mouse.startY > 120) {
    L.dragging = true;
    const drag = Math.hypot(input.mouse.dragX, input.mouse.dragY);
    L.power = clamp(0.15 + drag / 300, 0.15, 1);
    L.angle = clamp(0.62 - input.mouse.dragY / 420, 0.3, 0.95);
  } else if (!L.dragging) {
    L.power = 0.62 + Math.sin(G.t * 2.1) * 0.3;
  }
  L.perfect = L.power >= 0.72 && L.power <= 0.88;
  if (input.take('mouseUp') && L.dragging) { L.dragging = false; doLaunch(); }
  if (input.take('enter') || input.take(' ')) doLaunch();
}
function drawSlingshot() {
  const px = 640, py = 452;
  const pull = G.launch.dragging ? G.launch.power * 46 : Math.sin(G.t * 2.1) * 6;
  ctx.strokeStyle = PALETTE.brown; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.lineWidth = 17; ctx.beginPath();
    ctx.moveTo(px + side * 128, 668); ctx.quadraticCurveTo(px + side * 118, 520, px + side * 148, 402); ctx.stroke();
    ctx.fillStyle = PALETTE.red; ctx.beginPath(); ctx.arc(px + side * 148, 402, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8A3B34'; ctx.lineWidth = 8; ctx.beginPath();
    ctx.moveTo(px + side * 148, 402); ctx.lineTo(px + side * 26, py + 34 + pull); ctx.stroke();
    ctx.strokeStyle = PALETTE.brown;
  }
  // Trajectory preview dots.
  for (let i = 1; i <= 13; i++) {
    const t = i / 13;
    const x = px + Math.sin(t * 2.2) * 26;
    const y = py - Math.sin(t * Math.PI * 0.72) * (190 + G.launch.power * 190);
    ctx.globalAlpha = 1 - t * 0.55;
    ctx.fillStyle = G.launch.perfect ? PALETTE.gold : '#FFF4DC';
    ctx.beginPath(); ctx.arc(x, y, 9 - t * 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function updateFly(dt) {
  const events = [];
  const prevZ = G.f.z;
  stepFlight(G.f, input.flight(), G.save, dt, events);
  for (const e of events) {
    if (e.type === 'stunt') addStunt(G, e.name);
    else if (e.type === 'banner') banner(G, e.text);
    else if (e.type === 'stall') { banner(G, '⚠ STALL!'); G.shake = Math.max(G.shake, 0.5); }
  }
  if (G.state === 'fly') updateCourse(G, dt, prevZ);
  G.cam.x += (G.f.x * 0.78 - G.cam.x) * Math.min(1, dt * 3.2);
  G.cam.y += ((G.f.y - 7) - G.cam.y) * Math.min(1, dt * 2.6);
  if (G.f.boost && Math.random() < 0.7) burst(G, G.f.x, G.f.y - 4, G.f.z + 2, '#FF9556', 2, 7);
  if (G.f.overdrive > 0) burst(G, G.f.x, G.f.y - 3, G.f.z + 2, ['#E94B45', '#FFC857', '#40D9CF', '#8962E8'][Math.floor(G.t * 12) % 4], 3, 9);
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = G.shotMode ? 0 : clamp((now - (frame.last || now)) / 1000, 0, 0.05);
  frame.last = now;
  if (!G.shotMode) {
    G.t += dt;
    if (input.take('mouse')) {
      const b = G.buttons.find(b => input.mouse.x >= b.x && input.mouse.x <= b.x + b.w && input.mouse.y >= b.y && input.mouse.y <= b.y + b.h);
      if (b) handleButton(b.id);
    }
    if (input.take('p') || input.take('escape')) {
      if (G.state === 'fly') G.state = 'pause';
      else if (G.state === 'pause') G.state = 'fly';
    }
    if (input.take('f')) activateOverdrive();
    if (G.state === 'fly') {
      if (input.take('q') && G.f.rollVel === 0) G.f.rollVel = -Math.PI * 2 / 0.85;
      if (input.take('e') && G.f.rollVel === 0) G.f.rollVel = Math.PI * 2 / 0.85;
      if (input.take('r') && G.f.loopT <= 0 && G.f.speed > 52) G.f.loopT = 1.15;
      updateFly(dt);
    } else if (G.state === 'launch') updateLaunch(dt);
    else if (G.state === 'menu') {
      G.f.z += dt * 14; G.cam.x = Math.sin(G.t * 0.24) * 9; G.cam.y = 50 + Math.sin(G.t * 0.4) * 5;
      if (G.f.z > 900) { G.objs = buildWorld(7); G.f.z = 120; }
      if (input.take('enter')) goLaunch();
    }
    for (const pt of G.particles) { pt.life -= dt * 1.1; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.z += pt.vz * dt; pt.vy -= 9 * dt; }
    G.particles = G.particles.filter(p => p.life > 0);
    for (const pop of G.popups) { pop.life -= dt; pop.y -= dt * 42; }
    G.popups = G.popups.filter(p => p.life > 0);
    if (G.bannerT > 0) G.bannerT -= dt;
    G.shake = Math.max(0, G.shake - dt * 1.7);
    G.audio.update(G.f.speed, G.state === 'fly', G.f.overdrive > 0, dt);
    input.endFrame();
  }
  G.hidePlane = ['menu', 'garage', 'missions', 'results'].includes(G.state);
  drawScene(ctx, G);
  if (G.state === 'fly' || G.state === 'pause') drawHUD(ctx, G);
  if (G.state === 'launch') { drawSlingshot(); drawLaunch(ctx, G); }
  else if (G.state === 'menu') drawMenu(ctx, G);
  else if (G.state === 'garage') { drawGarage(ctx, G); if (G.bannerT > 0 && G.banner) { ctx.font = '900 30px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.gold; ctx.fillText('★ THE EGGSPRESS EVOLVED! ★', 640, 566); } }
  else if (G.state === 'missions') drawMissions(ctx, G);
  else if (G.state === 'results') drawResults(ctx, G);
  else if (G.state === 'pause') drawPause(ctx, G);
}
if (params.get('shot')) setupShot(G, parseInt(params.get('shot'), 10) || 1);
window.__game = { G, goLaunch, doLaunch, activateOverdrive, handleButton, resetFlight, input };
requestAnimationFrame(frame);
