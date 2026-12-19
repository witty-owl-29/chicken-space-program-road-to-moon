// config.js — palette, zones, evolution tiers and counted content for CHICKEN SPACE PROGRAM.
export const W = 1280, H = 720;
export const PALETTE = {
  sky: '#58B9F3', green: '#92D36E', gold: '#FFC857', red: '#E94B45',
  orange: '#FF9556', brown: '#805038', cream: '#FFF4DC', turq: '#40D9CF',
  purple: '#8962E8', ink: '#21324A', deepGreen: '#4E9B47', hill: '#6FBF5E',
  mist: '#DFF4FF', storm: '#3D4A6B', night: '#141A3D'
};
export const ZONES = [
  { id: 'misty', name: 'MISTY HILLS', from: 0, skyTop: '#58B9F3', skyBot: '#CDEFFF', fog: 'rgba(223,244,255,0.55)' },
  { id: 'garden', name: 'FLOATING GARDEN', from: 1700, skyTop: '#4FB3EF', skyBot: '#D8F7E8', fog: 'rgba(216,247,232,0.35)' },
  { id: 'storm', name: 'CLOUD SEA STORM', from: 3400, skyTop: '#5B7FB8', skyBot: '#B9CBE8', fog: 'rgba(185,203,232,0.45)' },
  { id: 'strato', name: 'STRATOSPHERE', from: 5100, skyTop: '#3E6FD9', skyBot: '#A8D8FF', fog: 'rgba(168,216,255,0.25)' },
  { id: 'space', name: 'MOON APPROACH', from: 6800, skyTop: '#141A3D', skyBot: '#3D3A7A', fog: 'rgba(20,26,61,0.15)' }
];
export const MOON_DISTANCE = 8500;
export function zoneAt(distance) {
  let z = ZONES[0];
  for (const zone of ZONES) if (distance >= zone.from) z = zone;
  return z;
}
export function zoneBlend(distance) {
  for (let i = 0; i < ZONES.length - 1; i++) {
    const a = ZONES[i], b = ZONES[i + 1];
    if (distance >= b.from - 350 && distance < b.from + 350)
      return { a, b, t: (distance - (b.from - 350)) / 700 };
  }
  const z = zoneAt(distance); return { a: z, b: z, t: 0 };
}
export const TIERS = [
  { name: 'Cardboard Glider', body: '#C89B6A', wing: '#B9854F', accent: '#805038', prop: 'none', canopy: '#FFF4DC' },
  { name: 'Wooden Egg', body: '#D9A866', wing: '#B9854F', accent: '#E94B45', prop: 'wood', canopy: '#BFE9FF' },
  { name: 'Classic Red Eggspress', body: '#FFF4DC', wing: '#E94B45', accent: '#FFC857', prop: 'wood', canopy: '#BFE9FF' },
  { name: 'Turquoise Racer', body: '#40D9CF', wing: '#FFF4DC', accent: '#E94B45', prop: 'metal', canopy: '#DFF7FF' },
  { name: 'Golden Rooster', body: '#FFC857', wing: '#E94B45', accent: '#805038', prop: 'metal', canopy: '#FFF4DC' },
  { name: 'Sunset Jet', body: '#FF9556', wing: '#8962E8', accent: '#FFC857', prop: 'jet', canopy: '#BFE9FF' },
  { name: 'Cosmic Cluck', body: '#8962E8', wing: '#40D9CF', accent: '#FFC857', prop: 'jet', canopy: '#FFE9A8' },
  { name: 'Galactic Eggspress', body: '#FFF4DC', wing: '#8962E8', accent: '#E94B45', prop: 'rocket', canopy: '#FFC857' }
];
export const UPGRADES = [
  { id: 'launch', name: 'Launch Slingshot', icon: 'Y', desc: '+ launch power', base: 40 },
  { id: 'engine', name: 'Engine', icon: 'E', desc: '+ top speed & boost', base: 60 },
  { id: 'fuel', name: 'Fuel Tank', icon: 'F', desc: '+ fuel capacity', base: 50 },
  { id: 'wings', name: 'Wings / Glide', icon: 'W', desc: 'slower sink, better lift', base: 55 },
  { id: 'magnet', name: 'Coin Magnet', icon: 'M', desc: 'wider coin pull', base: 45 },
  { id: 'armor', name: 'Armor', icon: 'A', desc: 'survive one crash hit', base: 70 },
  { id: 'overdrive', name: 'Overdrive', icon: 'O', desc: 'longer golden wings', base: 80 },
  { id: 'luck', name: 'Lucky Egg', icon: 'L', desc: 'more bonus eggs & coins', base: 65 }
];
export const MAX_LEVEL = 8;
export function upgradeCost(def, level) { return Math.round(def.base * Math.pow(1.75, level)); }
export const WIND_TYPES = [
  { id: 'blue', name: 'BLUE CURRENT · SPEED', color: '#58B9F3' },
  { id: 'green', name: 'GREEN CURRENT · LIFT', color: '#92D36E' },
  { id: 'turq', name: 'TURQUOISE CURRENT · GLIDE', color: '#40D9CF' },
  { id: 'gold', name: 'GOLDEN CURRENT · BOOST + COINS', color: '#FFC857' },
  { id: 'purple', name: 'PURPLE SKY TUNNEL', color: '#8962E8' }
];
export const STUNT_NAMES = ['Loop-the-Loop','Barrel Roll','Near Miss','Ring Pass','Coin Streak','Sky Surf Chain','Dive Recovery','Stall Save','Cloud Kiss','Balloon Buzz','Storm Thread','Moon Glide'];
export const CONTENT_LINE = '8 Upgrades · 8 Evolution Tiers · 5 Wind Currents · 12 Stunts · 5 Zones · 240 Coins';
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
export function mixColor(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1)))).join(',') + ')';
}
