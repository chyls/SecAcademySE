// Same XP thresholds as frontend/src/shared/utils/levels.ts. Keep the two in sync.
const levelTiers = [
  { level: 1, name: "Script Rookie", minXp: 0 },
  { level: 2, name: "Recon Scout", minXp: 300 },
  { level: 3, name: "Payload Runner", minXp: 700 },
  { level: 4, name: "Exploit Tracker", minXp: 1300 },
  { level: 5, name: "Query Breaker", minXp: 2200 },
  { level: 6, name: "Firewall Breacher", minXp: 3400 },
  { level: 7, name: "Threat Hunter", minXp: 5000 },
  { level: 8, name: "Incident Commander", minXp: 7200 },
  { level: 9, name: "Cyber Sentinel", minXp: 9800 },
  { level: 10, name: "Quantum Vanguard", minXp: 13000 },
];

const levelForXp = (xp) => {
  let current = levelTiers[0];
  for (const tier of levelTiers) {
    if (xp >= tier.minXp) current = tier;
  }
  return current.level;
};

module.exports = { levelTiers, levelForXp };
