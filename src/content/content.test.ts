import { describe, expect, it } from "vitest";
import { loadScenarios } from "./index";
import { BANNED_WORDS } from "../model/author";

describe("content", () => {
  const loaded = loadScenarios();

  it("loads without broken scenarios", () => {
    expect(loaded.errors, loaded.errors.join("\n")).toEqual([]);
  });

  it("has no banned words", () => {
    const blob = JSON.stringify(loaded.scenarios).toLowerCase();
    for (const word of BANNED_WORDS) expect(blob.includes(word), word).toBe(false);
  });

  it("covers every module with real stories", () => {
    const modules = [
      "emotions",
      "others",
      "school",
      "friendship",
      "plans",
      "mistakes",
      "conflict",
      "humor",
      "etiquette",
      "boundaries",
      "bullying",
      "family",
      "honesty",
      "safety",
      "digital",
      "context",
      "teens",
    ];
    const counts: Record<string, number> = {};
    const titles = new Set<string>();
    const rules = new Set<string>();
    for (const scenario of loaded.scenarios) {
      counts[scenario.module] = (counts[scenario.module] || 0) + (scenario.kind === "story" ? 1 : 0);
      expect(titles.has(scenario.title), scenario.title).toBe(false);
      titles.add(scenario.title);
      expect(rules.has(scenario.rule), scenario.rule).toBe(false);
      rules.add(scenario.rule);
      expect(scenario.frames.length).toBeGreaterThanOrEqual(4);
      expect(scenario.moves.length).toBeGreaterThanOrEqual(3);
      expect(scenario.phrases[0].es).not.toBe(scenario.phrases[0].ca);
    }
    const short = modules.filter((id) => (counts[id] || 0) < 10).map((id) => `${id}:${counts[id] || 0}`);
    expect(short, JSON.stringify(counts)).toEqual([]);
    expect(loaded.scenarios.filter((s) => s.kind === "weekly").length).toBeGreaterThanOrEqual(4);
    expect(loaded.scenarios.filter((s) => s.kind === "monthly").length).toBeGreaterThanOrEqual(1);
  });
});
