# Ghost Applicant walkthrough

[Watch the public video](https://ghost-applicant.vercel.app/demo.html) · [Download the MP4](https://ghost-applicant.vercel.app/demo.mp4) · [Captions](docs/demo.vtt)

Backup links on GitHub Pages · [Simulator](https://darkfallx.github.io/Ghost-Applicant/) · [Walkthrough](https://darkfallx.github.io/Ghost-Applicant/demo.html)

## Reproduce the result

1. Open [the simulator](https://ghost-applicant.vercel.app/). Keep **Nigeria · CGPA**. After the page loads, you can disconnect from the network.
2. Select **Run simulation**. With a cap of 4.00, the field rejects 4.72. Check 151 tested, 51 passed, 100 blocked. Select the highlighted ghost or the arrow beside the explanation.
3. Select **Preview fix**. All 151 now pass. Open **Report** to check both outside values and download the evidence.
4. Select **Matching limits** and open **Local AI**. The minimum is 3.50 even though the historical average is 4.80. Add “unless exempt” to the minimum and confirm that the checker pauses.
5. Select **Ghana · GPA**. The incorrect increment blocks 45 of 51 grades. Replay with hundredths to repair the field.

The demo uses fictional inputs and a screen recording of the application running offline in Chrome. Narration is AI-generated. If the network fails, open `docs/index.html` and `docs/demo.mp4` locally. No sign-in is needed.

## Additional live example

The **Adaption · Age history** example was added after recording. Select it and open **Local AI**. The first sentence scored above the local requirement threshold, but the word “Previously” signals historical data. The second sentence sets an age range of 18–26. Run the simulation to see age 24 blocked by a maximum of 21. Preview the fix to admit all nine ages. The two sentences came from a real [Adaption evaluation](training/ADAPTION.md), and replay needs no login.

## Narration

### 0:00 · Amara’s grade

Amara earned 4.72 out of 5. So why does a scholarship form tell her that her grade is too high? In this fictional example from Nigeria, the notice sets a minimum of 3.50. But the form stops at 4.

### 0:20 · Simulating the field

Ghost Applicant lets Amara reproduce the problem without submitting an application. Watch the ghosts. Each one represents a test value. Red means the field rejected it. Select Amara’s grade. There’s the error. It exceeds the form’s maximum.

### 0:40 · Counting every grade

The screen shows 50 examples. Behind them, the browser checks every hundredth on the published scale. 100 of the 151 permitted grades fail.

### 0:53 · Testing the repair

Now preview the fix. Change the maximum to 5 and run the same checks again. All the permitted grades pass, including Amara’s.

### 1:04 · Evidence for the provider

And look inside the report. 3.49 and 5.01 still fail. She can send the provider a reproducible test without sending a transcript.

### 1:18 · Reading a rule

How does it know which numbers matter? Look at this second notice. Last year’s average is higher than the minimum. A small language classifier separates the two. You can inspect the sentence it chose and check the range yourself.

### 1:35 · Checking exceptions

Add an exception and the checker pauses for human review.

### 1:41 · A second example in Ghana

Here’s a subtler bug in Ghana. The maximum is right, but the field only accepts tenths. So a grade of 3.99 gets blocked. Allow hundredths and it passes.

### 1:55 · Privacy and next steps

All of this runs on the device. Grades stay private and the real portal stays untouched. Ghost Applicant gives students evidence and gives providers a way to test the fix.
