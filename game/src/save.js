// save.js — localStorage persistence: coins, upgrades, tier, bests, missions.
const KEY = 'chicken-space-program-v1';
export function freshSave() {
  return {
    coins: 120, totalCoins: 0, bestDistance: 0, bestAltitude: 0, flights: 0,
    upgrades: { launch: 0, engine: 0, fuel: 0, wings: 0, magnet: 0, armor: 0, overdrive: 0, luck: 0 },
    tier: 2, missionsDone: [], muted: false
  };
}
export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSave();
    const s = Object.assign(freshSave(), JSON.parse(raw));
    s.upgrades = Object.assign(freshSave().upgrades, s.upgrades || {});
    return s;
  } catch (e) { return freshSave(); }
}
export function storeSave(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ }
}
export function tierFromUpgrades(save) {
  const total = Object.values(save.upgrades).reduce((a, b) => a + b, 0);
  return Math.min(7, Math.max(save.tier || 0, Math.floor(total / 4)));
}
