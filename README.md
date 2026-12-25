# Ghost Applicant

A student in Lagos has a 4.72 CGPA out of 5.00. The scholarship says 3.50 or higher, but the form stops at 4.00. Ghost Applicant reproduces the mismatch, tests a repair and gives the student evidence to share with the provider. The example is fictional.

![The original field blocking the highlighted test value](docs/nigeria.png)

[Watch the 2-minute walkthrough](https://ghost-applicant.vercel.app/demo.html) · [Mobile screenshot](docs/mobile.png) · [After the fix](docs/repaired.png)

## Try it

[Launch Ghost Applicant](https://ghost-applicant.vercel.app/) in a modern browser. For an offline copy, download [the single HTML file](https://github.com/darkfallX/Ghost-Applicant/raw/refs/heads/main/docs/index.html) and open it locally. It runs offline with no account, API key or server. To build it from source, use Node 22.12+ and npm.

```sh
npm ci
npm run build
npm run preview
```

Open the local URL printed by Vite or open `dist/index.html` directly. Use `npm run dev` for development. Vercel publishes `dist` from `main`. The app embeds the images, fonts and model in `index.html`. The build copies the walkthrough, MP4 and captions from `docs` alongside it. [GitHub Pages](https://darkfallx.github.io/Ghost-Applicant/) serves the backup from `docs`.

1. Keep **Nigeria · CGPA example** selected and choose **Run simulation**. Inspect 4.72 and the stated upper limit.
2. Choose **Preview fix**. The preview preserves the original settings and tests the same grades against a proposed local field. **Original** restores the earlier view.
3. Open **Report** to see the complete counts, copy a note for the provider or download the full list of test cases. Use **Save** to retain the report locally. No message is sent.
4. Load **Age limit**, **Ghana · GPA** or **Matching limits** for the off-by-one, decimal-step and negative control examples. All are fictional.
5. Try **Adaption · Age history**. Open **Local AI** to see how “Previously” changes the interpretation. A historical range ends at 21, while the current rule allows ages up to 26. A field capped at 21 excludes five allowed ages.
6. Choose **Custom rule** to enter a single English condition. Set the grade scale in the rule, and supply the form settings separately. **Paste error or HTML** accepts a simple numeric min/max message or one number input tag. A message may reveal only one limit. Verify any remaining settings. Leave your own value blank to test without sharing a grade.

## How the check works

```text
English notice    →  local clause classifier  →  quoted rule + bounded numeric parser
                                                        ↓
Field settings    →  detached number input   ←  enumerated grades or ages
                                                        ↓
                                     original vs preview · local export
```

The word “applicant” denotes a synthetic test value. The checker never fills a live application. It models one number field and tests every hundredth of a grade or whole year in the stated range. The grid displays up to 50 representative values, including the supplied value, both endpoints and an example of each observed outcome. The totals cover the entire permitted range, even when the grid shows a smaller sample. The sample is deliberately spaced and cannot estimate the percentage of people affected.

### What the demo measures

| Fictional case | Original test | Local preview |
|---|---|---|
| Nigerian five-point CGPA | 100 of 151 allowed values exceed the cap. 33 of the 50 displayed grades are blocked. | All 151 pass. Both 3.49 and 5.01 remain blocked. |
| Age 18–30 inclusive | 18 is blocked by a minimum of 19. | 13 of 13 ages pass. |
| GPA 3.50–4.00 | An increment of 0.1 blocks 45 of 51 hundredths. | All 51 pass at 0.01. |
| Matching settings | No allowed values are blocked. | A fix is unnecessary. |

The browser uses its native `checkValidity()` result. The field bounds in the sample are intentionally wrong. The mechanism and results are real, and the sample data is synthetic. The proposed repair sets the limits and precision to the policy interpretation. A coordinator should review them before any real change.

## Small offline AI model

The browser runs a logistic regression classifier trained on 622 synthetic English examples. It uses 1,457 binary features drawn from one-, two- and three-word sequences. Numeric literals map to a common token so a high GPA doesn't make a sentence more likely to be a requirement. The **Local AI** button shows the selected quote, any excluded background, the model score and the 0.55 threshold. The score describes wording, never an applicant's chances.

Separate checks look for unsupported alternatives, missing scales and incompatible units. The parser handles inclusive and strict bounds independently. For example, “over 18 and no older than 30” starts at 19. The model has no authority to change a form, grade or application.

### Reproducible checks

| Synthetic set | Original at [192e7a2](https://github.com/darkfallX/Ghost-Applicant/tree/192e7a2) | Current |
|---|---:|---:|
| Requirement vs background, development | 17/20 | 20/20 |
| Exact range or appropriate review, development | 31/48 | 48/48 |
| Additional cases written after the changes | 17/24 | 24/24 |

On the development set the original pipeline returned eight incorrect ranges and declined nine supported rules. The revised pipeline returned the expected range for 24 notices and stopped on 24. The additional set contains 12 of each. A successful extraction must return both endpoints and a quote from the input. These checks were written for this project, include related phrasings and were never independently validated. They measure the combined classifier and parser except in the first row. They cannot estimate accuracy on real applications.

Run `node training/compare.js` in a full clone to test both versions on the same cases. The public app needs no credentials. The [Adaption run](training/ADAPTION.md) produced 24 fictional examples with Gemma 4. Our classifier agreed with 23 of the proposed labels. Replay the comparison with `npm run evaluate:adaption`. The checked-in sentences run offline and no applicant input goes to Adaption.

```sh
npm test
npm run evaluate
node training/benchmark.js --challenge
# Optional model reproduction with Python 3.11+
python -m pip install -r training/requirements.txt
python training/train.py
# Browser check requires Python Playwright and installed Google Chrome
python -m pip install playwright
npm run build
python tests/browser.py
```

The browser test opens the packaged app offline, tests 1440 px and 375 px widths, checks a reduced-motion session and exercises error, success, evidence, persistence and deletion paths. Additional widths check horizontal overflow. Its local artifacts go to `test-results/`.

## Limits and privacy

- Use one explicit English minimum and grade scale, or one bounded whole-year age range. Compound requirements, equivalent degree classifications, percentages and alternative scales may need manual interpretation. Do not convert grades without the provider's instructions.
- This is a preflight check. It cannot inspect a portal's server, JavaScript, uploads, authentication or other fields. A passing input does not prove eligibility, and the tool does not decide awards.
- No analytics or network services in the packaged app. Reports saved intentionally use this browser's local storage, which can vary for local files and private sessions. Downloads are plain text and may contain the entered policy and grade. Remove identifiers before sharing.
- Demo examples do not describe an actual scholarship office. The five-point example draws on a [documented Nigerian university grading scale](https://unizik.edu.ng/wp-content/uploads/2023/09/GENERALAND-ACADEMICREGULATIONS.pdf#page=38). The [HTML step attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/step) explains the decimal case.
- Built with AI coding assistance and an original AI-generated campus illustration. React, Lucide, DM Sans and Bricolage Grotesque licenses are included in `THIRD-PARTY.txt`. See [demo notes](DEMO.md) for the walkthrough.
