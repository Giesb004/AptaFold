import { core } from "./aptafold-core/index.ts";
import type { Engine } from "./shared/index.ts";

// AptaFold Core carries the freely licensed parameter set, so it is the engine
// the released application ships with. ViennaRNA stays reachable while
// developing, for cross-checks and for RNA, but its licence forbids
// redistribution for a fee and it is therefore loaded only in a dev build:
// the import is dynamic so the bundler drops it, and public/fold.wasm lives
// outside the published assets.
export const developmentOnly = !!(import.meta as { env?: { DEV?: boolean } })
  .env?.DEV;
export const defaultEngine = core;
export const engines: Engine[] = [core];

export async function resolveEngine(id: string) {
  if (id === core.id) return core;
  if (developmentOnly) {
    const { vienna } = await import("./viennarna/index.ts");
    if (id === vienna.id) return vienna;
  }
  throw Error("Unavailable prediction engine");
}

// Shown in the interface before a prediction exists, so it cannot be read off
// a provenance record yet.
export const parameterName = (type: string) =>
  type === "DNA" ? "SantaLucia unified DNA" : "Turner 2004";
