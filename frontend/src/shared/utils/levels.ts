export interface LevelTier {
  level: number;
  name: string;
  minXp: number;
}

export interface LevelProgress {
  current: LevelTier;
  next: LevelTier | null;
  progressPercent: number;
  xpIntoLevel: number;
  xpNeededForNextLevel: number;
}

export const levelTiers: LevelTier[] = [
  { level: 1, name: 'Script Rookie', minXp: 0 },
  { level: 2, name: 'Recon Scout', minXp: 300 },
  { level: 3, name: 'Payload Runner', minXp: 700 },
  { level: 4, name: 'Exploit Tracker', minXp: 1300 },
  { level: 5, name: 'Query Breaker', minXp: 2200 },
  { level: 6, name: 'Firewall Breacher', minXp: 3400 },
  { level: 7, name: 'Threat Hunter', minXp: 5000 },
  { level: 8, name: 'Incident Commander', minXp: 7200 },
  { level: 9, name: 'Cyber Sentinel', minXp: 9800 },
  { level: 10, name: 'Quantum Vanguard', minXp: 13000 },
];

export function getLevelProgress(xp: number): LevelProgress {
  const safeXp = Math.max(0, xp);

  const current =
    [...levelTiers]
      .reverse()
      .find((tier) => safeXp >= tier.minXp) ?? levelTiers[0];

  const next = levelTiers.find((tier) => tier.level === current.level + 1) ?? null;

  if (!next) {
    return {
      current,
      next: null,
      progressPercent: 100,
      xpIntoLevel: safeXp - current.minXp,
      xpNeededForNextLevel: 0,
    };
  }

  const levelRange = next.minXp - current.minXp;
  const xpIntoLevel = safeXp - current.minXp;
  const progressPercent = Math.min((xpIntoLevel / levelRange) * 100, 100);

  return {
    current,
    next,
    progressPercent,
    xpIntoLevel,
    xpNeededForNextLevel: levelRange,
  };
}
