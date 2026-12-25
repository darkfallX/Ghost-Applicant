# Ghost Applicant

A student in Lagos earns a **4.72 CGPA out of 5.00**. The scholarship requires **3.50 or higher**, yet the application form caps input at **4.00**. Ghost Applicant reproduces the mismatch offline in the student's browser, sweeps every permitted grade, previews a repair, and exports reproducible proof plus a copyable HTML `<input>` patch for the scholarship team. *(Built for SLAY HACKS 2026 · all demo examples are fictional.)*

![The original field blocking the highlighted test value](docs/nigeria.png)

[Launch Live App](https://ghost-applicant.vercel.app/) · [Watch the Demo Video (YouTube)](https://youtu.be/6LcseM--s8s) · [Self-Hosted Video & Transcript](https://ghost-applicant.vercel.app/demo.html) · [After Fix](docs/repaired.png) · [Mobile View](docs/mobile.png) · [Adaption Eval Lab](training/ADAPTION.md)

## Try it (zero setup, 100% offline-capable)

Open [https://ghost-applicant.vercel.app/](https://ghost-applicant.vercel.app/) (or the [GitHub Pages backup](https://darkfallx.github.io/Ghost-Applicant/)). For a completely offline copy, download [the single HTML file](https://github.com/darkfallX/Ghost-Applicant/raw/refs/heads/main/docs/index.html) and open it directly—no account, server, or API key required.

```sh
npm ci
npm run build
npm run preview
```

1. Keep **Nigeria · CGPA example** selected and click **Run simulation** → **151 tested, 51 passed, 100 blocked** (including `4.72`).
2. Click **Preview fix** → all **151 pass** locally while original settings stay preserved (`Original` toggles back).
3. Click **Report** → inspect the `3.49` and `5.01` outside boundary guards, copy the **Suggested HTML field** (`<input type="number" min="3.50" max="5.00" step="0.01">`), copy the provider note, download the full test list, or **Save** locally.
4. Load **Ghana · GPA example** (`step="0.1"` blocking 45 of 51 grades) or **Age limit** (off-by-one `min="19"` blocking age `18`), or **Matching limits** (negative control).
5. Load **Adaption · Age history example** and click **Local AI** → see how our Adaption-hardened v3 classifier rejects the Gemma 4 historical trap (`0.653 → 0.034`) and isolates the real `18 to 26` rule.
6. Choose **Custom rule** to paste any multi-sentence or bulleted English notice, plus **Paste error or HTML** to import Chrome/Firefox's native min/max/`stepMismatch` errors (*"The two nearest valid values are 3.9 and 4."*) or partial `<input type="number">` tags (including `step="any"`).

## How the check works

```text
Published notice  →  Offline ML Classifier v3 (1,851 features)  →  Quoted rule + bounded parser
                                                                           ↓
Field settings    →  Detached <input type="number"> checkValidity()  ←  All permitted grades/ages
                                                                           ↓
                     Original vs Fix Preview · Boundary guards · HTML patch + Evidence export
```

- **Real browser validation, synthetic values:** "Applicant" refers to a synthetic test value, never a real person. The tool never crawls, modifies, or submits to a live portal.
- **Full-range math:** The grid shows up to 50 representative ghosts (always pinning your value, both endpoints, and every observed outcome), while the totals sweep every legal hundredth or whole year.

### Built-in fictional cases

| Fictional case | Original field | Local fix preview |
|---|---|---|
| **Nigeria · CGPA** (3.50–5.00) | `max="4.00"` blocks **100 of 151** allowed grades (`4.72` blocked) | All **151 pass**; `3.49` and `5.01` remain blocked |
| **Age limit** (18–30 inclusive) | `min="19"` blocks age `18` (**1 of 13** blocked) | All **13 pass**; `17` and `31` remain blocked |
| **Ghana · GPA** (3.50–4.00) | `step="0.1"` blocks **45 of 51** hundredths (`3.99` blocked) | All **51 pass** at `step="0.01"` |
| **Matching limits** (control) | `3.50–5.00`, `step="0.01"` (**0 of 151** blocked) | No fix needed; ignores historical average `4.80` |
| **Adaption · Age history** (18–26) | `max="21"` blocks **5 of 9** ages (`24` blocked) | All **9 pass**; ignores Gemma 4 historical sentence `18 to 21` |

## Offline ML model & Adaption adversarial hardening

The browser runs a lightweight **logistic regression classifier (`v3`)** trained on **737 synthetic English examples** (`1,851` binary 1–3 word n-gram features, `training/train.py`). Numeric literals normalize to a common `num` token so high grades never inflate requirement scores. Ambiguous rules, waivers, missing scales, and mismatched units are held for human review.

To harden the offline classifier without ever sending student data to a cloud API, we used **Adaption's Responses API (`adaption==0.21.0`) with `gemma-4-31b-it`** to generate two independent 24-sentence adversarial batches: a discovery set ([`training/adaption-sample.json`](training/adaption-sample.json)) and a harder second set ([`training/adaption-heldout.json`](training/adaption-heldout.json)). The second set was new to `v2`, which scored 19 of 24. Its misses then guided the general historical and restrictive templates added for `v3`. No Adaption sentence was copied into training, but `v3` was tuned after seeing those misses, so its 24 of 24 is a regression check and not an unseen-data score. Reproduce every row offline with `node training/compare.js`:

| Synthetic benchmark | v1 (`192e7a2`) | v2 (`bd94084`) | v3 (Current) |
|---|---:|---:|---:|
| Classifier dev set (`training/evaluate.js`) | 17 / 20 | 20 / 20 | **20 / 20** |
| End-to-end dev rules (`training/scenarios.json`) | 31 / 48 (8 unsafe) | 48 / 48 (0 unsafe) | **48 / 48 (0 unsafe)** |
| End-to-end challenge set (`training/challenge.json`) | 17 / 24 (3 unsafe) | 24 / 24 (0 unsafe) | **24 / 24 (0 unsafe)** |
| Adaption discovery batch (`adaption-sample.json`) | 23 / 24 | 23 / 24 | **24 / 24** |
| Adaption second batch (`adaption-heldout.json`), regression check | 19 / 24 | 19 / 24 | **24 / 24** |

See [training/ADAPTION.md](training/ADAPTION.md) for the full methodology, token usage, and SDK verification commands.

## Verification commands

```sh
npm test                        # 15 Node unit tests + 48-case safety benchmark
npm run evaluate                # Dev classifier + detailed scenario report
npm run evaluate:adaption       # Replay both Adaption Gemma 4 batches offline
node training/benchmark.js --challenge
node training/compare.js        # Reproduce v1 -> v2 -> v3 progression offline

# Optional: reproduce classifier weights (Python 3.11+ & scikit-learn)
python -m pip install -r training/requirements.txt
python training/train.py

# Optional: end-to-end offline Chrome check (1440px, 375px, reduced motion, 15 overflow widths)
python -m pip install playwright
npm run build
python tests/browser.py
```

## Limits and privacy

- Models one explicit English GPA minimum + declared scale, or one bounded whole-year age range, against one HTML5 numeric field. Never infers international grade conversions or decides award eligibility.
- Cannot inspect portal JavaScript, server-side rules, file uploads, or authentication.
- Zero analytics or network calls in the packaged app (`dist/index.html` / `docs/index.html`). Saved reports live solely in browser `localStorage` until deleted. Remove personal identifiers before sharing plain-text downloads.
- Five-point grading scale reference: [Nnamdi Azikiwe University academic regulations](https://unizik.edu.ng/wp-content/uploads/2023/09/GENERALAND-ACADEMICREGULATIONS.pdf#page=38). Decimal step behavior reference: [MDN HTML `step` attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/step).
- Built with AI coding assistance, an AI-generated campus illustration, and an AI voice in the demo video. Third-party licenses are in [THIRD-PARTY.txt](THIRD-PARTY.txt). See [DEMO.md](DEMO.md) for the video script and captions.
