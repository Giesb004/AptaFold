import { resolveEngine } from "./engines/index.ts";
self.onmessage = async ({ data }) => {
  try {
    const engine = await resolveEngine(data.engine);
    let bytes;
    // Only a WebAssembly engine needs a module fetched alongside it.
    if (data.url) {
      const response = await fetch(data.url);
      if (!response.ok) throw Error("Could not load " + engine.id);
      bytes = new Uint8Array(await response.arrayBuffer());
    }
    postMessage(await engine.predict(data.request, bytes));
  } catch (e) {
    postMessage({ error: String(e) });
  }
};
