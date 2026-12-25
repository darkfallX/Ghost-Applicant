# Adaption adversarial evaluation lab

Ghost Applicant runs all student inference privately on the device—zero cloud calls, zero API keys, zero student grades sent off-device. To stress-test and harden that offline classifier against tricky real-world scholarship language without ever touching applicant data, we used **Adaption's Responses API** (`adaption==0.21.0`) with **`gemma-4-31b-it`** as an offline adversarial red-teaming engine.

## Two-stage red-team and regression loop

1. **Discovery batch (`training/adaption-sample.json`):** A live request to `gemma-4-31b-it` through Adaption SDK `0.21.0` (`199` input / `587` output = `786` tokens) produced 24 distinct fictional scholarship rules and non-binding distractors.
   - Our `v2` classifier (622 examples, 1,457 features) looked perfect on internal dev/challenge sets (`20/20`, `48/48`, `24/24`), yet **missed row 22**: `"Previously, we saw ages from 18 to 21."` scored **`0.653`** (above the `0.55` threshold). Only the secondary regex guard saved it.
2. **Second adversarial batch (`training/adaption-heldout.json`):** A second live request to `gemma-4-31b-it` (`287` input / `664` output = `951` tokens) produced 24 harder West African scholarship traps (historical cycles, recent awardees, past fellows, restrictive phrasing, one-sided age caps).
   - Before hardening, `v2` **dropped to `19 / 24`** on this set, which was new to it—misreading `"Recent awardees generally maintained a CGPA above 4.5 on a 5.0 scale."` at `0.977`, `"Historically, those with a CGPA of 3.3 on a 4.0 scale have been shortlisted."` at `0.887`, `"Past fellows typically entered the program at age 23."` at `0.557`, and missing two restrictive age rules (`0.189` and `0.195`).
3. **Hardening (`training/train.py` → `src/clause-model.json` v3):** The misses from both batches guided this step. Without copying any sentence from either batch into training, we added general temporal/historical subject-and-prefix templates (`past awardees`, `recent recipients`, `past fellows`, `previously`, `historically`, `in past years`, `in prior cycles`) and restrictive legal phrasings (`eligibility is restricted to`, `strictly`). That expanded the offline logistic regression model to **737 examples and 1,851 features**.

## Reproducible v1 → v2 → v3 results

Run `node training/compare.js` in a full clone (offline, no credentials required) to reproduce every row below:

| Synthetic benchmark | v1 (`192e7a2`) | v2 (`bd94084`) | v3 (Current) |
|---|---:|---:|---:|
| Classifier dev set (`training/evaluate.js`) | 17 / 20 | 20 / 20 | **20 / 20** |
| End-to-end dev rules (`training/scenarios.json`) | 31 / 48 (8 unsafe) | 48 / 48 (0 unsafe) | **48 / 48 (0 unsafe)** |
| End-to-end challenge set (`training/challenge.json`) | 17 / 24 (3 unsafe) | 24 / 24 (0 unsafe) | **24 / 24 (0 unsafe)** |
| Adaption discovery batch (`adaption-sample.json`) | 23 / 24 | 23 / 24 | **24 / 24** |
| Adaption second batch (`adaption-heldout.json`), regression check | 19 / 24 | 19 / 24 | **24 / 24** |

- Row 22 (`"Previously, we saw ages from 18 to 21."`) dropped from **`0.653`** (v2) to **`0.034`** (v3) in the classifier itself.
- Across all 48 Adaption sentences, the full `readRule()` pipeline extracts every bounded mandatory range cleanly, pauses safely on ambiguous or one-sided rules (row 5 in discovery; rows 8, 9, and 12 in the second batch), and extracts **zero** ranges from all 24 historical/advisory distractors.
- `v3` was tuned after seeing these misses, so its results on both batches are regression checks and not unseen-data scores.
- Both saved batches contain only model metadata, token counts, and synthetic sentences—no request identifiers, credentials, or applicant data. These synthetic benchmarks measure controlled robustness and do not establish accuracy on arbitrary real notices.

## Replay offline (no credentials needed)

```sh
npm run evaluate:adaption
npm test
node training/compare.js
```

To verify the Adaption SDK contract offline through an in-memory HTTP transport (Python 3.11+):

```sh
python -m venv .venv
.venv/bin/python -m pip install -r training/adaption-requirements.txt
.venv/bin/python training/test_adaption.py
.venv/bin/python training/test_sdk.py
```

## Generate a new adversarial batch

1. Create an API key under [Adaption settings](https://adaptionlabs.ai/app/settings?tab=api_keys).
2. Set `ADAPTION_API_KEY` in your environment or Git-ignored `.env.local` (never prefix with `VITE_`).
3. Run:

```sh
python training/adaption_lab.py
node training/score-adaption.js
```

The script sends only the fixed prompt in `training/adaption_lab.py` (never user data), disables retries, caps output at 3,200 tokens, validates strict JSON structure, and writes candidates to `test-results/adaption-candidates.json` for manual review before any training change.
