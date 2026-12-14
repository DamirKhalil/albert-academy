import type { ModuleId, Progress, Scenario } from "../model/types";

export interface Badge {
  id: string;
  title: string;
  line: string;
  module?: ModuleId;
  count: number;
}

const LIST: Badge[] = [
  { id: "det", title: "Детектив эмоций", line: "Ты уже разбирал несколько историй про чувства.", module: "emotions", count: 4 },
  { id: "friend", title: "Мастер дружбы", line: "В парке дружбы у тебя есть свои истории.", module: "friendship", count: 4 },
  { id: "bound", title: "Хранитель границ", line: "Ты тренировал «нет» и согласие.", module: "boundaries", count: 3 },
  { id: "just", title: "Исследователь справедливости", line: "Споры и честный выбор тебе знакомы.", module: "conflict", count: 3 },
  { id: "talk", title: "Мастер переговоров", line: "Ты собирал фразы для живых разговоров.", module: "etiquette", count: 3 },
  { id: "calm", title: "Повелитель спокойствия", line: "Большие чувства уже были в твоих историях.", module: "emotions", count: 6 },
  { id: "arch", title: "Архитектор решений", line: "Ты дошёл до конца шести разных историй.", count: 6 },
  { id: "honest", title: "Герой честности", line: "Трудные правды ты уже разбирал.", module: "honesty", count: 3 },
  { id: "safe", title: "Защитник безопасности", line: "Ты знаешь, когда звать взрослого и номер 112.", module: "safety", count: 3 },
  { id: "flex", title: "Мастер гибкого мышления", line: "Планы менялись, а ты искал другой ход.", module: "plans", count: 3 },
];

function doneCount(progress: Progress, stories: Scenario[], module?: ModuleId): number {
  return stories.filter((s) => s.kind === "story" && (!module || s.module === module) && progress.lessons[s.id]?.completedAt).length;
}

export function earnedBadges(progress: Progress, stories: Scenario[]): Badge[] {
  return LIST.filter((b) => doneCount(progress, stories, b.module) >= b.count);
}

export function allBadges(): Badge[] {
  return LIST;
}
