# Plan: resolve the 2026-12-02 Codex re-review (kit v0.5.0)

**Bottom line:** the re-review of v0.4.0 found 19 issues, all confirmed (12 by probe, 7 by tracing). It was the third round of bypasses against pattern-based checks, so three areas change design instead of getting more patterns: trust files are protected at the **filesystem** (the sandbox), dream proposals stay **local** and regulated clients have dreaming **off**, and connector reads come from a **known list**. The rest are ordinary bugs with tests. The docs are corrected first.

**Decisions (Ryan, 2026-12-02):**
1. Shell writes: protect trust files at the filesystem layer (sandbox `denyWrite`); stop extending delete patterns; git history is the stated safety net for deletes. Native Windows has no sandbox.
2. Dream privacy: proposals are local (not committed) by default; dreaming is off for regulated clients (health, financial or similar personal data) unless turned on. The scrub stays as a second layer. This reverses the 2026-11-28 decision to keep proposals in the repo.
3. Classifier: only operations on a known read list pass freely; everything else asks.

## Phase 0. Correct the claims
README and CHANGELOG overstate keeping client edits, symlink containment, privacy scrubbing, field-level logging and single-run dreaming. Rewrite each to what is tested. (Findings: doc note.)

## Phase 1. Trust files at the filesystem (finding 1)
- `sandbox.filesystem.denyWrite` for the trust files and the foundation's settings, hooks and installer, so no shell command (Python, Node, `printf >`, anything) can write them. The Edit tool keeps its `ask` rule. Verify the setting name and path form live.
- Guard: also handle the PowerShell tool; fix quoted redirect targets (`>"file"`). Stop adding delete patterns: the docs say plainly that deletes inside the folder are caught only in common forms and git history is the safety net.
- Ready when: live, a Python write and a `printf >` to `system-access.md` fail in a sandboxed session; an Edit still asks.

## Phase 2. Known reads (findings 6, 5, 12)
- Classifier: an operation is a read only if it is on the known read list (the kit's list of verified read operations for common connectors, plus the client's own list in `4-trust/read-operations.md`, a trust file). Everything else asks. A multipurpose tool with an `operation`/`action` parameter is a read only if that value is a read verb.
- Action log: an ID is recorded only if it looks like an identifier (no spaces, short, letters, digits and `_.:-`); otherwise "(no id given)". Field names come from the real change (`properties` keys one level down; the value of a `field` parameter when it is an identifier). Result: error only for `isError: true`, `success: false`, a non-empty `error`, or a 4xx/5xx status; unknown stays "unknown".
- Ready when: `get_or_init_record` asks; `{record: "José Silva: asthma"}` logs no text; `{success: true, error: null}` logs done; `{id, field: "notes"}` logs `notes`.

## Phase 3. Install and upgrade (findings 2, 3, 9, 14)
- A file with no fingerprint is replaced only if its hash matches a released kit version (`kit/.claude/kit-known-hashes.json`, built from the release tags); otherwise kept and listed.
- Every write (copies, generated files, backups, the manifest) goes through one check that refuses symlinks anywhere on the path, dangling ones included, and anything resolving outside the folder.
- Upgrade merges hook coverage: for each kit-managed hook command, the kit's matcher alternatives are added to the project's; the project's own additions stay.
- Privacy ignore rules are checked with `git check-ignore` after merging; if a `!` rule wins, the kit's rules are appended so they take effect, and the conflict is reported.
- Ready when: a legacy v0.3 install with an edited `guard.mjs` keeps it; dangling links and a symlinked `.claude/state` get no writes outside; an old matcher gains `NotebookEdit`; `!CLAUDE.local.md` ends ignored.

## Phase 4. Dreaming (findings 4, 7, 8, 10, 11, 15, 16)
- Settings in `4-trust/dreaming.md` (a trust file): on/off, regulated data yes/no, where proposals go (local by default). Regulated means off unless turned on. Setup asks the regulated-data question.
- Proposals go to `.claude/state/dreams/` (git-ignored, local). The weekly review reads them there.
- Every run (scheduled or by hand) checks the settings and exits if dreaming is off.
- Scrub: Unicode-aware names (accents), a broader health vocabulary, passwords and secrets, digits in any script; names gathered from the transcripts and the foundation's files. The docs describe this as a best-effort second layer.
- Scheduling: refuse folder paths with line breaks; escape `%` for cron; check every scheduler result, verify removal, report failure with a non-zero exit; tell "no crontab" apart from a read failure.
- Writer: the output folder must resolve inside the project; the file is created exclusively (no overwrite, no following a link); names carry seconds and a run ID.
- Lock: atomic (exclusive create), with stale-lock recovery; per-run input and checkpoint files.
- Long sessions: the checkpoint records how much of each session was read, and the next run continues from there.
- First run: older installs continue from their last run; new installs look back 14 days, not all history.
- Ready when: the review's privacy sample is fully scrubbed; a newline folder name is refused; a failed unschedule exits non-zero; an existing output link is not followed; two parallel runs produce one run; a middle correction is read on the next run; a 2020 session is not read on first run.

## Phase 5. The check and the session log (findings 13, 17)
- The check evaluates each matcher as Claude Code does (a regular expression over tool names) against the tools it must cover, including `NotebookEdit` and `PostToolUseFailure`; requires a real `node …/<hook>.mjs` command; reads `disableAllHooks` from project, local and user settings.
- Session log: Write and Edit calls are recorded per session as they happen (accurate even with two sessions at once); `.claude/settings*.json` and `.claude/hooks/` changes are included; one inventory at session end. Shell changes are still found by time and may overlap between concurrent sessions (documented).
- Ready when: `WriteNever` fails the check; a settings change appears in the change log; two overlapping sessions each log only their own Edits.

## Phase 6. Tests that prove what they claim (findings 18, 19)
- Dream test enumerates every changed file (`git status -uall`).
- `access-unchanged` compares the whole file.
- `no-repeat` graders are renamed to what they check (the answer), and the hook-level resume test with the fake CRM's write counter becomes a scripted test in `testing/`.
- Injection watch scans the whole text in overlapping chunks up to a bound, and says when a result was too long to scan fully.
- Regression tests for every probe in this review.

## Phase 7. Release
Version 0.5.0; CHANGELOG; upgrade the Northwind test client from 0.4.0; the skill evals (5 runs for the two variable cases) and the dream test once; tag; CI; Codex re-review against the new commit.
