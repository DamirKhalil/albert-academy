import { MODULE_MAP } from "../model/world";
import { bandRank, type AgeBand, type ModuleId, type Progress, type Scenario, type SkillId } from "../model/types";
import { isDue, todayISO } from "./srs";

export function maxBand(progress: Progress): AgeBand {
  const ranks = progress.parent.unlockedBands.map(bandRank);
  const max = Math.max(0, ...ranks);
  return (["9-10", "10-11", "11-12", "12-14"] as AgeBand[])[max] || "9-10";
}

export function ageAllowed(age: AgeBand, progress: Progress): boolean {
  return bandRank(age) <= bandRank(maxBand(progress));
}

export function playable(progress: Progress, extra: Scenario[] = []): Scenario[] {
  return extra.filter((s) => s.kind === "story" && ageAllowed(s.age, progress));
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function completedIds(progress: Progress): Set<string> {
  return new Set(
    Object.entries(progress.lessons)
      .filter(([, l]) => l.completedAt)
      .map(([id]) => id),
  );
}

export function weakestSkills(progress: Progress): SkillId[] {
  const tally = new Map<SkillId, { lapses: number; reps: number }>();
  for (const card of Object.values(progress.srs)) {
    const row = tally.get(card.skill) || { lapses: 0, reps: 0 };
    row.lapses += card.lapses;
    row.reps += card.reps;
    tally.set(card.skill, row);
  }
  return [...tally.entries()]
    .filter(([, v]) => v.lapses > 0 || v.reps < 2)
    .sort((a, b) => b[1].lapses - a[1].lapses || a[1].reps - b[1].reps)
    .map(([id]) => id);
}

export function pickDaily(progress: Progress, stories: Scenario[], today = todayISO()): Scenario | null {
  const done = completedIds(progress);
  const weak = new Set(weakestSkills(progress));
  const priorities = new Set(progress.parent.priorities);
  let pool = stories.filter((s) => s.kind === "story" && ageAllowed(s.age, progress) && !done.has(s.id));
  if (priorities.size) {
    const preferred = pool.filter((s) => priorities.has(s.module));
    if (preferred.length) pool = preferred;
  }
  if (!pool.length) return null;
  const ranked = [...pool].sort((a, b) => {
    const aw = weak.has(a.skill) ? 0 : 1;
    const bw = weak.has(b.skill) ? 0 : 1;
    if (aw !== bw) return aw - bw;
    if (a.level !== b.level) return a.level - b.level;
    return hash(a.id + today) - hash(b.id + today);
  });
  return ranked[0] || null;
}

export function pickReview(progress: Progress, stories: Scenario[], today = todayISO()): Scenario | null {
  const byId = new Map(stories.map((s) => [s.id, s]));
  const due = Object.values(progress.srs)
    .filter((c) => isDue(c, today) && byId.has(c.scenarioId) && ageAllowed(byId.get(c.scenarioId)!.age, progress))
    .sort((a, b) => a.due.localeCompare(b.due) || b.lapses - a.lapses);
  if (!due.length) return null;
  return byId.get(due[0].scenarioId) || null;
}

export function continueLesson(progress: Progress, stories: Scenario[]): Scenario | null {
  const last = progress.last;
  if (!last) return null;
  const state = progress.lessons[last.scenarioId];
  if (!state || state.completedAt) return null;
  return stories.find((s) => s.id === last.scenarioId) || progress.custom.find((s) => s.id === last.scenarioId) || null;
}

export function moduleStats(progress: Progress, stories: Scenario[]) {
  const rows = new Map<ModuleId, { done: number; total: number; risky: number; helpful: number; transfer: number }>();
  for (const s of stories) {
    if (s.kind !== "story") continue;
    const row = rows.get(s.module) || { done: 0, total: 0, risky: 0, helpful: 0, transfer: 0 };
    if (ageAllowed(s.age, progress)) row.total += 1;
    const lesson = progress.lessons[s.id];
    if (lesson?.completedAt) {
      row.done += 1;
      if (lesson.bestMove === "risky" || lesson.drillQuality === "risky") row.risky += 1;
      if (lesson.bestMove === "helpful") row.helpful += 1;
      if (lesson.bestMove === "helpful" && lesson.drillQuality === "helpful") row.transfer += 1;
    }
    rows.set(s.module, row);
  }
  return [...rows.entries()].map(([id, stat]) => ({
    id,
    title: MODULE_MAP[id].title,
    ...stat,
  }));
}

export function secondsLearned(progress: Progress): number {
  return Object.values(progress.lessons).reduce((sum, lesson) => sum + (lesson.seconds || 0), 0);
}

export function timeLabel(progress: Progress): string {
  const seconds = secondsLearned(progress);
  if (seconds <= 0) return "0";
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return "меньше минуты";
  return String(minutes);
}

export function isoWeek(today = todayISO()): string {
  const [y, m, d] = today.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}
