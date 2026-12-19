// missions.js — sortie goals with different objectives and coin rewards.
export const MISSIONS = [
  { id: 'dist800', name: 'First Flight', goal: 'Fly 800 m', metric: 'distance', target: 800, reward: 60 },
  { id: 'coins40', name: 'Coin Harvest', goal: 'Collect 40 coins in one flight', metric: 'coins', target: 40, reward: 80 },
  { id: 'ring5', name: 'Ring Runner', goal: 'Pass 5 golden rings', metric: 'rings', target: 5, reward: 100 },
  { id: 'alt220', name: 'Touch the Clouds', goal: 'Reach 220 m altitude', metric: 'altitude', target: 220, reward: 90 },
  { id: 'stunt6', name: 'Stunt Chicken', goal: 'Land 6 stunts in one flight', metric: 'stunts', target: 6, reward: 110 },
  { id: 'dist3400', name: 'Storm Chaser', goal: 'Reach the Cloud Sea Storm (3,400 m)', metric: 'distance', target: 3400, reward: 180 },
  { id: 'combo8', name: 'Combo King', goal: 'Reach an x8 combo', metric: 'combo', target: 8, reward: 160 },
  { id: 'moon', name: 'Road to the Moon', goal: 'Reach the Moon flag (8,500 m)', metric: 'distance', target: 8500, reward: 600 }
];
export function evaluateMissions(save, run) {
  const newly = [];
  for (const m of MISSIONS) {
    if (save.missionsDone.includes(m.id)) continue;
    if ((run[m.metric] || 0) >= m.target) { save.missionsDone.push(m.id); save.coins += m.reward; newly.push(m); }
  }
  return newly;
}
