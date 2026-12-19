// world.js — deterministic course generation: coins, rings, wind currents, obstacles, scenery, landing pads.
import { hash, zoneAt, WIND_TYPES } from './config.js';

export function riverX(z) { return Math.sin(z * 0.0042) * 34 + Math.sin(z * 0.0013) * 18; }
export function hillHeight(x, z) {
  return Math.max(0, Math.sin(z * 0.002 + x * 0.02) * 14 + Math.cos(z * 0.0009 - x * 0.013) * 10);
}

export function buildWorld(seed) {
  const objs = [];
  const rnd = (i, salt) => hash(seed * 1000 + i * 17.31 + (salt || 0) * 91.7);
  // 240 golden coins in arcs and lines along the whole Road to the Moon.
  let coinCount = 0;
  for (let arc = 0; arc < 30 && coinCount < 240; arc++) {
    const baseZ = 180 + arc * 278 + rnd(arc, 1) * 90;
    const baseX = (rnd(arc, 2) - 0.5) * 72;
    const baseY = 34 + rnd(arc, 3) * 150 + (arc > 20 ? 60 : 0);
    const shape = arc % 3;
    for (let k = 0; k < 8 && coinCount < 240; k++) {
      const t = k / 7;
      objs.push({
        type: 'coin', z: baseZ + k * 17, taken: false,
        x: baseX + (shape === 1 ? Math.sin(t * Math.PI * 2) * 13 : (t - 0.5) * 22),
        y: baseY + (shape === 0 ? Math.sin(t * Math.PI) * 26 : shape === 2 ? (t - 0.5) * 34 : 0)
      });
      coinCount++;
    }
  }
  // Golden rings: big, forgiving, detection from the aircraft centre.
  for (let i = 0; i < 26; i++) {
    objs.push({
      type: 'ring', z: 300 + i * 325 + rnd(i, 4) * 70, passed: false, missed: false,
      x: i === 0 ? 0 : (rnd(i, 5) - 0.5) * 64,
      y: i === 0 ? 58 : 42 + rnd(i, 6) * 170 + (i > 18 ? 55 : 0), r: 21
    });
  }
  // Sky Surfing wind currents: five coloured ribbons to chain without fuel.
  for (let i = 0; i < 22; i++) {
    const kind = WIND_TYPES[i % WIND_TYPES.length];
    objs.push({
      type: 'wind', kind: kind.id, name: kind.name, color: kind.color,
      z: 520 + i * 380 + rnd(i, 7) * 80, len: 240,
      x: (rnd(i, 8) - 0.5) * 56, y: 50 + rnd(i, 9) * 150 + (i > 15 ? 60 : 0), r: 20, used: false
    });
  }
  // Pickups: fuel cans, bonus eggs, stars.
  for (let i = 0; i < 16; i++)
    objs.push({ type: 'fuel', z: 650 + i * 520 + rnd(i, 10) * 120, x: (rnd(i, 11) - 0.5) * 70, y: 40 + rnd(i, 12) * 150, taken: false });
  for (let i = 0; i < 12; i++)
    objs.push({ type: 'egg', z: 900 + i * 660 + rnd(i, 13) * 140, x: (rnd(i, 14) - 0.5) * 76, y: 55 + rnd(i, 15) * 180, taken: false });
  for (let i = 0; i < 14; i++)
    objs.push({ type: 'star', z: 1100 + i * 560 + rnd(i, 16) * 120, x: (rnd(i, 17) - 0.5) * 80, y: 80 + rnd(i, 18) * 200, taken: false });
  // Obstacles to thread or smash in Overdrive: balloons, floating rocks, storm cells.
  for (let i = 0; i < 34; i++) {
    const z = 700 + i * 240 + rnd(i, 19) * 90;
    const zone = zoneAt(z).id;
    objs.push({
      type: zone === 'storm' || zone === 'space' ? 'rock' : 'balloon', z, hit: false,
      x: (rnd(i, 20) - 0.5) * 96, y: 45 + rnd(i, 21) * 185, r: 9 + rnd(i, 22) * 5,
      hue: i % 5
    });
  }
  // Scenery: pines, farm houses, floating islands, flat layered clouds, storm wall.
  for (let i = 0; i < 220; i++) {
    const z = i * 42 + rnd(i, 23) * 26;
    const side = i % 2 === 0 ? -1 : 1;
    objs.push({ type: 'pine', z, x: side * (46 + rnd(i, 24) * 85), y: 0, s: 0.8 + rnd(i, 25) * 0.9 });
    if (i % 5 === 0) objs.push({ type: 'house', z: z + 18, x: -side * (58 + rnd(i, 26) * 55), y: 0, s: 0.9 + rnd(i, 27) * 0.7, hue: i % 4 });
  }
  for (let i = 0; i < 30; i++) {
    const z = 1750 + i * 230 + rnd(i, 28) * 90;
    objs.push({ type: 'island', z, x: (i % 2 ? -1 : 1) * (42 + rnd(i, 29) * 52), y: 55 + rnd(i, 30) * 130, s: 0.8 + rnd(i, 31) * 1.1 });
  }
  for (let i = 0; i < 90; i++) {
    const z = 120 + i * 98 + rnd(i, 32) * 60;
    objs.push({ type: 'cloud', z, x: (rnd(i, 33) - 0.5) * 230, y: 95 + rnd(i, 34) * 190, s: 1 + rnd(i, 35) * 2.2, storm: z > 3000 && z < 5200 });
  }
  // Landing pads / runway strips: a forgiving place to put her down.
  for (let i = 0; i < 9; i++)
    objs.push({ type: 'pad', z: 950 + i * 920, x: (rnd(i, 36) - 0.5) * 30, y: 0, len: 130 });
  objs.push({ type: 'moonflag', z: 8500, x: 0, y: 120 });
  objs.sort((a, b) => a.z - b.z);
  return objs;
}
export function countCoins(objs) { return objs.filter(o => o.type === 'coin').length; }
