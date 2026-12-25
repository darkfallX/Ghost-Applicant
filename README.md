<div align="center">

<img src="docs/logo.svg" width="96" height="96" alt="Ghost Applicant logo" />

# Ghost Applicant

**Nobody rejected Amara. A text box did.**

An offline-first scholarship form checker that catches misconfigured grade and age limits in the browser, previews the exact fix, and arms students and coordinators with reproducible proof.

Built for **SLAY HACKS 2026** — *Build Bold. Think Beyond. Create with AI.*

<p>
  <img src="https://img.shields.io/badge/LOCAL_AI-1%2C851_FEATURES-00694b?style=for-the-badge" alt="Local AI: 1,851 features" />
  <img src="https://img.shields.io/badge/ADAPTION-GEMMA_4_RED--TEAMED-d99b1e?style=for-the-badge" alt="Adaption: Gemma 4 Red-Teamed" />
  <img src="https://img.shields.io/badge/HTML5-CHECKVALIDITY()-0f3026?style=for-the-badge" alt="HTML5 checkValidity()" />
  <img src="https://img.shields.io/badge/SINGLE_FILE-100%25_OFFLINE-15803d?style=for-the-badge" alt="Single File: 100% Offline" />
</p>

<p>
  <img src="https://img.shields.io/badge/REACT_19-VITE-2f6f5e?style=for-the-badge&logo=react&logoColor=white" alt="React 19 + Vite" />
  <img src="https://img.shields.io/badge/VERCEL-LIVE_DEMO-008457?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Live Demo" />
  <img src="https://img.shields.io/badge/BENCHMARKS-144%2F144_PASSING-16a34a?style=for-the-badge" alt="Benchmarks: 144/144 Passing" />
  <img src="https://img.shields.io/badge/LICENSE-MIT-334155?style=for-the-badge" alt="MIT License" />
</p>

<p>
  <a href="https://ghost-applicant.vercel.app/">Launch Live App</a> ·
  <a href="https://youtu.be/6LcseM--s8s">Watch the Demo (2:17)</a> ·
  <a href="https://github.com/darkfallX/Ghost-Applicant/raw/refs/heads/main/docs/index.html">Download Offline HTML</a> ·
  <a href="#how-it-works">How It Works</a> ·
  <a href="#verified-benchmarks">Benchmarks</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="training/ADAPTION.md">Adaption Lab</a>
</p>

</div>

---

![Ghost Applicant catching 100 blocked Nigerian 5.0 CGPA grades including 4.72](docs/nigeria.png)

## The Problem

