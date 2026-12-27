import { vienna } from "./viennarna/index.ts";
import type { Engine } from "./shared/index.ts";
export const defaultEngine = vienna;
const registry = new Map<string, Engine>([[vienna.id, vienna]]);
export function resolveEngine(id: string) {
  const engine = registry.get(id);
  if (!engine) throw Error("Unavailable prediction engine");
  return engine;
}
