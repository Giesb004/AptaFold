import React, { useState, useRef } from "react";
import { ExternalLink, FileUp, Copy } from "lucide-react";
import { parseCT } from "./ct";
import { layout } from "./figure";
import type { Apt, Draft } from "./model";
export default function Mfold({
  d,
  save,
  file,
}: {
  file: File | null;
  d: Draft;
  save: (v: Apt) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState(""),
    [problem, setProblem] = useState(""),
    [loaded, setLoaded] = useState<
      (ReturnType<typeof parseCT> & { filename: string }) | null
    >(null);
  const dna = d.type === "DNA";
  React.useEffect(() => {
    if (file) load(file);
  }, [file]);
  async function load(file?: File) {
    if (!file) return;
    setProblem("");
    setLoaded(null);
    try {
      if (file.size > 5000000)
        throw Error("Choose a CT file smaller than 5 MB.");
      setLoaded({ ...parseCT(await file.text()), filename: file.name });
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e));
    }
  }
  const mismatch = loaded && d.seq !== "" && loaded.seq !== d.seq;
  const wrongType = loaded?.seq.includes(dna ? "U" : "T");
  function add() {
    if (!loaded || mismatch || wrongType) return;
    const { seq, structures, filename } = loaded;
    try {
      save({
        seq,
        structures,
        ctFile: filename,
        name: (d.name || filename) + " · mfold",
        meta: d.meta,
        type: d.type,
        db: "",
        temp: "",
        salt: "",
        index: 0,
        colors: {},
        labels: [],
        layouts: {},
        points: layout(structures[0].db),
      });
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e));
    }
  }
  return (
    <section className="mfold">
      <h3>
        mfold <span className="badge">External</span>
      </h3>
      <ol>
        <li>
          Copy the sequence above.
          <button
            className="outline"
            disabled={!d.seq || !(dna ? /^[ACGT]+$/ : /^[ACGU]+$/).test(d.seq)}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(d.seq);
                setNotice("Copied");
              } catch {
                setNotice("Select and copy the sequence manually.");
              }
            }}
          >
            <Copy />
            {notice || "Copy sequence"}
          </button>
        </li>
        <li>
          <a
            href={
              "https://www.unafold.org/mfold/applications/" +
              d.type.toLowerCase() +
              "-folding-form.php"
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Open mfold {d.type} <ExternalLink size={14} />
          </a>
          . Paste the sequence, check temperature
          {dna ? " and Na⁺/Mg²⁺ concentrations (M)" : ""} and submit. This
          shares the sequence with mfold.
        </li>
        <li>
          Download the connectivity table (.ct or sort.ct) from the results.
          Extract it first if zipped.
        </li>
        <li>Return here and import the file. AptaFold reads it locally.</li>
      </ol>
      <input
        ref={input}
        hidden
        type="file"
        onChange={(e) => {
          load(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <button
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          load(e.dataTransfer.files[0]);
        }}
        onClick={() => input.current?.click()}
      >
        <FileUp />
        Choose or drop a CT file
      </button>
      {problem && <p role="alert">{problem}</p>}
      {loaded && (
        <>
          <p>
            {loaded.filename} · {loaded.seq.length} nt ·{" "}
            {loaded.structures.length} structure(s)
          </p>
          {mismatch && (
            <p role="alert">
              Sequence mismatch. Check the sequence above or clear the field to
              use the file sequence.
            </p>
          )}
          {wrongType && (
            <p role="alert">
              Check molecule type. Switch to {dna ? "RNA" : "DNA"} for this
              file.
            </p>
          )}
          <button
            className="primary"
            disabled={!!(mismatch || wrongType)}
            onClick={add}
          >
            Add as new aptamer
          </button>
        </>
      )}
    </section>
  );
}
