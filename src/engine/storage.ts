import {
  AGE_ORDER,
  APP_VERSION,
  STORAGE_VERSION,
  type AgeBand,
  type LessonState,
  type Progress,
  type Quality,
  type Scenario,
  type SkillId,
} from "../model/types";

export const STORAGE_KEY = "albert.academy";

export interface Kv {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export function freshProgress(now = new Date().toISOString()): Progress {
  return {
    version: STORAGE_VERSION,
    profile: {
      name: "Альберт",
      speech: true,
      effects: false,
      motion: true,
      createdAt: now,
      onboarded: false,
      installHint: false,
      seenAchievements: [],
    },
    parent: {
      pinHash: null,
      pinSalt: null,
      priorities: [],
      unlockedBands: ["9-10", "10-11"],
      codewordDiscussed: false,
      mentorEndpoint: "",
      mentorToken: "",
    },
    lessons: {},
    srs: {},
    rules: [],
    savedPhrases: [],
    achievements: [],
    sessions: [],
    mentor: [],
    happened: [],
    custom: [],
    drafts: [],
    weekly: {},
    flags: {},
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function str(v: unknown, fallback: string): string {
  return typeof v === "string" ? v : fallback;
}

function bool(v: unknown, fallback: boolean): boolean {
  return typeof v === "boolean" ? v : fallback;
}

function strList(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
}

function clampStep(v: unknown): number {
  const n = typeof v === "number" && Number.isFinite(v) ? Math.round(v) : 0;
  return Math.min(8, Math.max(0, n));
}

function sanitizeLesson(v: unknown): LessonState | null {
  if (!isRecord(v)) return null;
  const quality = (q: unknown): Quality | null =>
    q === "helpful" || q === "mixed" || q === "risky" ? q : null;
  const seconds = typeof v.seconds === "number" && v.seconds >= 0 ? Math.min(v.seconds, 60 * 60 * 8) : 0;
  return {
    step: clampStep(v.step),
    seenMoves: strList(v.seenMoves),
    knowMatch: typeof v.knowMatch === "number" ? Math.min(1, Math.max(0, v.knowMatch)) : null,
    drillQuality: quality(v.drillQuality),
    bestMove: quality(v.bestMove),
    updatedAt: str(v.updatedAt, new Date().toISOString()),
    completedAt: typeof v.completedAt === "string" ? v.completedAt : undefined,
    seconds,
  };
}

function sanitizeLessons(v: unknown): Record<string, LessonState> {
  if (!isRecord(v)) return {};
  const out: Record<string, LessonState> = {};
  for (const [id, lesson] of Object.entries(v)) {
    if (!id || id.length > 80) continue;
    const clean = sanitizeLesson(lesson);
    if (clean) out[id] = clean;
  }
  return out;
}

const BANDS = new Set<AgeBand>(AGE_ORDER);

function sanitizeBands(v: unknown): AgeBand[] {
  const list = strList(v).filter((b): b is AgeBand => BANDS.has(b as AgeBand));
  return list.length ? Array.from(new Set(list)) : ["9-10", "10-11"];
}

export function migrate(input: unknown): Progress {
  const base = freshProgress();
  if (!isRecord(input)) return base;
  const profile = isRecord(input.profile) ? input.profile : {};
  const parent = isRecord(input.parent) ? input.parent : {};
  const last = isRecord(input.last) ? input.last : null;
  const flags = isRecord(input.flags) ? input.flags : {};
  const weeklyIn = isRecord(input.weekly) ? input.weekly : {};
  const weekly: Progress["weekly"] = {};
  for (const [key, value] of Object.entries(weeklyIn)) {
    if (!isRecord(value)) continue;
    weekly[key] = {
      missionId: str(value.missionId, ""),
      step: clampStep(value.step),
      done: bool(value.done, false),
    };
  }

  const srsIn = isRecord(input.srs) ? input.srs : {};
  const srs: Progress["srs"] = {};
  for (const [key, value] of Object.entries(srsIn)) {
    if (!isRecord(value)) continue;
    const interval = typeof value.interval === "number" ? Math.max(1, Math.min(60, value.interval)) : 1;
    srs[key] = {
      skill: str(value.skill, "name-feelings") as SkillId,
      scenarioId: str(value.scenarioId, key),
      due: str(value.due, new Date().toISOString().slice(0, 10)),
      interval,
      reps: typeof value.reps === "number" ? Math.max(0, value.reps) : 0,
      lapses: typeof value.lapses === "number" ? Math.max(0, value.lapses) : 0,
    };
  }

  return {
    version: STORAGE_VERSION,
    profile: {
      name: str(profile.name, base.profile.name).slice(0, 40) || base.profile.name,
      speech: bool(profile.speech, true),
      effects: bool(profile.effects, false),
      motion: bool(profile.motion, true),
      createdAt: str(profile.createdAt, base.profile.createdAt),
      onboarded: bool(profile.onboarded, false),
      installHint: bool(profile.installHint, false),
      seenAchievements: strList(profile.seenAchievements),
    },
    parent: {
      pinHash: typeof parent.pinHash === "string" ? parent.pinHash : null,
      pinSalt: typeof parent.pinSalt === "string" ? parent.pinSalt : null,
      priorities: strList(parent.priorities) as Progress["parent"]["priorities"],
      unlockedBands: sanitizeBands(parent.unlockedBands),
      codewordDiscussed: bool(parent.codewordDiscussed, false),
      mentorEndpoint: str(parent.mentorEndpoint, ""),
      mentorToken: str(parent.mentorToken, ""),
    },
    lessons: sanitizeLessons(input.lessons),
    srs,
    rules: strList(input.rules),
    savedPhrases: strList(input.savedPhrases),
    achievements: strList(input.achievements),
    sessions: Array.isArray(input.sessions)
      ? input.sessions
          .filter(isRecord)
          .slice(-400)
          .map((s) => ({
            id: str(s.id, cryptoId()),
            date: str(s.date, ""),
            minutes: typeof s.minutes === "number" ? Math.max(0, Math.min(s.minutes, 180)) : 0,
            scenarioId: str(s.scenarioId, ""),
          }))
      : [],
    mentor: Array.isArray(input.mentor)
      ? input.mentor
          .filter(isRecord)
          .slice(-200)
          .map((m) => ({
            id: str(m.id, cryptoId()),
            role: m.role === "child" ? "child" : "mentor",
            text: str(m.text, "").slice(0, 4000),
            at: str(m.at, new Date().toISOString()),
            scenarioId: typeof m.scenarioId === "string" ? m.scenarioId : undefined,
          }))
      : [],
    happened: Array.isArray(input.happened) ? (input.happened.filter(isRecord) as unknown as Progress["happened"]) : [],
    custom: Array.isArray(input.custom) ? (input.custom as Scenario[]) : [],
    drafts: Array.isArray(input.drafts) ? (input.drafts as Scenario[]) : [],
    last:
      last && typeof last.scenarioId === "string"
        ? { scenarioId: last.scenarioId, step: clampStep(last.step) }
        : undefined,
    weekly,
    flags: {
      recoveredAt: typeof flags.recoveredAt === "string" ? flags.recoveredAt : undefined,
    },
  };
}

function cryptoId(): string {
  return `id-${Math.random().toString(36).slice(2, 10)}`;
}

export interface LoadResult {
  progress: Progress;
  recovered: boolean;
  quarantine?: string;
}

export function parseProgress(raw: string | null): LoadResult {
  if (!raw) return { progress: freshProgress(), recovered: false };
  try {
    const json: unknown = JSON.parse(raw);
    return { progress: migrate(json), recovered: false };
  } catch {
    return { progress: freshProgress(), recovered: true, quarantine: raw.slice(0, 200_000) };
  }
}

export function serializeProgress(progress: Progress): string {
  return JSON.stringify({ ...progress, version: STORAGE_VERSION, app: APP_VERSION });
}

export interface BackupFile {
  kind: "albert-academy-backup";
  exportedAt: string;
  appVersion: string;
  progress: Progress;
}

export function exportBackup(progress: Progress, now = new Date().toISOString()): BackupFile {
  return {
    kind: "albert-academy-backup",
    exportedAt: now,
    appVersion: APP_VERSION,
    progress,
  };
}

export function importBackup(raw: string): Progress {
  const json: unknown = JSON.parse(raw);
  if (!isRecord(json) || json.kind !== "albert-academy-backup") {
    throw new Error("Это не резервная копия академии.");
  }
  return migrate(json.progress);
}

export function memoryKv(): Kv {
  const map = new Map<string, string>();
  return {
    get: (k) => (map.has(k) ? map.get(k)! : null),
    set: (k, v) => map.set(k, v),
    remove: (k) => map.delete(k),
  };
}

export function browserKv(): Kv {
  try {
    const probe = `${STORAGE_KEY}.probe`;
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
  } catch {
    return memoryKv();
  }
  return {
    get: (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set: (k, v) => {
      localStorage.setItem(k, v);
    },
    remove: (k) => {
      localStorage.removeItem(k);
    },
  };
}

export function loadFrom(kv: Kv): LoadResult {
  const result = parseProgress(kv.get(STORAGE_KEY));
  if (result.recovered && result.quarantine) {
    try {
      kv.set(`${STORAGE_KEY}.quarantine.${Date.now()}`, result.quarantine);
      const progress = { ...result.progress, flags: { recoveredAt: new Date().toISOString() } };
      kv.set(STORAGE_KEY, serializeProgress(progress));
      return { progress, recovered: true };
    } catch {
      return result;
    }
  }
  return result;
}

export function saveTo(kv: Kv, progress: Progress): { ok: boolean } {
  try {
    kv.set(STORAGE_KEY, serializeProgress(progress));
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
