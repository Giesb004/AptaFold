import { fixture } from "./ct.test.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { preview } from "vite";
const server = await preview({ preview: { host: "127.0.0.1", port: 4173 } });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 850 } });
  p.on("pageerror", console.error);
  p.on("console", (m) => {
    if (m.type === "error") console.log(m.text());
  });
  p.setDefaultTimeout(4000);
  const fetched = [];
  p.on("request", (r) => fetched.push(r.url()));
  await p.goto("http://127.0.0.1:4173");
  await p.locator(".energy strong").waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "/tmp/test.png" });
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage["aptafold-1"]).list[0]);
  // The mark in the header has to resolve; a renamed or missing icon file
  // otherwise shows as a silent gap only a human would notice.
  assert.ok(
    await p.evaluate(() => {
      const img = document.querySelector("header img");
      return img && img.complete && img.naturalWidth > 0;
    }),
    "the header logo did not load",
  );
  // ViennaRNA ships but is not downloaded until somebody picks it.
  assert.equal(
    fetched.filter((u) => u.endsWith(".wasm")).length,
    0,
    "the module must not be fetched before the engine is selected",
  );
  assert.deepEqual(
    await p.locator(".sources button").allInnerTexts(),
    ["AptaFold Core", "ViennaRNA", "mfold"],
  );
  await p.getByText("Advanced settings").first().click();
  assert.equal(await p.locator("#mg").count(), 1, "no magnesium input");
  assert.equal(await p.locator("#mg").getAttribute("max"), "0.2");
  await p.locator("#mg").fill("0.002");
  await p.getByRole("button", { name: /Predict structure/ }).click();
  await p.waitForFunction(
    () => JSON.parse(localStorage["aptafold-1"]).list[0].mg === "0.002",
    null,
    { timeout: 60000 },
  );
  assert.equal((await state()).provenance.magnesiumM, 0.002);
  await p.getByRole("button", { name: "Example", exact: true }).click();
  await p.getByRole("button", { name: /Predict structure/ }).click();
  await p.waitForFunction(
    () => JSON.parse(localStorage["aptafold-1"]).list[0].mg === "0",
    null,
    { timeout: 60000 },
  );
  // Reset clears the form and leaves the saved aptamers alone; Example puts
  // the reference sequence back at the conditions it is reported under. One
  // copy button only: a second with the same label was added here by mistake.
  const seqBox = p.locator('textarea[placeholder="Paste sequence or FASTA"]');
  const demo = await seqBox.inputValue();
  assert.equal(
    await p.getByRole("button", { name: "Copy sequence" }).count(),
    1,
    "duplicate Copy sequence button",
  );
  await p.getByRole("button", { name: "Reset", exact: true }).click();
  assert.equal(await seqBox.inputValue(), "");
  assert.equal(await p.locator("#temp").inputValue(), "25");
  assert.ok(
    await p.getByRole("button", { name: "Reset", exact: true }).isDisabled(),
    "Reset stays enabled with nothing to clear",
  );
  assert.ok(
    (await p.evaluate(() => JSON.parse(localStorage["aptafold-1"]).list.length)) >= 1,
    "Reset discarded a saved aptamer",
  );
  await p.getByRole("button", { name: "Example", exact: true }).click();
  assert.equal(await seqBox.inputValue(), demo);
  assert.equal(await p.locator("#salt").inputValue(), "1");

  const old = await state();
  assert.equal(old.provenance.engine, "AptaFold Core");
  assert.equal(old.provenance.parameters, "SantaLucia unified DNA, freely licensed set");
  assert.equal(old.type, "DNA");
  const r = await p.locator('#art [data-i="1"]').boundingBox();
  await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await p.mouse.down();
  await p.mouse.move(r.x + 23, r.y + 10);
  await p.mouse.up();
  await p.waitForTimeout(150);
  const after = await state();
  assert.deepEqual(old.structures, after.structures);
  assert.deepEqual(old.provenance, after.provenance);
  assert.notDeepEqual(old.points, after.points);
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Undo");
  assert.deepEqual((await state()).points, old.points);
  await click("Redo");
  assert.deepEqual((await state()).points, after.points);
  // The minimum, the centroid when it differs, then Zuker alternatives.
  const cards = await p.locator(".card").count();
  assert(cards > 1 && cards <= 10, "unexpected card count " + cards);
  const kinds = (await p.locator(".card").allInnerTexts()).map(
    (t) => t.split("\n")[0],
  );
  // The first card is the minimum, which also carries the centroid when the two
  // coincide. Everything after it is a centroid or a Zuker alternative.
  assert.ok(kinds[0].startsWith("MFE"), kinds[0]);
  for (const kind of kinds.slice(1))
    assert.ok(
      kind === "Centroid" || kind === "Alternative",
      "unexpected card " + kind,
    );
  assert.ok(kinds.includes("Alternative"), "no alternatives shown");
  await p.locator(".card").nth(2).click();
  assert.equal((await state()).index, 2);
  await p.locator(".card").first().click();
  assert.deepEqual((await state()).points, after.points);

  // Compare scores base pairs, not the drawing. A structure against itself is
  // exact; dropping one pair from the reference leaves it to be ghosted in.
  await click("Compare");
  const ref = p.locator('textarea[placeholder^="Dot-bracket"]');
  const shown = (await state()).structures[(await state()).index].db;
  const metric = async (label) =>
    (await p.locator(".metric", { hasText: label }).first().innerText())
      .replace(/\s+/g, " ")
      .split(" ")
      .pop();
  await ref.fill("((..))");
  assert.match(
    await p.locator('[role="alert"]').innerText(),
    new RegExp(shown.length + " characters"),
  );
  await ref.fill("(".repeat(shown.length));
  assert.match(await p.locator('[role="alert"]').innerText(), /balanced/);
  await ref.fill(shown);
  await p.waitForTimeout(200);
  assert.equal(await metric("F1 score"), "1.000");
  assert.equal(await metric("Base-pair distance"), "0");
  assert.equal(await p.locator("#art line[stroke-dasharray]").count(), 0);
  assert.equal(
    await p.locator('#art line[stroke="#b45b00"]').count(),
    0,
    "an exact match must show no pairs of its own",
  );
  // Drop a pair from the reference and the prediction now carries one the
  // reference does not, so it must be tinted amber with nothing ghosted in.
  const cut = shown.replace("(", ".");
  const last = cut.lastIndexOf(")");
  await ref.fill(cut.slice(0, last) + "." + cut.slice(last + 1));
  await p.waitForTimeout(200);
  assert.equal(await p.locator("#art line[stroke-dasharray]").count(), 0);
  assert.ok(Number(await metric("F1 score")) < 1, "F1 stayed at 1 after a cut");
  assert.ok(
    (await p.locator('#art line[stroke="#b45b00"]').count()) > 0,
    "the extra pair is not tinted",
  );
  const ranked = await p.locator(".ranked button code").allInnerTexts();
  assert.equal(
    ranked.length,
    (await state()).structures.length,
    "ranked list does not cover every structure",
  );
  assert.equal(await p.locator(".ranked code.best").count(), 1);
  await click("Clear");
  assert.equal(await p.locator("#art line[stroke-dasharray]").count(), 0);
  assert.equal(await p.locator(".ranked").count(), 0);

  await click("Style");
  const base = p.locator("#art [data-i] text").first();
  assert.equal(await base.getAttribute("fill"), "#b45b00");
  await p.getByLabel("G color").fill("#912345");
  assert.equal(await base.getAttribute("fill"), "#912345");
  await click("Results");
  for (const f of ["SVG", "PNG", "PDF"]) {
    await click("Export");
    const [dl] = await Promise.all([
      p.waitForEvent("download", { timeout: f === "PDF" ? 30000 : 4000 }),
      click(f),
    ]);
    const buf = await fs.readFile(await dl.path());
    console.log(f, buf.length);
    if (f === "SVG") assert(buf.toString().includes("#912345"));
    assert(buf.length > 1000);
    if (f === "PDF") assert.equal(buf.toString("ascii", 0, 5), "%PDF-");
    if (f === "PNG") assert(buf.readUInt32BE(16) > 2000);
    if (f === "SVG")
      assert.equal((buf.toString().match(/data-i=/g) || []).length, 51);
  }
  // Selecting ViennaRNA fetches its module and widens what the form offers.
  await click("ViennaRNA");
  assert.equal(await p.locator("#salt").getAttribute("max"), "2");
  assert.equal(await p.locator("#alternatives").count(), 1);
  await click("Predict structure");
  const folded = (name) =>
    p.waitForFunction(
      (want) =>
        JSON.parse(localStorage["aptafold-1"]).list[0].provenance?.engine ===
        want,
      name,
      { timeout: 30000 },
    );
  await folded("ViennaRNA");
  assert.equal((await state()).provenance.parameters, "Mathews 2004");
  assert.equal(
    fetched.filter((u) => u.endsWith(".wasm")).length,
    1,
    "the module is fetched once, when the engine is first used",
  );
  await click("AptaFold Core");
  assert.equal(await p.locator("#salt").getAttribute("max"), "1");
  await click("Predict structure");
  await folded("AptaFold Core");
  // Once fetched the module is cached at runtime, so the engine keeps
  // working offline even though it is deliberately not precached.
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.context().setOffline(true);
  await p.reload();
  await p.locator(".energy strong").waitFor();
  await click("ViennaRNA");
  await click("Predict structure");
  await folded("ViennaRNA");
  await click("AptaFold Core");
  await click("Predict structure");
  await folded("AptaFold Core");
  assert.equal(await p.locator("#alternatives").count(), 0);
  await p.getByText("Advanced settings", { exact: true }).click();
  assert.equal(await p.locator("#salt").getAttribute("max"), "1");
  assert.equal(await p.locator("#salt").getAttribute("min"), "0.05");
  assert.equal(await p.locator("#temp").getAttribute("max"), "80");
  await p.getByText("Advanced settings", { exact: true }).click();
  await p.locator("textarea").first().fill("GGGGTTTTCCCC");
  await click("Predict structure");
  await p.locator(".energy strong").getByText("−4.42").waitFor();
  assert.equal(await p.locator(".db").textContent(), "((((....))))");
  await click("Add");
  await p.locator("textarea").first().fill("GGGAAACCC");
  await p.locator("summary").first().click();
  await p.locator("textarea").nth(1).fill("(((...)))");
  await click("View structure");
  await p.getByText("Manual", { exact: true }).waitFor();
  await click("Workspace");
  await click("Compare aptamers");
  assert.equal(await p.locator("#art [data-i]").count(), 21);
  await click("Exit comparison");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.reload();
  await p.waitForTimeout(300);
  await p.screenshot({ path: "/tmp/mobile.png" });
  await p.goto("http://127.0.0.1:4173/#install");
  await p.locator("dialog[open]").waitFor();
  await click("Close");
  await p.locator(".install span").waitFor();
  await click("Install AptaFold");
  await p.locator("dialog[open]").waitFor();
  await click("Close");
  await p.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await p.locator(".install").waitFor({ state: "detached" });
  await click("Show sequence");
  await click("mfold");
  assert.match(
    await p.locator(".mfold a").getAttribute("href"),
    /dna-folding-form/,
  );
  const upload = (buffer) =>
    p.locator(".mfold input").setInputFiles({
      name: "sort.ct",
      mimeType: "text/plain",
      buffer: Buffer.from(buffer),
    });
  await upload(fixture("AAAA", [0, 0, 0, 0]));
  await p.getByText(/Sequence mismatch/).waitFor();
  const seq = "GGGGTTTTCCCC";
  await upload(
    fixture(
      seq,
      [12, 11, 10, 9, 0, 0, 0, 0, 4, 3, 2, 1],
      "dG = -1.23 fixture",
    ) + fixture(seq, Array(12).fill(0)),
  );
  await click("Add as new aptamer");
  await click("Show results");
  await p.getByText("mfold · Imported CT").waitFor();
  assert.equal(await p.locator(".card").count(), 2);
  assert.equal(await p.locator(".db").textContent(), "((((....))))");
  await p.locator(".card").nth(1).click();
  await p.getByText("Not reported").waitFor();
  assert.equal(await p.locator(".db").textContent(), "............");
  await click("Export");
  const [project] = await Promise.all([
    p.waitForEvent("download"),
    click("JSON"),
  ]);
  await p
    .locator("main > input[type=file]")
    .setInputFiles(await project.path());
  await click("Workspace");
  await p.getByRole("button", { name: /mfold · DNA/ }).click();
  await p.getByText("mfold · Imported CT").waitFor();

  // A sequence whose centroid parts company with the minimum, so the card
  // navigation stays covered now that no alternatives are enumerated. Left to
  // the end, because the earlier steps depend on which aptamers exist.
  await p.setViewportSize({ width: 1366, height: 850 });
  await p.waitForTimeout(200);
  await click("Show sequence");
  await click("Add");
  await p.locator("textarea").first().fill("GCGTAGATCGAGGCTATTAGGAGGTGGGATGCGTCAGGGC");
  await click("Predict structure");
  await p.getByText("Centroid", { exact: true }).waitFor();
  assert(await p.locator(".card").count() >= 2);
  const minimum = await p.locator(".db").textContent();
  await p.locator(".card").nth(1).click();
  assert.notEqual(await p.locator(".db").textContent(), minimum);
} finally {
  await b.close();
  server.httpServer.close();
}
