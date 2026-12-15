# Changelog

## 0.3.1 · 2026-12-15

- `humanizer` (blader/humanizer, MIT, pinned) installed globally in `~/.claude/skills/` by
  `/fsk:project-setup`; preloaded by `product-designer`; PR bodies pass through it.

## 0.3.0 · 2026-12-15

- Agents: `software-engineer` (frontend + backend + database) replaces the backend, frontend and
  database engineers; `devops-engineer` replaces the infra engineer; `product-designer` replaces the UI
  designer and works through Impeccable.
- Global rules: Karpathy guidelines, Ponytail and I-Have-ADHD ship with the kit and are installed in
  `~/.claude/rules/` by `/fsk:project-setup`, so they apply to every session and every subagent.
  `fsk-core` no longer repeats what they own.
- Upstream skills: `impeccable` (design) and `untangle-codebase` (owner-started refactor), pinned in
  `vendor.json` with their licenses.
- Removed `interface-design` (Impeccable owns design).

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
