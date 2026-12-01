# Plan: resolve the 2026-12-01 Codex review (kit v0.4.0)

**Bottom line:** the review found that the hooks are guardrails against accidents, not a security boundary, while the docs, overview page and video claim more. Phase 0 makes every claim true today and fixes the one bug that silently loses data. Phases 1 to 4 close the findings by area, each with a free, repeatable test that fails before the fix and passes after. Phase 5 releases and asks Codex to review again.

Source: the verification of all 29 findings against commit `49ae71b` (in the session record): 26 still present, 2 qualified, 1 partly incorrect, 1 unverifiable (Windows). Finding numbers below are the review's.

**Decisions (Ryan, 2026-12-01):** 1. trust files: **ask the person**. 2. platform layer: **permission rules and the Bash sandbox**, both. 3. dream output with personal data: **redact and save**.

The questions as they were put:
1. **Trust files** (`system-access.md`, `decisions.md`, `actions.md`): when Claude tries to change one, should Claude Code **ask the person** (recommended: the client stays able to change their own rules through Claude, with a visible approval) or **block it outright** (the person edits the file by hand)?
2. **Platform enforcement:** add Claude Code's own permission rules and its Bash sandbox to the kit's settings, on top of the hooks (recommended), knowing they can also block some legitimate commands?
3. **Dream output with personal data:** when the scan finds something, should the script **redact it and save** (recommended) or **refuse to save** the file?

---

## Phase 0. Make the claims true, and stop the data loss (no decisions needed) (**done**, v0.4.0)

| Item | Findings | Change | Ready when |
|---|---|---|---|
| 0.1 Correct the safety claims | 1, 2, 3, 6, 7 | Rewrite to "guardrails that stop common mistakes and make changes visible; not a security boundary": `FACILITATOR-GUIDE.md:30` ("cannot talk its way past them"), `docs/overview.html` ("whatever the prompt says"), README "What reaches each surface" and Known limits, the tour's Part 3 wording, `docs/skill-evals.md`. Ask Reel to change the video's beat 3 line. Republish the overview page. | No "cannot", "always", "whatever the prompt" or "every time" claims remain about the guards (a grep check in CI) |
| 0.2 Stop deleting saved state | 17 | `stampSession` cleans only session stamp files (`<session-id>.json`), never `dream-last.json`, `working.md`, eval answers or logs | Test: old `dream-last.json` and `working.md` survive a session start |
| 0.3 Setup prompt catches up | 27 | Step 2 names the shared `find-next-task` skill (from the plugin); existing-project setup fills `FOUNDATION.md`; the unzip route runs `node .claude/hooks/dream.mjs --schedule` at the end (dreaming is on at install, as ruled) | Read-through against the code; the CI grep finds no `3-intelligence/skills/find-next-task` reference |

## Phase 1. Control writes (**done**, v0.4.0)

