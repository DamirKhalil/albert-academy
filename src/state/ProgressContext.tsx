import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getScenarios } from "../content";
import { schedule, todayISO } from "../engine/srs";
import { browserKv, loadFrom, saveTo, type Kv } from "../engine/storage";
import type { LessonState, Progress, Quality, Scenario, Style } from "../model/types";

interface Store {
  progress: Progress;
  saveError: boolean;
  stories: Scenario[];
  update: (fn: (prev: Progress) => Progress) => void;
  replace: (next: Progress) => void;
  findStory: (id: string) => Scenario | undefined;
  saveLesson: (id: string, patch: Partial<LessonState> & { skill?: Scenario["skill"]; quality?: Quality }) => void;
}

const Ctx = createContext<Store | null>(null);

function blankLesson(): LessonState {
  return {
    step: 0,
    seenMoves: [],
    knowMatch: null,
    drillQuality: null,
    bestMove: null,
    updatedAt: new Date().toISOString(),
    seconds: 0,
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const kv = useRef<Kv>(browserKv());
  const initial = useRef(loadFrom(kv.current));
  const [progress, setProgress] = useState<Progress>(initial.current.progress);
  const [saveError, setSaveError] = useState(false);
  const stories = useMemo(() => getScenarios(), []);

  useEffect(() => {
    const result = saveTo(kv.current, progress);
    setSaveError(!result.ok);
  }, [progress]);

  useEffect(() => {
    const flush = () => saveTo(kv.current, progress);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [progress]);

  const api = useMemo<Store>(() => {
    const findStory = (id: string) =>
      stories.find((s) => s.id === id) ||
      progress.custom.find((s) => s.id === id) ||
      progress.drafts.find((s) => s.id === id);
    return {
      progress,
      saveError,
      stories,
      update: (fn) => setProgress((prev) => fn(prev)),
      replace: (next) => setProgress(next),
      findStory,
      saveLesson: (id, patch) => {
        setProgress((prev) => {
          const current = prev.lessons[id] || blankLesson();
          const nextLesson: LessonState = {
            ...current,
            ...patch,
            updatedAt: new Date().toISOString(),
            seenMoves: patch.seenMoves || current.seenMoves,
          };
          const srs = { ...prev.srs };
          if (patch.completedAt && patch.quality && patch.skill) {
            const today = todayISO();
            const card = srs[id] || {
              scenarioId: id,
              skill: patch.skill,
              due: today,
              interval: 1,
              reps: 0,
              lapses: 0,
            };
            srs[id] = schedule(card, patch.quality, today);
          }
          let last = prev.last;
          if (nextLesson.completedAt) {
            if (last?.scenarioId === id) last = undefined;
          } else {
            last = { scenarioId: id, step: nextLesson.step };
          }
          return { ...prev, lessons: { ...prev.lessons, [id]: nextLesson }, srs, last };
        });
      },
    };
  }, [progress, saveError, stories]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("Хранилище не подключено");
  return ctx;
}

export function bestQuality(list: Quality[]): Quality | null {
  if (list.includes("helpful")) return "helpful";
  if (list.includes("mixed")) return "mixed";
  if (list.includes("risky")) return "risky";
  return null;
}

export function overallQuality(best: Quality | null, drill: Quality | null): Quality {
  if (drill === "risky") return "risky";
  if (drill === "helpful" && best === "helpful") return "helpful";
  if (drill === "helpful" && best === "risky") return "mixed";
  return "mixed";
}

export type { Style };
