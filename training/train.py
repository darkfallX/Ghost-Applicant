"""Train the small, offline English clause classifier. No applicant data."""
from pathlib import Path
import json
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression

# num is the common token used for numbers at prediction time.
requirements = [
    "must have a gpa of at least num", "need a minimum gpa of num out of num",
    "require a gpa of num or higher", "must hold a gpa above num",
    "need a gpa greater than num", "must have a gpa higher than num",
    "need a gpa of no less than num", "must have a minimum cumulative gpa of num",
    "need at least num on a num point gpa scale", "must have a gpa of num or above",
    "need a gpa of num or better", "with a gpa of at least num may apply",
    "are required to have a gpa above num", "with a gpa over num qualify",
    "must be aged num to num", "must be between num and num years old",
    "must be at least num and no older than num years", "must be over num",
    "must be at least num years old", "must be older than num years",
    "must be under num years of age", "aged num through num may apply",
    "are eligible from age num to num", "must be no younger than num",
    "must not be older than num", "must be num years or older",
    "must be age num or above", "must have a gpa of num on a num scale",
]
context = [
    "had an average gpa of num", "often have a gpa of num or higher",
    "usually have at least num gpa", "prefer a gpa of num",
    "with a gpa of num are preferred", "with a gpa above num are encouraged to apply",
    "with at least num gpa are recommended", "typically have a gpa greater than num",
    "reported a gpa of num last year", "can list their gpa out of num",
    "may submit by num may", "must attach num transcripts", "live in num countries",
    "were aged num to num", "are usually over num", "are often older than num",
    "include num first year students", "submit num references", "pay no fees",
    "can apply again in num", "are encouraged to submit their gpa",
    "with a gpa around num are welcome", "on average are num years old",
    "last year earned at least num", "are typically between num and num years old",
    "have no minimum gpa requirement", "have a median age of num",
    "were at least num years old last year", "should aim for num gpa",
]
special = [
    ["minimum gpa num", "gpa must be at least num", "minimum required gpa num out of num",
     "a gpa of num or higher is required", "a minimum gpa of num is mandatory",
     "gpa of no less than num required", "only those with a gpa above num qualify",
     "age limit num to num years", "age num or older", "minimum age num",
     "age must be between num and num", "maximum age num", "age must exceed num",
     "eligible ages num to num", "gpa num or above", "age range num num"],
    ["a gpa of num is preferred", "the average gpa was num", "gpa is recommended",
     "last year's average gpa was num", "a gpa of at least num is desirable",
     "typical gpa num", "median gpa was num", "example gpa num",
     "no gpa is required", "there is no minimum age", "a gpa above num is a plus",
     "there are num spots", "enter your gpa to num decimal places", "age is optional",
     "no minimum gpa", "over num applicants applied", "our alumni are aged num to num"]
]
samples = []
for label, group in [(1,requirements),(0,context)]:
    for subject in ["applicants","students","candidates","you","all applicants"]:
        for clause in group:
            samples.append((subject+" "+clause,label))
    for prefix in ["", "for this award ", "for the scholarship "]:
        for clause in special[1-label]:
            samples.append((prefix+clause, label))
vec = CountVectorizer(ngram_range=(1,2), binary=True, token_pattern=r"[a-z]+")
X = vec.fit_transform(t for t,_ in samples)
clf = LogisticRegression(C=3, random_state=42).fit(X, [label for _,label in samples])
weights = {word:round(float(w),6) for word,w in zip(vec.get_feature_names_out(),clf.coef_[0])}
model = {"version":1, "samples":len(samples), "bias":round(float(clf.intercept_[0]),6),"weights":weights}
target = Path(__file__).resolve().parents[1]/"src"/"clause-model.json"
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(json.dumps(model,indent=2)+"\n",encoding="utf8")
print(f"Trained on {len(samples)} English examples, {len(weights)} features.")
