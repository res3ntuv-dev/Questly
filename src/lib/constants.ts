// Central constants for Questly
// Single source of truth for colors, labels, and other shared values

export const PRIORITY_COLORS: Record<string, string> = {
  URGENT: "#FF6B6B",
  HIGH: "#FFB347",
  NORMAL: "#FFE500",
  LOW: "#e0e0e0",
};

export const PRIORITY_LABELS: Record<string, string> = {
  URGENT: "Pilne",
  HIGH: "Wysoki",
  NORMAL: "Normalny",
  LOW: "Niski",
};

export const STATUS_COLORS: Record<string, string> = {
  PENDING: "#e0e0e0",
  IN_PROGRESS: "#00D4FF",
  DONE: "#B8FF57",
  SKIPPED: "#FFB347",
};

export const STATUS_LABELS: Record<string, string> = {
  PENDING: "Do zrobienia",
  IN_PROGRESS: "W toku",
  DONE: "Ukończone",
  SKIPPED: "Pominięte",
};

export const ACCENT_COLORS = {
  yellow: "#FFE500",
  lime: "#B8FF57",
  cyan: "#00D4FF",
  coral: "#FF6B6B",
  orange: "#FFB347",
  purple: "#b57bee",
};
