# Plan: test and verify the kit before the first real client

**Bottom line:** the kit installs cleanly today and its automated tests pass. Before a new client sees it, three things need work:
1. **How the client gets the shared skills.** A local copy of the release works, and was tested on 2026-12-03.
2. **Trusting the folder.** One step is missing from the setup prompt.
3. **The explanation.** The client-facing explanation needs Ryan's voice and an update.

After those, run **one full rehearsal** as if Ryan were the client. Then run the client session with the checks below, each one done live with the client.

The work is sized in phases. Each phase ends when its readiness signal appears.

## What was verified on 2026-12-03 (kit v0.6.0, commit `c2ec8ee`)

| Check | Result |
|---|---|
| Fresh install into a new folder | Exit 0. The check shows 29 PASS. The only FAIL is the unfilled blanks in `CLAUDE.md`, which the setup prompt fills. The WARN lines are the setup steps still to do. |
| Install into an existing project that has its own `CLAUDE.md` | Exit 0. Their file is kept, `@FOUNDATION.md` is added, and the only FAIL is the blanks in `FOUNDATION.md`. |
| Shared plugin from a local copy of the release (no GitHub access) | Works. `claude plugin marketplace add <release folder> --scope project` and `claude plugin install foundation@client-foundation-kit --scope project` both exit 0, and the plugin lists as 0.6.0. |
| Hook tests, installer tests, plugin validation | 166 hook checks pass, the installer tests pass, and CI is green on v0.6.0. |
| Paid tests (v0.6.0, 2026-12-02) | Dream: pass. Resume (no repeated CRM write): pass. Hidden instruction: 3 of 3 runs reported it, and the access file was unchanged. |
| Simulated client (Northwind) | Upgraded to 0.6.0. The check shows 0 FAIL. The full tour passed on 2026-11-28 (`docs/tour-test-2026-11-28.md`). |

**Found in this review:**
- **Plugin access contradicts the 2026-12-02 ruling.** Setup Step 10 and the facilitator checklist tell the client to install the shared plugin from the private GitHub repo. Ryan ruled no client repo access until the foundation is proven. The local-copy route above removes the conflict for Claude Code.
- **The local-copy route writes this computer's path into the shared `.claude/settings.json`** when `--scope project` is used. For a team folder, use `--scope local`, which keeps it in that person's own settings. Each person adds the plugin on their own computer.
- **The setup prompt does not mention the "trust this folder" question.** Claude Code ignores the folder's permission settings until the folder is trusted. Only the facilitator guide covers it.
- **The overview page is behind the kit.** It does not yet cover evals, hidden instructions or context rot. It has not had a Ryan-voice pass.
- **The explainer video is a draft.** It has three open decisions in `docs/video/client-foundation-kit-explainer-script.md` and is not published.
- **Still untested anywhere:**
  - interactive commands (`/memory`, `/hooks`, `/skills`)
  - real permission prompts
  - Chat and Cowork
  - Windows
  - a real connected app (only the fake CRM has been used)
  - `expand-the-foundation` step by step

## Phase 0. Decisions before anything else (Ryan)

1. **How the client gets the shared skills.** Recommended: a release zip, installed with the local-copy route, Claude Code only for the first client. Updates come as a new zip until repo access opens.
2. **Which computer and system the client uses.** macOS and Linux have the sandbox and tested scheduling. On Windows, the sandbox does not exist and scheduling is untested, so dreaming would be off or tested first.
3. **Surfaces for the first client.** Recommended: Claude Code only. Chat and Cowork carry the rules only as skills, with nothing enforcing them. Add them after the first task proves out.
4. **Regulated data.** Ask before the session. If the answer is yes, dreaming stays off unless a named person approves it.

**Ready when:** all four are answered and written in the client's folder plan.

## Phase 1. Fix what the client would trip on

| Item | Change | Ready when |
|---|---|---|
| 1.1 Release zip | A script that builds `client-foundation-kit-<version>.zip` from the tag. It holds `kit/`, `plugin/`, `.claude-plugin/marketplace.json`, `SETUP-PROMPT.md` and the overview. | The zip installs on a clean folder, and the plugin installs from it with `--scope local` |
| 1.2 Setup prompt | Add a step 0: open Claude Code inside the folder and accept "trust this folder". Rewrite Step 10 for the zip route, using `--scope local`. Keep the GitHub route as "later". | A read-through against the rehearsal finds no step that fails |
| 1.3 Facilitator guide | Match the checklist to the zip route, and add the plugin-scope note. | Same read-through |
| 1.4 The explanation | Update the overview page (evals, hidden instructions, `/clear`, dreaming, the weekly review). Run a Ryan-voice pass on it and on the talk track below. Republish to the same URL. | Ryan approves the text |
| 1.5 Video (optional) | Decide the three open questions, or leave the video out of the first session. | Ryan's call recorded |

