# Dreaming

Settings for the foundation's dream: a nightly review of recent conversations that proposes improvements. Changing this file asks for approval; record the reason in `decisions.md`.

- Dreaming: on
- Regulated data: no
- Proposals: local

**Dreaming:** `on` or `off`. Every run checks this line first.
**Regulated data:** `yes` if this foundation's conversations can include health, financial or similar regulated personal data. With `yes`, setup turns dreaming off; turn it on only as a recorded decision.
**Proposals:** `local` keeps proposals on this computer in `.claude/state/dreams/` (not shared, not in git). `repo` writes them to `_inbox/dreams/`, shared with the team in the repository. The scrub removes common personal details before saving, but it cannot catch everything: use `repo` only when the conversations hold no regulated data.
