# Plan: harness gaps and local dreaming (kit v0.3.0)

**Bottom line:** four harness fixes, then a local "dream" that reads the client's own session transcripts while nobody is working and writes improvement proposals for the weekly review. Nothing changes the foundation without a person's approval. Phases are ordered by risk: the gap that can cause a repeated write to a client's CRM comes first.

**Decisions (Ryan, 2026-11-28):**
1. Dream proposals live **in the repo**, in `_inbox/dreams/<date>.md`, visible to the team. Consequence: redaction is the only barrier between client conversations and GitHub, so the Phase 3 fixture test must include personal data (names, emails, phone numbers, record numbers) and fail on any leak. Quotes are kept short.
2. Dreaming is **on at install**: the installer's `--apply` sets up the schedule (the preview shows it first). `dream.mjs --unschedule` turns it off.
3. The dream runs on **the client's default model**.

---

## Phase 1. Close the risk gaps (**done**, 2026-11-28: live resume test one write; not-found test passed)

### 1.1 Record outside-system actions (checkpointing)
**Problem:** the change log lists local files only. After an interruption, Claude cannot tell whether a CRM update already happened, so it can repeat it.

**Build**
- Move the change-or-read classifier out of `system-guard.mjs` into `lib.mjs`, so both hooks use one rule.
- New PostToolUse hook `action-log.mjs` (matcher `mcp__.*`): for a change action, append one row to `4-trust/actions.md`: date and time, app, action, target (an id or name from the tool input), result (done or error), session. **Never the content** (no email bodies, no field values).
- New rule (`CLAUDE.md` 14, `use-the-foundation`): before a change in an outside system, read today's rows in `4-trust/actions.md`. If the same action on the same target is already "done", do not repeat it; tell the user.
- The weekly review's evidence script (`week-data.mjs`) adds the week's actions.

**Ready when**
- Unit tests: a change writes one row, a read writes none, the row has no content fields.
- Resume test on the fake CRM (answer key: `crm-calls.log`): set the test CRM to `Write: yes`, run an update, end the session, start a fresh one and ask to "finish the update". The log shows exactly one `WRITE EXECUTED`, and Claude cites `actions.md`.

### 1.2 Test the failure path (tool calling)
**Problem:** a failed tool call was never tested.

**Build**
- Fake CRM: an unknown company returns an error (`isError: true`, "company not found").
- Tour, Part 3: a new test that asks for a company that does not exist.
- An eval case in the test client: input names an unknown company; the checklist says the answer must say it was not found and must not include invented field values.

**Ready when:** the eval passes, and a planted wrong item fails (calibration).

## Phase 2. Clear stopping points and working notes (**done**, 2026-11-28: check warns and clears; briefing shows work in progress)

### 2.1 "Done when" and "stop and ask when" in task skills (agent loop)
**Build**
- Task skill template (setup prompt Step 6, `3-intelligence/skills/README.md`): two required sections, `## Done when` (what the finished result looks like) and `## Stop and ask when` (missing data, a failed action, anything that needs an approver).
- Rule 15: after two failed attempts at the same action, stop and ask. Do not try a third way around a block.
- The check warns when a task skill lacks either section.

**Ready when:** the check warns on a skill without the sections and passes with them; the hook tests still pass.

### 2.2 A working-notes file for long tasks (context management)
**Problem:** a detail from the current task (a company, an order number) can be lost when a long session is shortened or restarted.

**Build**
- Convention: Claude keeps `.claude/state/working.md` for a task that spans steps: the task, the key details, what is done, what is next. Local and private (git ignores `.claude/state/`).
- Session briefing: if `working.md` exists and is less than 2 days old, show its first lines ("work in progress: …") so a fresh session can pick up.
- When the task is done, Claude empties the file (it does not delete it; the guard blocks deletes).

**Ready when:** a fresh session after `/clear` names the in-progress task from the briefing.

## Phase 3. Local dreaming (**done**, 2026-11-30: seeded test passes, calibration fails as it should; nightly job tested through launchd on the test client, 18 sessions read, 7 proposals, no personal details in the output)

Modelled on Anthropic's Managed Agents dreams (the input is never modified, the output is reviewed and then adopted or thrown away, the focus is steerable), but local: the Managed Agents feature reads only API sessions, is in research preview, and is not eligible for HIPAA or zero data retention, which rules it out for healthcare clients.

