# Changelog

Versions match `kit/.claude/KIT_VERSION` and the `foundation` plugin version. Clients upgrade tools with `node <kit repo>/kit/.claude/install.mjs <client folder> --upgrade`; the shared skills update through the plugin marketplace.

## 0.1.0 (2026-11-28)
First version. Five-layer client folder (Layer 4 = Trust); setup that starts from one recurring task with a baseline; ontology with per-prompt meaning; guards for secrets, deletes and outside-system writes; hidden-instruction watch; change log at session end; results, decisions and system-access records; evals per task skill; the check script; a non-overwriting installer with an upgrade mode; the shared **foundation** plugin (use-the-foundation, foundation-tour, find-next-task, expand-the-foundation, connect-a-system); facilitator guide; simulated-client test harness. Built and tested on a simulated client; see `docs/`.
