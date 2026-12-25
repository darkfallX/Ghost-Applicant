"""Generate review candidates from synthetic constraints. No applicant input."""
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODEL = "gemma-4-31b-it"
OUT = ROOT / "test-results" / "adaption-candidates.json"
PROMPT = """Write English sentences for testing a scholarship rule classifier.
Use only made-up policies for undergraduate awards in Nigeria and Ghana.
Return a JSON array of exactly 24 short, distinct sentences, no markdown.
Every element must be an object {"text":"...", "label":1} or {"text":"...", "label":0}.
Use integer 1 for an explicit mandatory entry rule. Use integer 0 for non-binding background.
Create six mandatory minimum CGPA rules with both threshold and scale (out of 4 or 5),
six required inclusive or exclusive age ranges in years, six NON-binding CGPA preferences
or statistics with two numbers, and six historical or illustrative age ranges.
Vary the wording. Pair similar language with opposite meanings. Use digits, not number words.
Do not use institution names, people, dates, identifiers, URLs, emails or extra keys."""

def candidates(raw):
    text = raw.strip()
    if text.startswith("```") and text.endswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text[:-3])
    rows = json.loads(text)
    if not isinstance(rows, list) or not 2 <= len(rows) <= 48:
        raise ValueError("Expected a short list of examples")
    result, seen = [], set()
    for row in rows:
        if not isinstance(row, dict) or set(row) != {"text", "label"}:
            raise ValueError("Unexpected response structure")
        line, label = row["text"], row["label"]
        if type(label) is not int or label not in (0, 1):
            raise ValueError("Bad label")
        if not isinstance(line, str) or not 10 <= len(line) <= 240 or not line.isprintable():
            raise ValueError("Bad sentence")
        if re.search(r"@|://|www\.|\d{7}|pt_live_|[{}]", line):
            raise ValueError("Unexpected identifier or link")
        if line.strip().lower() not in seen:
            result.append([line.strip(), label])
            seen.add(line.strip().lower())
    if {r[1] for r in result} != {0, 1}:
        raise ValueError("Missing class")
    return result

def generate(client):
    response = client.responses.create(model=MODEL, input=PROMPT, max_output_tokens=3200)
    return {"platform": "Adaption", "model": MODEL, "rows": candidates(response.output_text)}

def main():
    from adaption import Adaption
    key = os.environ.get("ADAPTION_API_KEY")
    env = ROOT / ".env.local"
    if not key and env.exists():
        for line in env.read_text(encoding="utf-8-sig").splitlines():
            if line.strip().startswith("ADAPTION_API_KEY="):
                key = line.split("=",1)[1].strip().strip(chr(34) + chr(39))
    if not key:
        raise SystemExit("Set ADAPTION_API_KEY locally. No request made.")
    if OUT.exists():
        raise SystemExit("Review and archive the previous candidate file first.")
    try:
        batch = generate(Adaption(api_key=key, timeout=90, max_retries=0))
    except Exception as exc:
        status = getattr(exc, 'status_code', '')
        raise SystemExit(f"Adaption run stopped ({type(exc).__name__} {status}). No training data changed.") from None
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(batch, indent=2, ensure_ascii=False)+"\n", encoding="utf8")
    print(f"{len(batch['rows'])} proposed labels written to {OUT.name} for review.")

if __name__ == "__main__":
    main()
