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
  return Math.floor(totalXP / 100) + 1;
}

export function getLevelTitle(level: number): string {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
}

export function getXPForNextLevel(_level: number): number {
  return 100;
}

export function getXPInCurrentLevel(totalXP: number): number {
  return totalXP % 100;
}

export function getXPProgress(totalXP: number): number {
  return (totalXP % 100);
}
