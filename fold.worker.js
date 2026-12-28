import { resolveEngine } from "./engines/index.ts";
self.onmessage = async ({ data }) => {
  try {
    const engine = resolveEngine(data.engine);
    let bytes;
    // Only a WebAssembly engine needs a module fetched alongside it.
    if (data.url) {
      // The module is not precached, so the first use of this engine needs a
      // connection. Say so plainly instead of reporting a failed fetch.
      let response;
      try {
        response = await fetch(data.url);
      } catch {
        throw Error(
          engine.id +
            " could not be downloaded. Connect once to fetch it; it works offline afterwards.",
        );
      }
      if (!response.ok) throw Error("Could not load " + engine.id);
      bytes = new Uint8Array(await response.arrayBuffer());
    }
    postMessage(await engine.predict(data.request, bytes));
  } catch (e) {
    postMessage({ error: String(e) });
  }
};
