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
# Deliberately pair similar vocabulary with opposite intents. Numbers,
# comparison symbols and degree names are normalized by the browser.
requirements += [
    "must maintain at least num gpa out of num", "must achieve num gpa or better",
    "need a gpa no lower than num", "must attain a gpa of num and above",
    "require a cumulative gpa exceeding num", "need a gpa at or above num",
    "must score a minimum of num on the num point gpa scale",
    "must be above num but below num", "must be from num through num years old",
    "must fall within the age bracket num to num", "must be no younger than num and at most num",
    "must have attained num years but be under num", "aged num to num are eligible",
    "must be at least num but not over num years old",
    "must not exceed num years of age",
]
context += [
    "may have a gpa as high as num out of num", "usually maintain a gpa of num or better",
    "were required to have a gpa above num in the past",
    "may indicate a preferred gpa of num", "should aim for a minimum gpa of num",
    "must enter a gpa to num decimal places", "must upload num documents",
    "reported a minimum gpa of num in the survey", "were formerly aged num to num",
    "were mostly between num and num", "are not required to maintain a gpa of num",
    "may be aged num to num for example", "must provide num years of experience",
    "must be enrolled for num years", "are not required to be between num and num",
    "generally had a gpa above num on a num scale",
    "typically achieved a gpa of num out of num",
    "generally entered between age num and num",
    "commonly held a gpa of num on a num scale",
]
special[0] += [
    "entry gpa at least num out of num", "gpa above num on a num scale",
    "a minimum of num gpa on the num point scale", "gpa must exceed num",
    "the minimum gpa is num", "gpa of num or better is compulsory",
    "the grant requires at least num gpa", "gpa of num or more is mandatory",
    "age bracket num num inclusive", "eligible age bracket num to num",
    "age range from num to num", "permitted ages num through num",
    "age must be above num and below num", "age at least num but under num",
    "required age at least num and at most num",
    "eligibility is restricted to ages num to num",
    "entry is restricted to students aged num to num",
    "the age limit is strictly num years",
    "strictly capped at num years of age",
]
special[1] += [
    "a gpa of num is preferred not required", "a gpa above num is preferred not compulsory",
    "a gpa of num or higher is desirable but not mandatory", "a gpa of num is not required",
    "a high gpa is encouraged but not required", "previous minimum gpa num",
    "historically the lowest gpa was num", "typical age range num to num",
    "prior age limit num to num", "you may see an example of a gpa above num",
    "gpa is not a requirement", "no specific age bracket is required",
    "a gpa of at least num is an advantage", "the target gpa is num",
    "a gpa of num is strongly encouraged", "formerly the age limit was num",
]
historical_observations = [
    "we saw ages from num to num",
    "candidates had a gpa of num on a num scale",
    "scholars held a gpa above num out of num",
    "awardees maintained a gpa of num on a num scale",
    "students entered around age num",
    "recipients were aged num to num",
]
samples = []
for label, group in [(1,requirements),(0,context)]:
    subjects = (
        ["applicants","students","candidates","you","all applicants"]
        if label == 1
        else ["applicants","students","candidates","past awardees","recent recipients","past fellows"]
    )
    for subject in subjects:
        for clause in group:
            samples.append((subject+" "+clause,label))
    for prefix in ["", "for this award ", "for the scholarship "]:
        for clause in special[1-label]:
            samples.append((prefix+clause, label))
for lead in ["previously ", "historically ", "formerly ", "in past years ", "in prior cycles "]:
    for obs in historical_observations:
        samples.append((lead + obs, 0))
vec = CountVectorizer(ngram_range=(1,3), binary=True, token_pattern=r"[a-z]+")
X = vec.fit_transform(t for t,_ in samples)
clf = LogisticRegression(C=3, random_state=42).fit(X, [label for _,label in samples])
weights = {word:round(float(w),6) for word,w in zip(vec.get_feature_names_out(),clf.coef_[0])}
model = {"version":3, "samples":len(samples), "bias":round(float(clf.intercept_[0]),6),"weights":weights}
target = Path(__file__).resolve().parents[1]/"src"/"clause-model.json"
target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(json.dumps(model,indent=2)+"\n",encoding="utf8")
print(f"Trained on {len(samples)} English examples, {len(weights)} features.")
