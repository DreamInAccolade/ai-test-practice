#!/usr/bin/env node
// Stop: when Claude finishes a turn, write a short summary of the last test run and of what the hooks did.
// It only reports. It never blocks Claude from stopping.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { config, readInput, root } from './lib.mjs';

const input = await readInput();
const lines = [];

const lastRun = path.join(root, 'test-results', '.last-run.json');
if (existsSync(lastRun)) {
  const run = JSON.parse(readFileSync(lastRun, 'utf8'));
  const failed = run.failedTests?.length ?? 0;
  lines.push(`Last Playwright run: ${run.status}${failed ? `, ${failed} failed test(s)` : ''}.`);
} else {
  lines.push('No Playwright run recorded yet.');
}

const logFile = path.join(root, config.auditLog);
if (existsSync(logFile)) {
  const entries = readFileSync(logFile, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line))
    .filter((entry) => entry.session === input.session_id);
  const count = (test) => entries.filter(test).length;
  const denied = count((e) => e.outcome === 'deny');
  const asked = count((e) => e.outcome === 'ask');
  const gateFails = count((e) => e.outcome.startsWith('fail:'));
  const gatePasses = count((e) => e.hook === 'post-edit' && e.outcome === 'pass');
  lines.push(
    `Hooks this session: ${gatePasses} quality gate pass(es), ${gateFails} failure(s) sent back to Claude, ` +
      `${asked} edit(s) sent to human review, ${denied} blocked edit(s) of application code.`,
  );
}

const summary = lines.join(' ');
try {
  const logs = path.join(root, '.claude', 'logs');
  mkdirSync(logs, { recursive: true });
  writeFileSync(path.join(logs, 'last-summary.txt'), summary + '\n', { flag: 'w' });
} catch {
  // The summary on screen matters more than its copy on disk.
}
process.stdout.write(JSON.stringify({ systemMessage: summary }));
