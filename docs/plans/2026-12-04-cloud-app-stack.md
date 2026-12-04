# Plan: the cloud app on Vercel and Supabase, built on the kit

**Bottom line:** the kit is the prototype of the cloud app's data model. The kit's reviewed Markdown (definitions, skills, rules, eval examples) stays Markdown. The kit's records (intentions, evidence, results, value, decisions, actions) become Postgres tables. Build in four stages, and open each stage only when its signal appears. Nothing is built yet. Stage 0 is the first real client using the kit as it is.

**Source:** the stack recommendation Ryan pasted on 2026-12-04. It came from a chat outside this repo; the full text is in that session's transcript.

**The stack, as recommended:**

| Part | Choice |
|---|---|
| Web app | Next.js and TypeScript on Vercel |
| Business data, sign-in, files | Supabase: Postgres, Auth, Storage |
| AI reasoning and tools | Vercel AI SDK, starting with Claude Sonnet. Our own test cases choose the production model. |
| Work that continues between interactions | Vercel Workflow SDK |
| Slack | Vercel Chat SDK with its Slack adapter |
| Finding knowledge | Postgres full-text search and pgvector, over reviewed documents |
| Quality and improvement | Langfuse, through OpenTelemetry |
| Development | GitHub Issues and pull requests, Actions, Vitest, Playwright |
| Outside tools | An MCP server on the official TypeScript SDK, with the same permission-checked functions as the web app and Slack |

**Accounts:** Vercel under the `unified-support-solutions` scope. Ryan cannot create projects in the Value-First Team scope.

## 1. How the kit maps onto the app

| Kit today (local folder, git) | In the cloud app |
|---|---|
| `ontology.md`, task skills, `CLAUDE.md` rules, eval examples | Stay as reviewed Markdown: "definitions, examples and operating instructions" |
| A task skill's steps | **Workflow:** trigger, steps, handoffs, owner |
| `intentions.md` | **Intended outcome**, and the person it is for |
| `value.md` evidence | **Evidence:** source, date, passage or record, who reviewed it |
| `results.md` | **Result:** baseline, actual outcome, review effort, ongoing cost |
| `decisions.md`, `system-access.md` | **Intervention:** what changes, who approves it, how success is judged |
| `actions.md` (written by a hook) | An action table, written by the app's own functions |
| Rules the guard enforces | Database rules and row-level access policies. They hold for every tool and person, not only in Claude Code. |
| Owner-written eval examples | Langfuse datasets. The owner still writes what good looks like. |
| The weekly review's kit feedback | Feedback in Slack attaches to the run and becomes a GitHub issue. The change is tested against reviewed and held-out cases before release. |
| Claude Code in the folder | Connects to the app through its MCP server, under the same system-access rules (`system-guard`, known reads) |

## 2. The shared data model

There are seven record types. Each one links to the records it rests on.

| Record | Holds | Rule the database enforces |
|---|---|---|
| workflow | trigger, steps, handoffs, owner | Has an owner |
| intention | who it is for, what needs to change for them, written when and by whom | Never edited to match what happened. Changes are added as dated lines. |
| problem | the observed delay, error, repeated effort or missed opportunity, and its evidence | Links to at least one evidence record |
| value hypothesis | assumptions, the calculation, uncertainty, missing information | **Never shown as delivered value.** It is labeled as a hypothesis wherever it appears. |
| evidence | source, date, passage or record, who reviewed it | Cannot be deleted |
| value entry | receiver, stage (expected, witnessed, shown, confirmed, settled), the receiver's own words and their source, notes | "Witnessed" needs evidence. "Confirmed" needs the quoted words and a source, and is recorded by a person, never an agent. It cannot be deleted. A history table keeps every change. |
| decision | what was decided, by whom, why, linked to the records behind it | Cannot be deleted |

Two choices are deliberate:
1. **The recipient's word is part of the model.** The stack recommendation's "result" measures delivery: the baseline against the actual result. The value entry records whether the result helped the person, in their own words. These are the Value-First Team's Value Entry and its five stages, already in kit v0.7.0.
2. **A value hypothesis is kept apart from value.** A calculated saving is a hypothesis until someone who received it says what changed. Calculations such as invoice age or scenario savings run in ordinary code or SQL, never in the model.

HubSpot and the accounting system keep their own records. The app stores references, the data it needs, and when each was last synced.

## 3. Stages

| Stage | Build | Opens when | Done when |
|---|---|---|---|
| **0. The kit** | Nothing new | Now | The first client has run one task three times, with intentions, results and value entries recorded |
| **1. The data model, read-only** | The Supabase schema above, with its rules. A script that loads one client folder into it one way (the files stay the original). A read-only dashboard on Vercel: intentions against what landed, results over time. | The first client's records exist, and someone wants a screen or questions across them | The dashboard shows the client's real records, and the loader runs again without duplicates |
| **2. The app is the original** | The MCP server over the same functions. Claude Code in the folder reads and writes through it. Sign-in through Supabase Auth, and row-level policies for each client. | Several people write at once, or a second client starts | Isolation tests pass: a session signed in for client A cannot read or write client B, through the app, the MCP server or SQL |
| **3. Slack, ongoing work, tracing** | Chat SDK in Slack, Workflow for research and approvals, Langfuse | There is real usage to trace, and approvals happen in Slack | One workflow shows separate client data, approved actions, safe retries and a measured cost per accepted result |

## 4. Risks

- **Keeping clients' data apart.** Supabase does not separate clients by itself. Row-level policies must be built deliberately and tested before any second client's data is in the database. This is the gate for Stage 2.
- **A dashboard that looks like proof.** Counts by stage are something to read, not a score. The dashboard shows words and evidence, and it never shows a percentage of value "landed".
- **One more vendor (Langfuse).** The kit's evals cover Stages 0 to 2. Add Langfuse when there is traffic to trace.
- **Building a product before the kit has met a client.** Each stage opens on its signal, not on a date.
- **Who owns the definitions.** The value entry, the stages and the intention are Chris's frameworks; mapping them onto HubSpot is Lattice's work. Walk the Stage 1 schema with Chris before building it.

## 5. Research that informs the design, but is not a dependency

RAW-RAG and ReAPO (preserve the evidence, keep simple baselines, measure whether a change helps); auto-ontology, Utopia and Relate (revisit when the simple model fails a real relationship or history question); Persistent Agent (its ideas on Slack, playbooks and ongoing responsibility); reusable skills repositories (adapt selected ones and test them).
