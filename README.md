# AptaFold

[![Install AptaFold (PWA)](./install.svg)](https://giesb004.github.io/AptaFold/#install)

[Open AptaFold](https://giesb004.github.io/AptaFold/) · [Installation instructions](https://giesb004.github.io/AptaFold/#install)

A local secondary structure editor for single DNA and RNA strands. The included 54 nt RNA is a synthetic illustration of a multibranch fold. It has no claimed experimental activity. Its results are calculated when a fresh workspace opens.

## Run locally

Use Node.js 24 and npm. The compiled ViennaRNA engine is included. No Python, native libraries, server-side computation, accounts or API keys are required for normal use.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. For a production build and local preview use the following commands.

```sh
npm run build
npx vite preview
```

A prebuilt archive can also be extracted and served from its directory with `python -m http.server 8080 --bind 127.0.0.1`. Serve over HTTP locally or HTTPS in production. Opening index.html directly from the filesystem will block workers.

## Editing

1. Enter one FASTA record or a plain 5′ to 3′ strand. Import accepts a file, including a third dot-bracket line. Pasting FASTA into the sequence field also works. Whitespace and numbering are stripped. Check the molecule type, especially if neither U nor T occurs. Unsupported symbols, ambiguity codes and mismatched U/T block submission.
2. Select Predict structure. Alternatively enter balanced dot-bracket notation using periods and parentheses, with one character per nucleotide. View structure bypasses thermodynamics. Manual structures can include physically unlikely contacts and are never assigned energies. Clear the dot-bracket field to return to prediction. Changing folding inputs leaves the last completed result visible until resubmission.
3. Select a result in the inspector. Cards show energy and difference from MFE in kcal/mol. The full selected dot-bracket is below the list. Hover over a paired nucleotide for partner and probability where available.
4. Drag a base, Shift-click a range, or use Multi and Stem. Drag the selection to translate it. Rotation acts on the selection or the full structure in 15° steps. Drag empty space to pan and use the wheel or zoom controls. Reset layout regenerates coordinates. The sequence strip also selects bases. Layouts are remembered per dot-bracket within a prediction. Recalculating regenerates them. Up to 50 editing states are available for undo during a session.
5. Style changes apply across the workspace. Region colors override the scheme. Use Annotate to apply a color, add a label anchored to the first selected nucleotide, or mark either terminus. Sliders adjust label offsets. Removing a label leaves its region color. Reset all styles clears region colors. Terminal modifications and experimental metadata never enter the energy model.
6. Add and submit additional aptamers. Workspace opens the switcher, removal and comparison controls. Comparison uses equal-scale cells in workspace order. Set the column count to control wrapping and toggle panel letters. Exit comparison to move individual nucleotides.
7. Export the active figure or the comparison. Select names and experimental fields explicitly. SVG keeps vector lines and letters. PNG uses up to 6× resolution with a 6400 px long-edge cap. PDF embeds a compressed high-resolution raster on white to preserve glyphs and positions. SVG and PNG optionally have a transparent background. Exports omit selection rings, zoom, application UI and watermarks. FASTA and DBN include record names. JSON stores the whole submitted workspace and all metadata. Import through Workspace. Only import trusted projects, since saved energies are restored without recalculation.

The browser stores the last submitted workspace in localStorage for this origin, including edits and model results. Pending sequence drafts, history, comparison settings and viewport state are transient. Private browsing, clearing site data or exceeding quota can lose local work. Download JSON backups. No sequence is sent to a service. Static assets, fonts, the worker and WASM are served from the application origin.

## Architecture and scientific scope

React and TypeScript run through Vite with Tailwind CSS, Inter and Lucide. See package-lock.json for exact dependency versions. The following modules separate scientific and graphical state.

- `engine/main.c` calls ViennaRNA 2.8.0. `run.js` supplies the small WASI standard I/O adapter. Each submission creates a fresh worker and isolated WASM instance. Terminating it releases the entire calculation and prevents parameter leakage. No custom folding algorithm is used.
- `fold.worker.js` runs the local prediction adapter for Zuker or Wuchty alternatives. `model.ts` validates input and checks returned structures. The editor accepts 1–300 nt and times out after 60 seconds. Long computations can exceed browser memory or time limits.
- `figure.tsx` uses RNAcanvas layout 1.1.1 and base-pairs 2.10.1 for polygonal arrangement, rotation, pair parsing and stem selection. Centers are explicitly initialized before arrangement. React renders the resulting coordinates as SVG and handles pointer edits. Geometric edits never rewrite dot-bracket or energies. RNAcanvas polygonal layout does not guarantee collision avoidance. Inspect complex junctions and reposition bases and labels before publication.
- `main.tsx` owns the workspace and inspector. `export.ts` serializes the same SVG used on screen and uses browser canvas and jsPDF for raster formats.

Reviewed the [RNAcanvas repository](https://github.com/pzhaojohnson/rnacanvas), [embedding documentation](https://pzhaojohnson.github.io/rnacanvas.embedded/) and [app object](https://pzhaojohnson.github.io/rnacanvas.app-object/). The full application advertises PPTX export. The modular layout and base-pair libraries used here do not export a React SVG scene to editable PowerPoint. No PPTX output is included. SVG can be inserted into compatible presentation software.

### Interpreting results

The single-strand nearest-neighbor model loads Turner 2004 for RNA and Mathews 2004 for DNA. The original DNA sequence including T is passed directly to ViennaRNA. Model details inherit library defaults except temperature and monovalent salt. The editor starts at 25 °C and 1 M and limits entries to 0–80 °C and 0.01–2 M. These are input limits, not guarantees of accuracy across those ranges.

Under **Advanced settings → Alternative structures**, select **Energy window · Wuchty** and run Predict structure. The optional window starts at 1 kcal/mol above MFE. Enter 0–2 in increments of 0.01. Zero includes tied minima. The Wuchty list contains unique structures sorted by energy, with a matching centroid labeled once. A centroid outside the band is shown separately. Rank is display order, and ties do not indicate a preference. Switching modes requires recalculating and resets the layout as with other new predictions. Method and window are saved in new calculated projects. Older projects without a window keep Zuker.

The worker passes an optional fifth integer in hundredths of kcal/mol to the WASI program. A separate fold compound with uniq_ML=1 calls vrna_subopt_cb. The search aborts above 200 emitted structures or after the existing 60-second timeout. No partial list is returned. Reduce the window if this happens. These are application resource limits. A wider window can yield many more candidates without improving the MFE. See [Wuchty et al. 1999](https://doi.org/10.1002/(SICI)1097-0282(199902)49:2%3C145::AID-BIP4%3E3.0.CO;2-G) and the [literature comparison](benchmarks/literature/README.md).

MFE comes from vrna_mfe. After rescaling, vrna_pf gives ensemble free energy. The centroid minimizes expected pair distance and can equal the MFE structure. Its reported energy and the alternative energies are individual structure evaluations. By default the inspector includes at most eight additional distinct Zuker structures. Pair probabilities below 10⁻⁶ are omitted and treated as zero for coloring. Red to blue maps low to high probability of the shown contact. Unpaired positions remain black. There is no Mg²⁺ correction.

ViennaRNA has a gquad model flag. This implementation keeps it off because reliable DNA-specific quadruplex thermodynamics and consistent handling across the alternative, probability and rendering paths were not established. Advanced settings can scan for four runs of at least three G bases separated by 1–7 bases. This non-overlapping heuristic can miss atypical or overlapping motifs and can produce false positives. Candidates are not confirmed folds.

No pseudoknots, general noncanonical contacts, modified-base thermodynamics, tertiary interactions, target binding or divalent-ion effects are modeled. Standard wobble handling follows the library. A calculated minimum need not describe the active conformation. Kd, target, reference and notes are user observations only.

## Deployment and offline use

Publish this source at the root of a GitHub repository. Select GitHub Actions under Settings → Pages. The workflow in .github/workflows/pages.yml builds and deploys dist on pushes to main or manual dispatch. Relative assets support project subpaths. The production service worker precaches the engine, code, icons, fonts and licenses. Load the site online once and let installation finish before disconnecting. Use the browser install command where supported. Development mode omits the service worker. GitHub hosting and device-specific installation are separate from local build tests.

## Validation

Run `npm run build` then `npm test` with Chromium available at /usr/bin/chromium, or set CHROMIUM to the browser executable. The Playwright smoke test uses localhost port 4173. It checks drag invariance, undo/redo, layout restoration across alternatives, SVG base count, PNG dimensions, PDF download, offline DNA prediction, manual input and comparison. It saves desktop and mobile captures in /tmp.

For independent reference comparisons install the official Python wheel in a virtual environment and run the test from the project root.

```sh
python -m pip install ViennaRNA==2.8.0
python engine/validate.py
```

The suite checks 24 combinations covering both chemistries, hairpin, internal loop, multibranch and unpaired examples, at 25 °C and 1 M, 37 °C and 1 M, and 25 °C and 0.15 M. It checks MFE and centroid notation, length, evaluated energies, the full Zuker structure set before UI filtering, ensemble energy and every pair probability. Thresholds are 0.001 kcal/mol for structure energies, 0.0001 for ensemble energy and 0.00001 for probabilities. Agreement checks the port, not biological validity.

### Rebuild the engine

Use Linux, Python 3.12 and ziglang 0.13.0. Download and unpack the [ViennaRNA 2.8.0 PyPI source distribution](https://pypi.org/project/ViennaRNA/2.8.0/#files) into a disposable directory. Source archive SHA-256 is `689601d1de63fd3c19121540a3384646ca1a1c01b4fd1dc4893bf3a16876a2b0`. The script edits the extracted config.h to disable pthreads and excludes unrelated SIMD, SVM, zscore and ali_plex sources. It targets wasm32-wasi.

```sh
python -m pip install ziglang==0.13.0
bash engine/build.sh /tmp/viennarna-2.8.0
python engine/validate.py
npm run build
```

## Licenses and attribution

Credit [ViennaRNA](https://github.com/ViennaRNA/ViennaRNA) authors and the Institute for Theoretical Chemistry, University of Vienna. Cite Lorenz et al., ViennaRNA Package 2.0, Algorithms for Molecular Biology 6, 26 (2011), [doi:10.1186/1748-7188-6-26](https://doi.org/10.1186/1748-7188-6-26). Credit RNAcanvas by pzhaojohnson and contributors for drawing layout.

AptaFold's own code is MIT licensed. The default engine, AptaFold Core, uses a freely licensed DNA parameter set taken from seqfold under MIT and confirmed against Biopython under BSD-3-Clause; both notices are kept in public/additional-notices.txt as those licences require, and a build with ViennaRNA removed is MIT throughout. A build as shipped also carries ViennaRNA 2.8.0 as a second selectable engine. Its terms permit research, educational and commercial use and modification, so long as the package and derived works are not redistributed for any fee beyond media costs and credit is given to the authors and the Institute for Theoretical Chemistry of the University of Vienna. A distributed build may therefore be given away but not sold. Preserve public/ViennaRNA-LICENSE.txt, which also includes Cephes, JSON and WASI notices. public/fold.wasm is 5 MB and is left out of the service-worker precache: it is fetched the first time somebody selects ViennaRNA and cached at runtime, so that engine needs one connection before it works offline. The separate NAVIEW plotter is not used. RNAcanvas modules, React and Tailwind use MIT terms. Inter uses OFL 1.1. Lucide includes ISC and applicable upstream icon terms. See THIRD-PARTY.txt, public/additional-notices.txt and the generated dist/notices.txt for bundled dependencies. Keep notices with distributed copies and review them when updating. The application code is covered by LICENSE.

The Install button uses the native browser prompt when available and otherwise shows platform instructions. The button is hidden in standalone mode.

## mfold CT import

Choose DNA or RNA and select **mfold** below the sequence. Copy the sequence, open the linked [DNA](https://www.unafold.org/mfold/applications/dna-folding-form.php) or [RNA](https://www.unafold.org/mfold/applications/rna-folding-form.php) form and submit it yourself. Check the external temperature and, for DNA, the Na⁺ and Mg²⁺ fields in molar units. AptaFold never submits a sequence automatically. Pasting and submitting on the external website sends it to the third party. Avoid submitting confidential sequences without authorization.

Download an uncompressed connectivity table such as sort.ct. Choose or drop it in the mfold panel, check the preview and add it as a new aptamer. For an unrelated file, start with Add and select its molecule type. The original prediction remains available under Workspace → Compare aptamers. Import works offline. The file name and imported structures are retained in project JSON.

The reader accepts one linear strand of 1–300 standard bases and multiple structures of the identical sequence, up to 5 MB per file. It validates backbone continuity, reciprocal partners and nested pairing. Extra stacking columns are ignored. It preserves file order and reads leading ENERGY, dG or ΔG assignments in CT headers as kcal/mol. Unlabelled energies remain unknown. No MFE ranking, probabilities, salt or temperature are inferred. Standard CT files do not establish which program generated them. Use this option for mfold results only.

Reference: Zuker M. (2003), [Mfold web server for nucleic acid folding and hybridization prediction](https://doi.org/10.1093/nar/gkg595). No mfold software is distributed.
