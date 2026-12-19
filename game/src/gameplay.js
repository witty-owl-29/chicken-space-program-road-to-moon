// gameplay.js — course interactions: pickups, rings, wind surfing, stunts, combo, crashes, landings.
import { clamp, MOON_DISTANCE } from './config.js';
import { applyWind, landingRating } from './physics.js';
import { burst } from './render.js';

export function popup(G, text, color, size) {
  G.popups.push({ text, color: color || '#FFC857', size: size || 30, x: 640 + (G.popups.length % 3 - 1) * 90, y: 300 - (G.popups.length % 3) * 34, life: 1.5 });
}
export function banner(G, text) { G.banner = text; G.bannerT = 2.2; }
export function addStunt(G, name, points) {
  const f = G.f;
  f.stunts++; f.combo = Math.min(12, f.combo + 1); f.comboTimer = 6;
  f.bestCombo = Math.max(f.bestCombo, f.combo);
  f.overdriveMeter = Math.min(100, f.overdriveMeter + 9);
  popup(G, name.toUpperCase() + '  x' + f.combo, '#FFC857', 32);
  G.audio.stunt();
}
export function endFlight(G, rating) {
  const f = G.f;
  f.rating = rating; f.dead = true;
  G.state = 'results';
  G.shake = rating === 'CRASH' ? 1 : 0.35;
  burst(G, f.x, Math.max(4, f.y), f.z + 8, rating === 'CRASH' ? '#C9A227' : '#FFF4DC', 42, 26);
  if (rating === 'CRASH') G.audio.crash(); else G.audio.ring();
  G.finishRun();
}
export function updateCourse(G, dt, prevZ) {
  const f = G.f, save = G.save;
  const magnetR = 9 + save.upgrades.magnet * 4.5 + (f.overdrive > 0 ? 26 : 0);
  let inWind = null;
  for (const o of G.objs) {
    if (o.z < f.z - 40 || o.z > f.z + 320) {
      if (o.type !== 'wind' || o.z + o.len < f.z) continue;
    }
    const dx = o.x - f.x, dy = o.y - f.y;
    const dist = Math.hypot(dx, dy);
    const crossed = prevZ < o.z && f.z >= o.z;
    if (o.type === 'coin' && !o.taken) {
      if (Math.abs(o.z - f.z) < 46 && dist < magnetR + 14) { o.x -= dx * dt * 3.2; o.y -= dy * dt * 3.2; }
      if (Math.abs(o.z - f.z) < 9 && dist < magnetR) {
        o.taken = true; f.coins++; f.coinStreak++;
        f.overdriveMeter = Math.min(100, f.overdriveMeter + 1.6);
        burst(G, o.x, o.y, o.z, '#FFC857', 7, 12); G.audio.coin();
        if (f.coinStreak > 0 && f.coinStreak % 8 === 0) addStunt(G, 'Coin Streak');
      }
    } else if ((o.type === 'fuel' || o.type === 'egg' || o.type === 'star') && !o.taken) {
      if (Math.abs(o.z - f.z) < 10 && dist < 11) {
        o.taken = true;
        if (o.type === 'fuel') { f.fuel = Math.min(f.fuelMax, f.fuel + 42); popup(G, '+ FUEL', '#FF9556', 30); }
        if (o.type === 'egg') { const bonus = 12 + save.upgrades.luck * 4; f.coins += bonus; popup(G, 'BONUS EGG +' + bonus + ' ●', '#FFF4DC', 30); }
        if (o.type === 'star') { f.overdriveMeter = Math.min(100, f.overdriveMeter + 34); popup(G, '★ OVERDRIVE +34%', '#8962E8', 30); }
        burst(G, o.x, o.y, o.z, '#40D9CF', 14, 16); G.audio.ring();
      }
    } else if (o.type === 'ring' && crossed && !o.passed && !o.missed) {
      if (dist < o.r) {
        o.passed = true; f.rings++;
        f.overdriveMeter = Math.min(100, f.overdriveMeter + 12);
        addStunt(G, dist < 6 ? 'Ring Pass · CENTRE!' : 'Ring Pass');
        burst(G, o.x, o.y, o.z, '#FFC857', 26, 22); G.audio.ring();
      } else if (dist < o.r + 9) { o.missed = true; popup(G, 'SO CLOSE!', '#FFF4DC', 26); }
      else o.missed = true;
    } else if (o.type === 'wind') {
      if (f.z >= o.z && f.z <= o.z + o.len && dist < o.r) {
        inWind = o; applyWind(f, o, dt);
        if (!o.used) {
          o.used = true; f.windChain++;
          banner(G, '🌊 ' + o.name);
          if (f.windChain >= 3) addStunt(G, 'Sky Surf Chain');
        }
        if (Math.random() < 0.5) burst(G, f.x, f.y - 3, f.z + 4, o.color, 2, 8);
      }
    } else if ((o.type === 'balloon' || o.type === 'rock') && !o.hit && crossed) {
      if (dist < o.r + 4) {
        o.hit = true;
        if (f.overdrive > 0) {
          addStunt(G, o.type === 'balloon' ? 'Balloon Buzz' : 'Storm Thread');
          burst(G, o.x, o.y, o.z, '#FF9556', 34, 30); G.shake = Math.max(G.shake, 0.4); G.audio.crash();
        } else if (f.armorHits > 0) {
          f.armorHits--; f.speed *= 0.62; f.vy += 9; G.shake = 0.8;
          banner(G, '🛡 ARMOR SAVED YOU!'); burst(G, o.x, o.y, o.z, '#E94B45', 30, 26); G.audio.crash();
        } else { endFlight(G, 'CRASH'); return; }
      } else if (dist < o.r + 12) {
        f.nearMisses++; addStunt(G, 'Near Miss');
      }
    }
  }
  if (!inWind && f.windChain > 0 && Math.random() < dt * 0.4) f.windChain = 0;
  G.inWind = inWind;
  // Ground contact: landing pads forgive, fields are bumpier, hard arrivals crash.
  if (f.y <= 2.5 && f.vy < 2) {
    const pad = G.objs.find(o => o.type === 'pad' && f.z >= o.z - 6 && f.z <= o.z + o.len && Math.abs(f.x - o.x) < 15);
    f.y = 2.5;
    endFlight(G, landingRating(f, !!pad));
    return;
  }
  if (f.z >= MOON_DISTANCE) { f.y = Math.max(f.y, 60); endFlight(G, 'MOON LANDING 🌙'); }
  f.y = clamp(f.y, 0, 360);
}
