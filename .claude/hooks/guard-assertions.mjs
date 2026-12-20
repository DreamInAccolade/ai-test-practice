#!/usr/bin/env node
// PreToolUse (Edit|Write): spot an edit that weakens a test and hand the decision to a human.
// It also flags an edit that keeps the tests but changes what they expect.
// It never blocks on its own: it answers "ask", so the reviewer sees the reason and decides.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { audit, decide, isSpec, readInput, relativeFile, root } from './lib.mjs';

const input = await readInput();
const file = relativeFile(input);
if (!file || !isSpec(file)) process.exit(0);

const tool = input.tool_input ?? {};
let before = '';
let after = '';
if (input.tool_name === 'Write' || tool.code !== undefined) {
  const absolute = path.join(root, file);
  before = existsSync(absolute) ? readFileSync(absolute, 'utf8') : '';
  after = tool.content ?? tool.code ?? '';
  if (!before) process.exit(0); // a new file cannot weaken an old test
} else {
  before = tool.old_string ?? '';
  after = tool.new_string ?? '';
}

// Comments are removed first: an assertion that was commented out is an assertion that is gone.
const code = (text) => text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
const count = (text, pattern) => (code(text).match(pattern) ?? []).length;
const findings = [];

const assertionsBefore = count(before, /\bexpect(?:\.soft|\.poll)?\s*\(|\bexpect[A-Z]\w*\s*\(/g);
const assertionsAfter = count(after, /\bexpect(?:\.soft|\.poll)?\s*\(|\bexpect[A-Z]\w*\s*\(/g);
if (assertionsAfter < assertionsBefore) {
  findings.push(`assertions go from ${assertionsBefore} to ${assertionsAfter}`);
}

const testsBefore = count(before, /\btest\s*\(/g);
const testsAfter = count(after, /\btest\s*\(/g);
if (testsAfter < testsBefore) findings.push(`tests go from ${testsBefore} to ${testsAfter}`);

const added = (pattern) => count(after, pattern) > count(before, pattern);
if (added(/\b(?:test|describe|it)\.(?:skip|fixme|fail)\b/g))
  findings.push('adds test.skip, test.fixme or test.fail');
if (added(/\.only\s*\(/g)) findings.push('adds .only');
if (added(/\bexpect\.soft\s*\(/g)) findings.push('turns an assertion into expect.soft');
if (added(/\.toBeTruthy\(\)|\.toBeDefined\(\)|\.not\.toBeNull\(\)/g)) {
  findings.push('adds a vague matcher (toBeTruthy, toBeDefined, not.toBeNull)');
}
if (added(/timeout:\s*\d{5,}/g)) findings.push('raises a timeout to 10 seconds or more');
if (added(/\btry\s*\{/g)) findings.push('adds try/catch, which can swallow a failed assertion');
if (added(/maxDiffPixel(?:s|Ratio)|threshold:/g)) findings.push('loosens a screenshot comparison');

// Same tests, same assertions, different expectation: the quiet way to hide a defect.
const matchers = (text) =>
  [...code(text).matchAll(/\.(to[A-Z]\w*)\(([^()]*)\)/g)].map((m) => [m[1], m[2].trim()]);
const numbers = (text) => (code(text).match(/(?<![\w.$])\d+(?:\.\d+)?(?![\w.])/g) ?? []).sort();
const sameShape = assertionsAfter === assertionsBefore && testsAfter === testsBefore;
if (sameShape && before && findings.length === 0) {
  const was = matchers(before);
  const now = matchers(after);
  const sameMatchers = was.length === now.length && was.every(([name], i) => name === now[i][0]);
  if (sameMatchers && was.some(([, value], i) => value !== now[i][1])) {
    findings.push('changes the expected value of an existing assertion');
  } else if (was.length !== now.length || !sameMatchers) {
    if (was.length > 0 && was.length === now.length) findings.push('replaces a matcher by another one');
  } else if (numbers(before).join() !== numbers(after).join()) {
    findings.push('changes a number in the data of an existing test');
  }
}

if (findings.length > 0) {
  const reason =
    `This edit of ${file} may weaken the tests: ${findings.join('; ')}. ` +
    'A human must confirm that no real application defect is being hidden.';
  audit('guard-assertions', input, 'ask', findings.join('; '));
  decide('ask', reason);
}
audit('guard-assertions', input, 'pass', file);
