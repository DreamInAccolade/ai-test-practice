#!/usr/bin/env node
// Summarises a Playwright JUnit report: totals, failed tests and flaky tests, per project.
// Usage: node scripts/summarize-junit.mjs [path/to/junit.xml]   (npm run ci:summary -- path)
import { existsSync, readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'test-results/junit.xml';
if (!existsSync(file)) {
  console.error(`No JUnit file at ${file}. Run the tests with CI=1 or download the pipeline artifact.`);
  process.exit(1);
}
const xml = readFileSync(file, 'utf8');
const attribute = (tag, name) => new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1] ?? '';
const decode = (text) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const tests = [];
for (const suite of xml.matchAll(/<testsuite\b([^>]*)>([\s\S]*?)<\/testsuite>/g)) {
  const project = attribute(suite[1], 'hostname') || 'default';
  for (const test of suite[2].matchAll(/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)) {
    const body = test[2] ?? '';
    const failed = /<failure\b|<error\b/.test(body);
    const skipped = /<skipped\b/.test(body);
    // Playwright writes the output of earlier attempts into system-out when a retry was needed.
    const retried = /Retry #\d|retry\d/i.test(body);
    tests.push({
      project,
      title: decode(attribute(test[1], 'name')),
      file: decode(attribute(test[1], 'classname')),
      seconds: Number(attribute(test[1], 'time') || 0),
      status: skipped ? 'skipped' : failed ? 'failed' : retried ? 'flaky' : 'passed',
      message: decode(/<failure\b[^>]*message="([^"]*)"/.exec(body)?.[1] ?? '').slice(0, 300),
    });
  }
}

const count = (status, list = tests) => list.filter((t) => t.status === status).length;
const percent = (part, whole) => (whole === 0 ? '0.0' : ((part / whole) * 100).toFixed(1));
const executed = tests.length - count('skipped');

console.log(
  `Total ${tests.length} | passed ${count('passed')} | failed ${count('failed')} | flaky ${count('flaky')} | skipped ${count('skipped')}`,
);
console.log(
  `Pass rate ${percent(count('passed') + count('flaky'), executed)}% | flaky rate ${percent(count('flaky'), executed)}%`,
);
console.log(`Duration (sum of tests) ${tests.reduce((sum, t) => sum + t.seconds, 0).toFixed(1)} s`);

console.log('\nPer project:');
for (const project of [...new Set(tests.map((t) => t.project))]) {
  const list = tests.filter((t) => t.project === project);
  console.log(
    `- ${project}: ${list.length} tests, ${count('failed', list)} failed, ${count('flaky', list)} flaky, ${count('skipped', list)} skipped`,
  );
}
for (const status of ['failed', 'flaky', 'skipped']) {
  const list = tests.filter((t) => t.status === status);
  if (list.length === 0) continue;
  console.log(`\n${status.toUpperCase()}:`);
  for (const t of list)
    console.log(`- [${t.project}] ${t.file} › ${t.title}${t.message ? `\n    ${t.message}` : ''}`);
}
console.log('\nSlowest 5:');
for (const t of [...tests].sort((a, b) => b.seconds - a.seconds).slice(0, 5)) {
  console.log(`- ${t.seconds.toFixed(1)} s  [${t.project}] ${t.title}`);
}
process.exit(0);
