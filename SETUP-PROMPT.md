# Starting the setup

The setup is a skill that comes with the foundation folder (`setup-foundation`). Nobody pastes a prompt.

**The simple route: open the folder and say hello.**
1. Get the foundation folder onto the client's computer. Either use the template repo (https://github.com/Unified-Support-Solutions/client-foundation-template: "Use this template" makes the client's own private copy, then clone it or open it in Claude Code), or run the installer: `node <kit>/kit/.claude/install.mjs ~/<Company>-foundation --apply`.
2. In the Claude desktop app, open the **Code** tab and start a session in that folder. In the terminal, run `claude` inside the folder. If asked whether to trust the folder, say yes: until then, Claude Code ignores the folder's permission settings.
3. Type anything, for example "hi". Claude cannot speak first, so the person sends the first message. While the folder is not set up, the session briefing tells Claude to start the guided setup, whatever that message says.

The shared skills (`setup-foundation`, `find-next-task`, the tour and the rest) travel inside the folder in `.claude/skills/`, so Claude Code needs no plugin install. The `foundation` plugin from this repo is for Cowork, where the folder's skills are not loaded.

**Existing project:** run the installer with the project folder. It never overwrites a file: it adds the foundation's hooks to the project's settings, adds its lines to `.gitignore` and `.gitattributes`, and saves the foundation's `CLAUDE.md` as `FOUNDATION.md`, linked from the project's own `CLAUDE.md`. Then open the project as above.

Claude Code must be opened **inside** the foundation folder, not a folder above it. From a folder above, the automatic checks do not run.

**If the setup does not start on its own** (for example, the hooks did not run), type: "Set up this foundation for me." The `setup-foundation` skill holds every step.

The setup starts from one piece of real work. It builds only the context that task needs, runs the task once, and measures the result against how the work is done today. The other layers grow from later tasks.
