import Mfold from "./Mfold";
import Install from "./Install";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as I from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import {
  Drawing,
  bonds,
  layout,
  turn,
  stem,
  colors,
  bounds,
  agree,
  only,
  absent,
} from "./figure";
import {
  initial,
  demo,
  check,
  agreement,
  fit as inRange,
  engineOf,
  predict,
  box,
  params,
  style,
  type Apt,
  type Project,
  type Draft,
} from "./model";
import { save } from "./export";
import { engines } from "./engines";
const key = "aptafold-1";
function Icon({
  icon: Icon,
  title,
  act,
  active = false,
  disabled = false,
}: any) {
  return (
    <button
      type="button"
      className={"icon " + (active ? "active" : "")}
      aria-label={title}
      title={title}
      disabled={disabled}
      onClick={act}
    >
      <Icon />
    </button>
  );
}
function Mini({ db }) {
  const points = layout(db),
    { x, y, w, h } = bounds(points);
  return (
    <svg viewBox={[x - w / 2, y - h / 2, w, h].join(" ")} className="mini">
      <Drawing
        a={{ points, structures: [{ db }], index: 0 }}
        style={style}
        mini
      />
    </svg>
  );
}
function App() {
  const [project, set] = useState<Project>(() => {
    const saved: Project = JSON.parse(localStorage.getItem(key) || "null");
    if (!saved) return { list: [], style };
    saved.list = saved.list.map(inRange);
    if (!saved.style.palette) {
      saved.style.palette = colors;
      if (
        saved.style.mode === "Publication" &&
        saved.list.length === 1 &&
        saved.list[0].seq === initial.seq
      )
        saved.style.mode = "Nucleotide";
    }
    return saved;
  });
  const { list, style: look } = project;
  const [idx, choose] = useState(0),
    a = list[idx],
    s = a?.structures[a.index];
  const [d, draft] = useState<Draft>(a || initial),
    [busy, wait] = useState(false),
    [err, error] = useState(""),
    [dark, theme] = useState(false),
    [left, L] = useState(innerWidth > 900),
    [right, R] = useState(innerWidth > 900),
    [tab, T] = useState("Results"),
    [dialog, show] = useState(""),
    [sel, select] = useState<number[]>([]),
    [tool, mode] = useState("Select"),
    [zoom, Z] = useState(1),
    [pan, P] = useState({ x: 0, y: 0 }),
    [compare, C] = useState(false),
    [cols, columns] = useState(2),
    [letters, ABC] = useState(true),
    [names, include] = useState(false),
    [fields, metadata] = useState<string[]>([]),
    [clear, transparent] = useState(false),
    [color, paint] = useState("#0a9186"),
    [label, write] = useState(""),
    [anchor, at] = useState("Selection"),
    [saved, status] = useState(true),
    [reference, refer] = useState("");
  const history = useRef<Project[]>([]),
    future = useRef<Project[]>([]),
    drag = useRef<any>(null),
    file = useRef<HTMLInputElement>(null);
  const [external, source] = useState(!!a?.ctFile);
  const [ctInput, setCTInput] = useState<File | null>(null);
  const invalid = check(external ? { ...d, db: "", temp: "25", salt: "1" } : d);
  // A reference only counts once it is the right length and parses; until then
  // the diagram is left alone and the field explains itself.
  const refIssue = !reference
    ? ""
    : !a
      ? ""
      : reference.length !== a.seq.length
        ? "Needs " + a.seq.length + " characters, this has " + reference.length + "."
        : (() => {
            try {
              bonds(reference);
              return "";
            } catch {
              return "Use dots and balanced parentheses only.";
            }
          })();
  const match = a && reference && !refIssue ? agreement(s.db, reference) : null;
  function saveCT(v: Apt) {
    const p = { ...project, list: [...list, v] };
    commit(p);
    open(list.length, p);
    C(false);
    T("Results");
    if (innerWidth <= 900) L(false);
  }
  const engine = engineOf(d);
  function edit(p: Partial<Draft>) {
    draft({ ...d, ...p });
    error("");
  }
  // Switching engine can leave the conditions or the molecule type outside what
  // the new one accepts, so they are brought along rather than left to fail.
  function pickEngine(id: string) {
    const next = engineOf({ engine: id });
    const type = next.capabilities.chemistry.includes(d.type as "DNA")
      ? d.type
      : next.capabilities.chemistry[0];
    draft(
      inRange({
        ...d,
        engine: id,
        type,
        windowKcal:
          next.capabilities.maxWindowKcal === undefined
            ? undefined
            : d.windowKcal,
      }),
    );
    error("");
  }
  function fit() {
    Z(1);
    P({ x: 0, y: 0 });
  }
  function reset() {
    fit();
    select([]);
    mode("Select");
    error("");
  }
  // Show structure j of the current aptamer, keeping the layout the user may
  // have arranged for the one being left.
  function pickStructure(j: number) {
    const layouts = { ...a.layouts, [s.db]: a.points };
    update({
      layouts,
      index: j,
      points: layouts[a.structures[j].db] || layout(a.structures[j].db),
    });
    reset();
  }
  function open(i: number, p = project) {
    choose(i);
    const entry = p.list[i];
    source(!!entry.ctFile);
    setCTInput(null);
    draft(entry.ctFile ? { ...entry, temp: "25", salt: "1" } : inRange(entry));
    reset();
  }
  function commit(p: Project, prev = project) {
    if (prev.list.length)
      history.current = [...history.current.slice(-49), prev];
    future.current = [];
    set(p);
  }
  function update(delta: Partial<Apt>, prev = project) {
    commit(
      {
        ...project,
        list: list.map((v, i) => (i === idx ? { ...v, ...delta } : v)),
      },
      prev,
    );
  }
  function change(delta: Partial<typeof style>) {
    commit({ ...project, style: { ...look, ...delta } });
  }
  function undo(back = true) {
    const from = back ? history : future,
      to = back ? future : history,
      p = from.current.pop();
    if (!p) return;
    to.current.push(project);
    set(p);
    const i = Math.min(idx, p.list.length - 1);
    if (a && p.list[i].seq === a.seq && p.list[i].structures === a.structures) {
      choose(i);
      draft({ ...d, name: p.list[i].name, meta: p.list[i].meta });
    } else open(i, p);
    if (p.list.length < 2) C(false);
  }
  async function calculate() {
    wait(true);
    error("");
    try {
      const next = await predict(d);
      if (a?.seq === d.seq) {
        next.labels = a.labels;
        next.colors = a.colors;
      }
      const p = { ...project, list: [...list] };
      p.list[idx] = next;
      commit(p);
      open(idx, p);
      T("Results");
      if (innerWidth <= 900) L(false);
    } catch (e) {
      error(String(e));
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    if (!a) calculate();
  }, []);
  useEffect(() => {
    refer("");
  }, [a?.seq]);
  // Ctrl/Cmd+Enter folds from anywhere, including from inside the sequence
  // box, where Enter itself has to stay a newline.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
      if (external || busy || invalid) return;
      e.preventDefault();
      calculate();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    if (list.length)
      try {
        localStorage.setItem(key, JSON.stringify(project));
        status(true);
      } catch {
        status(false);
      }
  }, [project]);
  function add() {
    source(false);
    setCTInput(null);
    choose(list.length);
    draft({ ...initial, name: "Aptamer " + (list.length + 1), seq: "" });
    reset();
    C(false);
    L(true);
    show("");
  }
  // Empty the form without disturbing the saved aptamers: anything already
  // predicted stays in the list and can be reopened from the selector. Matches
  // Add, which likewise asks for no confirmation.
  function blank() {
    source(false);
    setCTInput(null);
    draft({ ...initial, name: d.name, seq: "", mg: "0" });
    reset();
    show("");
  }
  // The fentanyl aptamer E2-5-1, at the conditions it is reported under.
  function example() {
    source(false);
    setCTInput(null);
    draft({ ...initial, engine: d.engine });
    reset();
    L(true);
    show("");
  }
  function read(text: string) {
    if (text.trim().startsWith("{")) {
      try {
        const p: Project = JSON.parse(text);
        p.style.palette ??= colors;
        if (
          Object.keys(colors).some(
            (k) => !/^#[0-9a-f]{6}$/i.test(p.style.palette[k]),
          )
        )
          throw Error();
        if (
          !p.list.length ||
          !p.style ||
          !Number.isFinite(p.style.size) ||
          !Number.isFinite(p.style.width)
        )
          throw Error();
        for (const v of p.list) {
          if (
            typeof v.name !== "string" ||
            !v.layouts ||
            Object.values(v.meta).some((t) => typeof t !== "string") ||
            (v.ctFile !== undefined && typeof v.ctFile !== "string") ||
            (!v.db && !v.ctFile && !Number.isFinite(v.ensemble)) ||
            check(v.ctFile ? { ...v, temp: "25", salt: "1" } : v) ||
            v.points.length !== v.seq.length ||
            (v.provenance?.alternatives === "Wuchty" &&
              (!Number.isFinite(v.windowKcal) ||
                v.windowKcal !== v.provenance.windowKcal)) ||
            !v.structures[v.index] ||
            !v.colors ||
            !v.meta
          )
            throw Error();
          if (
            ![
              ...Object.values(v.colors),
              ...v.labels.map((l) => l.color),
            ].every((c) => /^#[0-9a-f]{6}$/i.test(c))
          )
            throw Error();
          for (const pts of Object.values(v.layouts))
            if (
              pts.length !== v.seq.length ||
              pts.some((pt) => !Number.isFinite(pt.x + pt.y))
            )
              throw Error();
          v.points.forEach((pt) => {
            if (!Number.isFinite(pt.x + pt.y)) throw Error();
          });
          v.labels.forEach((l) => {
            if (
              !Number.isFinite(l.dx + l.dy) ||
              !v.points[l.i] ||
              typeof l.label !== "string"
            )
              throw Error();
          });
          v.structures.forEach((t) => {
            if (
              ((t.e != null || (!v.db && !v.ctFile)) &&
                !Number.isFinite(t.e)) ||
              t.db.length !== v.seq.length
            )
              throw Error();
            bonds(t.db);
          });
        }
        commit(p);
        open(0, p);
        C(false);
      } catch {
        error("Invalid project file.");
        L(true);
      }
    } else {
      let lines = text.trim().split(/\r?\n/),
        name = lines[0].startsWith(">") ? lines.shift()!.slice(1) : d.name;
      if (lines.some((l) => l.startsWith(">"))) {
        error("Import one FASTA record at a time.");
        return;
      }
      let db = /^[.()]+$/.test(lines.at(-1) || "") ? lines.pop()! : "";
      let seq = lines
        .join("")
        .replace(/[\s\d]/g, "")
        .toUpperCase();
      edit({
        name,
        seq,
        db,
        type: seq.includes("T") ? "DNA" : seq.includes("U") ? "RNA" : d.type,
      });
      L(true);
    }
    show("");
  }
  const figures = compare ? list : a ? [a] : [],
    boxes = drag.current?.boxes || figures.map(box),
    n = compare ? Math.min(list.length, cols) : 1;
  const captions = figures.map((v) =>
    [
      ...(names ? [v.name] : []),
      ...fields.filter((k) => v.meta[k]).map((k) => k + " · " + v.meta[k]),
    ].flatMap((t) => t.match(/.{1,55}/gu) || []),
  );
  const extra = Math.max(0, ...captions.map((c) => c.length)) * 22;
  const w = Math.max(
      150,
      ...boxes.map((v) => v.w),
      ...captions.flat().map((t) => t.length * 10 + 80),
    ),
    h = Math.max(140, ...boxes.map((v) => v.h)) + extra,
    W = n * w,
    H = h * Math.max(1, Math.ceil(figures.length / n));
  function pick(i: number, shift = false) {
    const ids = tool === "Stem" ? stem(s.db, i) : [i];
    if (shift && sel.length) {
      const start = sel[0];
      return [...a.seq]
        .map((_, j) => j)
        .filter((j) => j >= Math.min(start, i) && j <= Math.max(start, i));
    }
    return tool === "Multi"
      ? sel.includes(i)
        ? sel.filter((j) => j !== i)
        : [...sel, i]
      : sel.includes(i)
        ? sel
        : ids;
  }
  function down(e: React.PointerEvent<SVGSVGElement>) {
    if (!a || busy) return;
    const target = (e.target as Element).closest("[data-i]");
    const ids =
      target && tool !== "Pan" && !compare
        ? pick(+target.getAttribute("data-i")!, e.shiftKey)
        : [];
    select(ids);
    drag.current = {
      ids,
      boxes,
      x: e.clientX,
      y: e.clientY,
      project,
      pan,
      scale: e.currentTarget.getScreenCTM()!.a,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.ids.length) {
      P({ x: g.pan.x + dx, y: g.pan.y + dy });
      return;
    }
    const points = g.project.list[idx].points.map((p, i) =>
      g.ids.includes(i) ? { x: p.x + dx / g.scale, y: p.y + dy / g.scale } : p,
    );
    set({
      ...project,
      list: list.map((v, i) => (idx === i ? { ...v, points } : v)),
    });
  }
  function up() {
    const g = drag.current;
    if (g?.ids.length && g.project !== project) {
      const next = box(a),
        prev = g.boxes[0];
      P({
        x: g.pan.x + (next.x - prev.x) * g.scale,
        y: g.pan.y + (next.y - prev.y) * g.scale,
      });
      commit(project, g.project);
    }
    drag.current = null;
  }
  function annotate() {
    const i =
      anchor === "Selection" ? sel[0] : anchor === "5′" ? 0 : a.seq.length - 1;
    const cs = { ...a.colors };
    if (anchor === "Selection") sel.forEach((j) => (cs[j] = color));
    update({
      colors: cs,
      labels: label
        ? [...a.labels, { i, label, color, dx: 0, dy: -44 }]
        : a.labels,
    });
    write("");
    select([]);
  }
  const pending =
    a &&
    (a.ctFile
      ? ["seq", "type", "db"]
      : ["seq", "db", "type", "temp", "salt", "windowKcal"]
    ).some((k) => a[k] !== d[k]);
  const panel = (side: boolean) => {
    if (side) {
      L(!left);
      if (innerWidth <= 900) R(false);
    } else {
      R(!right);
      if (innerWidth <= 900) L(false);
    }
  };
  const info = (
    <>
      <h2>Folding model</h2>
      <p>
        mfold runs on the external UNAFold website. Imported CT records preserve
        file order and reported energies. Temperature and ion conditions are not
        inferred. Zuker (2003), doi:10.1093/nar/gkg595.
      </p>
      <p>
        {engine.id} {engine.version} · {params({ ...d, type: a?.type || d.type })} ·
        nearest-neighbor model. AptaFold Core uses the unified SantaLucia DNA
        set, compiled from freely licensed sources and cross-checked against two
        independent implementations. ViennaRNA uses Mathews 2004 for DNA and
        Turner 2004 for RNA, and is fetched the first time you select it.
      </p>
      <p>
        Minimum free energy does not establish biological activity. Predictions
        exclude pseudoknots, G-quadruplexes, tertiary interactions, target
        binding, modified bases and divalent ion corrections. Pairing is limited
        to the engine’s standard pairs and wobble model.
      </p>
      <p>
        Alternatives are Zuker suboptimals: for every pair the sequence could
        make, the cheapest structure that makes it, within five kcal/mol of the
        minimum. Centroid minimizes expected base-pair distance. A base beside a
        helix end may stack on it as a dangling end or terminal mismatch, which
        the recursions treat as a state of the loop, so the ensemble sums over
        those states as well as over structures. Energies shown for
        individual structures are evaluated at the selected conditions. G·T
        pairs are confined to helix interiors, the furthest the measured
        stacking data reach. The loop layer rests on a single source and is not
        independently cross-checked.
      </p>
      <p>
        RNAcanvas layout by P. Zhao and contributors. AptaFold Core parameter
        values taken from seqfold (MIT) and confirmed against Biopython
        (BSD-3-Clause); SantaLucia, 2004,
        doi:10.1146/annurev.biophys.32.110601.141800. ViennaRNA by the authors
        and the Institute for Theoretical Chemistry, University of Vienna;
        Lorenz et al., 2011, doi:10.1186/1748-7188-6-26. Its terms permit
        research, educational and commercial use, and redistribution of this
        application at no charge beyond media costs.
      </p>
      <a href="./ViennaRNA-LICENSE.txt">ViennaRNA license</a> ·{" "}
      <a href="./notices.txt">Third-party notices</a> ·{" "}
      <a href="./additional-notices.txt">Additional licenses</a>
    </>
  );
  return (
    <main className={dark ? "dark" : ""}>
      <input
        hidden
        ref={file}
        type="file"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f && /\.ct(?:\.txt)?$/i.test(f.name)) {
            setCTInput(f);
            source(true);
            show("");
            L(true);
            if (innerWidth <= 900) R(false);
          } else if (f) read(await f.text());
          file.current!.value = "";
        }}
      />
      <header>
        <img src="./aptamer.svg" alt="" width="34" className="rounded-lg" />
        <strong>AptaFold</strong>
        <i />
        <button
          disabled={busy}
          className="workspace"
          aria-label="Workspace"
          onClick={() => show("Workspace")}
        >
          <I.FolderOpen />
          <span>Workspace</span>
          <I.ChevronDown />
        </button>
        <i />
        <Icon
          title="Undo"
          icon={I.Undo2}
          act={() => undo()}
          disabled={!history.current.length || busy}
        />
        <Icon
          title="Redo"
          icon={I.Redo2}
          act={() => undo(false)}
          disabled={!future.current.length || busy}
        />
        <div className="grow" />
        <small className="saved">
          <I.CircleCheck />
          {saved ? "Saved locally" : "Local storage full"}
        </small>
        <Install />
        <Icon
          title="Model and limitations"
          icon={I.CircleHelp}
          act={() => show("About AptaFold")}
        />
        <Icon
          title="Toggle theme"
          icon={dark ? I.Sun : I.Moon}
          act={() => theme(!dark)}
        />
        <button
          className="primary"
          disabled={!a}
          onClick={() => show("Export")}
        >
          <I.Download />
          Export
          <I.ChevronDown />
        </button>
      </header>
      <div className="body">
        {left && (
          <aside className="left" inert={busy}>
            <h2>
              <I.Dna />
              Sequence
              <div className="grow" />
              <Icon
                title="Collapse sequence"
                icon={I.PanelLeftClose}
                act={() => L(false)}
              />
            </h2>
            <section>
              <div className="row">
                <label>Aptamer name</label>
                <button title="Add aptamer" disabled={busy} onClick={add}>
                  <I.Plus /> Add
                </button>
                <button
                  title="Clear the form"
                  disabled={busy || (!d.seq && !d.db)}
                  onClick={blank}
                >
                  <I.RotateCcw /> Reset
                </button>
              </div>
              <input
                value={d.name}
                onChange={(e) => {
                  edit({ name: e.target.value });
                  if (a) update({ name: e.target.value });
                }}
              />
              {list.length > 1 || (!a && list.length) ? (
                <select value={idx} onChange={(e) => open(+e.target.value)}>
                  {list.map((v, j) => (
                    <option value={j} key={j}>
                      {v.name}
                    </option>
                  ))}
                  {!a && <option value={idx}>New aptamer</option>}
                </select>
              ) : null}
              <label>Molecule type</label>
              <div className="segment">
                {["DNA", "RNA"].map((v) => (
                  <button
                    key={v}
                    className={v === d.type ? "on" : ""}
                    disabled={!engine.capabilities.chemistry.includes(v as "DNA")}
                    onClick={() => edit({ type: v })}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <div className="row">
                <label>
                  Sequence <small>5′ → 3′</small>
                </label>
                <button onClick={() => file.current.click()}>
                  <I.Upload />
                  Import
                </button>
                <button title="Load the E2-5-1 example" onClick={example}>
                  <I.FlaskConical />
                  Example
                </button>
              </div>
              <textarea
                placeholder="Paste sequence or FASTA"
                spellCheck={false}
                value={d.seq}
                onPaste={(e) => {
                  if (e.clipboardData.getData("text").trim().startsWith(">")) {
                    e.preventDefault();
                    read(e.clipboardData.getData("text"));
                  }
                }}
                onChange={(e) =>
                  edit({
                    seq: e.target.value.replace(/[\s\d]/g, "").toUpperCase(),
                  })
                }
              />
              <div className="stats">
                <span>{d.seq.length} nt</span>
                <b>·</b>
                <span>
                  {(
                    ((d.seq.match(/[GC]/g) || []).length * 100) /
                    (d.seq.length || 1)
                  ).toFixed(1)}
                  % GC
                </span>
                <div className="grow" />
                {!invalid && (
                  <small>
                    <I.CircleCheck />
                    Valid
                  </small>
                )}
              </div>
              <div className="segment sources" aria-label="Folding source">
                {[...engines.map((v) => v.id), "mfold"].map((name) => {
                  const isExternal = name === "mfold";
                  const on = isExternal ? external : !external && name === engine.id;
                  return (
                    <button
                      key={name}
                      aria-pressed={on}
                      className={on ? "on" : ""}
                      onClick={() => {
                        source(isExternal);
                        if (isExternal) error("");
                        else {
                          setCTInput(null);
                          pickEngine(name);
                        }
                      }}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
              {!external && (
                <details open={!!d.db || undefined}>
                  <summary>Dot-bracket input</summary>
                  <textarea
                    value={d.db}
                    placeholder="Optional · skips folding"
                    onChange={(e) =>
                      edit({ db: e.target.value.replace(/\s/g, "") })
                    }
                  />
                </details>
              )}
            </section>
            {external && <Mfold key={idx} d={d} save={saveCT} file={ctInput} />}
            {!external && !d.db && (
              <section>
                <h3>
                  <I.SlidersHorizontal />
                  Folding settings
                </h3>
                <div className="row setting">
                  <label htmlFor="temp">Temperature</label>
                  <div>
                    <input
                      id="temp"
                      type="number"
                      step="1"
                      min={engine.capabilities.temperatureC.min}
                      max={engine.capabilities.temperatureC.max}
                      value={d.temp}
                      onChange={(e) => edit({ temp: e.target.value })}
                    />
                    °C
                  </div>
                </div>
                <details>
                  <summary>Advanced settings</summary>
                  <div className="row setting">
                    <label htmlFor="salt">Monovalent salt</label>
                    <div>
                      <input
                        id="salt"
                        type="number"
                        step=".01"
                        min={engine.capabilities.monovalentM.min}
                        max={engine.capabilities.monovalentM.max}
                        value={d.salt}
                        onChange={(e) => edit({ salt: e.target.value })}
                      />{" "}
                      M
                    </div>
                  </div>
                  {engine.capabilities.magnesiumM && (
                    <div className="row setting">
                      <label htmlFor="mg">Magnesium</label>
                      <div>
                        <input
                          id="mg"
                          type="number"
                          step=".001"
                          min={engine.capabilities.magnesiumM.min}
                          max={engine.capabilities.magnesiumM.max}
                          value={d.mg ?? "0"}
                          onChange={(e) => edit({ mg: e.target.value })}
                        />{" "}
                        M
                      </div>
                    </div>
                  )}
                  <p className="conditions">
                    {engine.capabilities.temperatureC.min}–
                    {engine.capabilities.temperatureC.max} °C ·{" "}
                    {engine.capabilities.monovalentM.min}–
                    {engine.capabilities.monovalentM.max} M monovalent
                    {engine.capabilities.magnesiumM
                      ? " · " +
                        engine.capabilities.magnesiumM.min +
                        "–" +
                        engine.capabilities.magnesiumM.max +
                        " M Mg²⁺"
                      : ""}
                  </p>
                  {engine.capabilities.maxWindowKcal !== undefined && (
                  <>
                  <label htmlFor="alternatives">Alternative structures</label>
                  <select
                    id="alternatives"
                    value={d.windowKcal === undefined ? "zuker" : "window"}
                    onChange={(e) =>
                      edit({
                        windowKcal: e.target.value === "window" ? 1 : undefined,
                      })
                    }
                  >
                    <option value="zuker">Zuker · up to 8 alternatives</option>
                    <option value="window">Energy window · Wuchty</option>
                  </select>
                  {d.windowKcal !== undefined && (
                    <>
                      <div className="row setting">
                        <label htmlFor="band">Above MFE (kcal/mol)</label>
                        <div>
                          <input
                            id="band"
                            type="number"
                            step="0.01"
                            min="0"
                            max="2"
                            value={
                              Number.isFinite(d.windowKcal) ? d.windowKcal : ""
                            }
                            onChange={(e) =>
                              edit({ windowKcal: e.target.valueAsNumber })
                            }
                          />
                        </div>
                      </div>
                      <p>0–2 kcal/mol. Search stops above 200 structures.</p>
                    </>
                  )}
                  </>
                  )}
                  <p>
                    {params(d)} · {engine.id} {engine.version}
                  </p>
                  <details>
                    <summary>G-rich candidates</summary>
                    <p>
                      {Array.from(
                        d.seq.matchAll(/G{3,}(?:[ACGTU]{1,7}?G{3,}){3}/g),
                      )
                        .map(
                          (m) =>
                            "Potential motif at " +
                            (m.index + 1) +
                            "–" +
                            (m.index + m[0].length),
                        )
                        .join(", ") || "No conventional motif found."}{" "}
                      Screening only. Does not confirm G-quadruplexes.
                    </p>
                  </details>
                </details>
              </section>
            )}
            <section className="action">
              {((!external && invalid) || err) && (
                <p role="alert">{err || invalid}</p>
              )}
              {!external && (
                <button
                  className="primary"
                  disabled={!!invalid || busy}
                  onClick={calculate}
                >
                  <I.Play fill="currentColor" />
                  {busy
                    ? "Calculating…"
                    : d.db
                      ? "View structure"
                      : "Predict structure"}
                </button>
              )}
              <details>
                <summary>Experimental metadata</summary>
                {["Target", "Kd", "Kd unit", "Reference", "Notes"].map((k) => (
                  <label key={k}>
                    {k}
                    <input
                      value={d.meta[k] || ""}
                      onChange={(e) => {
                        const meta = { ...d.meta, [k]: e.target.value };
                        edit({ meta });
                        if (a) update({ meta });
                      }}
                    />
                  </label>
                ))}
              </details>
            </section>
            <button className="engine" onClick={() => show("About AptaFold")}>
              <I.Cpu />
              {external ? "mfold · CT import" : engine.id + " " + engine.version}{" "}
              <I.Info />
            </button>
          </aside>
        )}
        <article inert={busy}>
          <div className="canvas">
            {!left && (
              <div className="showL">
                <Icon
                  title="Show sequence"
                  icon={I.PanelLeftOpen}
                  act={() => panel(true)}
                />
              </div>
            )}
            {!right && (
              <div className="showR">
                <Icon
                  title="Show results"
                  icon={I.PanelRightOpen}
                  act={() => panel(false)}
                />
              </div>
            )}
            {a && (
              <>
                <div className="float tools">
                  {(
                    [
                      ["Select", I.MousePointer2],
                      ["Pan", I.Hand],
                      ["Multi", I.BoxSelect],
                      ["Stem", I.GitFork],
                    ] as const
                  ).map(([v, icon]) => (
                    <Icon
                      key={v}
                      title={v}
                      active={tool === v}
                      disabled={compare && v !== "Pan"}
                      icon={icon}
                      act={() => {
                        mode(v);
                        select([]);
                      }}
                    />
                  ))}
                  <i />
                  <Icon
                    title="Rotate selection or structure 15°"
                    icon={I.RotateCw}
                    disabled={compare}
                    act={() => update({ points: turn(a.points, sel) })}
                  />
                  <Icon
                    title="Annotate"
                    icon={I.Type}
                    act={() => {
                      T("Annotate");
                      R(true);
                      if (innerWidth <= 900) L(false);
                    }}
                  />
                  <i />
                  <Icon
                    title="Reset layout"
                    icon={I.RefreshCcw}
                    act={() => {
                      update({ points: layout(s.db) });
                      reset();
                    }}
                  />
                </div>
                <div
                  className="viewport"
                  onWheel={(e) =>
                    Z(
                      Math.max(
                        0.2,
                        Math.min(8, zoom * Math.exp(-e.deltaY * 0.001)),
                      ),
                    )
                  }
                >
                  <svg
                    id="art"
                    style={{
                      transform:
                        "translate(" +
                        pan.x +
                        "px," +
                        pan.y +
                        "px) scale(" +
                        zoom +
                        ")",
                      cursor: tool === "Pan" ? "grab" : "default",
                    }}
                    viewBox={"0 0 " + W + " " + H}
                    onPointerDown={down}
                    onPointerMove={move}
                    onPointerUp={up}
                    onPointerCancel={up}
                  >
                    {figures.map((v, j) => (
                      <g
                        key={j}
                        transform={
                          "translate(" +
                          (j % n) * w +
                          " " +
                          Math.floor(j / n) * h +
                          ")"
                        }
                      >
                        {letters && compare && (
                          <text x="12" y="24" fontWeight="bold">
                            {String.fromCharCode(65 + j)}
                          </text>
                        )}
                        {captions[j].map((t, k) => (
                          <text
                            key={k}
                            fontSize="14"
                            textAnchor="middle"
                            x={w / 2}
                            y={22 + k * 22}
                          >
                            {t}
                          </text>
                        ))}
                        <g
                          transform={
                            "translate(" +
                            (w / 2 - boxes[j].x) +
                            " " +
                            (h / 2 - boxes[j].y + extra / 2) +
                            ")"
                          }
                        >
                          <Drawing
                            compare={match}
                            a={v}
                            style={look}
                            sel={compare ? [] : sel}
                          />
                        </g>
                      </g>
                    ))}
                  </svg>
                </div>
                {pending && (
                  <small className="warning">
                    Showing previous result · input changed
                  </small>
                )}
                <div className="float zoom">
                  <Icon
                    title="Zoom out"
                    icon={I.Minus}
                    act={() => Z(Math.max(0.2, zoom / 1.2))}
                  />
                  <button onClick={fit}>{Math.round(zoom * 100)}%</button>
                  <Icon
                    title="Zoom in"
                    icon={I.Plus}
                    act={() => Z(Math.min(8, zoom * 1.2))}
                  />
                  <i />
                  <Icon title="Fit to view" icon={I.Scan} act={fit} />
                </div>
                <div className="float full">
                  <Icon
                    title="Toggle focus mode"
                    icon={I.Maximize2}
                    act={() => {
                      L(!left && !right);
                      R(!left && !right && innerWidth > 900);
                    }}
                  />
                </div>
              </>
            )}
            {!a && (
              <div className="empty">
                {busy ? "Folding sequence…" : "Enter a sequence to begin"}
              </div>
            )}
          </div>
          {a && !compare && (
            <div className="strip">
              <div className="row">
                <b>{a.name}</b>
                <span className="badge">{a.type}</span>
                <small>{a.seq.length} nt</small>
                <div className="grow" />
                <small>
                  {sel.length
                    ? sel.length + " selected"
                    : bonds(s.db).length + " base pairs"}
                </small>
                <Icon
                  title="Copy sequence"
                  icon={I.Copy}
                  act={() => navigator.clipboard.writeText(a.seq)}
                />
              </div>
              <div className="bases">
                {[...a.seq].map((v, j) => (
                  <button
                    key={j}
                    title={v + (j + 1)}
                    className={sel.includes(j) ? "active" : ""}
                    onClick={(e) => select(pick(j, e.shiftKey))}
                  >
                    <small>{j === 0 || !((j + 1) % 10) ? j + 1 : ""}</small>
                    <b style={{ color: look.palette[v] }}>{v}</b>
                    <code>{s.db[j]}</code>
                  </button>
                ))}
              </div>
            </div>
          )}
          {compare && (
            <div className="strip row">
              Columns
              <select value={cols} onChange={(e) => columns(+e.target.value)}>
                {list.map((_, j) => (
                  <option key={j}>{j + 1}</option>
                ))}
              </select>
              <label>
                <input
                  type="checkbox"
                  checked={letters}
                  onChange={() => ABC(!letters)}
                />{" "}
                Panel letters
              </label>
              <button
                onClick={() => {
                  C(false);
                  reset();
                }}
              >
                Exit comparison
              </button>
            </div>
          )}
        </article>
        {right && (
          <aside className="right" inert={busy}>
            <h2>
              <I.ChartNoAxesColumn />
              Inspector
              <div className="grow" />
              <Icon
                title="Collapse inspector"
                icon={I.PanelRightClose}
                act={() => R(false)}
              />
            </h2>
            <nav>
              {["Results", "Compare", "Style", "Annotate"].map((v) => (
                <button
                  key={v}
                  className={tab === v ? "on" : ""}
                  onClick={() => T(v)}
                >
                  {v}
                </button>
              ))}
            </nav>
            {!a ? (
              <section>No structure yet</section>
            ) : tab === "Results" ? (
              <>
                {a.ctFile && (
                  <section className="mfold">
                    <h3>mfold · Imported CT</h3>
                    <p>{a.ctFile}</p>
                    <div className="row metric">
                      Reported ΔG
                      <b>{s.e == null ? "Not reported" : s.e + " kcal/mol"}</b>
                    </div>
                    <div className="row metric">
                      Base pairs<b>{bonds(s.db).length}</b>
                    </div>
                    <p>
                      File order preserved. Temperature and ion conditions
                      unknown.
                    </p>
                  </section>
                )}
                {!a.ctFile && !a.db && (
                  <section>
                    <div className="energy">
                      <div className="row">
                        Minimum free energy
                        <I.Activity />
                      </div>
                      <strong>
                        {a.structures[0].e.toFixed(2).replace("-", "−")}
                      </strong>{" "}
                      kcal/mol
                    </div>
                    <div className="row metric">
                      Ensemble ΔG<b>{a.ensemble.toFixed(2)} kcal/mol</b>
                    </div>
                    <div className="row metric">
                      Base pairs<b>{bonds(s.db).length}</b>
                    </div>
                    <div className="row metric">
                      Parameters<b>{a.provenance?.parameters ?? params(a)}</b>
                    </div>
                    <div className="row metric">
                      Conditions
                      <b>
                        {a.temp} °C · {a.salt} M
                      </b>
                    </div>
                  </section>
                )}
                <section>
                  <h3>
                    <I.Layers />
                    Structures{" "}
                    <span className="badge">{a.structures.length}</span>
                  </h3>
                  {a.provenance?.alternatives === "Wuchty" && (
                    <p>
                      Wuchty · MFE + {a.provenance.windowKcal.toFixed(2)}{" "}
                      kcal/mol · ranked by energy
                    </p>
                  )}
                  <div
                    className="cards"
                    title={
                      a.ctFile
                        ? "Imported structures in file order"
                        : a.provenance?.alternatives === "Wuchty"
                          ? "Unique structures by energy. A centroid outside the window is listed separately."
                          : "MFE, centroid and up to eight distinct alternatives. Differences in kcal/mol relative to MFE."
                    }
                  >
                    {a.structures.map((v, j) => (
                      <button
                        className={"card " + (j === a.index ? "on" : "")}
                        key={j}
                        onClick={() => pickStructure(j)}
                      >
                        <Mini db={v.db} />
                        <div>
                          <div className="row">
                            <b>
                              {a.provenance?.alternatives === "Wuchty" &&
                                !v.kind.includes("outside") &&
                                "#" + (j + 1) + " "}
                              {v.kind === "Suboptimal"
                                ? a.provenance?.alternatives === "Wuchty"
                                  ? "Suboptimal"
                                  : "Alternative " + (j - 1)
                                : v.kind === "MFE" && a.centroidDb === v.db
                                  ? "MFE · Centroid"
                                  : v.kind}
                            </b>
                            {j === a.index && <I.CircleCheck />}
                            {reference && !refIssue && (
                              <span className="badge" title="F1 against the reference">
                                {agreement(v.db, reference).f1.toFixed(2)}
                              </span>
                            )}
                          </div>
                          {v.e != null && (
                            <small>
                              {v.e.toFixed(2)} kcal/mol{" "}
                              {!a.ctFile &&
                                " · +" + (v.e - a.structures[0].e).toFixed(2)}
                            </small>
                          )}
                          <code title={v.db}>{v.db}</code>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
                <section>
                  <div className="row">
                    <h3>Dot-bracket</h3>
                    <Icon
                      title="Copy dot-bracket"
                      icon={I.Copy}
                      act={() => navigator.clipboard.writeText(s.db)}
                    />
                  </div>
                  <code className="db">{s.db}</code>
                </section>
              </>
            ) : tab === "Compare" ? (
              <section>
                <h3>
                  <I.GitCompareArrows />
                  Reference structure
                </h3>
                <p>
                  Paste the dot-bracket of a published or measured structure.
                  Scoring reads base pairs only, so the same pairs drawn in
                  another orientation count as identical.
                </p>
                <textarea
                  value={reference}
                  spellCheck={false}
                  placeholder={"Dot-bracket · " + a.seq.length + " characters"}
                  onChange={(e) => refer(e.target.value.replace(/\s/g, ""))}
                />
                <div className="row">
                  <small>
                    {reference.length} of {a.seq.length}
                  </small>
                  <div className="grow" />
                  <button disabled={!reference} onClick={() => refer("")}>
                    Clear
                  </button>
                </div>
                {refIssue && <p role="alert">{refIssue}</p>}
                {match && (
                  <>
                    <div className="row metric">
                      F1 score<b>{match.f1.toFixed(3)}</b>
                    </div>
                    <div className="row metric">
                      Precision<b>{match.precision.toFixed(3)}</b>
                    </div>
                    <div className="row metric">
                      Recall<b>{match.recall.toFixed(3)}</b>
                    </div>
                    <div className="row metric">
                      Base-pair distance<b>{match.distance}</b>
                    </div>
                    <div className="row metric">
                      Shared pairs
                      <b>
                        {match.shared.size} of {match.reference}
                      </b>
                    </div>
                    <div className="legend">
                      <span>
                        <i style={{ background: agree }} />
                        {match.shared.size} in both
                      </span>
                      <span>
                        <i style={{ background: only }} />
                        {match.predicted - match.shared.size} only here
                      </span>
                      <span>
                        <i style={{ background: absent }} />
                        {match.missing.length} only in the reference
                      </span>
                    </div>
                    {a.structures.length > 1 && (
                      <>
                        <h3>
                          <I.Layers />
                          Every structure, in energy order
                        </h3>
                        <div className="ranked">
                          {a.structures.map((v, j) => {
                            const f1 = agreement(v.db, reference).f1;
                            const top = Math.max(
                              ...a.structures.map(
                                (w) => agreement(w.db, reference).f1,
                              ),
                            );
                            return (
                              <button
                                key={j}
                                className={j === a.index ? "on" : ""}
                                onClick={() => pickStructure(j)}
                              >
                                <b>{v.kind}</b>
                                <small>
                                  {v.e != null && j > 0
                                    ? "+" +
                                      (v.e - a.structures[0].e).toFixed(2)
                                    : v.e != null
                                      ? v.e.toFixed(2)
                                      : ""}
                                </small>
                                <code
                                  className={
                                    f1 === top && f1 > 0 ? "best" : undefined
                                  }
                                >
                                  {f1.toFixed(3)}
                                </code>
                              </button>
                            );
                          })}
                        </div>
                        <p>
                          F1 per structure, energy in kcal/mol above the
                          minimum. A better match ranked below the minimum is a
                          ranking problem, not a search problem.
                        </p>
                      </>
                    )}
                    {match.exact && <p>Identical base pairs.</p>}
                  </>
                )}
                <p>
                  A reference taken from another prediction program is itself a
                  prediction. Agreement with it is not experimental validation.
                </p>
              </section>
            ) : tab === "Style" ? (
              <section>
                <h3>
                  <I.Palette />
                  Appearance
                </h3>
                <label>Color scheme</label>
                <select
                  value={look.mode}
                  onChange={(e) => change({ mode: e.target.value })}
                >
                  <option>Publication</option>
                  <option>Nucleotide</option>
                  <option disabled={!a.pairs}>Probability</option>
                </select>
                {look.mode === "Nucleotide" && (
                  <>
                    <div className="palette">
                      {[..."ACGTU"].map((base) => (
                        <label key={base}>
                          {base}
                          <input
                            aria-label={base + " color"}
                            type="color"
                            value={look.palette[base]}
                            onChange={(e) =>
                              change({
                                palette: {
                                  ...look.palette,
                                  [base]: e.target.value,
                                },
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <button onClick={() => change({ palette: colors })}>
                      Reset base colors
                    </button>
                  </>
                )}
                {look.mode === "Probability" && (
                  <p>
                    Pair probability · red (0) to blue (1). Unpaired bases and
                    manual structures use black.
                  </p>
                )}
                {["nodes", "backbone"].map((k) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      checked={look[k]}
                      onChange={() => change({ [k]: !look[k] })}
                    />{" "}
                    {k === "nodes" ? "Circular nodes" : "Show backbone"}
                  </label>
                ))}
                {["size", "width"].map((k) => (
                  <label key={k}>
                    {k === "size" ? "Font size" : "Pair line width"} · {look[k]}
                    <input
                      type="range"
                      min={k === "size" ? 10 : 0.5}
                      max={k === "size" ? 22 : 4}
                      step={k === "size" ? 1 : 0.1}
                      value={look[k]}
                      onChange={(e) => change({ [k]: +e.target.value })}
                    />
                  </label>
                ))}
                <label>Nucleotide spacing</label>
                <div className="row">
                  {[0.9, 1.1].map((f) => (
                    <button
                      className="outline"
                      key={f}
                      onClick={() =>
                        update({
                          points: a.points.map((p) => ({
                            x: p.x * f,
                            y: p.y * f,
                          })),
                        })
                      }
                    >
                      {f < 1 ? "Decrease" : "Increase"}
                    </button>
                  ))}
                </div>
                <button
                  className="outline"
                  onClick={() => {
                    commit({
                      style,
                      list: list.map((v) => ({ ...v, colors: {} })),
                    });
                  }}
                >
                  Reset all styles
                </button>
              </section>
            ) : (
              <section>
                <h3>
                  <I.Tag />
                  Annotations
                </h3>
                <p>
                  Click bases or Shift-click a range. Use Multi for separate
                  bases or Stem for paired regions. Modifications are visual
                  only.
                </p>
                <select value={anchor} onChange={(e) => at(e.target.value)}>
                  <option>Selection</option>
                  <option>5′</option>
                  <option>3′</option>
                </select>
                <label>Label or modification</label>
                <input
                  list="presets"
                  placeholder="Custom label"
                  value={label}
                  onChange={(e) => write(e.target.value)}
                />
                <datalist id="presets">
                  {[
                    "Binding motif",
                    "Stem region",
                    "Conserved region",
                    "Variable region",
                    "Truncated region",
                    "Primer binding region",
                    "Biotin",
                    "FAM",
                    "Cy3",
                    "Cy5",
                    "Thiol",
                    "PEG spacer",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </datalist>
                <label>Region and label color</label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => paint(e.target.value)}
                />
                <button
                  className="primary"
                  disabled={anchor === "Selection" ? !sel.length : !label}
                  onClick={annotate}
                >
                  Apply annotation
                </button>
                {a.labels.map((v, j) => (
                  <div key={j}>
                    <div className="row">
                      {v.label}
                      <Icon
                        title="Remove label"
                        icon={I.Trash2}
                        act={() =>
                          update({ labels: a.labels.filter((_, k) => k !== j) })
                        }
                      />
                    </div>
                    {["dx", "dy"].map((k) => (
                      <input
                        key={k}
                        type="range"
                        aria-label={k}
                        min="-200"
                        max="200"
                        value={v[k]}
                        onChange={(e) =>
                          update({
                            labels: a.labels.map((l, i) =>
                              i === j ? { ...l, [k]: +e.target.value } : l,
                            ),
                          })
                        }
                      />
                    ))}
                  </div>
                ))}
              </section>
            )}
          </aside>
        )}
      </div>
      {dialog && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) show("");
          }}
        >
          <div role="dialog">
            <h2>
              {dialog}
              <div className="grow" />
              <Icon title="Close" icon={I.X} act={() => show("")} />
            </h2>
            {dialog === "Workspace" ? (
              <>
                {list.map((v, i) => (
                  <div className="row" key={i}>
                    <button
                      disabled={busy}
                      onClick={() => {
                        open(i);
                        show("");
                        C(false);
                      }}
                    >
                      <I.Dna />
                      {v.name} · {v.type}
                    </button>
                    {list.length > 1 && (
                      <Icon
                        icon={I.Trash2}
                        title="Remove"
                        act={() => {
                          const p = {
                            ...project,
                            list: list.filter((_, j) => j !== i),
                          };
                          commit(p);
                          open(0, p);
                          C(false);
                        }}
                      />
                    )}
                  </div>
                ))}
                <button className="outline" disabled={busy} onClick={add}>
                  <I.Plus />
                  Add aptamer
                </button>
                <button
                  className="outline"
                  disabled={list.length < 2}
                  onClick={() => {
                    open(0);
                    C(true);
                    show("");
                  }}
                >
                  <I.Columns2 />
                  Compare aptamers
                </button>
                <button
                  className="outline"
                  onClick={() => file.current.click()}
                >
                  <I.Upload />
                  Import project, FASTA or CT
                </button>
              </>
            ) : dialog === "Export" ? (
              <>
                <label>
                  <input
                    type="checkbox"
                    checked={clear}
                    onChange={() => transparent(!clear)}
                  />{" "}
                  Transparent SVG and PNG
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={names}
                    onChange={() => include(!names)}
                  />{" "}
                  Include aptamer names in figures
                </label>
                <details>
                  <summary>Experimental fields</summary>
                  {["Target", "Kd", "Kd unit", "Reference", "Notes"].map(
                    (k) => (
                      <label key={k}>
                        <input
                          type="checkbox"
                          checked={fields.includes(k)}
                          onChange={() =>
                            metadata(
                              fields.includes(k)
                                ? fields.filter((x) => x !== k)
                                : [...fields, k],
                            )
                          }
                        />{" "}
                        {k}
                      </label>
                    ),
                  )}
                </details>
                <p>
                  {compare ? "All panels" : "Current structure"} · JSON includes
                  the entire workspace.
                </p>
                {["svg", "png", "pdf", "fasta", "dbn", "json"].map((f) => (
                  <button
                    className="outline"
                    key={f}
                    onClick={() => {
                      save(f, project, idx, compare, clear).catch((e) =>
                        alert(String(e)),
                      );
                      show("");
                    }}
                  >
                    <I.Download />
                    {f === "dbn" ? "Dot-bracket" : f.toUpperCase()}
                  </button>
                ))}
              </>
            ) : (
              info
            )}
          </div>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
