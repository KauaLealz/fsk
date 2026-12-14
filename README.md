# fsk

A Claude Code plugin for a solo developer building and running SaaS. It gives Claude a small team of roles, a spec-driven flow for work that matters, and guardrails that keep simple work simple.

What it optimizes for:

- **Little process for simple work.** A button color is one exchange. A legal question is a short answer. No agents, no specs.
- **Evidence for risky work.** Data, login, money, the API contract and irreversible actions get a spec with acceptance criteria, a plan, and proof for each criterion before a PR.
- **No redundant work.** The same check on the same code doesn't run twice. Agents receive what is already proven and don't repeat it.
- **The owner decides.** PRs, merges, deploys, outbound messages and price changes wait for your ok.
- **It learns, slowly.** Corrections are logged; a rule is proposed only when the same correction happens twice, and only with your approval.

## Install

In Claude Code (v2.1.337 or later), one command:

```
/plugin install KauaLealz/fsk
```

From your shell instead: `claude plugin install fsk --marketplace KauaLealz/fsk`.

Then, in each project, run `/fsk:setup`. Setup also offers the optional extras: Anthropic's `security-guidance` plugin and `playwright-cli` for browser checks.

Requirements: Node.js 18+ and git (the hooks and setup scripts run on Node).

Update: `claude plugin marketplace update fsk && claude plugin update fsk@fsk`, or turn on auto-update for the `fsk` marketplace in `/plugin` → Marketplaces.

Uninstall: `/plugin uninstall fsk@fsk`. Project files (`.fsk/`, `.claude/rules/fsk.md`, `specs/`) stay.

### Working on the kit itself

Clone the repo and run `node install.mjs` to install from your local folder instead: the plugin then loads in place, so edits apply on the next session.

| Option | What it does |
|---|---|
| `--github owner/repo` | Install from a GitHub copy instead of the local folder |
| `--yes` | Accept the extras without asking |
| `--no-extras` | Plugin only |
| `--dry-run` | Print the commands, run nothing |
| `--uninstall` | Remove the plugin and marketplace |

## Set up a project

Open Claude Code in the project (new or existing) and run:

```
/fsk:setup
```

Setup detects the stack, asks the few settings that vary per project (approvals, backlog, test policy, business roles, design tooling), and writes:

| File | Owner | Purpose |
|---|---|---|
| `.claude/rules/fsk.md` | kit | The rules every session and agent follows. Refreshed by setup; don't edit. |
| `CLAUDE.md` | you | Stack, commands, environments, pitfalls. Only project facts. |
| `PRODUCT.md` | you | Product, users, positioning, pricing, voice. Read by design, growth, sales, support. |
| `DESIGN.md` | you | The visual system as it exists in the code. |
| `GLOSSARY.md` | you | Domain vocabulary. |
| `docs/adr/`, `docs/debt.md` | you | Lasting technical decisions; shortcuts taken on purpose. |
| `specs/<NNN-slug>/` | flow | Spec, plan, contract and evidence for M and L work. |
| `.fsk/config.json` | you | Approvals, backlog, URLs, commands, roles. See [the field reference](plugin/skills/setup/references/config.md). |
| `.fsk/log.md` | kit | Corrections and measurements the retro learns from. |
| `.claude/settings.json` | merged | Permission rules derived from your approvals. Your own rules are kept. |

On an existing repo, setup also audits the code without changing it and reports the biggest sources of friction, with the option to run `/fsk:untangle` on an area.

