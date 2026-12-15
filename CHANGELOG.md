# Changelog

## 0.2.0 · 2026-12-15

Rebuilt from scratch on the fullstack-skills-kit lineage. Breaking.

- Removed: the 12 previous agents and skills, all hooks, the pinned third-party skills and their
  installer, the Brazil business skills (business roles move to the separate `fbk` kit).
- Added: 7 role agents (`backend-engineer`, `frontend-engineer`, `database-engineer`,
  `infra-engineer`, `ui-designer`, `qa-engineer`, `code-reviewer`), each with its skills preloaded and
  instructions on when to use each.
- Added: 13 technology-agnostic behavior skills named object-practice.
- Core rules now live in `~/.claude/rules/fsk-core.md`, installed by `/fsk:project-setup`.
- Consistency tests for naming, agent → skill links, references and vendor neutrality.

## 0.1.0 · 2026-12-14

First version (superseded).
