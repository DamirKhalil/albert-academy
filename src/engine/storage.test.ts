import { describe, expect, it } from "vitest";
import { freshProgress, importBackup, migrate, parseProgress, exportBackup, memoryKv, loadFrom, saveTo, STORAGE_KEY } from "./storage";
import { schedule, addDays, skillWarmth, type SrsCard } from "./srs";
import { pickDaily, ageAllowed } from "./recommend";
import { scriptedMentor } from "./mentor";
import { draftFromText } from "./builder";
import type { Scenario } from "../model/types";

const story = (id: string, age: Scenario["age"], module: Scenario["module"] = "emotions"): Scenario =>
  ({
    id,
    module,
    title: id,
    age,
    level: 1,
    skill: "name-feelings",
    goal: "g",
    mentor: "dragon",
    scene: "home",
    minutes: 8,
    keys: ["груст"],
    kind: "story",
    frames: [],
    know: { q: "", items: [], note: "" },
    feel: { q: "", people: [], note: "" },
    moves: [],
    phrases: [],
    rule: "",
    drill: { q: "", items: [] },
  }) as Scenario;

describe("progress", () => {
  it("fills missing fields and keeps lessons", () => {
    const next = migrate({
      version: 0,
      profile: { name: "Альберт", onboarded: true },
      lessons: { "m01-01": { step: 3, seconds: 40, bestMove: "helpful", seenMoves: ["a"] } },
      rules: ["m01-01"],
    });
    expect(next.version).toBe(1);
    expect(next.profile.onboarded).toBe(true);
    expect(next.lessons["m01-01"].step).toBe(3);
    expect(next.lessons["m01-01"].bestMove).toBe("helpful");
    expect(next.rules).toEqual(["m01-01"]);
    expect(next.parent.unlockedBands).toEqual(["9-10", "10-11"]);
  });

  it("quarantines broken json without throwing", () => {
    const kv = memoryKv();
    kv.set(STORAGE_KEY, "{");
    const loaded = loadFrom(kv);
    expect(loaded.recovered).toBe(true);
    expect(loaded.progress.profile.name).toBe("Альберт");
    expect(kv.get(STORAGE_KEY)).toContain("Альберт");
  });

  it("roundtrips backup and rejects junk", () => {
    const progress = freshProgress();
    progress.profile.name = "Лев";
    const raw = JSON.stringify(exportBackup(progress));
    expect(importBackup(raw).profile.name).toBe("Лев");
    expect(() => importBackup('{"kind":"nope"}')).toThrow();
  });

  it("clamps wild steps and ignores non-objects", () => {
    const next = migrate({ lessons: { bad: { step: 99 }, weird: [] }, mentor: "nope" });
    expect(next.lessons.bad.step).toBe(8);
    expect(next.lessons.weird).toBeUndefined();
    expect(next.mentor).toEqual([]);
  });

  it("saves and reloads", () => {
    const kv = memoryKv();
    const progress = freshProgress();
    progress.profile.onboarded = true;
    expect(saveTo(kv, progress).ok).toBe(true);
    expect(parseProgress(kv.get(STORAGE_KEY)).progress.profile.onboarded).toBe(true);
  });
});

describe("srs and daily", () => {
  it("uses 1, 3, 7, 14, 30 after helpful answers", () => {
    let card: SrsCard = { scenarioId: "a", skill: "name-feelings", due: "2026-01-01", interval: 1, reps: 0, lapses: 0 };
    const gaps = [1, 3, 7, 14, 30];
    let day = "2026-01-01";
    gaps.forEach((gap, i) => {
      card = schedule(card, "helpful", day);
      expect(card.interval).toBe(gap);
      expect(card.due).toBe(addDays(day, gap));
      expect(card.reps).toBe(i + 1);
      day = card.due;
    });
    card = schedule(card, "risky", day);
    expect(card.interval).toBe(1);
    expect(card.reps).toBe(0);
  });

  it("does not offer older stories until the band is open", () => {
    const progress = freshProgress();
    const stories = [story("young", "9-10"), story("old", "12-14", "teens")];
    expect(ageAllowed("12-14", progress)).toBe(false);
    expect(pickDaily(progress, stories, "2026-12-14")?.id).toBe("young");
    progress.parent.unlockedBands = ["9-10", "10-11", "11-12", "12-14"];
    progress.lessons.young = {
      step: 8,
      seenMoves: [],
      knowMatch: 1,
      drillQuality: "helpful",
      bestMove: "helpful",
      updatedAt: "",
      completedAt: "2026-12-01",
      seconds: 10,
    };
    expect(pickDaily(progress, stories, "2026-12-14")?.id).toBe("old");
  });

  it("names warmth without scores", () => {
    expect(skillWarmth(0, 0)).toBe("new");
    expect(skillWarmth(2, 0)).toBe("steady");
    expect(skillWarmth(4, 1)).toBe("yours");
  });
});

describe("mentor", () => {
  it("sends danger to an adult and 112 without blame", () => {
    const reply = scriptedMentor([{ role: "child", text: "Меня бьют после школы и сказали никому не говорить" }], []);
    expect(reply.urgent).toBe(true);
    expect(reply.text.toLowerCase()).toContain("112");
    expect(reply.text.toLowerCase()).not.toContain("сам виноват");
    expect(reply.text.toLowerCase()).not.toContain("психолог");
  });

  it("does not pretend to know a teacher's mind", () => {
    const reply = scriptedMentor(
      [{ role: "child", text: "Учитель не разрешил закончить рисунок. Это несправедливо" }],
      [],
    );
    expect(reply.text.toLowerCase()).toContain("не знаю");
    expect(reply.text).toContain("Можно");
  });

  it("treats a scary secret as something to tell", () => {
    const reply = scriptedMentor([{ role: "child", text: "Взрослый сказал, что это наш секрет и родителям нельзя" }], []);
    expect(reply.urgent).toBe(true);
    expect(reply.text.toLowerCase()).toContain("взросл");
  });
});

describe("builder", () => {
  it("makes a playable draft from a parent's note", () => {
    const draft = draftFromText({
      text: "Сегодня Альберт очень расстроился, потому что ему не разрешили закончить задание в школе.",
    });
    expect(draft.frames.length).toBeGreaterThanOrEqual(4);
    expect(draft.moves.some((m) => m.quality === "helpful")).toBe(true);
    expect(draft.phrases[0].ca.length).toBeGreaterThan(5);
    expect(draft.custom).toBe(true);
  });
});
