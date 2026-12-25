# Ghost Applicant

> Built for **SLAY HACKS 2026** (*Build Bold. Think Beyond. Create with AI.*) — Education, NLP & Responsible Offline AI.

## 1. Project Name and Overview

**Ghost Applicant** is an offline-first, neuro-symbolic scholarship form checker.

**Elevator pitch:** Amara earned a **4.72 out of 5.00**. The scholarship requires **3.50**, yet the portal stops at **4.00**. Ghost Applicant detects the mismatch on the student's own device, sweeps every permitted grade using the browser's real validation engine, previews the fix, and exports reproducible proof and an HTML patch for the scholarship team.

## 2. Problem and Solution

### The problem
Across Nigeria and other countries where universities grade on a **5.00 CGPA scale** (documented in [Nnamdi Azikiwe University's academic regulations](https://unizik.edu.ng/wp-content/uploads/2023/09/GENERALAND-ACADEMICREGULATIONS.pdf#page=38)), a single misconfigured numeric input on an application portal (`max="4.00"`, or `step="0.1"` when grades use hundredths like `3.99` on Ghana's 4.00 scale) silently blocks high-achieving, eligible students at submission time.

When a portal rejects `4.72` with *"Value must be less than or equal to 4"*, the student faces an impossible choice: falsify their transcript, give up, or send a vague support email that administrators cannot reproduce.

### Intended users & how Ghost Applicant solves it
- **Students** paste a scholarship notice (even a full multi-sentence eligibility block) plus the form's settings—or paste Chrome/Firefox's exact validation error (including `"The two nearest valid values are 3.9 and 4."`) or a partial HTML `<input type="number">` tag. In one click, they see every blocked grade across the entire permitted range and get a copy-ready message and plain-text evidence bundle—without uploading transcripts or touching the live portal.
- **Scholarship coordinators & developers** use Ghost Applicant as a pre-launch preflight check. They preview the proposed fix locally, verify that outside boundary guards (`3.49` and `5.01`) remain rejected, and copy the exact suggested `<input type="number" min="3.50" max="5.00" step="0.01">` patch.

All named students, notices, and misconfigured forms in the built-in examples are explicitly fictional; no claim is made about any real university's portal.

## 3. AI Implementation & Responsible Use

### Why an edge-first neuro-symbolic architecture (not a cloud LLM wrapper)
Calling a cloud LLM to parse student scholarship inputs creates three failures for African students: it exposes private grades to external servers, fails offline or on low-bandwidth connections, and risks hallucinating numeric bounds.

Ghost Applicant pairs **three distinct layers** that run in **0 ms entirely on-device** inside a single offline HTML file:
1. **Offline ML Clause Classifier (`src/clause-model.json`, v3):** A scikit-learn logistic regression model trained on **737 synthetic English examples** with **1,851 binary 1–3 word n-gram features** (`training/train.py`). Numeric literals map to a common `num` token so high grades never bias classification. It separates binding requirements (*"Applicants must have a minimum CGPA of 3.50"*) from historical averages and preferences (*"Last year's average CGPA was 4.80"*).
2. **Deterministic Bounded Parser & Uncertainty Gate (`src/engine.js`, `src/bounds.js`):** Verifies explicit grade scales, unit compatibility, and strict vs. inclusive endpoints using integer hundredths (no float drift). Any conditional waiver, exception, missing scale, or ambiguous wording is **held for human review** instead of guessing. The **Local AI** modal exposes the exact quoted sentence, excluded background, and model score against the `0.55` threshold.
3. **Browser Constraint Validation Sweep (`HTMLInputElement.checkValidity()`):** Builds a detached local `<input type="number">` and tests every single hundredth or whole year across the permitted range (e.g., all 151 grades from `3.50` to `5.00`), replays the proposed repair, and checks both outside boundary guards (`3.49` and `5.01`).

### Load-bearing AdaptionLabs integration (`gemma-4-31b-it`, SDK `0.21.0`)
A small local classifier can look spotless on author-written tests while failing on unseen phrasing. We used **Adaption's Responses API** with **`gemma-4-31b-it`** (`training/adaption_lab.py`) as an offline adversarial red-teaming engine across two independent batches—strictly keeping student data off-cloud:
1. **Discovery batch (`training/adaption-sample.json`, 24 sentences, 786 tokens):** Exposed a false positive on row 22 (*"Previously, we saw ages from 18 to 21."*), which fooled our `v2` classifier at **`0.653`** (> `0.55`).
2. **Harder second batch, new to `v2` (`training/adaption-heldout.json`, 24 harder sentences, 951 tokens):** Showed that `v2` dropped to **`19 / 24`** on historical-cohort traps (scoring *"Recent awardees generally maintained a CGPA above 4.5 on a 5.0 scale"* at `0.977` and *"Historically, those with a CGPA of 3.3 on a 4.0 scale have been shortlisted"* at `0.887`) and restrictive age limits (`0.189`, `0.195`).
3. **Hardening (`v2 → v3`):** Those misses guided the fix. Without copying any Adaption sentence into `training/train.py`, we added general temporal/historical subject-and-prefix templates and restrictive eligibility phrasings, retraining `v3`. Because `v3` was tuned after seeing the misses, its `24 / 24` is a regression check and not an unseen-data score. Every judge can reproduce the exact progression offline with `node training/compare.js`:

| Synthetic benchmark | v1 (`192e7a2`) | v2 (`bd94084`) | v3 (Current) |
|---|---:|---:|---:|
| Classifier dev set (`training/evaluate.js`) | 17 / 20 | 20 / 20 | **20 / 20** |
| End-to-end dev rules (`training/scenarios.json`) | 31 / 48 (8 unsafe) | 48 / 48 (0 unsafe) | **48 / 48 (0 unsafe)** |
| End-to-end challenge set (`training/challenge.json`) | 17 / 24 (3 unsafe) | 24 / 24 (0 unsafe) | **24 / 24 (0 unsafe)** |
| Adaption discovery batch (`adaption-sample.json`) | 23 / 24 | 23 / 24 | **24 / 24** |
| Adaption second batch (`adaption-heldout.json`), regression check | 19 / 24 | 19 / 24 | **24 / 24** |

Row 22 dropped from **`0.653`** (`v2`) to **`0.034`** (`v3`) directly in the classifier, and all **144 / 144** combined synthetic checks pass with **0 unsafe extractions**. (These synthetic sets verify controlled robustness and do not establish accuracy on arbitrary real notices.)

### Responsible AI boundaries
- Never crawls, modifies, or submits to any live scholarship portal.
- Never converts international grading scales or decides award eligibility—only the provider can.
- Works 100% offline after initial page load; grades and saved reports stay in the user's browser until explicitly deleted.

## 4. Working Demo

- **Live app (no login or API key needed):** [https://ghost-applicant.vercel.app/](https://ghost-applicant.vercel.app/)
- **Backup mirror (GitHub Pages):** [https://darkfallx.github.io/Ghost-Applicant/](https://darkfallx.github.io/Ghost-Applicant/)
- **Offline single HTML file:** Download [docs/index.html](https://github.com/darkfallX/Ghost-Applicant/raw/refs/heads/main/docs/index.html) and open directly in any browser with Wi-Fi turned off.

### 30-second judge walkthrough
1. Open the app (**Nigeria · CGPA example** is preloaded with `4.72`) and click **Run simulation** → **151 Tested, 51 Passed, 100 Blocked** (`4.72 blocked`).
2. Click **Preview fix** → all **151 pass** (`0 Blocked`). Click **Report** to inspect the `3.49` and `5.01` boundary guards, copy the suggested `<input type="number" ...>` HTML fix, and download the full evidence file.
3. Switch to **Ghana · GPA example** (`step="0.1"` blocking 45/51 grades) and try **Paste error or HTML → Use sample** to see Chrome's real `stepMismatch` error parsed live.
4. Switch to **Adaption · Age history example** and click **Local AI** to inspect the Gemma 4 adversarial trap (`0.653 → 0.034`), then run and preview the repair (5 of 9 ages unblocked).

## 5. Screenshots

- Desktop simulation (`1440px`, 100 of 151 blocked): [docs/nigeria.png](https://github.com/darkfallX/Ghost-Applicant/blob/main/docs/nigeria.png)
- After local fix preview (`1440px`, 151 of 151 passed): [docs/repaired.png](https://github.com/darkfallX/Ghost-Applicant/blob/main/docs/repaired.png)
- Phone layout (`375px`, responsive paginated grid): [docs/mobile.png](https://github.com/darkfallX/Ghost-Applicant/blob/main/docs/mobile.png)

## 6. Source Code & Verification

- **Public GitHub repository:** [https://github.com/darkfallX/Ghost-Applicant](https://github.com/darkfallX/Ghost-Applicant)
- **Verify locally (Node 22.12+):**
  ```sh
  npm ci
  npm test                   # 15 unit tests + 48-case safety benchmark
  npm run evaluate           # Dev classifier + scenario details
  npm run evaluate:adaption  # Replay both Adaption Gemma 4 batches offline
  node training/compare.js   # Reproduce v1 -> v2 -> v3 progression offline
  npm run build              # Single-file offline HTML bundle
  ```

## 7. Project Demonstration Video

- **2 min 17 sec narrated 1080p demo video (with English captions & transcript):** [https://ghost-applicant.vercel.app/demo.html](https://ghost-applicant.vercel.app/demo.html) · [Direct MP4](https://ghost-applicant.vercel.app/demo.mp4)
- *(Upload `docs/demo.mp4` + `docs/demo.vtt` to YouTube Public/Unlisted and paste the YouTube URL into Devpost's official Video field before submitting.)*

## Built with

React 19, JavaScript, Vite (`vite-plugin-singlefile`), Python, scikit-learn, Adaption SDK (`gemma-4-31b-it`), HTML5 Constraint Validation API, Playwright, Vercel, GitHub Pages.

## Credits & Disclosure

Solo project by [darkfallX](https://github.com/darkfallX). Built with AI coding assistance, an AI-generated Lagos campus illustration, and an AI voice in the demo video. The video captures the real running application offline; all examples and counts describe synthetic test values, never counts of real students.
