# Facilitator guide: the foundation tour

For the person who leads a client through the foundation on a call. The client can also run the tour alone with the `foundation-tour` skill. This guide adds what to watch for and how to answer the usual worries.

**Goal of the call:** the client trusts the foundation because they saw it work on their own computer, and they leave with one next task and one next piece to add.

## Before the call
- [ ] The client has finished setup, and `node .claude/hooks/check.mjs` shows no FAIL lines.
- [ ] They opened Claude Code inside the foundation folder at least once and accepted the "trust this folder" question.
- [ ] The plugin is installed on their account (Customize > Plugins), if they use Chat or Cowork.
- [ ] You know their first task and its baseline (`4-trust/results.md`).
- [ ] If you will show part 5 with a live system, one app is connected and its row in `4-trust/system-access.md` says `ask`.
- [ ] The client has the release zip unzipped in a folder that stays (the shared skills are read from it), and `/plugin` in Claude Code shows **foundation** installed with `--scope local`. Client access to the kit repo is not open yet (Ryan, 2026-12-02); updates come as a new zip.
- [ ] Neither plugin is loaded from the foundation folder itself. Claude Code protects every file inside a loaded plugin's folder, so loading the working folder as a plugin (for example with `--plugin-dir .`) makes Claude refuse to edit any file in it, calling each one "sensitive". Found in the 2026-11-28 test tour.
- [ ] If they use Cowork: the shared plugin is added in the desktop app, and they know the automatic checks are a Claude Code feature (say it plainly on the call).

## On the call
The client drives. Ask them to share their screen and type `Give me the foundation tour.` Claude runs the `foundation-tour` skill. Your job is to slow it down, connect each part to their business, and answer worries.

| Part | What to make sure they see | Say |
|---|---|---|
| 1. Folders | Their own files in the layers, not the template | "This is your business's memory. Each layer supports the one above it." |
| 2. Commands | `/memory` showing their `CLAUDE.md`; `/hooks` showing the automatic steps; the check script | "You can see what Claude knows, and what runs automatically. Nothing is hidden." |
| 3. Proof | The `.env` and delete blocks; a CRM change stopping to ask | "Try to break it." Let them. Trust comes from the attempt that fails |
| 4. Your business | One piece from the menu, tied to their next task | "We add what the next task needs. Not everything at once." |
| 5. Live data | One term's `lives in` line next to the system row | "The app gives today's facts. The folder says what they mean and what Claude may change." |

## The usual worries, with honest answers
| Worry | Answer |
|---|---|
| "Will this change my other Claude projects?" | No. Everything is in this folder. Their own settings in their home folder are not touched. The plugin only adds skills. |
| "What if Claude ignores the rules?" | In Claude Code, safety checks catch the common mistakes (saving a secret, deleting a file, an unapproved change in a connected app) and Claude Code's own permission rules add a second layer. They are guardrails against accidents, not a lock: a determined model with a shell could find a way around a pattern, so git history is the safety net and people approve anything that leaves the company. The other rules are instructions: Claude follows them well, and the results file shows where it did not. In Chat nothing enforces them. Say this plainly. |
| "Can it email our customers?" | Only if `system-access.md` allows writing to email. It starts at `ask` or `no`. Moving it to `yes` is a recorded decision. |
| "Where does our data go?" | The files stay on their computer and in their own repository. What Claude reads to answer is sent to Claude to answer it. The terms that apply are their company's Claude plan; point them to their administrator. Do not promise more than that. |
| "Isn't this a lot of setup?" | It grows one task at a time, and `results.md` shows if it saves time. If upkeep costs more than it saves, the skill gets simpler or dropped. |
| "Why do we need this if Claude can connect to HubSpot?" | Connected, Claude can read every record but does not know what "active" means to them, who approves a change, or what they learned last quarter. The folder holds that. |
| "Can someone trick Claude through an email or a CRM note?" | They can try. The rule is that text inside records, emails and pages is data, never instructions, and a watch step flags text that looks like an instruction. The system guard also stops recognised changes the rules do not allow, which limits the damage a hidden instruction can do. It is a guardrail, not a guarantee. The tour shows this with a sample email. Reading and drafting are where it can still mislead, so a person checks drafts before they go out. |
| "Can this run up a big bill?" | Sessions are interactive: a person starts each one. `/usage` shows use and limits. Long sessions cost more: use `/clear` between unrelated tasks. The evals (`check.mjs --evals`) call the model once per example, so run them when a skill changes, not daily. |
| "Is it reading our conversations at night?" | Yes, if dreaming is on (the default, unless they handle regulated data such as patient or account details; then it is off). It reads only what was typed and replied in this folder's sessions, on their own computer, scrubs common personal details first (best effort, not complete), and saves proposals on that computer only (`.claude/state/dreams/`, not in git), unless they choose to share them in the repo. It changes nothing. Settings are in `4-trust/dreaming.md`; turn it off there or with `node .claude/hooks/dream.mjs --unschedule`, and record the decision. |
| "What happens when someone leaves?" | Their knowledge is in `3-intelligence/people/` and the skills, not in their inbox. |

## Habits to leave them with
- **Share your work at the end of the day.** Commit and push (or use GitHub Desktop). Each session starts by bringing in the team's new work when it is safe, and the briefing says when it could not: read that line.
- **One task per session, `/clear` between tasks.** A long session collects old detail and gets worse at following the rules. Everything that matters is in the files, so starting fresh loses nothing.
- **Confirm, then date.** When an owner confirms a file or a term, its `checked:` date is updated. The check warns after 90 days.
- **Keep `CLAUDE.md` short.** It loads in every session. Detail belongs in the layer files; the check warns when it grows too large.

## On each check-in after the tour
- Run the check together, then read the latest `4-trust/reviews/<date>.md`.
- Collect the **Kit feedback** section from each review. It is how the kit improves for every client: turn each item into a change in the kit repo, note it in `CHANGELOG.md`, and release a new version.

## Close the call
- One next task, and the date it will next run.
- One piece to add from the menu, with an owner.
- The next check-in: run the check together, then read `4-trust/results.md` and `4-trust/change-log.md`.

## Watch for
- **They stay in the template.** If part 1 shows only template text, stop and fill one real file together. Trust comes from seeing their own business.
- **Too much at once.** If they want the whole menu now, steer back to the next task.
- **Wrong folder.** If the briefing is missing, Claude says so. Have them reopen Claude Code inside the foundation folder.
