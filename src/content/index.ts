import { sc, type ScInput } from "../model/author";
import type { Scenario } from "../model/types";

const packs = import.meta.glob(
  [
    "./emotions.ts",
    "./others.ts",
    "./school.ts",
    "./friendship.ts",
    "./plans.ts",
    "./mistakes.ts",
    "./conflict.ts",
    "./humor.ts",
    "./etiquette.ts",
    "./boundaries.ts",
    "./bullying.ts",
    "./family.ts",
    "./honesty.ts",
    "./safety.ts",
    "./digital.ts",
    "./context.ts",
    "./teens.ts",
    "./missions.ts",
  ],
  { eager: true },
);

export function loadScenarios(): { scenarios: Scenario[]; errors: string[] } {
  const inputs: ScInput[] = [];
  for (const mod of Object.values(packs)) {
    const data = (mod as { default?: ScInput[] }).default;
    if (Array.isArray(data)) inputs.push(...data);
  }
  const scenarios: Scenario[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const item of inputs) {
    if (!item || seen.has(item.id)) {
      errors.push(`повтор или пустой id: ${item?.id}`);
      continue;
    }
    try {
      scenarios.push(sc(item));
      seen.add(item.id);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  return { scenarios, errors };
}

let cache: { scenarios: Scenario[]; errors: string[] } | null = null;

export function getScenarios(): Scenario[] {
  if (!cache) cache = loadScenarios();
  return cache.scenarios;
}

export function contentErrors(): string[] {
  if (!cache) cache = loadScenarios();
  return cache.errors;
}
