// CT positions are 1-based. Pair 0 means unpaired. Columns after the
// historical index may contain mfold stacking data, not additional pairs.
export function parseCT(text: string) {
  const rows = text
    .split(/\r\n?|\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  let pos = 0,
    seq = "";
  const structures: { db: string; kind: string; e?: number }[] = [];
  while (pos < rows.length) {
    const header = rows[pos++].match(/^(\d+)(?:\s+(.*))?$/);
    if (!header)
      throw Error(
        "Expected a CT header at row " +
          pos +
          ". Choose the extracted .ct file.",
      );
    const n = Number(header[1]);
    if (n < 1 || n > 300)
      throw Error("CT structures must contain 1–300 bases.");
    const energy = header[2]?.match(
      /^(?:ENERGY|dG|ΔG)\s*=\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?)(?=\s|$)/i,
    );
    const pairs = [0];
    let strand = "";
    for (let i = 1; i <= n; i++) {
      const fields = rows[pos++]?.split(/\s+/);
      if (
        !fields ||
        fields.length < 6 ||
        ![0, 2, 3, 4, 5].every((k) => /^-?\d+$/.test(fields[k])) ||
        +fields[0] !== i
      )
        throw Error("Missing or invalid CT row for base " + i + ".");
      if (+fields[2] !== i - 1 || +fields[3] !== (i === n ? 0 : i + 1))
        throw Error(
          "Expected one continuous linear strand. Check backbone links at base " +
            i +
            ".",
        );
      const base = fields[1].toUpperCase();
      if (!/^[ACGTU]$/.test(base))
        throw Error("Unsupported CT base at position " + i + ".");
      strand += base;
      const j = Number(fields[4]);
      if (j < 0 || j > n || j === i)
        throw Error("Invalid partner at base " + i + ".");
      pairs.push(j);
    }
    if (strand.includes("T") && strand.includes("U"))
      throw Error("CT contains both T and U.");
    if (seq && seq !== strand)
      throw Error("All structures must describe the same strand.");
    seq = strand;
    const stack: number[] = [];
    let db = "";
    for (let i = 1; i <= n; i++) {
      const j = pairs[i];
      if (j && pairs[j] !== i)
        throw Error("Non-reciprocal pair at base " + i + ".");
      if (j > i) stack.push(i);
      else if (j && stack.pop() !== j)
        throw Error("Crossing pairs (pseudoknots) are not supported.");
      db += !j ? "." : j > i ? "(" : ")";
    }
    const e = energy ? Number(energy[1]) : undefined;
    structures.push({
      db,
      kind: "CT " + (structures.length + 1),
      e: Number.isFinite(e) ? e : undefined,
    });
  }
  if (!seq) throw Error("Empty CT file.");
  return { seq, structures };
}
