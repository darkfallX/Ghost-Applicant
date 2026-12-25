"""Exercise the real Adaption SDK against an in-memory HTTP fixture."""
import json
import httpx
from adaption import Adaption
from adaption_lab import generate, MODEL, PROMPT

def fixture(request):
    assert request.method == "POST"
    assert request.url.path == "/api/v1/responses"
    data = json.loads(request.content)
    assert data == dict(model=MODEL, input=PROMPT, max_output_tokens=3200)
    sentences = [{"text":"Minimum CGPA 4.25 out of 5.", "label":1},
                 {"text":"A GPA of 3.0 is preferred.", "label":0}]
    answer = json.dumps(sentences)
    return httpx.Response(200, json={
        "id": "local_fixture", "model": MODEL, "status": "completed",
        "output_text": answer, "output": [{"type":"message", "role":"assistant",
        "content":[{"type":"output_text", "text":answer}]}],
    })

with httpx.Client(transport=httpx.MockTransport(fixture)) as transport:
    client = Adaption(api_key="offline-fixture", http_client=transport, max_retries=0)
    batch = generate(client)
    assert batch["rows"] == [["Minimum CGPA 4.25 out of 5.",1],["A GPA of 3.0 is preferred.",0]]
    print("PASS Adaption SDK transport and response parsing (offline fixture)")
