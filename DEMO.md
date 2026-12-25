# Ghost Applicant walkthrough

[Watch on YouTube](https://youtu.be/6LcseM--s8s) · [Self-hosted player](https://ghost-applicant.vercel.app/demo.html) · [Download the MP4](https://ghost-applicant.vercel.app/demo.mp4) · [Captions](docs/demo.vtt)

Backup links on GitHub Pages · [Simulator](https://darkfallx.github.io/Ghost-Applicant/) · [Walkthrough](https://darkfallx.github.io/Ghost-Applicant/demo.html)

## Reproduce every demo beat

1. Open [the simulator](https://ghost-applicant.vercel.app/). Keep **Nigeria · CGPA example** selected (you can disconnect from Wi-Fi after load).
2. Click **Run simulation**. With a form cap of `4.00`, `4.72` is blocked (**151 tested, 51 passed, 100 blocked**).
3. Click **Preview fix**. All **151 pass**. Open **Report** to verify both outside guards (`3.49` and `5.01` still fail), copy the **Suggested HTML field** (`<input type="number" min="3.50" max="5.00" step="0.01">`), or download the full evidence bundle.
4. Select **Ghana · GPA example**. Click **Run simulation** (`step="0.1"` blocks 45 of 51 grades like `3.99`). Click **Paste error or HTML → Use sample** to see Chrome's real `stepMismatch` error (`"The two nearest valid values are 3.9 and 4."`) parsed directly, then preview the hundredths fix so all 51 pass.
5. Select **Adaption · Age history example** and click **Local AI**. Inspect how **Gemma 4 via Adaption** generated the historical trap (`"Previously, we saw ages from 18 to 21."`), how `v2` misread it at `0.653`, and how Adaption-hardened `v3` scores it at **`0.034`** while isolating the real `18 to 26` rule (`0.998`). Run the simulation (`5 of 9` ages blocked at `max="21"`) and preview the repair (`9 of 9` pass).

The video uses fictional scholarship examples and films the real application running offline in Chrome. Narration is an AI voice (`en-US-AvaMultilingualNeural`) over original synthesized music. The 4.0 limit is quoted from the [Intuit Scholarship Program FAQ](https://learnmore.scholarsapply.org/wp-content/uploads/Intuit-Scholarship-Program-FAQ.pdf), where the cap is deliberate and covers weighted U.S. GPAs. If the network fails, open `docs/index.html` and `docs/demo.mp4` locally.

## Transcript (2 min 17 sec)

### 0:00 · Amara’s 4.72 is blocked

Amara’s grade is 4.72 out of 5. The scholarship asks for 3.50. She’s well above it. But the form says no. Nobody rejected Amara. A text box did. She can’t change her grade, so she closes the tab. And the scholarship team never finds out. The form that blocked her never told them she was there.

### 0:26 · A real 4.0 limit

Amara is fictional. The limit isn’t. One real scholarship’s FAQ tells students above 4.0 to enter 4.0. It’s the highest number the portal will take. So before a student applies, let a ghost apply first. This is Ghost Applicant.

### 0:44 · The app finds 100 blocked grades

Here’s Amara’s scholarship, in the real app. The published rule, and the form’s own limits. Press Run. Each ghost is a grade the rules allow. Green gets through. Red gets blocked. 151 grades should work. 100 of them don’t. And there’s Amara.

### 1:05 · Preview the fix, leave with proof

Now, preview the fix. One number changes. 4 becomes 5. Every permitted grade gets through. And Amara leaves with proof. The one-line fix, and a message ready to send.

### 1:20 · AI that separates rules from history

But real rules are messy. In this notice, one sentence is history. One is the rule. A small AI model, running right in the browser, tells them apart. We tried hard to fool it. Using Adaption, we had Gemma 4 write 48 test sentences. Our old model got 6 wrong. We studied those six, and retrained. Now it gets all 48. And when a rule is unclear, it won’t guess. It asks for a human.

### 1:50 · Offline on a phone

It runs on a phone, with the internet off. And it catches quieter mistakes, too. This form only takes one decimal place, so 3.99 gets blocked.

### 2:01 · Let a ghost apply first

One wrong number in a form can turn away 100 right ones. Catch it before a student does. Ghost Applicant. Let a ghost apply first.