A student in Lagos earns a **4.72 CGPA out of 5.00** (Nigeria's documented five-point grading scale, as in [Nnamdi Azikiwe University's academic regulations](https://unizik.edu.ng/wp-content/uploads/2023/09/GENERALAND-ACADEMICREGULATIONS.pdf#page=38)). The scholarship notice requires **3.50 or higher**. She types `4.72` into the portal — and the browser rejects it because a single HTML input stops at `max="4.00"`.

She cannot alter her transcript, so she closes the tab. The scholarship office never finds out she existed.

The same silent failure hits Ghanaian students on a 4.00 scale whenever a form uses `step="0.1"` ([MDN `step` attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/step)) and blocks `3.99`, or whenever an age limit is off by one year. Even real scholarship FAQs (such as the [Intuit Scholarship Program FAQ](https://learnmore.scholarsapply.org/wp-content/uploads/Intuit-Scholarship-Program-FAQ.pdf)) document hard `4.0` input caps on portals.

**Before a student applies, let a ghost apply first.**

---

## Product Tour

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/repaired.png" alt="Preview fix showing all 151 permitted grades passing" />
      <br />
      <strong>1-Click Fix Preview</strong> — 151 of 151 grades pass while outside boundary guards (<code>3.49</code> and <code>5.01</code>) stay blocked.
    </td>
    <td width="50%" align="center">
      <img src="docs/mobile.png" width="240" alt="Ghost Applicant running offline on a 375px phone" />
      <br />
      <strong>Offline Phone Ready</strong> — Zero internet, zero accounts, paginated 50-ghost grid built for 375px screens.
    </td>
  </tr>
</table>

### What Ghost Applicant Delivers

- **Full-range browser validation:** Builds a detached HTML5 `<input type="number">` locally and runs the browser's real `checkValidity()` engine across every permitted hundredth or whole year (all 151 grades from `3.50` to `5.00`), pinning your value and every outcome on a 50-ghost grid.
- **1-click repair preview & boundary guards:** Tests the proposed field limits locally without modifying any live portal and confirms values just outside the published range (`3.49` and `5.01`) are still rejected.
- **Actionable coordinator handoff:** Generates a copy-ready **Suggested HTML field** (`<input type="number" min="3.50" max="5.00" step="0.01">`), a ready-to-send provider message, and a downloadable plain-text test evidence file.
- **Real-world notice & browser error import:** Parses multi-sentence and bulleted notices, `3.50+` notation, Chrome/Firefox native validation errors (including `stepMismatch` messages like *"The two nearest valid values are 3.9 and 4."*), and partial HTML `<input type="number">` tags (including `step="any"`).
- **100% on-device & offline:** Runs in **0 ms** from a single bundled HTML file ([live on Vercel](https://ghost-applicant.vercel.app/), [GitHub Pages mirror](https://darkfallx.github.io/Ghost-Applicant/), or offline download). Zero API keys, zero accounts, zero student grades sent to any server.

### Built-In Scenarios *(fictional scholarship cases)*

| Scenario | Misconfigured Field | Original Sweep | Fix Preview |
|---|---|---|---|
| **Nigeria · CGPA** (`3.50–5.00`) | `max="4.00"` | **100 of 151 blocked** (`4.72` blocked) | **151 / 151 pass** · `3.49` & `5.01` blocked |
| **Ghana · GPA** (`3.50–4.00`) | `step="0.1"` | **45 of 51 blocked** (`3.99` blocked) | **51 / 51 pass** at `step="0.01"` |
| **Age limit** (`18–30`) | `min="19"` | **1 of 13 blocked** (`18` blocked) | **13 / 13 pass** · `17` & `31` blocked |
| **Adaption · Age history** (`18–26`) | `max="21"` | **5 of 9 blocked** (`24` blocked) | **9 / 9 pass** · ignores Gemma 4 historical trap |
| **Matching limits** (`3.50–5.00`) | Correct settings | **0 of 151 blocked** | Ignores historical average `4.80` |

---

## How It Works

```text
Published notice  →  Offline ML Classifier v3 (1,851 features)  →  Quoted rule + bounded parser
                                                                           ↓
Field settings    →  Detached <input type="number"> checkValidity()  ←  All permitted grades/ages
                                                                           ↓
                     Original vs Fix Preview · Boundary guards · HTML patch + Evidence export
```

1. **Offline Clause Classifier (`src/clause-model.json`, v3):** A scikit-learn logistic regression model trained on **737 English examples** with **1,851 binary 1–3 word n-gram features** (`training/train.py`). Numeric literals normalize to a shared `num` token so a higher GPA never biases classification. It cleanly separates mandatory entry rules from historical cohort averages and preferences.
2. **Neuro-Symbolic Bounds & Uncertainty Gate (`src/engine.js`, `src/bounds.js`):** Verifies declared grade scales, unit compatibility, and strict vs. inclusive endpoints using exact integer hundredths. When a notice contains waivers, exceptions, or missing scales, Ghost Applicant pauses cleanly for human review instead of hallucinating numbers, and surfaces the exact quote, ignored background, and confidence score in the **Local AI** inspector.
3. **Native Browser Sweep (`src/engine.js`):** Evaluates every single synthetic test value against a detached `<input type="number">` using `checkValidity()` — giving students and administrators 100% deterministic browser proof.

---

## Verified Benchmarks

To harden the offline model without ever sending student data to a cloud API, we used **Adaption's Responses API (`adaption==0.21.0`) with `gemma-4-31b-it`** to generate two independent 24-sentence adversarial batches ([`training/adaption-sample.json`](training/adaption-sample.json) and [`training/adaption-heldout.json`](training/adaption-heldout.json)).

Adaption exposed 6 real failure cases in `v2` — including scoring *"Previously, we saw ages from 18 to 21."* at `0.653` and dropping to `19 / 24` on the harder second batch. Those misses guided general temporal/historical and restrictive templates in `training/train.py` (no Adaption sentence was copied into training; `v3`'s `24 / 24` on batch two serves as a regression check). Reproduce the entire **`v1 → v2 → v3`** progression offline in one command with `node training/compare.js`:

| Benchmark Suite | v1 (`192e7a2`) | v2 (`bd94084`) | v3 (Current) |
|---|---:|---:|---:|
| Classifier dev set (`training/evaluate.js`) | 17 / 20 | 20 / 20 | **20 / 20** |
| End-to-end dev rules (`training/scenarios.json`) | 31 / 48 (8 unsafe) | 48 / 48 (0 unsafe) | **48 / 48 (0 unsafe)** |
| End-to-end challenge set (`training/challenge.json`) | 17 / 24 (3 unsafe) | 24 / 24 (0 unsafe) | **24 / 24 (0 unsafe)** |
| Adaption discovery batch (`adaption-sample.json`) | 23 / 24 | 23 / 24 | **24 / 24** |
| Adaption second batch (`adaption-heldout.json`), regression check | 19 / 24 | 19 / 24 | **24 / 24** |

Full methodology, token usage, and SDK fixture tests live in [training/ADAPTION.md](training/ADAPTION.md).

---

## Quick Start

Requires Node 22.12+ and npm.

```sh
npm ci
npm run build
npm run preview
```

### Run the Full Verification Suite

```sh
npm test                        # 15 unit tests + 48-case safety benchmark
npm run evaluate                # Classifier dev check + scenario report
npm run evaluate:adaption       # Replay both Adaption Gemma 4 batches offline
node training/benchmark.js --challenge
node training/compare.js        # Reproduce v1 -> v2 -> v3 offline

# Optional: retrain classifier weights (Python 3.11+ & scikit-learn)
python -m pip install -r training/requirements.txt
python training/train.py

# Optional: end-to-end offline Chrome QA (1440px, 375px, reduced motion, 15 widths)
python -m pip install playwright
npm run build
python tests/browser.py
```

---

## License

MIT License — see [LICENSE](LICENSE) and [THIRD-PARTY.txt](THIRD-PARTY.txt).

Demo video & transcript: [YouTube (2:17)](https://youtu.be/6LcseM--s8s) · [Self-hosted player](https://ghost-applicant.vercel.app/demo.html) · [DEMO.md](DEMO.md)
