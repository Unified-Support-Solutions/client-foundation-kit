# Plan: resolve the third Codex review (kit v0.6.0)

**Status (2026-12-02): done in v0.6.0.** Every row has a test; 19 new hook checks fail on v0.5.0 and pass on v0.6.0. Three do not fail on v0.5.0 (linked state, concurrent start, the dream test's file search) because v0.5.0 already behaved correctly there; they stay as guards. Paid tests: dream, resume and injection (3 of 3 runs) all pass.

**Bottom line:** 13 findings against v0.5.0, all confirmed (6 by probe, 7 by tracing). None needs a new design decision. Fix all 13 with a test each, release, run one Codex review of the new code only, then pause reviews until a real client runs the kit (Ryan, 2026-12-03).

| # | Fix | Test |
|---|---|---|
| 1 | Client-owned files are recorded separately in the manifest and never adopted as kit fingerprints | Two consecutive upgrades keep a legacy edit |
| 2 | Installer records refused paths; never runs a script or schedules through a refused or unsafe path; exits non-zero | `.claude` symlinked outside: no script run, exit non-zero |
| 3 | Dreaming fails closed: runs only with an explicit `Dreaming: on` and either `Regulated data: no` or a named approval | Missing file, missing line, regulated without approval: all off |
| 4 | Effective ignore checked for the real destinations (proposals, per-run input, names) and tracked files, at install, before each local save, and in the check | The review's ignore rules: proposals refused, install does not schedule, check fails |
| 5 | One protected writer for every state file: no link on the path, inside the project, checked before the first write | `.claude/state` linked outside: nothing written there, run stops |
| 6 | Known reads scoped by connector (`hubspot: search_crm_objects`); nested operation parameters inspected | `mcp__unlisted__get_document` asks; nested `delete` asks |
| 7 | Lock: an empty or very new lock counts as starting; stale recovery by atomic rename, so only one reclaimer wins | Two runs started together: one proposals file |
| 8 | The first-run history boundary is saved and kept for unseen sessions; backfill only with `--all` | Second run does not read the 2020 session |
| 9 | The checkpoint indexes the original session text; only the selected part is scrubbed | A name learned later does not skip unread text |
| 10 | Action log reads MCP result envelopes; done only with positive evidence; otherwise unknown | `{}` unknown; nested `success:false` error; "Failed: …" error |
| 11 | Installer reports a disabled sandbox; the check reads effective settings (project and local), the protected paths, and connector coverage over several names | Local `sandbox.enabled: false` fails the check |
| 12 | Tests assert what they claim: reporting count, subprocess success, per-session write counts, every proposal file | Each shown failing on a planted bad result |
| 13 | Dream skill describes the configured destination; eval write-up reports counts without assigning a cause | Read-through |
