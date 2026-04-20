export const LEVEL_TITLES = [
  "Nowicjusz",
  "Uczeń",
  "Praktykant",
  "Wojownik",
  "Bohater",
  "Mistrz",
  "Legenda",
  "Półbóg",
  "Bóg ADHD",
];

export function getLevel(totalXP: number): number {
  // Exponential curve: level 1 = 0 XP, level 2 = 100 XP, level 3 = 250 XP, etc.
  // Formula: XP needed for level n = 100 * (n-1)^1.5
  if (totalXP < 0) return 1;
  let level = 1;
  let xpNeeded = 0;
  while (true) {
    const nextLevelXP = Math.floor(100 * Math.pow(level, 1.5));
    if (totalXP < nextLevelXP) {
      return level;
    }
    xpNeeded = nextLevelXP;
    level++;
    if (level > 100) return 100; // Max level cap
  }
}

export function getLevelTitle(level: number): string {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
}

export function getXPForNextLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.5));
}

export function getXPInCurrentLevel(totalXP: number): number {
  const currentLevel = getLevel(totalXP);
  const xpForCurrentLevel = currentLevel === 1 ? 0 : getXPForNextLevel(currentLevel - 1);
  return totalXP - xpForCurrentLevel;
}

export function getXPProgress(totalXP: number): number {
  const currentLevel = getLevel(totalXP);
  const xpInLevel = getXPInCurrentLevel(totalXP);
  const xpNeededForLevel = getXPForNextLevel(currentLevel) - (currentLevel === 1 ? 0 : getXPForNextLevel(currentLevel - 1));
  return Math.min(100, Math.floor((xpInLevel / xpNeededForLevel) * 100));
}
