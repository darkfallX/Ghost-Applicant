# Ghost Applicant

> **Built for SLAY HACKS 2026** (*Build Bold. Think Beyond. Create with AI.*)
> **Tags:** `AI / Machine Learning` · `Education` · `NLP` · `Responsible AI` · `Offline-First` · `AdaptionLabs` · `Gemma 4` · `React` · `Vite`

## 1. Project Name and Overview

**Ghost Applicant** — *Nobody rejected Amara. A text box did.*

Amara earned a **4.72 out of 5.00**. The scholarship requires **3.50**, yet the application form stops at **4.00**. Ghost Applicant catches that mismatch offline in the student's own browser, tests every permitted grade with the browser's native validation engine, previews the exact repair, and exports reproducible proof plus a copyable HTML `<input>` patch for the scholarship team.

## 2. Problem and Solution

### The problem
Across Nigeria and other regions where universities grade on a **5.00 CGPA scale** (documented in [Nnamdi Azikiwe University's academic regulations](https://unizik.edu.ng/wp-content/uploads/2023/09/GENERALAND-ACADEMICREGULATIONS.pdf#page=38)), a single misconfigured numeric input on an application portal (`max="4.00"`, or `step="0.1"` when grades use hundredths like `3.99` on Ghana's 4.00 scale) silently locks out high-achieving, eligible students right at submission time. Even real scholarship FAQs — like the [Intuit Scholarship Program FAQ](https://learnmore.scholarsapply.org/wp-content/uploads/Intuit-Scholarship-Program-FAQ.pdf) — document hard `4.0` portal input caps.

When a form blocks `4.72`, the student closes the tab and the scholarship team never knows they were there. **Before a student applies, let a ghost apply first.**

### Intended users & how Ghost Applicant solves it
- **Students** paste any scholarship notice (including multi-sentence or bulleted eligibility blocks) plus the form's settings — or paste Chrome/Firefox's exact validation error (including `stepMismatch` messages like `"The two nearest valid values are 3.9 and 4."`) or a partial HTML `<input type="number">` tag. In one click, Ghost Applicant sweeps every permitted value and generates a ready-to-send provider note and downloadable evidence bundle without uploading transcripts or touching the live portal.
- **Scholarship coordinators & portal engineers** run Ghost Applicant before launch, preview the local repair, confirm outside boundary guards (`3.49` and `5.01`) remain rejected, and copy the exact `<input type="number" min="3.50" max="5.00" step="0.01">` patch.

## 3. AI Implementation & Responsible Architecture

### Why edge-first neuro-symbolic AI beats a cloud LLM wrapper here
Running a cloud LLM against student scholarship inputs leaks private grades to external servers, fails offline on low-bandwidth connections, and risks hallucinating numeric bounds. Ghost Applicant combines **three deterministic, zero-latency layers** inside a single offline HTML file:

1. **Offline ML Clause Classifier (`src/clause-model.json`, v3):** A scikit-learn logistic regression model trained on **737 English examples** with **1,851 binary 1–3 word n-gram features** (`training/train.py`). Numeric literals map to a common `num` token so higher grades never bias classification. It isolates binding rules (*"Applicants must have a minimum CGPA of 3.50"*) from historical averages and preferences (*"Last year's average CGPA was 4.80"*).
2. **Deterministic Bounded Parser & Uncertainty Gate (`src/engine.js`, `src/bounds.js`):** Verifies explicit grade scales, unit compatibility, and strict vs. inclusive endpoints in exact integer hundredths. When wording is ambiguous, conditional, or missing a scale, it pauses for human review instead of guessing — and exposes the exact quote, ignored background, and score against the `0.55` threshold in the **Local AI** modal.
3. **Browser Constraint Validation Engine (`HTMLInputElement.checkValidity()`):** Constructs a detached local `<input type="number">` and sweeps every permitted hundredth or whole year across the published range (e.g., all 151 grades from `3.50` to `5.00`), replays the proposed repair, and verifies both outside boundary guards (`3.49` and `5.01`).

### Load-bearing AdaptionLabs integration (`gemma-4-31b-it`, SDK `0.21.0`)
We used **Adaption's Responses API** with **`gemma-4-31b-it`** (`training/adaption_lab.py`) as an offline adversarial red-teaming engine across two independent 24-sentence batches — keeping student inference 100% private and offline:
1. **Discovery batch (`training/adaption-sample.json`, 24 sentences, 786 tokens):** Exposed a false positive on row 22 (*"Previously, we saw ages from 18 to 21."*), which fooled `v2` at **`0.653`** (> `0.55`).
2. **Harder second batch, new to `v2` (`training/adaption-heldout.json`, 24 sentences, 951 tokens):** Showed `v2` dropped to **`19 / 24`** on historical-cohort traps and restrictive age limits.
3. **Hardening (`v2 → v3`):** Those 6 misses guided general temporal/historical and restrictive templates in `training/train.py` (no Adaption sentence was copied into training; `v3`'s `24 / 24` on batch two serves as a regression check). Reproduce the entire progression offline with `node training/compare.js`:

| Synthetic benchmark | v1 (`192e7a2`) | v2 (`bd94084`) | v3 (Current) |
|---|---:|---:|---:|
| Classifier dev set (`training/evaluate.js`) | 17 / 20 | 20 / 20 | **20 / 20** |
| End-to-end dev rules (`training/scenarios.json`) | 31 / 48 (8 unsafe) | 48 / 48 (0 unsafe) | **48 / 48 (0 unsafe)** |
| End-to-end challenge set (`training/challenge.json`) | 17 / 24 (3 unsafe) | 24 / 24 (0 unsafe) | **24 / 24 (0 unsafe)** |
| Adaption discovery batch (`adaption-sample.json`) | 23 / 24 | 23 / 24 | **24 / 24** |
| Adaption second batch (`adaption-heldout.json`), regression check | 19 / 24 | 19 / 24 | **24 / 24** |

Row 22 dropped from **`0.653`** (`v2`) to **`0.034`** (`v3`) directly in the classifier, with **144 / 144** combined checks passing and **0 unsafe extractions**.

### Built-in Responsible AI Superpowers
- **Zero-cloud privacy:** 100% on-device inference and storage; works completely offline on laptops and phones.
- **Zero portal interference:** Never scrapes, modifies, or submits to live scholarship portals.
- **Zero hallucinated conversions:** Preserves declared grading scales intact and pauses on ambiguous clauses for human review.

## 4. Working Demo

- **Live app (zero setup, no account or API key):** [https://ghost-applicant.vercel.app/](https://ghost-applicant.vercel.app/)
- **Backup mirror (GitHub Pages):** [https://darkfallx.github.io/Ghost-Applicant/](https://darkfallx.github.io/Ghost-Applicant/)
- **Single-file offline HTML download:** [docs/index.html](https://github.com/darkfallX/Ghost-Applicant/raw/refs/heads/main/docs/index.html)

### 30-second judge walkthrough
1. Open the app (**Nigeria · CGPA example**, `4.72` preloaded) and click **Run simulation** → **151 Tested, 51 Passed, 100 Blocked** (`4.72 blocked`).
2. Click **Preview fix** → all **151 pass** (`0 Blocked`). Click **Report** to inspect the `3.49` and `5.01` boundary guards, copy `<input type="number" min="3.50" max="5.00" step="0.01">`, and download the evidence file.
3. Switch to **Ghana · GPA example** (`step="0.1"` blocking 45/51 grades) and try **Paste error or HTML → Use sample** to see Chrome's real `stepMismatch` error parsed live.
4. Switch to **Adaption · Age history example** and click **Local AI** to inspect the Gemma 4 trap (`0.653 → 0.034`), then run and preview the repair (`5 of 9` ages unblocked).

## 5. Screenshots

- Desktop simulation (`1440px`, 100 of 151 blocked): [docs/nigeria.png](https://github.com/darkfallX/Ghost-Applicant/blob/main/docs/nigeria.png)
- After local fix preview (`1440px`, 151 of 151 passed): [docs/repaired.png](https://github.com/darkfallX/Ghost-Applicant/blob/main/docs/repaired.png)
- Phone layout (`375px`, offline responsive grid): [docs/mobile.png](https://github.com/darkfallX/Ghost-Applicant/blob/main/docs/mobile.png)

## 6. Source Code & Verification

- **Public GitHub repository:** [https://github.com/darkfallX/Ghost-Applicant](https://github.com/darkfallX/Ghost-Applicant)
- **Reproduce locally (Node 22.12+):**
  ```sh
  npm ci
  npm test                   # 15 unit tests + 48-case safety benchmark
  npm run evaluate           # Dev classifier + scenario details
  npm run evaluate:adaption  # Replay both Adaption Gemma 4 batches offline
  node training/compare.js   # Reproduce v1 -> v2 -> v3 progression offline
  npm run build              # Single-file offline HTML bundle
  ```

## 7. Project Demonstration Video

- **Watch on YouTube (2 min 17 sec, 1080p with English captions):** [https://youtu.be/6LcseM--s8s](https://youtu.be/6LcseM--s8s)
- **Self-hosted player & transcript backup:** [https://ghost-applicant.vercel.app/demo.html](https://ghost-applicant.vercel.app/demo.html) · [Direct MP4](https://ghost-applicant.vercel.app/demo.mp4)

## Built with

React 19, JavaScript, Vite (`vite-plugin-singlefile`), Python, scikit-learn, Adaption SDK (`gemma-4-31b-it`), HTML5 Constraint Validation API, Playwright, Vercel, GitHub Pages.

## Credits & Disclosure

Solo project by [darkfallX](https://github.com/darkfallX). Built with AI coding assistance, an AI-generated Lagos campus illustration, and an AI voice in the demo video. All demo examples use fictional students and synthetic test values.
