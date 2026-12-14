export type AgeBand = "9-10" | "10-11" | "11-12" | "12-14";

export type Quality = "helpful" | "mixed" | "risky";

export type Style = "impulse" | "avoid" | "harsh" | "talk" | "help" | "boundary";

export type Emotion =
  | "calm"
  | "happy"
  | "sad"
  | "angry"
  | "scared"
  | "surprised"
  | "shy"
  | "proud"
  | "confused"
  | "tired"
  | "worried"
  | "hurt"
  | "thinking"
  | "kind"
  | "silly"
  | "ashamed";

export type ActorId =
  | "albert"
  | "mira"
  | "lev"
  | "nika"
  | "teacher"
  | "mom"
  | "dad"
  | "timur"
  | "alina"
  | "coach"
  | "stranger"
  | "seller"
  | "kid"
  | "group";

export type SceneId =
  | "home"
  | "class"
  | "park"
  | "street"
  | "shop"
  | "bus"
  | "bedroom"
  | "sport"
  | "online"
  | "museum"
  | "cafe"
  | "yard"
  | "hall";

export type MentorId =
  | "chiron"
  | "anansi"
  | "phoenix"
  | "sphinx"
  | "dragon"
  | "griffin"
  | "owl"
  | "unicorn";

export type ModuleId =
  | "emotions"
  | "others"
  | "school"
  | "friendship"
  | "plans"
  | "mistakes"
  | "conflict"
  | "humor"
  | "etiquette"
  | "boundaries"
  | "bullying"
  | "family"
  | "honesty"
  | "safety"
  | "digital"
  | "context"
  | "teens";

export type SkillId =
  | "name-feelings"
  | "body-signals"
  | "cool-down"
  | "mixed-feelings"
  | "need-space"
  | "read-cues"
  | "ask-clarify"
  | "accident-intent"
  | "school-talk"
  | "ask-help"
  | "disagree-adult"
  | "group-work"
  | "friendship-flex"
  | "exclusion"
  | "repair"
  | "secrets"
  | "start-chat"
  | "promises"
  | "plans-change"
  | "maybe-not-promise"
  | "lose-ok"
  | "mistakes"
  | "unfinished"
  | "conflict-calm"
  | "fairness"
  | "apology"
  | "humor"
  | "sarcasm"
  | "joke-repair"
  | "etiquette"
  | "refuse-politely"
  | "boundaries"
  | "consent"
  | "unsafe-secret"
  | "bullying"
  | "witness"
  | "peer-pressure"
  | "family-talk"
  | "family-limits"
  | "honesty"
  | "dilemmas"
  | "safety"
  | "emergency"
  | "digital"
  | "context"
  | "self-worth"
  | "money"
  | "city-independence";

export type LocationId =
  | "academy"
  | "detective"
  | "school"
  | "park"
  | "lab"
  | "tower"
  | "theater"
  | "workshop"
  | "safety"
  | "station";

export interface Frame {
  actor: ActorId;
  emotion: Emotion;
  caption: string;
  speech?: string;
  partner?: ActorId;
  partnerEmotion?: Emotion;
}

export interface Scenario {
  id: string;
  module: ModuleId;
  title: string;
  age: AgeBand;
  level: 1 | 2 | 3;
  skill: SkillId;
  goal: string;
  mentor: MentorId;
  scene: SceneId;
  minutes: number;
  keys: string[];
  kind: "story" | "weekly" | "monthly";
  frames: Frame[];
  know: {
    q: string;
    items: { id: string; text: string; kind: "fact" | "guess" }[];
    note: string;
  };
  feel: {
    q: string;
    people: { name: string; ok: Emotion[]; also: Emotion[] }[];
    note: string;
  };
  moves: {
    id: string;
    style: Style;
    quality: Quality;
    text: string;
    outcome: string;
    mentor: string;
  }[];
  phrases: { ru: string; es: string; ca: string; en: string }[];
  rule: string;
  drill: {
    q: string;
    items: { id: string; quality: Quality; text: string; why: string }[];
  };
  safety?: "adult" | "emergency";
  custom?: boolean;
}

export interface LessonState {
  step: number;
  seenMoves: string[];
  knowMatch: number | null;
  drillQuality: Quality | null;
  bestMove: Quality | null;
  updatedAt: string;
  completedAt?: string;
  seconds: number;
}

export interface SrsCard {
  skill: SkillId;
  scenarioId: string;
  due: string;
  interval: number;
  reps: number;
  lapses: number;
}

export interface MentorMessage {
  id: string;
  role: "child" | "mentor";
  text: string;
  at: string;
  scenarioId?: string;
}

export interface Happened {
  id: string;
  at: string;
  where: string;
  who: string;
  what: string;
  feeling: Emotion[];
  did: string;
  thenWhat: string;
  next: string;
  share: boolean;
  lessonRequested: boolean;
  lessonId?: string;
  review: {
    explanations: string[];
    alternatives: string[];
    phrase: string;
    scenarioId?: string;
    adult?: string;
  };
}

export interface Progress {
  version: number;
  profile: {
    name: string;
    speech: boolean;
    effects: boolean;
    motion: boolean;
    createdAt: string;
    onboarded: boolean;
    installHint: boolean;
    seenAchievements: string[];
  };
  parent: {
    pinHash: string | null;
    pinSalt: string | null;
    priorities: ModuleId[];
    unlockedBands: AgeBand[];
    codewordDiscussed: boolean;
    mentorEndpoint: string;
    mentorToken: string;
  };
  lessons: Record<string, LessonState>;
  srs: Record<string, SrsCard>;
  rules: string[];
  savedPhrases: string[];
  achievements: string[];
  sessions: { id: string; date: string; minutes: number; scenarioId: string }[];
  mentor: MentorMessage[];
  happened: Happened[];
  custom: Scenario[];
  drafts: Scenario[];
  last?: { scenarioId: string; step: number };
  weekly: Record<string, { missionId: string; step: number; done: boolean }>;
  flags: { recoveredAt?: string };
}

export const STORAGE_VERSION = 1;
export const APP_VERSION = "1.0.0";

export const AGE_ORDER: AgeBand[] = ["9-10", "10-11", "11-12", "12-14"];

export function bandRank(age: AgeBand): number {
  return AGE_ORDER.indexOf(age);
}
