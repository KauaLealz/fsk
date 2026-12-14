# Credits

fsk's own files are MIT licensed (see LICENSE). This file credits the ideas it adapts and the third-party skills it can install.

## Ideas adapted into fsk's own text

| fsk part | Inspired by | License |
|---|---|---|
| Principles in `rules/fsk.md` (think before coding, simplicity, surgical changes, goal-driven execution) | [andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | MIT |
| "Does it need to exist?" ladder, review cuts | [Ponytail](https://github.com/DietrichGebert/ponytail) by Dietrich Gebert | MIT |
| How to talk to the owner (action first, short lists, one next step) | [i-have-adhd](https://github.com/ayghri/i-have-adhd) | MIT |
| `fsk:untangle` phases (list problems, redesign, decision log, fix, stop conditions) | [untangle-codebase](https://github.com/caldoai/skills) by caldo | MIT |
| `fsk:grill`, spec conformance in `fsk:review` | [Matt Pocock's skills](https://github.com/mattpocock/skills) (grill-me, code-review) | MIT |
| `PRODUCT.md` / `DESIGN.md` structure, design commands used by `designer` | [Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus | Apache-2.0 |
| `fsk:humanize` tells | [humanizer](https://github.com/blader/humanizer), based on Wikipedia's "Signs of AI writing" | see upstream |
| `/fsk:council` | Andrej Karpathy's LLM Council idea; [claude-skills-llm-council](https://github.com/aiwithremy/claude-skills-llm-council) | see upstream |
| Spec-driven flow | [OpenSpec](https://github.com/Fission-AI/OpenSpec) and [GitHub Spec Kit](https://github.com/github/spec-kit) | MIT |
| Memory and lint pattern for `.fsk/log.md` | Andrej Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) | — |

## Third-party skills installed by `vendor.mjs`

Copied unchanged at a pinned commit, with the upstream LICENSE and a `.fsk-vendor.json` provenance file. Full list and commits: `plugin/skills/setup/scripts/vendor.lock.json`.

| Source | License |
|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | MIT |
| [supabase/agent-skills](https://github.com/supabase/agent-skills) | MIT |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT |
| [stripe/ai](https://github.com/stripe/ai) | MIT |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT |
| [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | MIT |
| [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | MIT |

Installed by their own installers: [playwright-cli](https://github.com/microsoft/playwright-cli) (Apache-2.0), [Impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0), and Anthropic's `security-guidance`, `customer-support` and `legal` plugins.
