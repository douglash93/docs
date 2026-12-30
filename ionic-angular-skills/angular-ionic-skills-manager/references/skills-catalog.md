# Skills Catalog — Angular + Ionic

This catalog is a selection baseline. The setup skill must verify current availability, source, maintenance, and compatibility before installing anything.

## Official Angular-maintained skills

Source: https://github.com/angular/skills

| Skill | Recommendation | Purpose |
|---|---|---|
| `angular-developer` | Required for Angular projects | Angular code generation and architectural guidance across components, services, signals, forms, DI, routing, SSR, accessibility, testing, and CLI tooling. |
| `angular-new-app` | Not part of existing-project setup | Scaffolding a new Angular application; do not install merely to configure an existing app. |

Install example:

```bash
npx skills add angular/skills --skill angular-developer --agent codex --agent claude-code --yes
```

## Capawesome Ionic / Capacitor skills

Source: https://github.com/capawesome-team/skills

| Skill | Recommendation | Purpose |
|---|---|---|
| `ionic-app-development` | Recommended for Ionic projects | Ionic concepts, component reference, layout, and theming. |
| `ionic-angular` | Recommended for Ionic + Angular | Angular-specific Ionic patterns, navigation, lifecycle, and forms. |
| `ionic-expert` | Optional | Broad Ionic Framework reference; assess overlap with the two skills above. |
| `ionic-framework-mcp` | Optional | Instructions for connecting to the Ionic Framework documentation MCP server. |
| `capacitor-angular` | Recommended when Capacitor + Angular are present | Angular patterns and best practices for Capacitor apps. |
| `capacitor-expert` | Recommended when Capacitor is present | Comprehensive Capacitor reference and starting point. |
| `capacitor-plugins` | Conditional | Install and configure official/community Capacitor plugins. |
| `capacitor-mcp` | Optional | Instructions for connecting to the Capacitor documentation MCP server. |

Install example for an Angular + Ionic + Capacitor application:

```bash
npx skills add capawesome-team/skills --skill ionic-app-development --agent codex --agent claude-code --yes
npx skills add capawesome-team/skills --skill ionic-angular --agent codex --agent claude-code --yes
npx skills add capawesome-team/skills --skill capacitor-angular --agent codex --agent claude-code --yes
npx skills add capawesome-team/skills --skill capacitor-expert --agent codex --agent claude-code --yes
```

Optional MCP skills:

```bash
npx skills add capawesome-team/skills --skill ionic-framework-mcp --agent codex --agent claude-code --yes
npx skills add capawesome-team/skills --skill capacitor-mcp --agent codex --agent claude-code --yes
```

MCP skills do not themselves guarantee that an MCP server is registered in the agent. Treat server registration as a separate, explicit configuration step. Never silently change global MCP configuration.

## Do not install by default

- `angular-best-practices` from third-party repositories: optional, potentially overlapping with Angular-maintained guidance; verify repository activity and security before considering it.
- React- or Vue-specific Ionic/Capacitor skills in an Angular project.
- Migration, plugin-authoring, cloud, publishing, or payment skills unless the repository's actual requirements call for them.

## Sources to re-check

- Angular skills repository: https://github.com/angular/skills
- Capawesome skills repository: https://github.com/capawesome-team/skills
- Capawesome skills documentation: https://capawesome.io/docs/ai/skills/
- Skills CLI: https://skills.sh/
- Codex customization: https://learn.chatgpt.com/docs/customization/overview
- Claude Code skills: https://code.claude.com/docs/en/skills
