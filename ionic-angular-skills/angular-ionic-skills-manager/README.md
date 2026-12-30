# Angular + Ionic Project Setup Skill

Meta-skill to configure an existing Angular/Ionic/Capacitor repository for Codex and Claude Code.

## Contents

- `SKILL.md` — full orchestration workflow and routing policy.
- `references/skills-catalog.md` — verified starting catalog and install examples.
- `templates/AGENTS.md` — managed project instruction block.
- `templates/CLAUDE.md` — Claude Code import template.
- `scripts/validate-setup.mjs` — local validation helper.

## Install this meta-skill into both agents

From the project root, after placing this folder somewhere accessible:

```bash
npx skills add ./angular-ionic-project-setup --skill angular-ionic-project-setup --agent codex --agent claude-code --yes
```

Then invoke it in Codex or Claude Code to analyze and configure the current project.

## Notes

- The setup workflow installs skills locally to the project, not globally.
- The skill checks the live catalog before installation; the catalog in this package is a starting point, not a guarantee of current availability.
- Existing `AGENTS.md` and `CLAUDE.md` content is preserved.
- MCP registration is intentionally not performed automatically because it changes agent-level connection settings and is separate from installing an MCP helper skill.