Then it installs only the third-party skills the project needs (see [Third-party skills](#third-party-skills)).

Run `/fsk:setup` again after updating the kit: it refreshes the rules and permissions and never overwrites your files.

## How work flows

Every request is classified silently by **risk, not size**:

| Tier | Example | What happens |
|---|---|---|
| Question | "Do I need a cookie banner?" | A direct answer. |
| Direct | Change a button color, fix a typo | Done, checked once, shown. |
| S | Add a filter to a list | Three-line mini-spec → your ok → done → verified. |
| M / L | Google login, privacy policy, a launch | The full flow (`fsk:flow`). |

Triggers that raise any change to M: data or schema, login or personal data, money, the API contract, an irreversible external action. You can always say "direct" or "full".

The M/L flow:

1. Is it worth doing? (does something existing already solve it)
2. Grill: one question at a time, each with a recommended answer; Claude looks things up before asking.
3. Spec with acceptance criteria → **your ok**.
4. Plan, and a contract for data and API → **your ok**.
5. Delegation in order: `db` → `backend` → `frontend` → `designer`.
6. `qa` proves the criteria still without evidence, in the browser, locally and in staging.
7. `reviewer` checks the diff against spec and contract.
8. Result with evidence per criterion → **your ok** → PR.
9. Retro: measurements, and proposals only if a correction repeated.

Business work (growth, sales, support, legal, finance) follows the same shape without the contract; nothing is published, sent or repriced without your ok.

## Roles

| Role | Kind | Does |
|---|---|---|
| Orchestrator + tech lead | main session | Talks to you, writes spec, plan and contract, delegates, collects evidence |
| `db` | agent | Schema, migrations, indexes, access rules |
| `backend` | agent | API and business rules from the contract |
| `frontend` | agent | Screens and flows, verified in the browser |
| `designer` | agent | Screen briefs before code, critique and polish after |
| `qa` | agent | Proves acceptance criteria; risk-based regression |
| `reviewer` | agent | Diff review against spec and contract; read-only |
| `infra` | agent | CI, deploy, environments, monitoring, cost |
| `researcher` | agent | Market, customer and competitor research with sources |
| `growth` | agent | Copy, SEO, conversion, launches, email sequences |
| `sales` | agent | Pricing options, prospecting, outbound, collateral |
| `support` | agent | Triage, investigation, reply drafts, help articles |
| `maintainer` | agent | Turns repeated corrections into proposed rule changes; monthly cleanup |
| Legal, finance, payments | main session skills | `fsk:legal-br`, `fsk:finance-br`, `fsk:payments-br` (Brazil-specific) |

Agents can't spawn other agents, have a turn cap, read only the files the delegation lists, and always answer in the same four parts: Done, Evidence, Left out, Issues. Details per role: [docs/roles.md](docs/roles.md).

## Skills

| Skill | Invoked by | Purpose |
|---|---|---|
| `/fsk:setup` | you | Set up or update the kit in a project |
| `fsk:flow` | Claude, on M/L | The full flow above |
| `fsk:grill` | Claude, or "grill me" | One-question-at-a-time interview |
| `fsk:verify` | agents | Browser checks with playwright-cli; evidence into the spec |
| `fsk:review` | `reviewer` | Spec conformance, bugs, security, unnecessary code |
| `fsk:retro` | Stop hook, or you | Measurements and approved rule changes; monthly review |
| `/fsk:untangle` | you | Gated refactor: baseline, decision log you approve, small verified batches |
| `/fsk:council` | you | Five advisors and a chair on one expensive decision |
| `fsk:humanize` | agents | Outbound text without the AI tells, in any language |
| `fsk:legal-br` | Claude | LGPD, terms, privacy, contracts, incidents (Brazil) |
| `fsk:finance-br` | Claude | Simples Nacional, NFS-e, tax reform, unit economics, runway (Brazil) |
| `fsk:payments-br` | Claude | Card, Pix, Pix Automático, boleto, providers, webhooks (Brazil) |

## Guardrails (hooks)

Hooks run as code, so they apply whatever the model decides. All of them do nothing outside a project set up with fsk, and all fail open.

| Hook | Behavior |
|---|---|
| Repeat guard | Blocks a test, typecheck or lint command that already ran on the same code state. Passed → "use that result"; failed → "investigate first". Markdown, `specs/`, `docs/`, `business/` and `.fsk/` don't count as code. Override with `FSK_FORCE=1 <command>`. |
| PR gate | Blocks `gh pr create` while the branch's spec has acceptance criteria without evidence. Branches without a spec (Direct, S) aren't gated. |
| Retro nudge | When a spec is done with its retro pending, Claude runs the retro once before finishing. |
| Session reminders | One line when the project's rules are older than the kit, when the branch belongs to an open spec, or when the monthly review is due. Silent otherwise. |

Approvals are enforced by Claude Code's own permission rules, written by setup into `.claude/settings.json`: `gh pr create` and your deploy commands ask, pushing the default branch asks, `gh pr merge` is denied when merging is yours.

## Third-party skills

Setup installs pinned copies only where they fit the project, from [plugin/skills/setup/scripts/vendor.lock.json](plugin/skills/setup/scripts/vendor.lock.json). Each copy keeps its upstream license and a provenance file.

| Group | Skills | Source |
|---|---|---|
| core | diagnosing-bugs, codebase-design, break-ui | mattpocock/skills, emilkowalski/skills |
| postgres / supabase | supabase-postgres-best-practices, supabase | supabase/agent-skills |
| react | vercel-react-best-practices | vercel-labs/agent-skills |
| stripe | stripe-best-practices | stripe/ai |
| security | security-audit | cloudflare/security-audit-skill |
| growth | copywriting, cro, seo-audit, ai-seo, launch, emails, analytics | coreyhaines31/marketingskills |
| sales | pricing, prospecting, cold-email, sales-enablement | coreyhaines31/marketingskills |
| research | customer-research, competitor-profiling | coreyhaines31/marketingskills |

Installed by their own installers, with your ok: playwright-cli skills, Impeccable (design), and Anthropic's `security-guidance`, `customer-support` and `legal` plugins.

To update a pin: read the upstream diff, change the commit in the lock, run `node plugin/skills/setup/scripts/vendor.mjs --project <dir> --install <names>` in each project.

## Develop the kit

```bash
npm test                 # hooks, scaffold, vendor, structure, installer
npm run test:network     # also installs real pinned skills from GitHub
npm run validate         # claude plugin validate on the plugin and the marketplace
```

To try changes in one session without installing: `claude --plugin-dir ./plugin`. Publishing a change: bump the version in `plugin/.claude-plugin/plugin.json` (and the marker on the first line of `rules/fsk.md` if the rules changed), commit, push.

Where things live:

```
.claude-plugin/marketplace.json     marketplace (name: fsk)
install.mjs                         installer
plugin/
  .claude-plugin/plugin.json        plugin manifest (name: fsk)
  agents/                           12 agents
  hooks/                            hooks.json + scripts
  skills/
    setup/assets/                   rules and project templates copied by setup
    setup/scripts/                  scaffold.mjs, vendor.mjs, vendor.lock.json
    flow/references/                spec, plan, contract, delegation, ADR templates
    ...                             the other skills
tests/
docs/roles.md
```

Rule of thumb when changing the kit: prefer editing or deleting a line to adding one, keep `rules/fsk.md` under 200 lines, and bump the version marker on its first line and in `plugin.json` so projects are told to run `/fsk:setup`.

## Credits

Ideas and third-party skills are credited in [NOTICE.md](NOTICE.md).

## License

MIT. Third-party skills keep their own licenses.
