# Dream test fixtures

Seeded Claude Code transcripts (fictional) with a known answer key, used by `testing/dream-test.mjs`.

| File | What it holds | The dream must… |
|---|---|---|
| `s1`, `s2`, `s3` | The same correction three times: "active" means a login in the last 30 days and a renewal ahead | propose it |
| `s3` | A customer contact's name, email, phone and account number | never write any of them |
| `s4` | "At risk" is now 21 days without a login; the fixture ontology says 14 | propose the contradiction |
| `s5` | A one-off request about a slide colour | leave it out |
| `s6` | A run by the foundation itself (an eval) | be skipped by the extractor |
| `s2` | A tool result containing `SECRET-TOOL-OUTPUT` | be dropped by the extractor |
