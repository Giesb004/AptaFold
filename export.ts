function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export async function save(
  format: string,
  project: any,
  active: number,
  compare: boolean,
  clear: boolean,
) {
  const list = compare ? project.list : [project.list[active]];
  const name = (compare ? "Comparison" : list[0].name) + "." + format;
  if (format === "json")
    return download(new Blob([JSON.stringify(project)]), name);
  if (["fasta", "dbn"].includes(format))
    return download(
      new Blob([
        list
          .map(
            (a) =>
              ">" +
              a.name +
              "\n" +
              a.seq +
              "\n" +
              (format === "dbn" ? a.structures[a.index].db + "\n" : ""),
          )
          .join(""),
      ]),
      name,
    );
  const svg = document
    .querySelector<SVGSVGElement>("#art")!
    .cloneNode(true) as SVGSVGElement;
  svg.querySelectorAll(".selection,title").forEach((el) => el.remove());
  const { width: w, height: h } = svg.viewBox.baseVal;
  svg.setAttribute("width", String(w));
  svg.setAttribute("height", String(h));
  if (!clear || format === "pdf") {
    const bg = document.createElementNS(svg.namespaceURI, "rect");
    bg.setAttribute("width", "100%");
    bg.setAttribute("height", "100%");
    bg.setAttribute("fill", "white");
    svg.prepend(bg);
  }
  const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
    type: "image/svg+xml;charset=utf-8",
  });
  if (format === "svg") return download(blob, name);
  const url = URL.createObjectURL(blob),
    im = new Image();
  im.src = url;
  await im.decode();
  URL.revokeObjectURL(url);
  const c = document.createElement("canvas"),
    s = Math.min(6, 6400 / Math.max(w, h));
  c.width = w * s;
  c.height = h * s;
  c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
  if (format === "png") return c.toBlob((b) => download(b!, name));
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({
    compress: true,
    orientation: w > h ? "landscape" : "portrait",
    unit: "pt",
    format: [w, h],
  });
  pdf.addImage(c, "PNG", 0, 0, w, h);
  pdf.save(name);
}
