# Adaption evaluation lab

The goal is to find examples that fool the local classifier. A generator can phrase a historic cutoff almost like a binding rule. The local scorer flags disagreements for review. The student-facing checker remains completely offline after loading.

The integration uses the [Adaption Responses API](https://docs.adaptionlabs.ai/inference-stacks/quickstart/) with `gemma-4-31b-it`. Only the fixed English prompt in `adaption_lab.py` goes to Adaption. The script takes no input from the app or stored reports. It asks for 24 invented rules and distractors, limits output to 3,200 tokens, disables automatic retries and rejects malformed batches.

## Replay the completed run

A live request to **gemma-4-31b-it** through Adaption SDK 0.21.0 returned 24 unique fictional sentences. The service reported 199 input and 587 output tokens. The [saved batch](adaption-sample.json) includes only the model, version, token counts and synthetic sentences with their proposed labels. It contains no request identifiers, applicant data or credentials.

Run `npm run evaluate:adaption` to compare the frozen classifier with those labels, then `npm test` to verify complete range decisions. No network or key is needed. The local model agreed with **23 of 24** labels. This measures agreement on one synthetic batch. Neither model supplied independently verified ground truth.

- Row 22 describes ages seen previously. The model score of 0.653 cleared the threshold of 0.55, but the context check caught the word “Previously.” In the app, **Adaption · Age history** combines that historical observation with row 10, a current requirement of 18–26 years. The deliberately incorrect form maximum of 21 blocks ages 22–26.
- Row 5 states that a 3.2/4.0 CGPA is required without specifying a minimum. The classifier recognises a requirement. The parser asks for clarification rather than inferring a comparison.
- Across the 24 sentences, the checker extracted 11 ranges, paused on the ambiguous grade and declined to extract a rule from all 12 background sentences. [Tests](../tests/adaption.test.js) record the expected ranges separately from the generated labels. None of these examples were used to train the classifier.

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
