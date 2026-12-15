#!/usr/bin/env node
// Measures what the machine can carry right now and prints a verdict for work-orchestration.
// Usage: node probe.mjs [--agent-gb <n>] [--tasks <n>]
// Memory is AVAILABLE memory (what a new process can really get), never "free".
import os from 'node:os';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? Number(process.argv[i + 1]) : d; };
const agentGb = arg('--agent-gb', 1);
const tasks = arg('--tasks', 4);
const GB = 1024 ** 3;
const cores = os.cpus().length;
const load1 = os.platform() === 'win32' ? null : os.loadavg()[0];
let availGb = os.freemem() / GB, totalGb = os.totalmem() / GB, swapUsedGb = null, pressure = null;

try {
  if (os.platform() === 'linux') {
    const m = readFileSync('/proc/meminfo', 'utf8');
    const kb = (k) => Number((m.match(new RegExp(`^${k}:\\s+(\\d+)`, 'm')) || [])[1] || 0);
    availGb = kb('MemAvailable') / 1024 / 1024;
    swapUsedGb = (kb('SwapTotal') - kb('SwapFree')) / 1024 / 1024;
  } else if (os.platform() === 'darwin') {
    const vm = execSync('vm_stat', { encoding: 'utf8' });
    const page = Number((vm.match(/page size of (\d+)/) || [])[1] || 4096);
    const p = (k) => Number((vm.match(new RegExp(`${k}:\\s+(\\d+)`)) || [])[1] || 0);
    availGb = ((p('Pages free') + p('Pages inactive') + p('Pages speculative')) * page) / GB;
    pressure = execSync('memory_pressure | tail -1', { encoding: 'utf8' }).trim();
  }
} catch { /* keep the generic numbers */ }

const reasons = [];
if (availGb < 2) reasons.push(`available memory ${availGb.toFixed(1)} GB < 2 GB`);
if (swapUsedGb !== null && swapUsedGb > 1) reasons.push(`swap in use ${swapUsedGb.toFixed(1)} GB`);
if (load1 !== null && load1 > cores) reasons.push(`load ${load1.toFixed(1)} > ${cores} cores`);
if (pressure && /warn|critical/i.test(pressure)) reasons.push(`memory pressure: ${pressure}`);
const parallel = reasons.length ? 1 : Math.max(1, Math.min(tasks, Math.floor(cores / 2), Math.floor(availGb / agentGb), 4));

console.log(JSON.stringify({
  cores, totalGb: +totalGb.toFixed(1), availableGb: +availGb.toFixed(1),
  swapUsedGb: swapUsedGb === null ? null : +swapUsedGb.toFixed(1), load1: load1 === null ? null : +load1.toFixed(2),
  agentGb, tasks, parallel, verdict: parallel === 1 ? 'sequential' : `parallel x${parallel}`, reasons,
}, null, 2));
