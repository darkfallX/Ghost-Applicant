# Ghost Applicant

## Elevator pitch

Amara earned 4.72 out of 5. The form stops at 4. Ghost Applicant shows which grades get blocked, tests a fix and gives students evidence to share.

## Inspiration

Imagine applying for a scholarship from Lagos. Your university uses a five-point scale, and the notice asks for at least 3.50. You enter the 4.72 on your transcript. The form says the maximum is 4.00.

What number are you supposed to type?

I built Ghost Applicant so a student can show the scholarship office exactly what went wrong while keeping the grade on their transcript intact. Amara and the example forms are fictional. Five-point grading is real, as documented in [Nnamdi Azikiwe University's academic regulations](https://unizik.edu.ng/wp-content/uploads/2023/09/GENERALAND-ACADEMICREGULATIONS.pdf#page=38). The demo makes no claim about that university’s application systems.

## What it does

Paste one scholarship requirement and enter the number field’s minimum, maximum and increment. You can also paste a simple browser error or an HTML number input. Check the quoted rule, then run the simulation.

Each ghost stands for a test value. In the Nigeria example, the browser checks all 151 grades from 3.50 through 5.00. The field blocks **100**, including 4.72. Preview a maximum of 5.00 and every permitted grade passes. Two checks just outside the range, 3.49 and 5.01, still fail.

A student can copy a message to the provider. A coordinator can download every test case and reproduce the problem before opening applications. The Ghana example catches a different mistake. A field with the right maximum still blocks 3.99 because it advances in tenths.

## How I built it

I trained a small logistic regression classifier in Python with scikit-learn on 622 synthetic English examples. It runs locally in JavaScript. It learns how words occur together so that phrases such as “last year’s average” and “at least” can play different roles. The interface shows the chosen sentence, the model score and excluded background text.

A separate parser reads the scale and comparison signs, using integer hundredths for grades and whole years for ages. The app builds a detached HTML number input and asks the browser to check each permitted value. It repeats the tests against a proposed repair. The React interface, model, fonts and artwork fit in a single offline HTML file.

### What Adaption caught

I used Adaption’s Responses API to ask Gemma 4 for [24 fictional scholarship sentences](https://github.com/darkfallX/Ghost-Applicant/blob/main/training/adaption-sample.json). The local model agreed with 23 of its 24 proposed labels. The disagreement was the most useful result. “Previously, we saw ages from 18 to 21” scored above the requirement threshold. The separate context check caught “Previously” and set the sentence aside.

You can replay it in **Adaption · Age history**. I paired that sentence with a current rule allowing ages 18 to 26 and set a fictional form maximum of 21. The field blocks five allowed ages. The repair admits all nine. The example runs locally without sending applicants’ information to Adaption. The 23/24 figure measures agreement between two models on generated text.

## Challenges and what I learned

The first version could mistake “at least 18 and have completed 20 credits” for an age range. A model can correctly identify a requirement while the parser attaches a number to the wrong unit. That led me to test the complete decision, including when to ask for human review.

On a separate set of project-authored examples, the original checker got 31 of 48 synthetic development cases right. The revised checker got 48. On 24 additional synthetic cases written after the changes, the original got 17 right and the revised checker got 24. [Both versions can be compared in a full clone](https://github.com/darkfallX/Ghost-Applicant/blob/main/training/compare.js). These small tests do not establish performance on real notices.

## Responsible use

Only the scholarship provider can decide eligibility. The checker models one English-language numeric rule and one browser field. It cannot see custom scripts or server checks. It never converts a grade, changes a live form or submits an application. Ambiguous wording can still be misread. Students can inspect the original quote and omit their grade entirely. Downloads can include any grade or notice entered, so review them before sharing.

## What's next

I want to test the wording with Nigerian and Ghanaian students and scholarship coordinators, gather permissioned, anonymised examples of form errors and measure how often a coordinator can reproduce each report.

## Try it

[Open the app](https://darkfallx.github.io/Ghost-Applicant/) and select **Run simulation → Preview fix → Report**. No account or API key is needed. For the AI explanation, select **Matching limits** and click **Local AI**.

[Watch the 2-minute walkthrough](https://darkfallx.github.io/Ghost-Applicant/demo.html) · [Source and setup](https://github.com/darkfallX/Ghost-Applicant)

## Built with

React, JavaScript, Vite, Python, scikit-learn, Adaption SDK, HTML Constraint Validation API, Playwright, GitHub Pages.

## Credits

Solo project by [darkfallX](https://github.com/darkfallX). I used Codex for code, tests and writing assistance, generated the campus illustration with AI and used synthetic narration for the demo. The video shows the running app. The examples and results describe synthetic test values, never counts of students.
