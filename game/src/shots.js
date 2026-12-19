// shots.js — deterministic screenshot scenes: real game states placed for the camera (?shot=1..4).
import { buildWorld } from './world.js';
import { newFlight } from './physics.js';
import { popup, banner } from './gameplay.js';

export function setupShot(G, n) {
  G.shotMode = true;
  G.objs = buildWorld(7);
  G.f = newFlight(G.save);
  G.particles = []; G.popups = []; G.shake = 0;
  if (n === 1) {
    // Cover: chase view over misty hills, golden ring ahead, full lit HUD.
    Object.assign(G.f, { z: 258, y: 56, x: 0, speed: 74, fuel: 82, coins: 23, heading: 14, combo: 4, score: 1840, overdriveMeter: 64 });
    G.cam = { x: 0, y: 50 }; G.t = 2.4; G.state = 'fly';
    banner(G, '🌊 GREEN CURRENT · LIFT');
  } else if (n === 2) {
    // Rooster Overdrive: giant golden energy wings through the cloud-sea storm.
    Object.assign(G.f, { z: 3820, y: 128, x: -6, speed: 152, fuel: 64, coins: 87, heading: 348, combo: 8, score: 12480, overdrive: 4.2, overdriveMeter: 70, rings: 9, stunts: 11 });
    G.cam = { x: -4, y: 120 }; G.t = 5.1; G.state = 'fly';
    banner(G, '★ ROOSTER OVERDRIVE! ★');
    popup(G, 'STORM THREAD  x8', '#FFC857', 32);
  } else if (n === 3) {
    // Floating Garden: islands, sky waterfalls, coin arc and a ring to thread.
    const ring = G.objs.find(o => o.type === 'ring' && o.z > 2250);
    Object.assign(G.f, { z: ring.z - 128, y: ring.y - 4, x: ring.x - 5, speed: 88, fuel: 71, coins: 54, heading: 32, combo: 6, score: 6920, overdriveMeter: 88, rings: 6, stunts: 7 });
    G.cam = { x: ring.x - 7, y: ring.y - 10 }; G.t = 3.7; G.state = 'fly';
    banner(G, '🌊 GOLDEN CURRENT · BOOST + COINS');
    popup(G, 'COIN STREAK  x6', '#FFC857', 32);
  } else {
    // Garage: 8 upgrades and the 8-tier evolution of The Eggspress.
    G.save.coins = 640; G.save.tier = 4;
    G.save.upgrades = { launch: 3, engine: 3, fuel: 2, wings: 3, magnet: 2, armor: 1, overdrive: 2, luck: 2 };
    G.f = newFlight(G.save);
    G.cam = { x: 0, y: 50 }; G.t = 1.8; G.state = 'garage';
  }
  G.bannerT = 2;
  return G;
}
