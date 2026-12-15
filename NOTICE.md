# Notice

The kit's own skills, agents and rules are original work under the MIT license (`LICENSE`).

## Shipped upstream content

These files are copied from their upstream repositories at the commits pinned in `vendor.json`, under
their own licenses. Text is unchanged, except a header comment and a one-line fsk note added at the top
of each global rule, and frontmatter removed so the file works as a rule.

| Content | Upstream | License | License file |
|---|---|---|---|
| `plugin/skills/global-setup/assets/global/karpathy-guidelines.md` | github.com/forrestchang/andrej-karpathy-skills | MIT | `assets/global/licenses/karpathy-guidelines-LICENSE` |
| `plugin/skills/global-setup/assets/global/ponytail.md` | github.com/DietrichGebert/ponytail | MIT, © 2026 DietrichGebert | `assets/global/licenses/ponytail-LICENSE` |
| `plugin/skills/global-setup/assets/global/i-have-adhd.md` | github.com/ayghri/i-have-adhd | MIT, © 2026 Ayoub Ghriss | `assets/global/licenses/i-have-adhd-LICENSE` |
| `plugin/skills/impeccable/` | github.com/pbakaus/impeccable (Paul Bakaus) | Apache-2.0 | `plugin/skills/impeccable/LICENSE`, `NOTICE.md` |
| `plugin/skills/untangle-codebase/`, `plugin/skills/prune-tests/` | github.com/caldoai/skills | MIT, © 2026 Maze | `LICENSE` in each folder |
| `plugin/skills/playwright-cli/` | github.com/microsoft/playwright-cli | Apache-2.0 | `plugin/skills/playwright-cli/LICENSE` |
| `plugin/skills/find-docs/` | github.com/upstash/context7 | MIT, © 2021 Upstash, Inc. | `plugin/skills/find-docs/LICENSE` |
| `plugin/skills/skill-creator/` | github.com/anthropics/skills | Apache-2.0 | `plugin/skills/skill-creator/LICENSE.txt` |
| `plugin/skills/handoff/`, `plugin/skills/zoom-out/` | github.com/mattpocock/skills | MIT, © 2026 Matt Pocock | `LICENSE` in each folder |
| `plugin/skills/global-setup/assets/global-skills/humanizer/` | github.com/blader/humanizer | MIT, © 2025 Siqi Chen | `.../humanizer/LICENSE` |

Impeccable is shipped without its plugin hooks and agents; Mattpocock's `handoff` without its `agents/openai.yaml`. The `description` (and for untangle-codebase the `disable-model-invocation` flag) of untangle-codebase and prune-tests were adjusted so `project-setup` can run them after the owner's "ok"; see `vendor.json` → `modified`. Nothing else inside the skill folders was modified.

The spec template takes ideas (no text) from GitHub Spec Kit (prioritized stories, clarification markers, readiness checklist) and Kiro (EARS acceptance criteria, tasks in waves).

## Ideas

Principles of the kit's own skills were shaped by fullstack-skills-kit (KauaLealz) and Matt Pocock's
skills (grill-style interviews, diagnose before fixing). No files from them are copied.
