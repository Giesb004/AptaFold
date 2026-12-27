import { readFileSync } from "node:fs";

const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url),"utf8"));

function report(rows, refs) {
  const methods = ["energy","expectedDistance","MEA1"];
  const mean = a => a.reduce((x,y)=>x+y,0)/a.length;
  const pct = x => (100*x).toFixed(1);
  const papers = [...new Set(rows.map(r=>r.doi))].sort();
  if (papers.length!==9 || rows.length!==31 || new Set(rows.map(r=>r.id)).size!==31)
    throw Error("Unexpected study population");
  const lines = [
    "# Wegen per publicatie",
    "",
    "Heranalyse van de al onderzochte 31 DNA-constructen uit negen papers, zonder CSr3. Elke DOI telt even zwaar. Binnen een DOI telt elk beoordeelbaar construct even zwaar. Een DOI is een voorlopige groepering en garandeert geen onafhankelijke familie. De referenties zijn gepubliceerde voorspellingen.",
    "",
    "Primair tellen we exacte treffers in de top vijf. De eerste plaats is een tweede uitkomst. Een ontbrekende referentie in een volledig venster telt als misser. Een afgebroken venster valt voor alle methoden weg. De laatste kolom geeft het bereik van het verschil met energie in procentpunten bij telkens één weggelaten publicatie. Dit is een gevoeligheidsanalyse zonder hertraining of statistisch betrouwbaarheidsinterval.",
    "",
    "Herhaal vanuit de repository met `node benchmarks/literature/by-paper.mjs`. De invoer is [ranking.json](ranking.json). Zie [rangschikking](ranking.md) voor de modelkeuzes. E = energie, D = verwachte basenpaarafstand, M = MEA met γ = 1."
  ];
  for (const k of [1,2]) {
    const paired = [];
    const groups = papers.map(()=>[]), skipped=[];
    for (const r of rows) {
      const w = r.windows.find(x=>x.windowKcal===k);
      const ref = refs.find(x=>x.id===r.id);
      const check = ref.windows.find(x=>x.windowKcal===k);
      if (ref.doi!==r.doi || check.count!==w.count || check.error!==w.error)
        throw Error("Inconsistent inputs for "+r.id);
      if (w.error==="limit exceeded") { skipped.push(r.id); continue; }
      if (!Number.isInteger(w.count) || w.count<1) throw Error(r.id);
      const ranks = methods.map(m=>w.metrics[m].rank);
      if (!ranks.every(x=>x===null ? ranks[0]===null :
          ranks[0]!==null && Number.isInteger(x) && x>=1 && x<=w.count)) throw Error(r.id);
      if ((ranks[0]!==null)!==check.match ||
          methods.some((m,i)=>(w.metrics[m].first===ref.db)!==(ranks[i]===1)))
        throw Error("Inconsistent match for "+r.id);
      if (ref.referencePairs>0) paired.push(ranks);
      groups[papers.indexOf(r.doi)].push(ranks);
    }
    if (groups.some(g=>!g.length)) throw Error("Missing paper");
    lines.push("",`## Venster van ${k} kcal/mol`,"",`Uitgesloten wegens limiet van 200 kandidaten — ${skipped.join(", ")||"geen"}.`,"",
      "| Top | Methode | Ruwe treffers | Per paper (%) | Verschil (pp) | Bereik (pp) |",
      "|---|---|---|---|---|---|");
    const counts = (n,g)=>methods.map((_,i)=>g.filter(a=>a[i]!==null && a[i]<=n).length);
    for (const n of [5,1]) {
      const rates = groups.map(g=>counts(n,g).map(x=>x/g.length));
      for (const [i,m] of methods.entries()) {
        const delta = rates.map(a=>a[i]-a[0]);
        const omit = delta.map((_,j)=>mean(delta.filter((_,l)=>l!==j)));
        const all = groups.flat();
        lines.push(`| ${n} | ${m} | ${counts(n,all)[i]}/${all.length} | ${pct(mean(rates.map(a=>a[i])))} | ${pct(mean(delta))} | ${pct(Math.min(...omit))} tot ${pct(Math.max(...omit))} |`);
      }
    }
    lines.push("",`Extra controle op de ${paired.length} beoordeelbare referenties met minstens één paar. Eerste plaats E / D / M = ${counts(1,paired).join(" / ")}. Top vijf E / D / M = ${counts(5,paired).join(" / ")}. Dit zijn ongewogen aantallen.`);
    lines.push("","| DOI | n | Top 5 E / D / M | Eerste E / D / M |","|---|---|---|---|");
    groups.forEach((g,j)=>lines.push(`| [${papers[j]}](https://doi.org/${papers[j]}) | ${g.length} | ${counts(5,g).join(" / ")} | ${counts(1,g).join(" / ")} |`));
  }
  return lines.join("\n")+"\n";
}

process.stdout.write(report(read("ranking.json"), read("results.json").rows));
