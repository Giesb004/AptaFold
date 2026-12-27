import { run } from "./run";
self.onmessage = async ({ data }) => {
  try {
    const result = await run(
      await (await fetch(data.url)).arrayBuffer(),
      data.input,
    );
    // Preserve both reported model summaries, even if they coincide.
    const top = result.structures.slice(0, 2);
    const seen = new Set(top.map((v) => v.db));
    for (const s of result.structures.slice(2).sort((a, b) => a.e - b.e)) {
      if (seen.has(s.db)) continue;
      seen.add(s.db);
      top.push(s);
      if (top.length === 10) break;
    }
    postMessage({ ...result, structures: top });
  } catch (e) {
    postMessage({ error: String(e) });
  }
};
