# Build record: client foundation kit, 2026-11-28

**What this is:** the record of the one working session (Ryan Ginsberg with Claude Code) that built the client foundation kit: what was asked, what Ryan decided, what research informed it, what was tested, and what is still open. The kit itself is documented in `../README.md`. Read that first to use the kit; read this to know why it is the way it is.

**Status:** v0.2.0, built and tested on a simulated client, not yet used with a real client. Own private repo: `Unified-Support-Solutions/client-foundation-kit` (moved out of MainBrain on 2026-11-28, Ryan's ruling: USS-owned, private, shared plugin plus upgrade).

## Open items (do these first)
| Item | Owner | Notes |
|---|---|---|
| ~~Get Chris's 2026-10-22 client setup prompt~~ | Dropped (Ryan, 2026-12-02) | The kit's own setup prompt replaces it. (Value Task 118979193511 tracked writing the original prompt; it was already completed on 2026-10-23.) |
| Upgrade path for clients already set up | **Built** | Shared skills update through the `foundation` plugin marketplace; tools update with `install.mjs --upgrade` (tested on the Northwind test client: 6 tools replaced, 2 missing `CLAUDE.md` rules listed, rerun changes nothing) |
| Client access to the private kit repo | Ryan, later | Ruled 2026-12-02: no client access until the foundation is proven solid. Then decide the route (read-only collaborators, a skills-only repo, or Ryan installs by hand) |
| Align evals with `claude plugin eval` | Idea | Claude Code ships a plugin eval runner (`claude plugin eval`); the kit's own eval format could move to it later |
| Overview page is behind the kit | Open | `overview.html` does not yet cover evals, hidden instructions or context rot. Republish to the same artifact URL after updating |
| Setup prompt: accept the "trust this folder" question | Open | Claude Code ignores a folder's permission settings until it is trusted. The facilitator checklist covers it; the setup prompt does not yet |
| Windows and Linux scheduling untested | Deferred (Ryan, 2026-12-02) | A CI job per OS on throwaway runners (install, schedule, read back, unschedule) would close it; not added until a client needs it |
| First real client run | Ryan | The untested list in `tour-test-2026-11-28.md` (interactive commands, Chat, Cowork, Windows, a real connected app, GitHub plugin install) is tested only with a real client |
| MainBrain findings, not logged | Ryan to decide | (1) MainBrain's Layer 4 folder is named "orchestration"; canon calls Layer 4 "Trust". (2) `memory/MEMORY.md` is about 40KB against a 24KB load limit, so it is cut off. (3) A per-prompt meaning hook over `value-vocabulary/` could help MainBrain itself. Owners: Aegis and Chris |
| NVIDIA Auto Ontology importer | Not started | Only for a client with a SQL warehouse. Read terms through its API or MCP server (its YAML export drops synonyms and certification) |
| Remote repo, tag v0.1.0, MainBrain registration | Squire | See the 2026-11-28 log line |

## What was asked, in order
1. Is there a standard prompt for setting up the five-layer architecture? **Finding:** no. The only one used (with a client, 2026-10-22) was never saved. Navigator searched MainBrain and the Compass repo.
2. Build a generic foundational setup for new clients. **Ruled:** prompt plus starter kit.
3. How should the ontology layer work, and how should hooks fill sessions with context and give prompts meaning? **Ruled:** build it; Lattice reviews the format. NVIDIA Auto Ontology evaluated as an optional path.
4. Tests that confirm the setup works, and session-end hooks. **Built:** the check script (`check.mjs`, first named `doctor.mjs`) and the SessionEnd change log.
5. Cross-surface research (Chat, Cowork, Claude Code). **Ruled:** verify against Anthropic's docs, then package skills as a plugin.
6. The "health analogy" research: a practice, not a folder. **Ruled:** start from one task, measure before and after, flag stale context.
7. Users cannot always name a task. **Built:** `find-next-task`.
8. Compare with MainBrain. **Ruled:** several users, rules for writes to outside systems, a decisions record.
9. Does it work from a parent folder, and does it overwrite the user's own setup? **Ruled:** a safe installer and a wrong-folder warning.
10. The trust-building exercise, the business menu, and connected apps (MCP). **Ruled:** a self-guided tour plus a facilitator guide; a business menu filled one task at a time.
11. Run the full tour end to end. **Done:** see `tour-test-2026-11-28.md`.
12. Evals and prompt injection. **Ruled:** both, plus a facilitator note.
13. Context rot. **Ruled:** staleness dates, a size limit on the instruction files, session habits.
15. End-of-week self-improvement. **Built:** `weekly-review` skill and `week-data.mjs` (v0.2.0). Tested live on the Northwind client: two proposals applied, the eval caught a regression the new steps caused (the at-risk flag disappeared), a third step fixed it, three decisions recorded, review saved with kit feedback. Its kit feedback found three bugs (slow evidence script, mismatched to-confirm counts, test probes in the client log), fixed in the same version.
14. Make it its own repo. **Ruled:** `Unified-Support-Solutions`, private, shared plugin plus upgrade. Built: the repo is a marketplace for the `foundation` plugin; `install.mjs --upgrade`; CHANGELOG and version file; CI running the hook tests and plugin validation.

## Design decisions and why
| Decision | Why |
|---|---|
| Folder names `1-data-identity-context` to `5-interface`, Layer 4 = Trust | Taken from the Five-Layer canon (`L2-customer-value-model/canon/canonical/five-layer-model-canonical-reference.md`); the a client check prompt already uses them |
| Setup starts from one recurring task, with a baseline | Value must show early; building all five layers first is the "organize for months" trap. Upkeep that costs more than it saves means simplify or drop |
| Ontology as plain Markdown with fixed labels | Clients edit it without tools; hooks parse it with no dependencies. Lattice approved with changes (kind, values, not, several homes with the first winning, retired, checked, source, acronym-safe matching, duplicate-key check). The kit stays neutral: no VFT terms in a client's ontology |
| Meaning added per prompt, briefing capped at 2,000 characters | Curation over volume. MainBrain's own session-start context overruns its budget; the kit avoids that |
| Facts that change are pointed to, never copied | A copy is out of date the next day. Clients won and lost stay in the CRM; the folder holds what "won" means and why deals are lost |
| Plugin carries skills only; hooks stay project hooks | Plugin skills reach Chat, Cowork and Code. A plugin copy of the hooks would run twice in Claude Code (Anthropic docs) |
| System guard defaults to "ask"; unknown actions ask | Trust layer: a change to an outside system needs a recorded rule. Reads always pass |
| Installer never overwrites | Copying the kit over an existing project would replace its `CLAUDE.md`, settings and `.gitignore`. The installer merges hooks and lines, and links an existing `CLAUDE.md` to `FOUNDATION.md` |
| Evals checklists are written by the task owner | Claude must not mark its own work. Scored by plain text match; judgment items go to a person; opt-in because each case costs a model call |
| Hidden instructions are data | Text in records, emails and pages can carry instructions. The system guard already blocks unapproved writes; the rule plus a watch step covers reads and drafts |
| One task per session; `checked:` dates; size limits | Long sessions degrade (seen in the tour test); written knowledge goes stale quietly; `CLAUDE.md` loads every session |

## Research used
- **Anthropic docs** (checked by a claude-code-guide agent, 2026-11-28): plugin platform support (skills in Chat, Cowork, Code; hooks and agents ignored in Chat) `claude.com/docs/plugins/platform-support`; plugin manifest and custom skill paths `code.claude.com/docs/en/plugins-reference`; marketplaces `code.claude.com/docs/en/plugin-marketplaces`; hooks merge across sources `code.claude.com/docs/en/hooks`; Projects sync from GitHub only by hand `claude.com/docs/connectors/github`; built-in commands `code.claude.com/docs/en/commands`. Not documented: project hooks and folder `CLAUDE.md` in Cowork.
- **NVIDIA Auto Ontology**: `github.com/NVIDIA/auto-ontology`, Apache-2.0, v1.3.0 (2026-11-24). SQL warehouses only, no CRM connector; read-only MCP server; YAML export drops synonyms and certification; multi-service stack; open security and correctness issues. Kept as an optional path.
- **Pasted research supplied by Ryan** (not re-verified here): cross-surface setups from heavy users; Microsoft Research on appropriate reliance and on confidence reducing critical thinking; a randomized study of consultants using AI; long-context retrieval ("lost in the middle"); an agent-capability checklist used for the evals and injection decision.

## Tested and verified
- Hook tests: 34 checks, run on a fixed sample ontology.
- `claude plugin validate`: passes; `"source": "./"` works.
- Live in Claude Code: session briefing, per-prompt meaning, `CLAUDE.md` and `CLAUDE.local.md` loading (in a normal folder), `@FOUNDATION.md` import, guard blocks, system guard, SessionEnd change log naming the person, wrong-folder warning, installer on an existing project (nothing overwritten; rerun changes nothing), evals (pass, and a planted failure), the full tour.
- Check script calibrated against seeded failures: duplicate synonyms, stale terms, stale files, oversized `CLAUDE.local.md`, missing baseline.

## Asks drafted (not sent)
To Chris, by Slack, from Ryan:
> Chris, can you paste me the setup prompt you gave a client on the 22 Oct call? The one Nectar wrote. It isn't saved anywhere in the brain, and I want to make it our standard five-layer setup prompt so a colleague and the next client start from the same thing.

## Related
- A five-layer check prompt for an earlier client: a client folder in MainBrain (not in this repo)
- Published overview page (private until shared): https://claude.ai/artifact/93V2JkQtV2PiUMopGuuJxW. Source: `overview.html`.
