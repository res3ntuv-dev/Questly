export type AchievementRarity = "common" | "rare" | "epic" | "legendary";

export type Achievement = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  rarity: AchievementRarity;
  color: string;
  check: (stats: AchievementStats) => boolean;
};

export type AchievementStats = {
  totalXP: number;
  level: number;
  streakDays: number;
  tasksCompleted: number;
  stepsCompleted: number;
  crisisUsed: number;
  checkinsCount: number;
};

export const RARITY_COLORS: Record<AchievementRarity, string> = {
  common: "#e0e0e0",
  rare: "#00D4FF",
  epic: "#b57bee",
  legendary: "#FFE500",
};

export const ACHIEVEMENTS: Achievement[] = [
  // --- PIERWSZE KROKI ---
  {
    id: "first_step",
    title: "Pierwszy krok",
    description: "Ukończ swój pierwszy krok zadania",
    emoji: "👣",
    rarity: "common",
    color: "#B8FF57",
    check: (s) => s.stepsCompleted >= 1,
  },
  {
    id: "first_task",
    title: "Zadanie zaliczone",
    description: "Ukończ swoje pierwsze zadanie",
    emoji: "✅",
    rarity: "common",
    color: "#B8FF57",
    check: (s) => s.tasksCompleted >= 1,
  },
  {
    id: "early_bird",
    title: "Świeży start",
    description: "Zdobądź pierwsze 50 XP",
    emoji: "🌱",
    rarity: "common",
    color: "#B8FF57",
    check: (s) => s.totalXP >= 50,
  },

  // --- STREAKI ---
  {
    id: "streak_3",
    title: "Trzy z rzędu",
    description: "Utrzymaj 3-dniową passę",
    emoji: "🔥",
    rarity: "common",
    color: "#FF6B6B",
    check: (s) => s.streakDays >= 3,
  },
  {
    id: "streak_7",
    title: "Tygodnik",
    description: "7 dni passy bez przerwy",
    emoji: "🗓️",
    rarity: "rare",
    color: "#FF6B6B",
    check: (s) => s.streakDays >= 7,
  },
  {
    id: "streak_30",
    title: "Miesiąc ognia",
    description: "30 dni nieprzerwanej passy",
    emoji: "🌋",
    rarity: "epic",
    color: "#FF6B6B",
    check: (s) => s.streakDays >= 30,
  },
  {
    id: "streak_100",
    title: "Legenda passy",
    description: "100 dni z rzędu — jesteś niesamowity!",
    emoji: "💯",
    rarity: "legendary",
    color: "#FFE500",
    check: (s) => s.streakDays >= 100,
  },

  // --- XP / POZIOMY ---
  {
    id: "xp_500",
    title: "Na poziomie",
    description: "Zdobądź 500 XP łącznie",
    emoji: "⚡",
    rarity: "common",
    color: "#FFE500",
    check: (s) => s.totalXP >= 500,
  },
  {
    id: "xp_2000",
    title: "Doświadczony",
    description: "Zdobądź 2000 XP łącznie",
    emoji: "🏅",
    rarity: "rare",
    color: "#FFE500",
    check: (s) => s.totalXP >= 2000,
  },
  {
    id: "xp_10000",
    title: "Gracz XP",
    description: "10 000 XP — mistrzostwo osiągnięte",
    emoji: "👑",
    rarity: "legendary",
    color: "#FFE500",
    check: (s) => s.totalXP >= 10000,
  },
  {
    id: "level_5",
    title: "Poziom 5",
    description: "Osiągnij poziom 5",
    emoji: "🎯",
    rarity: "rare",
    color: "#00D4FF",
    check: (s) => s.level >= 5,
  },
  {
    id: "level_10",
    title: "Poziom 10",
    description: "Osiągnij poziom 10",
    emoji: "💎",
    rarity: "epic",
    color: "#00D4FF",
    check: (s) => s.level >= 10,
  },

  // --- PRODUKTYWNOŚĆ ---
  {
    id: "tasks_10",
    title: "Seria zadań",
    description: "Ukończ 10 zadań",
    emoji: "📋",
    rarity: "common",
    color: "#B8FF57",
    check: (s) => s.tasksCompleted >= 10,
  },
  {
    id: "tasks_50",
    title: "Maszyna roboty",
    description: "Ukończ 50 zadań",
    emoji: "🤖",
    rarity: "rare",
    color: "#B8FF57",
    check: (s) => s.tasksCompleted >= 50,
  },
  {
    id: "crisis_hero",
    title: "Bohater kryzysu",
    description: "Skorzystaj z Trybu Kryzysowego",
    emoji: "🚨",
    rarity: "rare",
    color: "#FF6B6B",
    check: (s) => s.crisisUsed >= 1,
  },
  {
    id: "checkin_7",
    title: "Refleksja",
    description: "Wypełnij check-in 7 razy",
    emoji: "🧘",
    rarity: "epic",
    color: "#b57bee",
    check: (s) => s.checkinsCount >= 7,
  },
];

export function getNewlyUnlocked(
  stats: AchievementStats,
  alreadyUnlocked: string[]
): Achievement[] {
  return ACHIEVEMENTS.filter(
    (a) => !alreadyUnlocked.includes(a.id) && a.check(stats)
  );
}