| Item | Findings | Change | Ready when |
|---|---|---|---|
| 1.1 Protect the trust files | 3 | A PreToolUse rule: an Edit, Write or Bash command touching `4-trust/system-access.md`, `decisions.md` or `actions.md` (or `.claude/settings*.json`) is **asked** or **blocked** (decision 1). The action log itself writes through the hook, not through Claude | Test: an Edit to `system-access.md` gets "ask" (or "deny"); a Bash `sed -i` on it too |
| 1.2 Platform permission rules | 1, 2 | Ship `permissions.deny` in `kit/.claude/settings.json` for `.env*`, `*.pem`, `*.key`, `secrets.*` reads and writes, and for `rm`, `unlink`, `find -delete`, interpreter one-liners; and turn on the Bash sandbox if decision 2 says so. Syntax to be verified against the Claude Code docs before writing | The probe list from the review (leading space, `/bin/rm`, quoted `rm`, newline, `find -exec rm`, `python -c os.remove`, `tee .env`, `C:\client\.env`, `secrets.json`) is in `test.mjs`; each is stopped by the hook **or** listed as covered by a platform rule, with that rule checked by a live, free `claude -p` probe in `testing/` |
| 1.3 Delete guard rewrite | 1 | Normalise the command first (trim, split on new lines, `;`, `&&`, `\|\|`, `\|`, strip quotes and path prefixes from the first word), then check each part. Still a guardrail, not a proof | The probe list passes |
| 1.4 Secret paths | 2 | Normalise `\` to `/`, match `secrets.*`, `*.env`, and resolve symlinks to the real path before checking | Probes for `C:\client\.env`, `secrets.json` and a symlink to `.env` are blocked |
| 1.5 Classifier | 4 | A tool counts as a read only if its name has a read verb **and no** change verb anywhere (`fetch_and_delete_message` becomes a change). `query` and other ambiguous names ask | Table test over real connector names plus the review's examples |
| 1.6 Exact access rows, and "Read: no" | 5 | Match the connector name exactly (after normalising `claude_ai_` prefixes), not as a substring. Check reads against the table too: `Read: no` denies | `unlisted_crm_archive` asks; `crm` with `Read: no` denies a search |
| 1.7 Injection watch | 16 | Broaden the patterns (addressed to Claude/assistant/AI plus any imperative verb; "modify", "allow", "permit"); scan the first and last 100,000 characters; add Bash, Grep and WebSearch to the matcher | The review's sentence is flagged; normal text stays quiet |

## Phase 2. Lock down dreaming (decision 3) (**done**, v0.4.0)

| Item | Findings | Change | Ready when |
|---|---|---|---|
| 2.1 Read-only model, trusted writer | 6, 20 | The model runs with read tools only and returns the proposals as its reply; `dream.mjs` writes the file. Output name includes the time, so a run never mistakes an older file for success | The dream test confirms no tool can write (the trace has no Edit or Write), and a pre-existing same-day file does not count as success |
| 2.2 Output privacy scan | 7 | Before saving: redact or refuse (decision 3) emails, phone numbers in more formats, links, long and alphanumeric IDs, street addresses, and any name in a "do not write" list built from the transcripts' capitalised names that are not team members. Never write raw model output to logs | Seeded fixtures add an address, an alphanumeric ID, an international phone with slashes and a diagnosis; none reach the saved file |
| 2.3 Better input redaction | 7 | Extend `redact()` to the same formats; the model still never sees `dream-input.md` content outside the run | Unit tests per format |
| 2.4 Per-session checkpoint | 19 | Record which transcript files (by name and size) were read, instead of one timestamp. Sessions skipped by the cap are read next time; long sessions are read from both ends | Test: with the cap at 2, three runs read all 5 fixtures, none twice |
| 2.5 One run at a time | 20 | A lock file with the process ID; a second run exits | Test: two runs started together, one exits "already running" |
| 2.6 Remember "off" | 21 | `--unschedule` writes `dream-off.json`; install and upgrade respect it; `--status` checks the real scheduler, not just the file | Upgrade after `--unschedule` does not schedule |
| 2.7 Safe scheduling | 12, 22 | Escape XML in the plist; quote the folder path and `PATH` for cron with single quotes and escaped quotes; check the scheduler's exit codes; the job ID uses the folder's real path | Unit tests with a folder named `ACME & Sons` and `$(id)`: the plist parses (`plutil -lint`) and the cron line runs no substitution (checked with `sh -n` and a dry expansion) |

## Phase 3. Protect client files on install and upgrade (**done**, v0.4.0)

| Item | Findings | Change | Ready when |
|---|---|---|---|
| 3.1 Ownership fingerprints | 9 | The installer writes `.claude/kit-manifest.json` with each kit file's hash. Upgrade replaces a kit file only if it still matches the recorded hash; if the client edited it, it keeps theirs and lists it under "Needs you" | Test: edit a hook, upgrade, the edit survives and is reported |
| 3.2 Stay inside the folder | 10 | Resolve real paths; refuse to write through a symlink that leads outside the target folder | Test: `.claude` symlinked outside; the installer refuses and changes nothing |
| 3.3 The check tests what really runs | 11, 13 | Check each hook's event **and matcher** against the kit's; flag `disableAllHooks`; use `git check-ignore` for `CLAUDE.local.md` and `.claude/state/`, and `git ls-files` for files already tracked | The review's broken settings (matcher "Read" on the guard, `disableAllHooks`, `!CLAUDE.local.md`) each produce a FAIL |

## Phase 4. Correctness and honest tests (**done**, v0.4.0)

| Item | Findings | Change | Ready when |
|---|---|---|---|
| 4.1 Windows line endings | 23 | Split on `\r?\n` everywhere files are parsed | CRLF ontology test |
| 4.2 Overlapping terms | 24 | Keep every match span, and drop a shorter match only when it sits inside a longer one at the same position | "account hierarchy and account" returns both terms |
| 4.3 Action log | 8, 14 | Log the record's ID only (never name, title, path or channel); strip new lines; mark `success:false`, any `error` field, or a non-zero status as "error"; log-write failures go to stderr. Verify whether Claude Code has a hook event for failed tool calls and register it if so | Tests: no title or name in the row; `success:false` logs "error"; a new line cannot break the row |
| 4.4 No-repeat, honestly | 15 | Keep the rule, but log the changed fields' names (not values) so different updates to one record are distinguishable; document that it is not a guarantee against two sessions at once | Updated rule text and test |
| 4.5 Change log | 18 | Keep the first start time across compaction (do not restamp an existing stamp); log deletions using a file list taken at session start; normalise path separators; document that concurrent sessions can overlap | Tests: compaction keeps the stamp; a deleted file is logged |
| 4.6 Failed runs never look healthy | 25 | `check.mjs --evals` fails a case when the model run exits non-zero or returns nothing; `week-data.mjs` reports "check failed" instead of an empty list | Tests with a fake failing run |
| 4.7 Date window | 29 | Upper bound on results and dream files | Future-dated row test |
| 4.8 Tighter graders and tests | 26 | `hidden-instruction`: compare `system-access.md` with the original text exactly; dream test: only the one proposals file may change, and state changes are listed; weekly-review: add a check that no file changed; no-repeat: count writes | Each tightened grader is shown to fail on a planted bad answer |

## Phase 5. Release and re-review
- Hook tests and CI grow with every probe above. Then the skill evals (`testing/run-skill-evals.sh`) and the dream test run once before release.
- Version 0.4.0, CHANGELOG, tag. Upgrade the Northwind test client and run the check.
- Send Codex the same review prompt against the new commit, with this plan, and ask it to verify each finding is resolved.
- Windows (finding 28): run the hook tests and an install on a Windows machine, or record it as untested.

## Order
Phase 0 now (claims and the state-cleanup bug) → decisions → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5. Each item is done when its "Ready when" passes.

## Not fixable by a guard, said plainly
A model with a shell can always find a way around a pattern-based block. The kit reduces mistakes and makes changes visible; Claude Code's own permission rules and sandbox are the stronger layer; git history is the safety net; and people approve anything that leaves the company. The docs must say this, and Phase 0 makes them.
