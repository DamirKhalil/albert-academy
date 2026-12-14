import type { Quality, SkillId, SrsCard } from "../model/types";

const INTERVALS = [1, 3, 7, 14, 30];

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function todayISO(now = new Date()): string {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export type { SrsCard };

export function emptyCard(scenarioId: string, skill: SkillId, due: string): SrsCard {
  return { scenarioId, skill, due, interval: 1, reps: 0, lapses: 0 };
}

export function schedule(card: SrsCard, quality: Quality, today: string): SrsCard {
  const next = { ...card };
  if (quality === "risky") {
    next.interval = 1;
    next.lapses += 1;
    next.reps = 0;
  } else if (quality === "mixed") {
    next.interval = next.reps === 0 ? 1 : Math.min(Math.max(next.interval, 1), 3);
    next.reps += 1;
  } else {
    const idx = Math.min(next.reps, INTERVALS.length - 1);
    next.interval = INTERVALS[idx];
    next.reps += 1;
  }
  next.due = addDays(today, next.interval);
  return next;
}

export function isDue(card: SrsCard, today: string): boolean {
  return card.due <= today;
}

export function skillWarmth(reps: number, lapses: number): "new" | "spark" | "steady" | "yours" {
  if (reps <= 0 && lapses <= 0) return "new";
  if (reps >= 4 && lapses <= reps) return "yours";
  if (reps >= 2) return "steady";
  return "spark";
}

export const WARMTH_LABEL = {
  new: "Ещё не открывали",
  spark: "Знакомство",
  steady: "Получается",
  yours: "Уже твоё",
} as const;
