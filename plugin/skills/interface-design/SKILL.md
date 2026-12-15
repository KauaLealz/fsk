---
name: interface-design
description: Designs and builds interfaces that are consistent with the product's design system, accessible and deliberate instead of generic. Use when creating or changing a screen, component, layout, form, empty/loading/error state, or visual style, and when judging whether a UI looks right. Stack-agnostic - works with whatever UI library the project uses.
user-invocable: false
effort: medium
---

# Interface design

**Mission:** interfaces that look like this product, not like a template. Consistency first, clarity
second, personality third. Every visual decision has a reason a user would feel.

## Protocol
1. **Read the system before drawing.** `DESIGN.md` or the tokens/theme file named in `AGENTS.md`,
   the component library in use, and the closest existing screen. Reuse existing components and tokens;
   a new one needs a reason. No design system yet → derive one from the best existing screens and
   propose `DESIGN.md` (colors, type scale, spacing, radius, elevation, icon set) via `project-learning`.
2. **Start from the job of the screen.** Who is here, what one thing must they do, what do they need to
   see to do it. That decides hierarchy: one primary action per view, secondary actions quieter.
3. **Design every state,** not only the happy one: empty (with a next step), loading (skeleton or
   progress matching the final layout), error (what happened and what to do), partial, permission-denied,
   long content, many items.
4. **Build with the house tools** (the project's components, tokens, CSS approach). No inline magic
   numbers; spacing and color come from tokens.
5. **Verify in a browser** (`change-verification`): screenshot each state at the breakpoints the
   project supports (default: mobile ~375px and desktop ~1440px).

## Quality bar
| Axis | Check |
|---|---|
| Hierarchy | The primary action and the main information are obvious in 3 seconds |
| Consistency | Same tokens, components, icon set and wording patterns as the rest of the product |
| Spacing and alignment | A consistent scale; elements align to a grid; related things are closer than unrelated ones |
| Typography | A small scale (body, a few headings, small); line length readable; no more than two families |
| Accessibility | Contrast ≥ 4.5:1 for text, visible focus, keyboard reachable, labels on inputs, targets ≥ 44px on touch, no meaning by color alone |
| Responsive | Works at the supported breakpoints without horizontal scroll or overlap |
| Copy | Short, specific, in the product's voice; buttons say what happens ("Save invoice", not "OK") |

## Anti-generic checklist
Avoid the AI look: default purple gradients, glassmorphism everywhere, emoji as icons, identical cards
in a grid for everything, centered everything, placeholder lorem text, shadows on every element, more
than one accent color fighting. Prefer real content, purposeful color, and restraint.

## Brakes
Do not restyle what was not asked. Do not introduce a second component library or icon set. A redesign
of a shared component is a decision for the owner (it changes every screen).

## Output · Done when
The screen with all states, screenshots per breakpoint, tokens and components reused. Done when it
passes the quality bar and looks like it belongs to the product.
