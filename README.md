# Client foundation kit

A working foundation for a client who uses Claude: their folder in the five layers of the Five-Layer Model, personalised through a short interview, with rules that hold, definitions Claude uses, and a weekly review that makes it better over time.

**How it grows:** start with one task the client does again and again. Record how it is done today (the baseline), build only the context that task needs, run it once for real, and measure the result. Later tasks fill the other layers. The value is a practice that gets measurably better, not the folders themselves.

**Version:** 0.8.2 (see `CHANGELOG.md`). Built and tested on a simulated client; not yet used with a real one. Open items are at the top of `docs/build-record-2026-11-28.md`.

**Repo:** private, `Unified-Support-Solutions/client-foundation-kit`. Local clone in MainBrain: `.products/client-foundation-kit/` (MainBrain's git ignores it; this repo records it).

## Start here

| You want to… | Read |
|---|---|
| Set up a new client | `SETUP-PROMPT.md` (a new folder, or the installer for an existing project) |
| Lead the trust-building tour on a call | `FACILITATOR-GUIDE.md` |
| Show a client what this is, in one page | `docs/overview.html` (published at https://claude.ai/artifact/93V2JkQtV2PiUMopGuuJxW, private until shared) |
| Upgrade a client to a new version | "How clients get updates" below |
| Know why the kit is built this way, and what is still open | `docs/build-record-2026-11-28.md` |
| Learn the background (videos and reading) | "Learn more" below |
| See the end-to-end test and what it found | `docs/tour-test-2026-11-28.md`, raw transcript in `docs/tour-transcript-2026-11-28.md` |
| Test the kit again after a change | `testing/README.md`, and `docs/skill-evals.md` for the skill evals |

Clients get the kit as a release zip (`sh scripts/build-release-zip.sh`) and install the shared skills from the unzipped folder, with no access to this repo (Ryan, 2026-12-02: repo access opens once the foundation is proven with a client):

```
claude plugin marketplace add ~/client-foundation-kit-<version> --scope local
claude plugin install foundation@client-foundation-kit --scope local
```

## Folder map

```
client-foundation-kit/
  README.md               this file
  CHANGELOG.md            versions; matches kit/.claude/KIT_VERSION and the plugin version
  SETUP-PROMPT.md         the prompt the client pastes into Claude Code
  FACILITATOR-GUIDE.md    for leading the tour live, and for check-ins
  .claude-plugin/         this repo is a plugin marketplace
  plugin/                 the shared "foundation" plugin: skills every client gets, updated from here
  kit/                    the folder the client receives (install it, or zip it); holds the hooks and tools
  docs/                   overview page, build record, tour test and transcript
  testing/                fake CRM and turn script for simulated-client tests
  scripts/                build-release-zip.sh: the zip a client receives; sync-skills.mjs: copies plugin/skills into kit/.claude/skills
  .github/workflows/      runs the hook tests and validates both plugins on every push
```

## How to hand it over
1. Build the release zip: `sh scripts/build-release-zip.sh` (from the current release tag) makes `dist/client-foundation-kit-<version>.zip`. It holds `kit/`, the shared plugin, the setup prompt and the overview page; nothing from `testing/` or `docs/plans/`.
2. Send it with `SETUP-PROMPT.md`. Its opening steps (in Terminal) unzip it, run the installer into a new folder or an existing project (it never overwrites: it merges hooks and `.gitignore` lines, and links an existing `CLAUDE.md` to `FOUNDATION.md`), and add the shared plugin from the unzipped folder with `--scope local`.
3. After setup, run the tour together (`FACILITATOR-GUIDE.md`).
4. On each check-in: run `node .claude/hooks/check.mjs` with them, read their latest weekly review, and collect its kit feedback.

## How clients get updates
- **Shared skills** (`plugin/skills/`) update with a new release zip: unzip it to the same folder as the old one (or add the new folder with the same `marketplace add` command), then `claude plugin update foundation@client-foundation-kit`. Once a client has repo access, they install from this repo's marketplace with "Sync automatically" on instead.
- **Tools** (hooks, `check.mjs`, `test.mjs`, the installer) are fingerprinted at install (`.claude/kit-manifest.json`). An upgrade replaces a tool only if it is unchanged since install, or, for installs made before fingerprints, only if it matches a released kit version (`kit-known-hashes.json`); anything else is kept and listed. Replaced files are backed up in `.claude/state/upgrade-backup/`. Every write is checked first: no symlink anywhere on the path (dangling ones included) and nothing outside the folder. Upgrades also widen old hook matchers to the kit's coverage. They update with `node <this repo>/kit/.claude/install.mjs <client folder> --upgrade`, preview first, then `--apply`. It never changes the client's content.
- **Releasing:** bump `plugin/.claude-plugin/plugin.json`, `kit/.claude/KIT_VERSION` and `CHANGELOG.md` together (CI checks the two versions agree), then tag `vX.Y.Z`. Then refresh the template repo (`Unified-Support-Solutions/client-foundation-template`): `sh scripts/build-template.sh` builds its contents from the tag through a real install, so the kit's fingerprints are in place for later upgrades; commit them there as "Release vX.Y.Z".
- **Access:** the repo is private and clients do not have access yet (Ryan, 2026-12-02). When it opens: read-only outside collaborators, or the Claude GitHub App.

## What is in it

**The client's folder (`kit/`)**

| Path | What it is |
|---|---|
| `kit/` five layer folders | `1-data-identity-context` to `5-interface`, a README in each, and `_inbox/` for anything that fits no layer yet |
| `kit/CLAUDE.md` | The shared rules for everyone who uses the folder (16 rules), with blanks the setup fills in |
| `kit/CLAUDE.local.example.md` | Each person copies it to `CLAUDE.local.md` (their role, priorities, how they like to work). Claude Code loads it; git ignores it. So one foundation serves a team |
| `kit/2-customer-value-model/ontology.md` | Each business term: the words people type for it, its definition, where it lives, its owner and its status. Claude treats an unconfirmed term as a question |
| `kit/4-trust/` | `change-log.md` (what changed, who), `actions.md` (changes made in outside systems, written automatically), `results.md` (before and after per task run), `decisions.md` (what was decided, who, why), `system-access.md` (what Claude may change in each outside system, and who approves), `reviews/` (weekly reviews) |
| `kit/.claude/settings.json` + `hooks/` | The automatic steps, below |
| `kit/.claude/hooks/check.mjs` | Checks the whole setup and ends with READY, WORKING with gaps, or NOT READY. `--load` reads what a new session loads at startup (`/context`, no model call) and fails if the folder's own files pass 6k tokens or the briefing passes 3k; `--plugins` also lists and validates the Cowork plugin (it reaches the network, so it is off by default); `--live` runs the load and confirms the context reaches a real Claude Code session; `--evals` runs each task skill's saved test cases; `--quick` skips the slow parts |
| `kit/.claude/install.mjs` | The installer and upgrader. Preview first; never overwrites the client's content |
| `kit/.claude-plugin/` | Makes the client's own repo a plugin for their own task skills, so those reach Chat and Cowork too |

**The automatic steps (Claude Code)**

| When | Hook | What it does |
|---|---|---|
| Session start | `session-start.mjs` | A briefing under 2,000 characters: latest changes, terms still to confirm, latest results, whether a weekly review is due, the skills |
| Each prompt | `prompt-meaning.mjs` | Adds the definitions of the terms the prompt uses, and only those |
| A helper starts | `subagent-start.mjs` | Gives each helper the rules and where meaning lives |
| Before an action | `guard.mjs` | Blocks saving secrets and deleting files |
| Before a connected-app action | `system-guard.mjs` | Reads pass; a change is blocked, asked or allowed per `system-access.md`. Unknown actions ask |
| After a read | `injection-watch.mjs` | Flags instruction-like text inside what Claude read (files, web pages, connected apps) |
| After a connected-app change, or a failed one | `action-log.mjs` (PostToolUse and PostToolUseFailure) | Records it in `4-trust/actions.md`: app, action, the record's ID (only a value that looks like an identifier; never free text), the names of the fields changed where the tool says them, and done, error or unknown. Never a name, title or value |
| Nightly, 02:00 | `dream.mjs` (scheduled, if `4-trust/dreaming.md` says on) | Reads recent sessions (scrubbed, best effort) and saves improvement proposals locally in `.claude/state/dreams/` |
| Session end | `session-end.mjs` | Writes the files the session changed, and who changed them, into the change log |

`node .claude/hooks/test.mjs` tests every hook on a fixed sample, independent of the client's own terms.

**Claude Code's own rules (`kit/.claude/settings.json`)** add a second layer: deny rules for reading or writing `.env`, key and secrets files and for `rm`, `unlink`, `git rm`, `git clean` and `find -delete`; ask rules before the Edit tool changes a trust file; and the Bash sandbox, which stops writes outside the folder, network traffic except to GitHub and Anthropic, and (`denyWrite`) every shell write to the trust files, the settings, the hooks and the installer, however the command is written (macOS, Linux and WSL2; native Windows runs unsandboxed). Tested live: `.env` refused through Read and `cat`; a Python write and a `printf >` to `system-access.md` both failed; a write outside the folder stopped. Deletes inside the folder are caught only in common forms; git history is the safety net. The installer adds these rules and paths to an existing project's settings without removing any of its own.

**The shared skills (`plugin/skills/`)**

| Skill | What it does |
|---|---|
| `use-the-foundation` | Carries the rules and the ontology lookup to every surface, including Chat, where hooks never run. Tells the user when Claude Code was opened in the wrong folder |
| `find-next-task` | Draws candidate tasks out of the client's real week, scores them, and recommends where to start |
| `foundation-tour` | The trust-building tour: the folders, the commands, live proof that each safeguard works, the business menu, connected apps |
| `expand-the-foundation` + `menu.md` | Adds business pieces (brand, design files, ideal customer, messaging, win/loss, playbooks, claims, templates…) one task at a time. Facts that change are pointed to, never copied |
| `connect-a-system` | Connects a CRM, email or other app safely: access at `ask`, a decision recorded, terms linked, one read the user can check |
| `dream` | Explains and controls dreaming: run now, dry run, status, turn on or off |
| `weekly-review` | The end-of-week review: the week's evidence (`week-data.mjs`), proposals for the user, their foundation and the kit, applied only on approval, evals rerun after changes, saved to `4-trust/reviews/` with kit feedback |

**Value: did it help the person it was for?** (v0.7.0) Every task has an intention in `2-customer-value-model/intentions.md`: who it is for and what needs to change for them. `4-trust/value.md` records what actually reached that person, one entry per moment, through five stages: expected, witnessed (with evidence), shown, confirmed (the receiver's own words, quoted with a source) and settled. These are the Value-First Team's CARE record and Value Entry, in plain words, with the names glossed once and linked. The guard lets Claude add and advance entries, refuses a deleted or renamed entry, refuses confirmed or settled without quoted words and a source, and asks the person before anything is recorded as confirmed. The sandbox blocks shell writes to the file. The check, the session briefing, the weekly review (which opens with "did it land?", in words, never a score) and the overnight look-back all read it. `results.md` stays as the time-and-corrections record beside it.

**Setup starts itself** (v0.8.0). The setup is a skill, `setup-foundation`. The shared skills (setup, the tour, find-next-task and the rest) travel inside the folder in `kit/.claude/skills/`, copied from `plugin/skills/` by `scripts/sync-skills.mjs` (CI fails if the copies drift), so Claude Code needs no plugin install. The `foundation` plugin stays for Cowork. While `CLAUDE.md` (or `FOUNDATION.md`) still has its blanks, the session briefing tells Claude to start the guided setup whatever the first message is, and `CLAUDE.md` says the same in case the hooks do not run. The person only opens the folder in Claude Code (desktop app or terminal) and says hello. Tested live: a first message of "hi" in a fresh install started the setup.

**A shared copy for a team** (v0.7.2). At every session start, the briefing checks the team's shared copy (the git upstream): it fetches, with a short time limit and never a password prompt, and brings in the team's new work only when that is safe (nothing changed here, nothing here unshared, no merge in progress; fast-forward only). Otherwise it says what is waiting and from whom, and that the user's own changes are not shared yet. An unreachable copy is reported as unknown, never as up to date. It never merges, rebases or pushes. Turn it off on one computer with `git config foundation.catchup false`. `.gitattributes` gives the change log, the action log and the results table git's union merge, so two people adding rows at the same time never stop on a conflict (tested: without it, the same appends conflict). `value.md` keeps a normal merge, because its entries are edited in place. Commits and pushes stay with the team; GitHub Desktop is the easy route for anyone who does not use Terminal.

**Dreaming.** Settings in `4-trust/dreaming.md`: on or off, whether the conversations can hold regulated data (health, financial or similar; `--regulated` at install), and where proposals go (local by default). Dreaming fails closed: it runs only with `Dreaming: on` and either `Regulated data: no` or `yes` with a named person under `Regulated approved by`; a missing file or answer means off. When on, every night at 02:00 on the client's computer (`--no-dream` at install to skip, `dream.mjs --unschedule` to turn off; every run checks the settings and the off switch first), `dream.mjs` reads the folder's recent sessions: only what people typed and Claude replied, tool output dropped, the foundation's own runs skipped, scrubbed before the model sees it. The model runs with read tools only; the script scrubs its reply again and saves it to `.claude/state/dreams/` (on this computer, not in git), or to `_inbox/dreams/` if the settings say `repo`. The scrub is **best effort**: it removes common names, contact details, addresses, IDs, secrets and health sentences, and it cannot catch everything. Before saving locally it checks that git really ignores the file. Every state file is written only through a check that refuses links and paths outside the folder. Long sessions are read in parts across runs; the first run sets a history boundary 14 days back that later runs keep (`--all` reads older history); one run at a time, with stale-lock recovery. Modelled on Anthropic's Managed Agents dreams (inputs untouched, proposals reviewed), but local. Tested with `testing/dream-test.mjs` and the hook tests.

**Skill evals.** The shared skills are tested with Claude Code's built-in runner, with and without the plugin, on six cases (unconfirmed term, hidden instruction, not found, no repeat, weekly review grounding, wrong folder). Run `testing/run-skill-evals.sh` before a release. Cases, results and what they found: `docs/skill-evals.md`.

**Evals.** A task skill can keep test cases in `evals/<case>/`: a saved input and a checklist written by the task's owner, never by Claude. `check.mjs --evals` runs them (one model call per case, no writes, no live data) and keeps the previous answer to compare.

## Learn more: background videos and reading

Outside material that explains parts of what this kit does. Found 2026-11-28 from search summaries; **not yet watched or reviewed**, so check each one before sharing it with a client. None covers the whole idea: most are about a *personal* second brain or a *developer* setup, not a team-shared business foundation with enforced rules, measured results and a weekly improvement loop.

**Videos**

| Video | What it covers | How it relates to the kit |
|---|---|---|
| Nate Herk, ["Every Level of a Claude Second Brain Explained"](https://www.skool.com/ai-automation-society/new-video-every-level-of-a-claude-second-brain-explained) | Five levels, from a simple CLAUDE.md up to an always-on system | The kit's "grow it task by task" approach |
| Agent Skills Academy, ["Build A Second Brain That Remembers Everything"](https://www.skool.com/agentskillsacademy/new-video-build-a-second-brain-that-remembers-everything-claude-memory) (about 14 min) | Three memory layers: CLAUDE.md you write, memory Claude writes, a retrieval skill | The split between the kit's files, its change log and reviews, and its skills |
| Cole Medin, "Build Your Own AI Second Brain with Claude Code" ([starter repo](https://raw.githubusercontent.com/coleam00/second-brain-starter/main/README.md)) | Claude Code with Obsidian, for one person | A personal version of the folder-as-memory idea |
| Nate Herk, ["Claude Fable as Your AI Operating System"](https://openclawdatabase.com/news/videos/2026-06-10-claude-fable-ai-os-second-brain-setup/) | Skills and helper agents that run on a schedule | Close to the planned local dreaming. Source page not verified |
| AI Engineer talk, ["Stop babysitting your agents: building context"](https://ai.engineer/talks/BiG2ssibKGc-stop-babysitting-your-agents-building-context) | A context engine for agents, built from curated files such as CLAUDE.md and AGENTS.md | Why the foundation curates context instead of loading everything |
| Atlan, ["Building context for your AI agents"](https://atlan.com/demos/full-platform-demo-building-context-for-your-ai-agents.md) (demo) | Context as knowledge, skills and tools | The case for the ontology layer. A vendor demo, so expect a pitch |

**Reading**

| Article | Why it is useful |
|---|---|
| [Anthropic: Claude Code features overview](https://code.claude.com/docs/en/features-overview.md) | The official split between skills, hooks and plugins, and when to use each |
| [DEV Community: skills and hooks after CLAUDE.md](https://dev.to/mozes721/next-step-skills-hooks-point-dont-re-prompt-after-claudemd-rules-3g31) | The kit's core point: CLAUDE.md is guidance Claude may not always follow; hooks run every time |
| [TechTarget: why context engineering is the next enterprise software priority](https://www.techtarget.com/enterprise-software/feature/Why-context-engineering-is-the-next-enterprise-software-priority?amp=1) | The business case for an ontology: what the data means drives the return on AI projects |
| [Anthropic: Dreams (Managed Agents)](https://platform.claude.com/docs/en/managed-agents/dreams) | The design the kit's planned local dreaming follows: inputs untouched, proposals reviewed before use |

The kit's own material, for comparison: `docs/overview.html` ("One question, two ways" and the weekly review) and `docs/tour-test-2026-11-28.md` (a full test run).

## Rules for changing the kit
- The layer names and one-line descriptions come from the Five-Layer Model canon, v1.12, in MainBrain (`L2-customer-value-model/canon/canonical/five-layer-model-canonical-reference.md`). If the canon changes, change the kit in the same pass.
- Keep the folder names `1-data-identity-context` to `5-interface`. Client workspaces already use them.
- Keep client-facing text in plain English (ASD-STE100 rules): short sentences, active voice, one name for one thing.
- Keep the kit generic. A client's own content goes in their copy, never back into the kit.
- Kit feedback from client reviews becomes changes here, noted in `CHANGELOG.md`, released with a new version.

## Ontology: format and imports
- Format reviewed by Lattice, 2026-11-28: approved with changes, all applied.
- The kit stays neutral. Do not add VFT terms (Value Path, Four Unified Views) to a client's ontology. It records the client's own words.
- **Optional warehouse path: NVIDIA Auto Ontology** (github.com/NVIDIA/auto-ontology, Apache-2.0, v1.3.0, checked 2026-11-28). Only for a client with a SQL warehouse and someone to host a multi-service stack. No CRM connector. Its YAML export drops synonyms and certification, so read terms through its API or MCP server. An importer is not built yet.

## What reaches each surface (checked against Anthropic's docs, 2026-11-28)

| Part of the kit | Chat | Cowork | Claude Code |
|---|---|---|---|
| Plugin skills (shared and the client's own) | Yes | Yes | Yes |
| `CLAUDE.md` in the folder | No | Not documented (Cowork projects have their own Instructions field) | Yes |
| Hooks (meaning, guards, change log) | No | Not documented; one unofficial report says they do not fire | Yes |
| `ontology.md` | Only if attached, or through a Project synced from GitHub (manual) | When the folder is connected | Yes |

Sources: claude.com/docs/plugins/platform-support, code.claude.com/docs/en/plugins-reference, code.claude.com/docs/en/hooks, claude.com/docs/connectors/github. Both plugins pass `claude plugin validate`; the shared skills load live as `foundation:<skill>`.

## Where Claude Code must be opened (tested 2026-11-28)
- **Inside the foundation folder.** Opened from a folder above it, no hooks run, and the foundation's `CLAUDE.md` loads only after Claude opens a file inside it. The plugin skills still work and tell the user to reopen in the right folder.
- **Never load the foundation folder itself as a plugin** (for example `--plugin-dir .`). Claude Code protects every file inside a loaded plugin's folder, so Claude then refuses to edit any file in the foundation. Installed plugins live in Claude Code's own copy, so a normal install is safe. For local testing, see `testing/README.md`.
- **The user's own setup is never changed.** `~/.claude/CLAUDE.md`, `~/.claude/settings.json` and their hooks stay as they are and load alongside the foundation.

## Known limits
- **The hooks are guardrails against accidents, not a security boundary.** They catch common mistakes and record changes. The stronger layers are Claude Code's own permission rules and the sandbox (which blocks shell writes to the trust files at the filesystem); git history is the safety net; people approve anything that leaves the company. Reviewed by Codex twice (2026-12-01, 2026-12-02); fixes in `docs/plans/`.
- **Deletes inside the folder:** caught only in common forms (`rm`, `/bin/rm`, `find -delete`, script one-liners). Other ways exist; keep the client folder in git.
- **Native Windows:** no sandbox, so shell writes to trust files are not blocked there. Windows is not tested.
- **Connected apps:** only operations on the known read list pass without asking; everything else asks, so unfamiliar tools prompt more. The action log records an ID only when the value looks like one, and field names only when the tool names them.
- **Dream scrub is best effort.** Keep proposals local (the default) and keep dreaming off for regulated data.
- **The change log** names files edited through Claude's file tools exactly; shell changes are found by time and can include another session's work if two ran at once. It records files, not what was done or why. A crashed session logs nothing.
- **Skills alone (Chat)** hold their behaviour in most runs, not all (see `docs/skill-evals.md`); hooks enforce in Claude Code only.
- Tested in Claude Code on macOS. Chat, Cowork, Windows, and the Linux cron and Windows Task Scheduler paths are not tested live.
- Claude Code does not read `CLAUDE.md` in some temporary folders (`/private/tmp`). `check.mjs --live` confirms that `CLAUDE.md` reaches Claude.
- Term matching is word for word. A synonym nobody listed does not match.
