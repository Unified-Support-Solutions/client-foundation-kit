# Changelog

Versions match `kit/.claude/KIT_VERSION` and the `foundation` plugin version. Clients upgrade tools with `node <kit repo>/kit/.claude/install.mjs <client folder> --upgrade`; the shared skills update through the plugin marketplace.

## 0.8.2 (2026-12-04)
From the first real setup (Ryan, Claude desktop app, sandbox on, auto permission mode): one fix per finding, each with a test.
- **Auto mode answered the "ask" prompts.** In auto, bypass or don't-ask permission mode nobody sees an "ask", so the system guard and the trust-file guard now refuse instead, and say how to get a person (switch to the default mode). The setup skill and the tour check the mode first.
- **Trust files from the shell:** refused with "use the Edit tool, which asks the person", instead of a bare sandbox error.
- **The Bash guard read here-document text as commands:** text written by a here-document is data now, and a block says which command or pattern matched.
- **"chosen (reason)"** counts as chosen in the task-candidates check (and "candidate (…)" as a candidate).
- **Dreaming:** a session is read 20,000 characters per run (was 6,000), 80,000 in total; skill and file text the app loaded is not conversation; team members (from CLAUDE.md's "Who we are", CLAUDE.local.md and the people files) are exempt as whole names; sentence starters such as "Step" or "Hi" are not names; dates and times survive the scrub.
- **Scheduling inside the sandbox:** `--status` says the scheduler cannot be read there instead of "not scheduled", and the check reports that; `--schedule` prints the one command to run in Terminal when the sandbox blocks it, and the setup skill expects that.
- **Injection watch:** reading the foundation's own rule files (CLAUDE.md, the READMEs, `.claude/`) is not scanned; the layers, `_inbox/` and everything from outside still are.
- **The check no longer calls `claude plugin`** (which reaches the network) unless asked with `--plugins`.
- **Known reads:** the claude.ai connectors' read-only tools (HubSpot, Gmail, Calendar, Drive, Docs, Sheets, Slides, Slack, Linear), 60 to 102, so reads are no longer logged or asked as changes.
- **Skill text:** the regulated-data question explains what counts (and that most teams answer no); the tour says what each command shows in the desktop app, that the meaning test must be typed as a plain message, and finds its sample email and menu inside the folder (the plugin-only path did not resolve once the skills moved into the folder).
- **Tests:** 12 new checks; 4 older ones updated to the new behaviour.

## 0.8.1 (2026-12-04)
- **Template repo:** `Unified-Support-Solutions/client-foundation-template`, a GitHub template holding just the foundation folder. `scripts/build-template.sh` builds it from a release tag through a real install, so the kit's fingerprints ship with it and later upgrades recognize every kit file.
- The check's unfilled-blanks line now says to open Claude Code and say hi.
- The repository's history was rewritten to remove client names from the build record and early READMEs (Ryan, 2026-12-04). Commit ids from before this change no longer match.

## 0.8.0 (2026-12-04)
Setup starts itself: open the folder in Claude Code and say hello.
- **The setup is a skill** (`setup-foundation`): it opens with what the folder is for, asks one question at a time, and runs the steps the setup prompt held. `SETUP-PROMPT.md` is now a short guide to starting it.
- **Shared skills travel with the folder:** `kit/.claude/skills/`, copied from `plugin/skills/` by `scripts/sync-skills.mjs`; CI fails if they drift; the installer treats them as kit files (replaced on upgrade). Claude Code needs no plugin install; the plugin is for Cowork. (Checked against the Claude Code docs: a project's marketplace settings do not install the plugin by themselves.)
- **Setup mode:** while `CLAUDE.md` or `FOUNDATION.md` has blanks, the briefing tells Claude to start the setup whatever the first message says; `CLAUDE.md` carries the same instruction for sessions where hooks do not run.
- **Tested:** 4 new hook checks; live, a first message of "hi" in a fresh install started the guided setup.

## 0.7.2 (2026-12-04)
A small team stays in step through the shared copy.
- **Catch up at session start:** the briefing fetches and fast-forwards when nothing changed here and nothing here is unshared; otherwise it names what is waiting and from whom. Unreachable means unknown. Never merges, rebases or pushes. `git config foundation.catchup false` turns it off on one computer.
- **Conflict-free logs:** `.gitattributes` with union merge for the change log, action log and results table; the installer adds its lines to an existing `.gitattributes`. Calibrated: without it, two people's appends conflict.
- **Tests:** 7 new hook checks against a local shared copy with two teammates' folders.
- Not built (Ryan, 2026-12-04): committing and pushing at session end, and a check or setting for sync. Commits and pushes stay with the team.

## 0.7.1 (2026-12-04)
From the MainBrain repo-structure review of 2026-12-04: the kit's own load and cost are measured and held down.
- **Startup load:** `check.mjs --load` reads `/context` (no model call) and fails if this folder's instruction files pass 6k tokens or the briefing passes 3k; the total is reported, with a warning above 25k, because most of it comes from the computer's own tools and connected apps. `--live` runs it too. Measured on the Northwind test client: 1.5k for the folder's files, 0.8k for the briefing, 17.9k in total on the builder's Mac.
- **Hook cost:** tests hold the briefing under 2,000 characters, the meaning step to six definitions and 3,000 characters per prompt, and every hook under a second. Measured: 22 to 28 ms per hook call.
- **Meaning step:** the six-term cap now says how many terms it left out, instead of dropping them silently, and long definitions are cut at 3,000 characters.
- **Rehearsal:** the readiness plan seals the expected results before the rehearsal runs, with a different grader.
- Not adopted, with reasons in the session: logs out of git (the trust records are the team's shared record), folder-scoped rules and role files (later; small payoff at today's size).

## 0.7.0 (2026-12-04)
Adds the recipient's side, from the Value-First Team's Value Graph canon: time saved shows whether a task got faster; this shows whether it helped the person it was for. Plain words on client surfaces, with CARE record and Value Entry named once and linked. Built before the walk with Chris (Ryan, 2026-12-04); the shape can change after it.
- **Intentions:** `2-customer-value-model/intentions.md`: who each task is for and what needs to change for them, written when the task is chosen and kept apart from what landed.
- **What landed:** `4-trust/value.md`: one entry per moment, five stages (expected, witnessed, shown, confirmed, settled). Words, never a score; never deleted; the doer never confirms.
- **Enforced in Claude Code:** the guard lets Claude add and advance entries, refuses a deleted or renamed entry, refuses witnessed without evidence and confirmed or settled without the receiver's quoted words and a source, and asks the person before anything is recorded as confirmed. The sandbox blocks shell writes to the file.
- **Read everywhere:** the check (a VALUE section; counts by stage, never a percentage; entries waiting over 30 days), the session briefing (entries still waiting), the weekly review (opens with "did it land?"), the overnight look-back (flags a receiver's words as a possible note), `find-next-task` (who receives the task), the setup prompt (Step 3 asks who it is for; Steps 5 and 7 write the intention and the first entry), and rule 17 in `CLAUDE.md` and the Chat rules.
- **Upgrade:** adds both files to existing clients and reports rule 17 for the client's `CLAUDE.md`.
- **Tests:** 17 new hook checks.

## 0.6.1 (2026-12-03)
Getting ready for the first real client (`docs/plans/2026-12-03-first-client-readiness.md`). No change to the hooks or the installer.
- **Release zip:** `scripts/build-release-zip.sh` builds `dist/client-foundation-kit-<version>.zip` from a release tag: the foundation, the shared plugin, the setup prompt and the overview.
- **Shared skills without repo access:** the client adds the plugin from the unzipped release with `--scope local`, so the path stays in their own gitignored settings. Tested from the zip.
- **Setup prompt:** new opening steps in Terminal (unzip, install, git init, add the plugin, start Claude Code and accept "trust this folder"). Step 10 covers Cowork, and says never to add the foundation folder itself as a plugin by its path.
- **Facilitator guide and README:** match the zip route and the 2026-12-02 ruling on repo access.

## 0.6.0 (2026-12-02)
Resolves the third Codex review (`docs/plans/2026-12-03-third-review-remediation.md`): 13 findings, each with a test that fails on 0.5.0 and passes now, except where noted. No design changes. Reviews pause after one Codex pass over this code until a real client uses the kit.
- **Upgrades keep client edits for good:** edited files are recorded as the client's in the manifest, so a second upgrade keeps them too.
- **Refused paths stop the run:** the installer lists refused paths, does not schedule dreaming through them, and exits with code 2. It also reports files in `.claude/state` that git already tracks.
- **Dreaming fails closed:** it runs only with `Dreaming: on` and either `Regulated data: no` or `yes` with a named person under `Regulated approved by`. A missing file or answer means off.
- **Local proposals stay out of git:** before saving, the dream checks that git really ignores the file; the installer and the check probe the real destinations.
- **State writes:** every dream state file is written through one check (no link on the path, inside the folder).
- **Lock:** an empty or new lock counts as a run starting; a stale lock is reclaimed by rename and verified, so only one run wins.
- **History boundary:** saved on the first run and kept; older unseen sessions are read only with `--all`.
- **Checkpoint:** offsets index the original session text; only the part read is scrubbed, so names learned later no longer make a run skip text.
- **Known reads per connector:** `4-trust/read-operations.md` uses `connector: operation`; a read listed for one connector does not pass on another; nested `operation`/`action` parameters are checked. `Read: no` denies anything named like a read.
- **Action log results:** reads MCP result envelopes (including JSON inside text); `done` only with positive evidence, otherwise `unknown`; "Failed: …" and nested `success:false` are errors.
- **The check:** reads the effective sandbox (project and local), fails if local settings turn it off or a trust file is not protected, and tests connector coverage over several MCP name shapes.
- **Tests:** 166 hook checks; installer tests for two upgrades, refused paths and tracked state. The paid tests now require every model run to succeed and every run to report the hidden instruction (injection), count writes after each session (resume), and find every proposals file on disk (dream). Three new hook checks (linked state, concurrent start, the dream test's file search) do not fail on 0.5.0, because 0.5.0 already behaved correctly there; they stay as guards.
- **Docs:** the dream skill describes where proposals really go; the eval write-up reports counts without claiming a cause.
- **Found while upgrading the Northwind test client:** the release record (`kit-known-hashes.json`) is now always replaced on upgrade (it was kept as the client's, so new release hashes never arrived); the upgrade reports old-format entries in `4-trust/read-operations.md`; connector names in that file are normalised like the hook's (`claude_ai_` and `plugin_` prefixes); the hook tests run on known trust files instead of the client's own rows.

## 0.5.0 (2026-12-02)
Resolves the 2026-12-02 Codex re-review (`docs/plans/2026-12-02-rereview-remediation.md`). Three areas changed design instead of adding patterns.
- **Trust files at the filesystem:** the sandbox's `denyWrite` blocks every shell write to the trust files, settings, hooks and installer (live: Python and `printf >` writes failed). Guard handles PowerShell and quoted targets; delete patterns are not extended further.
- **Known reads:** only operations on a read list (the kit's plus `4-trust/read-operations.md`) pass; everything else asks; a non-read `operation` parameter makes a change.
- **Dreaming local, regulated clients off:** `4-trust/dreaming.md`; proposals in `.claude/state/dreams/` by default; `--regulated` and a setup question turn dreaming off. This reverses the 2026-11-28 decision to keep proposals in the repo.
- **Install and upgrade:** every write checked for symlinks (dangling included) and containment; legacy installs keep edits unless a file matches a released version; hook coverage merged on upgrade; privacy ignore rules checked with git.
- **Dreaming safety:** Unicode-aware scrub with health sentences, secrets and any-script digits; long sessions continued across runs; 14-day first run; atomic lock; per-run files; exclusive, link-free output; cron line breaks refused and `%` escaped; failed unschedule reported; every run checks the off switch.
- **Action log:** IDs only when they look like IDs; real changed fields; done, error or unknown from structured signals.
- **Check and change log:** matchers evaluated as Claude Code does; real commands required; `disableAllHooks` read from all settings; per-session tracking of file-tool edits; settings changes logged.
- **Tests:** 142 hook checks; `testing/installer-test.mjs` (in CI, calibrated against v0.4.0); `testing/resume-test.mjs` (real write counter); whole-file access grader; honest no-repeat grader names; injection watch scans the whole result.

## 0.4.0 (2026-12-01)
Resolves the 2026-12-01 Codex review (`docs/plans/2026-12-01-review-remediation.md`).

> **Overstated, per the 2026-12-02 re-review (fixed in 0.5.0):** shell commands (Python, Node, `printf >`, PowerShell) could still write trust files and delete files; older installs without fingerprints lost client edits on upgrade; dangling symlinks and backup paths could write outside the folder; the dream scrub missed accented names, some health words, passwords and non-ASCII digits; free text could pass as a record ID; two dream runs could still overlap. See `docs/plans/2026-12-02-rereview-remediation.md`.
- **Honest safety claims:** the guide, overview page, README, tour and video call the checks guardrails against accidents, not a lock; CI fails on the old overclaims.
- **Write control:** delete guard checks each part of a command (and script one-liners); secret paths checked after resolving symlinks and Windows separators; trust files and settings ask the person; Claude Code deny/ask rules and the Bash sandbox ship and merge into existing projects (live-tested); classifier: a change verb anywhere is a change; access rows match exactly; "Read: no" denies; broader injection watch over more tools.
- **Dreaming:** read-only model; the script scrubs (names outside the team, contact details, addresses, IDs, health details) and writes `_inbox/dreams/<date>-<time>.md`; per-session checkpoint; one run at a time; "off" remembered; escaped plist and quoted cron line.
- **Install and upgrade:** kit tools fingerprinted, client edits kept, replaced files backed up, no writes through symlinks out of the folder; the check tests real matchers, `disableAllHooks`, deny rules, the sandbox and git's real ignore state.
- **Correctness:** saved state no longer deleted by the stamp cleanup; compaction keeps the first stamp; deletions logged; Windows line endings; overlapping terms; action log records ID and field names only, `success:false` and failed calls (`PostToolUseFailure`) as errors; failed eval runs and a failed health check never look healthy; date windows bounded.
- **Skill:** `use-the-foundation` opens with two checks (is the foundation running; hidden instructions).
- Tests: 112 hook checks (the review's probes included); dream test; skill evals with stricter graders (`docs/skill-evals.md`).

## 0.3.1 (2026-11-30)
- **Skill evals** with Claude Code's built-in runner: six cases in `plugin/evals/` (unconfirmed term, hidden instruction, not found, no repeat, weekly review grounding, wrong folder), each run with and without the plugin. All six score 1.00 with the plugin; mean difference over plain Claude +0.34. Run with `testing/run-skill-evals.sh`; results in `docs/skill-evals.md`.
- **Fix found by the evals:** `use-the-foundation` now opens with a "First: hidden instructions" check, and its description names emails and records, so Claude reports a hidden instruction instead of ignoring it silently (0.83 to 1.00).

## 0.3.0 (2026-11-30)
- **Dreaming** (`dream.mjs`, `dream-data.mjs`, `dream-prompt.md`, `dream` skill): a nightly run on the client's computer reads recent sessions (typed text and replies only; tool output dropped; emails, links and long numbers redacted; foundation runs skipped), compares them with the files, and writes proposals to `_inbox/dreams/<date>.md`: recurring corrections, contradictions, stale entries, missing terms, duplicates. It may write only that file, and it skips at no cost when nothing is new. On at install and upgrade (`--no-dream` to skip; `--unschedule` to turn off). Runs on the client's default model. The weekly review reads its proposals.
- End-to-end test on seeded transcripts (`testing/dream-test.mjs`): proposes the repeated correction and the contradiction, does not propose the one-off, writes no contact name, email, phone or account number, changes nothing else; a planted check fails as it should.
- **Actions log** (`action-log.mjs`, `4-trust/actions.md`): every change Claude makes in a connected app is recorded (app, action, record, result; never content). Rule 14: check it before repeating a change. Live resume test: one write, not two.
- **Failure path:** the test CRM returns "company not found"; the tour has a "when something is not there" test. Live test: Claude reported not found, invented nothing, stopped after two failures.
- **Stopping points:** task skills need "Done when" and "Stop and ask when" (the check warns); rule 15, stop after two failures of the same action.
- **Working notes:** rule 16 and `.claude/state/working.md`; the session briefing shows work in progress.

## 0.2.0 (2026-11-28)
- **Weekly review** (`weekly-review` skill in the shared plugin): reads the week's evidence (`week-data.mjs`), proposes improvements for the user, for their foundation and for the kit, applies only what the user approves, reruns evals after skill or term changes, and saves `4-trust/reviews/<date>.md` with a kit-feedback section.
- Session briefing says when a review is due (7 days); the check warns after 14.
- Upgrade: run `node <kit repo>/kit/.claude/install.mjs <client folder> --upgrade`; the skill arrives through the plugin.

## 0.1.0 (2026-11-28)
First version. Five-layer client folder (Layer 4 = Trust); setup that starts from one recurring task with a baseline; ontology with per-prompt meaning; guards for secrets, deletes and outside-system writes; hidden-instruction watch; change log at session end; results, decisions and system-access records; evals per task skill; the check script; a non-overwriting installer with an upgrade mode; the shared **foundation** plugin (use-the-foundation, foundation-tour, find-next-task, expand-the-foundation, connect-a-system); facilitator guide; simulated-client test harness. Built and tested on a simulated client; see `docs/`.
