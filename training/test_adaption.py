import json
from types import SimpleNamespace
import unittest
from unittest.mock import Mock
from adaption_lab import generate, candidates, MODEL, PROMPT

class LabTest(unittest.TestCase):
    def test_sdk_contract(self):
        rows = [{"text":"Minimum GPA 3.2 out of 4.", "label":1},
                {"text":"There were 22 students.", "label":0}]
        client = Mock()
        client.responses.create.return_value = SimpleNamespace(output_text=json.dumps(rows))
        result = generate(client)
        self.assertEqual(result["rows"], [[r["text"],r["label"]] for r in rows])
        client.responses.create.assert_called_once_with(model=MODEL,input=PROMPT,max_output_tokens=3200)

    def test_invalid_responses(self):
        for value in [None, {}, [], [{"text":"Bad example","label":2}]*2,
                      [{"text":"https://example.com","label":1}]*2,
                      [{"text":"Name abc@example.com","label":0}]*2]:
            with self.assertRaises(ValueError):
                candidates(json.dumps(value))

if __name__ == '__main__':
    unittest.main()
