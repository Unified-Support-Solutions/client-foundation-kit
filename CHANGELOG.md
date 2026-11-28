# Changelog

Versions match `kit/.claude/KIT_VERSION` and the `foundation` plugin version. Clients upgrade tools with `node <kit repo>/kit/.claude/install.mjs <client folder> --upgrade`; the shared skills update through the plugin marketplace.

## Unreleased (toward 0.3.0)
- **Actions log** (`action-log.mjs`, `4-trust/actions.md`): every change Claude makes in a connected app is recorded (app, action, record, result; never content). Rule 14: check it before repeating a change. Live resume test: one write, not two.
- **Failure path:** the test CRM returns "company not found"; the tour has a "when something is not there" test. Live test: Claude reported not found, invented nothing, stopped after two failures.
- **Stopping points:** task skills need "Done when" and "Stop and ask when" (the check warns); rule 15, stop after two failures of the same action.
- **Working notes:** rule 16 and `.claude/state/working.md`; the session briefing shows work in progress.
- Plan for local dreaming: `docs/plans/2026-11-28-harness-and-dreaming.md` (Phase 3, not built yet).

## 0.2.0 (2026-11-28)
- **Weekly review** (`weekly-review` skill in the shared plugin): reads the week's evidence (`week-data.mjs`), proposes improvements for the user, for their foundation and for the kit, applies only what the user approves, reruns evals after skill or term changes, and saves `4-trust/reviews/<date>.md` with a kit-feedback section.
- Session briefing says when a review is due (7 days); the check warns after 14.
- Upgrade: run `node <kit repo>/kit/.claude/install.mjs <client folder> --upgrade`; the skill arrives through the plugin.

## 0.1.0 (2026-11-28)
First version. Five-layer client folder (Layer 4 = Trust); setup that starts from one recurring task with a baseline; ontology with per-prompt meaning; guards for secrets, deletes and outside-system writes; hidden-instruction watch; change log at session end; results, decisions and system-access records; evals per task skill; the check script; a non-overwriting installer with an upgrade mode; the shared **foundation** plugin (use-the-foundation, foundation-tour, find-next-task, expand-the-foundation, connect-a-system); facilitator guide; simulated-client test harness. Built and tested on a simulated client; see `docs/`.