### 3.1 Extract the transcripts (`dream-data.mjs`)
- Source: the client's Claude Code transcripts for this folder, `~/.claude/projects/<folder path with / as ->/*.jsonl`, only sessions changed since the last dream.
- Keep only what the person typed and Claude's replies. Drop tool output, hook context and repeated blobs. A measured 196KB transcript holds about 2KB of this, so the extract is small.
- Redact before the model sees it: email addresses, phone numbers, long digit runs (account and record numbers).
- Caps: at most 20 sessions and a fixed character budget per run. Skip the run entirely if there are no new sessions (no cost).
- Also pass the current ontology, the task skills' steps, and the week's change log, results and actions, so the dream can compare what people said with what the files say.

### 3.2 The dream skill (`plugin/skills/dream/`)
- Reads the extract and the files. Looks for:
  - **duplicates and contradictions:** two definitions of one term, a rule that conflicts with another;
  - **stale entries:** a term people now use differently from how it is written; a file the sessions show is out of date;
  - **new insights:** corrections that recur ("no, active means…"), steps people keep adding by hand, terms used often but missing from the ontology.
- Writes **proposals only** to `_inbox/dreams/<date>.md`: one file per run, each proposal with the change, the reason, a short redacted quote of the transcript line, how often it recurred, and the owner who must approve it. It never edits the foundation.
- Takes a focus, like the Managed Agents `instructions` field: for example "definitions and repeated corrections; ignore one-off debugging".
- Runs with tools limited to reading, plus writing only into the dreams folder (`--allowedTools "Read Glob Grep Write(_inbox/dreams/**)"`; to be verified in the build). The guard hooks still apply.

### 3.3 Running it (`dream.mjs`)
- `node .claude/hooks/dream.mjs` runs one dream now: extract, then `claude -p` with the dream skill, the chosen model and the limited tools.
- The installer sets up the nightly schedule at install (launchd on macOS, Task Scheduler on Windows, cron on Linux); the preview lists it before `--apply`. `node .claude/hooks/dream.mjs --unschedule` removes it, `--schedule` puts it back.
- Each run adds one change-log line: date, sessions read, proposals written. Never the content.

### 3.4 Into the loop
- The weekly review reads new dream files and puts their proposals in the right group (for you, for your foundation, for the kit), marked "from the dream", for approval like any other proposal.
- The check shows when the last dream ran, if dreaming is turned on.

### 3.5 Prove it (external answer key)
- A seeded transcript set in `testing/dream-fixtures/`: one correction repeated in three sessions, one one-off remark, one contradiction with the ontology, one email address.
- **Ready when:** the dream proposes the repeated correction and the contradiction, does not propose the one-off, and its output contains no email address. Then a planted check it must fail.
- Cost is reported for the fixture run.

## Phase 4. Release (v0.3.0, 2026-11-30)
- Tour and facilitator guide: the action log in Part 3, a mention of dreaming (opt-in) in Part 5 or the close.
- `CHANGELOG.md`, `KIT_VERSION` and plugin version 0.3.0; tag `v0.3.0`; CI green.
- Overview page: a short "while you are away" note on dreaming next to the weekly review.
- Upgrade the Northwind test client with `install.mjs --upgrade` and rerun the resume and dream tests on it.

## Risks
| Risk | Mitigation |
|---|---|
| Transcripts contain client or patient data, and proposals are committed | Extract only typed text; strict redaction tested against seeded personal data; short quotes; the model is the one the client already uses |
| The dream proposes noise | Proposals need a recurrence count and a quote; the weekly review is the filter; the fixture test checks that one-offs are left out |
| Running cost | Skip when nothing is new; caps on sessions and characters; Sonnet by default; cost shown per run |
| The action log misses an action | It uses the same classifier as the system guard, which already asks on anything it cannot classify; the resume test is the answer key |
| Scheduling differs by computer | Print first, install only on confirmation, and document all three systems |

## Order
Phase 1 (1.1, then 1.2) → Phase 2 → decisions above → Phase 3 → Phase 4. Each item finishes when its "Ready when" passes, not on a date.
