// physics.js — flight model: momentum, glide, dive/climb energy trade, stall, boost, Sky Surfing.
import { clamp } from './config.js';

export function newFlight(save) {
  const u = save.upgrades;
  return {
    x: 0, y: 46, z: 0, vx: 0, vy: 0, speed: 42, pitch: 0, bank: 0, heading: 0,
    fuel: 100 + u.fuel * 16, fuelMax: 100 + u.fuel * 16,
    boost: false, overdrive: 0, overdriveMeter: 35, roll: 0, rollVel: 0, loopT: 0,
    stall: false, armorHits: u.armor, dead: false, landed: false, rating: '',
    coins: 0, rings: 0, stunts: 0, combo: 1, bestCombo: 1, comboTimer: 0,
    maxAltitude: 46, score: 0, windChain: 0, coinStreak: 0, nearMisses: 0
  };
}
export function launchVelocity(power, angle, save, perfect) {
  const base = 46 + save.upgrades.launch * 5;
  const speed = base + power * 52 + (perfect ? 16 : 0);
  return { speed, vy: Math.sin(angle) * speed * 0.62, vx: 0 };
}
export function stepFlight(f, input, save, dt, events) {
  const u = save.upgrades;
  const maxSpeed = 86 + u.engine * 6 + (f.overdrive > 0 ? 62 : 0);
  // Steering: bank into turns, heading follows bank; pitch trades speed for altitude.
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.mouseSteer;
  f.bank += ((clamp(steer, -1, 1) * 0.85) - f.bank) * Math.min(1, dt * 5.5);
  f.vx += f.bank * 58 * dt;
  f.vx *= Math.pow(0.32, dt);
  f.heading = (f.heading + f.bank * 26 * dt + 360) % 360;
  const pitchIn = (input.up ? 1 : 0) - (input.down ? 1 : 0) + input.mousePitch;
  f.pitch += ((clamp(pitchIn, -1, 1) * 0.62) - f.pitch) * Math.min(1, dt * 4.2);
  // Energy: climbing bleeds speed, diving gains it; glide sink shrinks with wing upgrades.
  const lift = f.speed * 0.34 * (1 + u.wings * 0.06);
  f.vy += (f.pitch * lift - 9.5 + u.wings * 0.55) * dt * 2.1;
  f.vy *= Math.pow(0.45, dt);
  f.speed += (-f.pitch * 26 - 2.2) * dt;
  // Throttle / boost burns fuel; overdrive is free and fast.
  f.boost = !!input.boost && f.fuel > 0 && f.overdrive <= 0;
  if (f.boost) { f.speed += (30 + u.engine * 3) * dt; f.fuel = Math.max(0, f.fuel - 13 * dt); }
  else if (input.throttle && f.fuel > 0) { f.speed += 11 * dt; f.fuel = Math.max(0, f.fuel - 4.5 * dt); }
  if (f.overdrive > 0) {
    f.overdrive -= dt;
    f.speed += 58 * dt;
    if (f.overdrive <= 0) events.push({ type: 'banner', text: 'OVERDRIVE OVER — GLIDE!' });
  }
  f.speed = clamp(f.speed, 12, maxSpeed);
  // Stall: too slow while nose-high — nose drops, shake, warning; dive to recover.
  const wasStall = f.stall;
  f.stall = f.speed < 30 && f.pitch > 0.12;
  if (f.stall) { f.vy -= 26 * dt; f.pitch -= 1.6 * dt; if (!wasStall) events.push({ type: 'stall' }); }
  if (wasStall && !f.stall && f.speed > 44) events.push({ type: 'stunt', name: 'Stall Save' });
  if (f.pitch < -0.42 && f.vy < -18) f.dove = true;
  if (f.dove && f.pitch > 0.15 && f.vy > 2) { f.dove = false; events.push({ type: 'stunt', name: 'Dive Recovery' }); }
  // Barrel roll / loop timers drive the render roll and stunt scoring.
  if (f.rollVel !== 0) {
    f.roll += f.rollVel * dt;
    if (Math.abs(f.roll) >= Math.PI * 2) { f.roll = 0; f.rollVel = 0; events.push({ type: 'stunt', name: 'Barrel Roll' }); }
  }
  if (f.loopT > 0) {
    f.loopT -= dt;
    f.vy += Math.sin((1 - f.loopT / 1.15) * Math.PI * 2) * 55 * dt;
    if (f.loopT <= 0) events.push({ type: 'stunt', name: 'Loop-the-Loop' });
  }
  f.x = clamp(f.x + f.vx * dt, -78, 78);
  if (Math.abs(f.x) >= 78) f.vx *= 0.4;
  f.y += f.vy * dt;
  f.z += f.speed * dt;
  f.maxAltitude = Math.max(f.maxAltitude, f.y);
  if (f.comboTimer > 0) { f.comboTimer -= dt; if (f.comboTimer <= 0) f.combo = 1; }
  f.score = Math.round(f.z * 2 + f.coins * 25 + f.rings * 150 + f.stunts * 120 + f.maxAltitude * 3);
  return f;
}
export function applyWind(f, wind, dt) {
  if (wind.kind === 'blue') f.speed = Math.min(150, f.speed + 34 * dt);
  if (wind.kind === 'green') f.vy += 30 * dt;
  if (wind.kind === 'turq') { f.vy += 14 * dt; f.speed = Math.min(140, f.speed + 16 * dt); }
  if (wind.kind === 'gold') { f.speed = Math.min(165, f.speed + 48 * dt); f.overdriveMeter = Math.min(100, f.overdriveMeter + 16 * dt); }
  if (wind.kind === 'purple') { f.vy += 20 * dt; f.speed = Math.min(160, f.speed + 30 * dt); f.overdriveMeter = Math.min(100, f.overdriveMeter + 10 * dt); }
}
export function landingRating(f, onPad) {
  const sink = -f.vy, bank = Math.abs(f.bank);
  if (sink > 26 || bank > 0.62 || f.speed > 96) return 'CRASH';
  if (onPad && sink < 7 && bank < 0.18 && f.speed < 58) return 'PERFECT LANDING';
  if (sink < 13 && bank < 0.36) return onPad ? 'SMOOTH LANDING' : 'SMOOTH FIELD LANDING';
  return 'BUMPY LANDING';
}
