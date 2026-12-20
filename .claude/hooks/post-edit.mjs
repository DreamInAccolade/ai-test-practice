#!/usr/bin/env node
// PostToolUse (Edit|Write): the quality gate for test code, run after every change.
// Steps run one after the other, cheapest first: format, lint, type check, house rules, targeted tests.
// They live in ONE hook on purpose: separate hooks on the same event run in parallel,
// and a formatter must finish before the linter reads the file.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  audit,
  config,
  isSpec,
  isTypeScript,
  isUnder,
  readInput,
  relativeFile,
  reportProblem,
  root,
} from './lib.mjs';
import { validateTest } from './steps/validate-test.mjs';

const input = await readInput();
const file = relativeFile(input);
if (!file || !isTypeScript(file) || !isUnder(file, config.testPaths)) process.exit(0);
const absolute = path.join(root, file);
if (!existsSync(absolute)) process.exit(0);

function run(command, args, timeoutSeconds = 60) {
  // shell: true lets Windows find npx.cmd. Arguments come from this script, never from a model.
  const result = spawnSync([command, ...args].join(' '), {
    cwd: root,
    shell: true,
    encoding: 'utf8',
    timeout: timeoutSeconds * 1000,
    env: { ...process.env, FORCE_COLOR: '0', CI: '' },
  });
  return { ok: result.status === 0, output: `${result.stdout ?? ''}${result.stderr ?? ''}`.trim() };
}

const quoted = `"${file}"`;
const done = [];

if (config.format) {
  const result = run('npx', ['prettier', '--write', '--log-level', 'warn', quoted]);
  if (!result.ok) fail('format', `Prettier could not format ${file}:\n${result.output}`);
  done.push('format');
}

if (config.lint) {
  const result = run('npx', ['eslint', '--fix', quoted]);
  if (!result.ok)
    fail('lint', `ESLint found problems in ${file}. Fix them, do not disable the rules:\n${result.output}`);
  done.push('lint');
}

if (config.typecheck) {
  const result = run('npx', ['tsc', '--noEmit', '--pretty', 'false'], 120);
  if (!result.ok)
    fail('typecheck', `TypeScript errors after the change to ${file}:\n${result.output.slice(0, 3000)}`);
  done.push('typecheck');
}

if (config.validateTests) {
  const problems = validateTest(absolute, file);
  if (problems.length > 0) fail('validate', `House rules broken:\n${problems.join('\n')}`);
  done.push('validate');
}

if (config.runTargetedTests && isSpec(file) && !file.includes('visual.spec')) {
  const project = file.startsWith('tests/api/') ? 'api' : file.endsWith('.setup.ts') ? 'setup' : 'chromium';
  const result = run(
    'npx',
    ['playwright', 'test', quoted, `--project=${project}`, '--reporter=line'],
    config.targetedTestTimeoutSeconds,
  );
  if (!result.ok) {
    fail(
      'targeted-tests',
      `The tests of ${file} fail after this change:\n${result.output.slice(-3000)}\n` +
        'Find out whether the test or the application is wrong before changing anything. ' +
        'Never weaken an assertion to get a pass.',
    );
  }
  done.push('targeted-tests');
}

audit('post-edit', input, 'pass', done.join(', '));

function fail(step, message) {
  audit('post-edit', input, `fail:${step}`, message);
  reportProblem(message);
}