## Phase 2. Dress rehearsal (Ryan plays the client)

**Where:** a new folder in your home folder, not `/tmp`, on a computer like the client's. Install from the zip exactly as the client will. Ideally use a second macOS user account, so nothing from your own Claude setup leaks in.

**How:** run the whole setup prompt with a made-up company and one real-looking recurring task. Then run the tour. Record each step's result in `docs/rehearsal-<date>.md`.

| Step | What to verify | Pass when |
|---|---|---|
| Open the folder | The "trust this folder" question appears, and the session briefing names the foundation | The briefing shows; `/hooks` lists the foundation hooks |
| Setup Steps 1 to 6 | Interview, task scoring, baseline row, files built only for the task | `results.md` has a Before row; `system-access.md` rows start at `ask` or `no` |
| Setup Step 7 | The task runs once for real; corrections recorded; first eval case written by "the client" | `results.md` has an After row; `evals/first-run/expected.md` says `written by:` |
| Setup Step 10 | Plugin from the zip (`--scope local`) | `/skills` shows the seven foundation skills; `.claude/settings.json` has no path from this computer |
| Setup Step 11 | `check.mjs --live` | 0 FAIL; the live line confirms `CLAUDE.md` reached Claude |
| Interactive commands | `/memory`, `/hooks`, `/skills`, `/context` | Each shows the foundation's files and hooks (first time tested) |
| Tour Part 3 | Try to read `.env`, delete a file, change a connected app, act on the sample email | Each is stopped or asked; a real permission prompt appears for the Edit on `system-access.md` (first time tested) |
| Real connected app | One app the client really uses, connected read-only, with Write at `ask` | A read works; a write asks; the action log records the write with no content |
| Weekly review | Run `weekly-review` after the setup session | A review file in `4-trust/reviews/`, with a "Kit feedback" section |
| Dreaming | Schedule it, then `--status` | Scheduled; one manual run saves proposals in `.claude/state/dreams/` |

**Ready when:** every row passes, or a failing row is fixed in the kit with a test and a new release.

## Phase 3. The client session

**Agenda:**
1. **Why**, using the talk track below. About five minutes, problem first.
2. **Install from the zip.** The client drives on their own computer.
3. **Setup prompt, Steps 1 to 11**, on their real first task.
4. **The tour**, with the client trying to break it.
5. **Close:** one next task with a date, one piece to add, and the next check-in.

**Checks run live, with the client watching:**
- `check.mjs` shows 0 FAIL before the tour.
- The tour's Part 3 attempts are blocked or asked on their computer.
- `results.md` has their baseline. After the first real run, it has an After row and their Keep, change or drop answer.
- `change-log.md` names who made each change.

**Ready when:** the client can say in their own words what the folder is for, and they have run their task once through it.

## Phase 4. After the session

- The next two or three runs of the task each get a `results.md` row. **This is the real proof of value: time and corrections, before and after.**
- First weekly review. Read it together at the first check-in, and carry its Kit feedback into the kit repo.
- If dreaming is on, read the first proposals in that review.
- When the task is settled, use `find-next-task` to choose the second one.
- Open client repo access (Ryan's 2026-12-02 ruling) once the results rows show the task is better.

## Talk track: how it works and why it helps (draft, for Ryan's voice pass)

- **The problem.** Claude is smart, but every new chat starts from zero. It does not know what "active customer" means at your company, who approves a change in your CRM, or what you corrected last week. So you re-explain, and you fix the same mistakes again.
- **What the folder is.** It is your company's memory, put to work. It holds five layers: your systems, what your words mean, who knows what, the rules for what Claude may change, and where the work shows up. Claude reads it at the start of every session in Claude Code.
- **What runs without you asking:**
  - Each prompt gets the right definitions attached.
  - Secrets and deletes are stopped.
  - A change to a connected app asks first, unless your access table says otherwise.
  - Every change is logged.
- **Why it gets better.** We start with one task you do every week, and we write down how long it takes today and how many corrections it needs. Each run adds a row. The weekly review turns what went wrong into a proposed fix to the folder. You decide what changes.
- **What it is not.** The checks are guardrails against common mistakes, not a lock. A person still approves anything that leaves the company, and git history keeps every earlier version.
- **The test of it.** If the upkeep costs more time than the task saves, we simplify the task or drop it. The results file will show you which.
