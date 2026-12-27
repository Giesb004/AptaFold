import { resolveEngine } from "./engines/index.ts";
self.onmessage = async ({ data }) => {
  try {
    const engine = resolveEngine(data.engine);
    const response = await fetch(data.url);
    if (!response.ok) throw Error("Could not load " + engine.id);
    postMessage(
      await engine.predict(
        data.request,
        new Uint8Array(await response.arrayBuffer()),
      ),
    );
  } catch (e) {
    postMessage({ error: String(e) });
  }
};
