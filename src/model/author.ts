import type {
  ActorId,
  AgeBand,
  Emotion,
  MentorId,
  ModuleId,
  Quality,
  Scenario,
  SceneId,
  SkillId,
  Style,
} from "./types";

export interface FrameIn {
  a: ActorId;
  e: Emotion;
  c: string;
  s?: string;
  b?: ActorId;
  be?: Emotion;
}

export interface ScInput {
  id: string;
  module: ModuleId;
  title: string;
  age: AgeBand;
  level: 1 | 2 | 3;
  skill: SkillId;
  goal: string;
  mentor: MentorId;
  scene: SceneId;
  keys: string[];
  kind?: "story" | "weekly" | "monthly";
  frames: FrameIn[];
  knowQ: string;
  know: { k: "fact" | "guess"; t: string }[];
  knowNote: string;
  feelQ: string;
  people: { n: string; ok: Emotion[]; also?: Emotion[] }[];
  feelNote: string;
  moves: { s: Style; q: Quality; t: string; o: string; m: string }[];
  phrases: { ru: string; es: string; ca: string; en: string }[];
  rule: string;
  drillQ: string;
  drill: { q: Quality; t: string; w: string }[];
  safety?: "adult" | "emergency";
  custom?: boolean;
}

const BANNED = [
  "аутизм",
  "аутич",
  "сдвг",
  "синдром",
  "диагноз",
  "психиатр",
  "психолог",
  "психотерап",
  "дефектол",
  "коррекц",
  "особенности развития",
  "инвалид",
  "отсталость",
  "нормальные дети",
  "как все дети",
  "неправильная эмоция",
  "ты должен слушаться",
  "хороший мальчик",
  "хорошая девочка",
];

export function textOf(input: ScInput): string {
  const parts = [
    input.title,
    input.goal,
    input.knowQ,
    input.knowNote,
    input.feelQ,
    input.feelNote,
    input.rule,
    input.drillQ,
    ...input.frames.flatMap((f) => [f.c, f.s || ""]),
    ...input.know.map((k) => k.t),
    ...input.people.flatMap((p) => [p.n]),
    ...input.moves.flatMap((m) => [m.t, m.o, m.m]),
    ...input.phrases.flatMap((p) => [p.ru, p.es, p.ca, p.en]),
    ...input.drill.flatMap((d) => [d.t, d.w]),
    ...input.keys,
  ];
  return parts.join("\n").toLowerCase();
}

export function checkScenario(input: ScInput, strict = true): string[] {
  const problems: string[] = [];
  if (!input.id?.trim()) problems.push("нет id");
  if (!input.title?.trim()) problems.push("нет названия");
  if (!input.goal?.trim()) problems.push("нет цели");
  if (!input.rule?.trim()) problems.push("нет правила");
  if (strict && input.frames.length < 4) problems.push("мало кадров");
  if (strict && input.know.length < 4) problems.push("мало фактов");
  const facts = input.know.filter((k) => k.k === "fact").length;
  const guesses = input.know.filter((k) => k.k === "guess").length;
  if (strict && (facts < 2 || guesses < 2)) problems.push("нужны и факты, и догадки");
  if (input.people.length < 1 || input.people.some((p) => p.ok.length < 1)) {
    problems.push("эмоции не заданы");
  }
  if (strict && input.moves.length < 3) problems.push("мало выборов");
  if (!input.moves.some((m) => m.q === "helpful")) problems.push("нет бережного выбора");
  if (strict && !input.moves.some((m) => m.q !== "helpful")) problems.push("все выборы одинаково хорошие");
  if (input.phrases.length < 1) problems.push("нет фразы");
  for (const p of input.phrases) {
    if (!p.ru || !p.es || !p.ca || !p.en) problems.push("фраза без перевода");
    if (p.ru === p.es || p.es === p.ca || p.ru === p.en) problems.push("перевод совпал с оригиналом");
  }
  if (strict && input.drill.length < 3) problems.push("мало закрепления");
  if (!input.drill.some((d) => d.q === "helpful")) problems.push("в закреплении нет бережного хода");
  if (strict && input.keys.length < 3) problems.push("мало ключей");
  const blob = textOf(input);
  for (const word of BANNED) {
    if (blob.includes(word)) problems.push(`запрещённое слово: ${word}`);
  }
  const empty = [
    ...input.frames.map((f) => f.c),
    ...input.moves.map((m) => m.t + m.o + m.m),
    input.rule,
    input.goal,
  ].some((t) => !t || !t.trim());
  if (empty) problems.push("пустой текст");
  return problems;
}

export function sc(input: ScInput): Scenario {
  const problems = checkScenario(input, !input.custom);
  if (problems.length) {
    throw new Error(`${input.id || "сценарий"}: ${problems.join("; ")}`);
  }
  return {
    id: input.id,
    module: input.module,
    title: input.title.trim(),
    age: input.age,
    level: input.level,
    skill: input.skill,
    goal: input.goal.trim(),
    mentor: input.mentor,
    scene: input.scene,
    minutes: input.kind === "weekly" ? 14 : input.kind === "monthly" ? 16 : 7 + input.level,
    keys: input.keys.map((k) => k.toLowerCase()),
    kind: input.kind || "story",
    frames: input.frames.map((f) => ({
      actor: f.a,
      emotion: f.e,
      caption: f.c.trim(),
      speech: f.s?.trim() || undefined,
      partner: f.b,
      partnerEmotion: f.be,
    })),
    know: {
      q: input.knowQ.trim(),
      note: input.knowNote.trim(),
      items: input.know.map((item, i) => ({
        id: `${input.id}-k${i}`,
        text: item.t.trim(),
        kind: item.k,
      })),
    },
    feel: {
      q: input.feelQ.trim(),
      note: input.feelNote.trim(),
      people: input.people.map((p) => ({
        name: p.n,
        ok: p.ok,
        also: p.also || [],
      })),
    },
    moves: input.moves.map((m, i) => ({
      id: `${input.id}-v${i}`,
      style: m.s,
      quality: m.q,
      text: m.t.trim(),
      outcome: m.o.trim(),
      mentor: m.m.trim(),
    })),
    phrases: input.phrases.map((p) => ({
      ru: p.ru.trim(),
      es: p.es.trim(),
      ca: p.ca.trim(),
      en: p.en.trim(),
    })),
    rule: input.rule.trim(),
    drill: {
      q: input.drillQ.trim(),
      items: input.drill.map((d, i) => ({
        id: `${input.id}-d${i}`,
        quality: d.q,
        text: d.t.trim(),
        why: d.w.trim(),
      })),
    },
    safety: input.safety,
    custom: input.custom,
  };
}

export const BANNED_WORDS = BANNED;
