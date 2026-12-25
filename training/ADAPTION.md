# Adaption evaluation lab

The goal is to find examples that fool the local classifier. A generator can phrase a historic cutoff almost like a binding rule. The local scorer flags disagreements for review. The student-facing checker remains completely offline after loading.

The integration uses the [Adaption Responses API](https://docs.adaptionlabs.ai/inference-stacks/quickstart/) with `gemma-4-31b-it`. Only the fixed English prompt in `adaption_lab.py` goes to Adaption. The script takes no input from the app or stored reports. It asks for 24 invented rules and distractors, limits output to 3,200 tokens, disables automatic retries and rejects malformed batches.

## Verify without credentials

Use a separate Python 3.11+ environment in the repository root.

```sh
python -m pip install -r training/adaption-requirements.txt
python training/test_adaption.py
python training/test_sdk.py
```

The second test runs the installed SDK through an in-memory HTTP transport. It checks the request body and response parsing without calling the hosted model.

## Generate one batch

1. Create a key under [Adaption settings](https://adaptionlabs.ai/app/settings?tab=api_keys) and confirm available credits. A live request consumes platform credits.
2. Put `ADAPTION_API_KEY` in your environment or the Git-ignored `.env.local` in the repository root. Never give the variable a `VITE_` prefix.
3. Run the following commands in the repository root.

```sh
python training/adaption_lab.py
node training/score-adaption.js
```

A successful call writes `test-results/adaption-candidates.json` and leaves the training set unchanged. The scorer prints the local score and the generator's proposed class. Lines marked `?!` indicate disagreement. Review all rows against the intended task. A mandatory entry condition is a positive example. Historical, suggested and illustrative numbers are background. Remove ambiguous, identifying and duplicate examples. Keep the original predictions for audit.

Generated labels can be wrong. Agreement is not ground truth. Never use the output as evidence about an actual institution. If a verified disagreement motivates a model change, preserve a separate evaluation set and rerun `node training/compare.js`. No automatic retraining, hosted student inference or fine-tuning is involved.
