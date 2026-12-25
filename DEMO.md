# Ghost Applicant walkthrough

[Watch the 3-minute walkthrough](https://ghost-applicant.vercel.app/demo.html) · [Download the MP4](https://ghost-applicant.vercel.app/demo.mp4) · [Captions](docs/demo.vtt)

Backup links on GitHub Pages · [Simulator](https://darkfallx.github.io/Ghost-Applicant/) · [Walkthrough](https://darkfallx.github.io/Ghost-Applicant/demo.html)

## Reproduce every demo beat

1. Open [the simulator](https://ghost-applicant.vercel.app/). Keep **Nigeria · CGPA example** selected (you can disconnect from Wi-Fi after load).
2. Click **Run simulation**. With a form cap of `4.00`, `4.72` is blocked (**151 tested, 51 passed, 100 blocked**).
3. Click **Preview fix**. All **151 pass**. Open **Report** to verify both outside guards (`3.49` and `5.01` still fail), copy the **Suggested HTML field** (`<input type="number" min="3.50" max="5.00" step="0.01">`), or download the full evidence bundle.
4. Select **Ghana · GPA example**. Click **Run simulation** (`step="0.1"` blocks 45 of 51 grades like `3.99`). Click **Paste error or HTML → Use sample** to see Chrome's real `stepMismatch` error (`"The two nearest valid values are 3.9 and 4."`) parsed directly, then preview the hundredths fix so all 51 pass.
5. Select **Adaption · Age history example** and click **Local AI**. Inspect how **Gemma 4 via Adaption** generated the historical trap (`"Previously, we saw ages from 18 to 21."`), how `v2` misread it at `0.653`, and how Adaption-hardened `v3` scores it at **`0.034`** while isolating the real `18 to 26` rule (`0.998`). Run the simulation (`5 of 9` ages blocked at `max="21"`) and preview the repair (`9 of 9` pass).

The walkthrough uses fictional scholarship examples and captures the real application running offline in Chrome. Narration is generated with neural TTS (`en-US-AriaNeural`) over an original synthesized score. If the network fails, open `docs/index.html` and `docs/demo.mp4` locally.

## Transcript (2 min 59 sec)

### 0:00 · Act 1: Amara's 4.72 blocked at 4.00

Amara earned a 4.72 out of 5.00 at her university in Nigeria. The scholarship notice sets a minimum CGPA of 3.50. She types 4.72 into the application form — and the browser blocks it. Too high. The field stops at 4.00. What number is she supposed to type?

### 0:24 · Act 2: How Ghost Applicant works offline

Ghost Applicant reproduces that mismatch locally — without touching the live portal. A small offline language classifier separates mandatory rules from background statistics. Then the browser checks every permitted grade on a detached number field, tests a fix, and builds reproducible proof.

### 0:45 · Act 3A: Nigeria 5.0 CGPA, Preview fix & HTML patch

Here is the live app running offline. We load the fictional Nigeria CGPA case and click Run simulation. Watch the ghosts. Each one is a synthetic test grade. Coral means the form rejected it. Across all 151 permitted grades from 3.50 to 5.00, 100 fail — including Amara's 4.72.

Now preview the fix. Updating the local maximum to 5.00 lets all 151 grades pass. Open the report. Both outside guards — 3.49 and 5.01 — still fail, and the coordinator gets the exact HTML input patch and message to verify.

### 1:33 · Act 3B: Ghana step bug & real Chrome error paste

Next, a subtler bug in Ghana. The maximum is 4.00, but the field steps in tenths, blocking 45 of 51 grades like 3.99. A real student can paste Chrome's exact validation error directly — Ghost Applicant infers the 0.1 step and previews the hundredths fix so all 51 pass.

### 1:56 · Act 3C: Adaption Gemma 4 adversarial red-teaming

How do we keep the classifier honest? We used Adaption's SDK with Gemma 4 to generate tricky historical distractors. This sentence — "Previously, we saw ages from 18 to 21" — fooled version 2 at 0.653. After hardening, version 3 scores it at 0.034 and isolates the real 18 to 26 rule. Run the simulation: a stale cap of 21 blocks five valid ages, and the local repair admits all nine.

### 2:30 · Act 4: Reproducible benchmark proof & privacy close

On a fresh 24-sentence held-out Gemma 4 benchmark from Adaption, accuracy jumped from 19 out of 24 in version 2 to 24 out of 24 in version 3 — with zero unsafe extractions across all 144 test cases. Every check runs offline in one HTML file, so student grades never leave the device. Try Ghost Applicant live at ghost-applicant.vercel.app.
