#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, lstatSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? process.cwd());
const checks = [];
const add = (name, ok, detail = '') => checks.push({ name, ok, detail });

const agentsPath = join(root, 'AGENTS.md');
const claudePath = join(root, 'CLAUDE.md');
const begin = '<!-- BEGIN ANGULAR-IONIC-SETUP:MANAGED -->';
const end = '<!-- END ANGULAR-IONIC-SETUP:MANAGED -->';

if (existsSync(agentsPath)) {
  const content = readFileSync(agentsPath, 'utf8');
  const begins = content.split(begin).length - 1;
  const ends = content.split(end).length - 1;
  add('AGENTS.md managed block', begins === 1 && ends === 1 && content.indexOf(begin) < content.indexOf(end), `begin=${begins}, end=${ends}`);
} else add('AGENTS.md exists', false, 'File not found');

if (existsSync(claudePath)) {
  const content = readFileSync(claudePath, 'utf8');
  const imports = content.match(/^\s*@AGENTS\.md\s*$/gm) ?? [];
  add('CLAUDE.md imports AGENTS.md once', imports.length === 1, `imports=${imports.length}`);
} else add('CLAUDE.md exists', false, 'File not found');

for (const dir of ['.agents/skills', '.claude/skills']) {
  const path = join(root, dir);
  if (!existsSync(path)) {
    add(`${dir} exists`, false, 'Directory not found');
    continue;
  }
  let skills = [];
  try {
    skills = readdirSync(path, { withFileTypes: true }).filter((entry) => entry.isDirectory() || entry.isSymbolicLink());
  } catch (error) {
    add(`${dir} readable`, false, String(error));
    continue;
  }
  add(`${dir} contains skills`, skills.length > 0, `entries=${skills.length}`);
  for (const entry of skills) {
    const skillDir = join(path, entry.name);
    const skillFile = join(skillDir, 'SKILL.md');
    if (!existsSync(skillFile)) {
      add(`${dir}/${entry.name}/SKILL.md`, false, 'Missing SKILL.md');
      continue;
    }
    const content = readFileSync(skillFile, 'utf8');
    const frontmatter = content.match(/^---\s*\n([\s\S]*?)\n---/);
    const valid = Boolean(frontmatter && /^name:\s*\S+/m.test(frontmatter[1]) && /^description:\s*\S+/m.test(frontmatter[1]));
    add(`${dir}/${entry.name} frontmatter`, valid, valid ? '' : 'Expected name and description in YAML frontmatter');
    try {
      const stat = lstatSync(skillFile);
      if (stat.isSymbolicLink() && !existsSync(skillFile)) add(`${dir}/${entry.name} symlink`, false, 'Broken symlink');
    } catch (error) {
      add(`${dir}/${entry.name} readable`, false, String(error));
    }
  }
}

for (const check of checks) {
  process.stdout.write(`${check.ok ? 'PASS' : 'FAIL'}  ${check.name}${check.detail ? ` — ${check.detail}` : ''}\n`);
}
const failed = checks.filter((check) => !check.ok).length;
process.stdout.write(`\n${checks.length - failed}/${checks.length} checks passed.\n`);
process.exitCode = failed ? 1 : 0;
