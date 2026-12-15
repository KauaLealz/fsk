#!/usr/bin/env node
// Readiness gate for a spec (Spec lane). Usage: node check-spec.mjs <spec.md>
// Exit 0 = ready to ask for "ok"; exit 1 = lists what is missing.
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('usage: check-spec.mjs <spec.md>'); process.exit(2); }
const text = readFileSync(file, 'utf8');
const problems = [];

const section = (n) => {
  const m = text.match(new RegExp(`^## ${n}\\.[^\\n]*\\n([\\s\\S]*?)(?=^## \\d+\\.|$(?![\\s\\S]))`, 'm'));
  return m ? m[1] : '';
};
const rows = (body) => body.split('\n').filter((l) => /^\|/.test(l) && !/^\|[\s-|]+\|$/.test(l)).slice(1)
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

// 0. Open questions
const open = section(0).split('\n').filter((l) => /^- \[ \]/.test(l));
if (open.length) problems.push(`section 0 has ${open.length} open question(s)`);

// 3. Decisions: a source on every row, owner on business rules
const decisions = rows(section(3)).filter((r) => /^D\d+/.test(r[0]));
if (!decisions.length) problems.push('section 3 has no decisions');
for (const r of decisions) {
  const src = (r[3] || '').toLowerCase();
  if (!/(owner|code|repo rule|standard|delegated)/.test(src)) problems.push(`${r[0]}: source missing`);
  if (/regra de neg|business rule|\brule\b/i.test(r[1] || '') && !/owner|delegated/.test(src)) problems.push(`${r[0]}: a business rule needs source owner (or owner delegated)`);
}

// 4. Acceptance criteria in EARS with a proof channel
const acs = rows(section(4)).filter((r) => /^AC\d+/.test(r[0]));
if (!acs.length) problems.push('section 4 has no acceptance criteria');
for (const r of acs) {
  if (!/\b(WHEN|WHILE|WHERE|IF|THE SYSTEM SHALL)\b/.test(r[2] || '') || !/SHALL/.test(r[2] || '')) problems.push(`${r[0]}: not in EARS (needs SHALL)`);
  if (!(r[3] || '').trim()) problems.push(`${r[0]}: proof channel missing`);
}
const acIds = new Set(acs.map((r) => r[0]));

// 6. Plan: every AC covered, every task covers one
const tasks = rows(section(6)).filter((r) => /^T\d+/.test(r[0]));
if (!tasks.length) problems.push('section 6 has no tasks');
const covered = new Set();
for (const t of tasks) {
  const ids = ((t[4] || '').match(/AC\d+/g) || []);
  if (!ids.length) problems.push(`${t[0]}: covers no acceptance criterion`);
  ids.forEach((i) => covered.add(i));
}
for (const id of acIds) if (!covered.has(id)) problems.push(`${id}: no task covers it`);

// 7. QA scenarios map to an AC
const qa = section(7);
const qaIds = new Set(qa.match(/AC\d+/g) || []);
for (const id of acIds) if (!qaIds.has(id)) problems.push(`${id}: no QA scenario`);
if (!/negative/i.test(qa)) problems.push('section 7: required negatives missing');

// 8. Done when is a checklist
if (!/^- \[[ x]\]/m.test(section(8))) problems.push('section 8: done-when checklist missing');
if (!/do not touch/i.test(section(6))) problems.push('section 6: "Do not touch" missing');
if (!/base branch|base:/i.test(text)) problems.push('base branch not stated (Delivery)');

if (problems.length) { console.log('NOT READY\n- ' + problems.join('\n- ')); process.exit(1); }
console.log(`READY: ${decisions.length} decisions, ${acs.length} criteria, ${tasks.length} tasks`);
