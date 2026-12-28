import { core } from "./aptafold-core/index.ts";
import { vienna } from "./viennarna/index.ts";
import type { Engine } from "./shared/index.ts";

// Both engines are selectable. Their JavaScript is small; what is large is the
// WebAssembly module ViennaRNA needs, and that is a separate asset the worker
// fetches only when ViennaRNA is actually asked to fold something. The service
// worker caches it once fetched, so it stays available offline afterwards.
export const engines: Engine[] = [core, vienna];
export const defaultEngine = core;

const registry = new Map(engines.map((e) => [e.id, e]));

export function resolveEngine(id: string) {
  const engine = registry.get(id);
  if (!engine) throw Error("Unavailable prediction engine");
  return engine;
}

// Which engine a draft asks for, falling back to the default for a project
// saved before there was a choice.
export function engineFor(id: string | undefined) {
  return (id && registry.get(id)) || defaultEngine;
}

// Shown in the interface before a prediction exists, so it cannot be read off
// a provenance record yet.
export const parameterName = (engine: Engine, type: string) =>
  engine.id === "ViennaRNA"
    ? type === "DNA"
      ? "Mathews 2004"
      : "Turner 2004"
    : "SantaLucia unified DNA";
