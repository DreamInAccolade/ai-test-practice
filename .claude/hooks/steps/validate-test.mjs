// House rules for test code that a linter cannot fully express. Returns a list of problems.
import { readFileSync } from 'node:fs';

const rules = [
  [
    /\bwaitForTimeout\s*\(/,
    'hard wait (waitForTimeout): wait for a state with a web-first assertion instead',
  ],
  [/waitForLoadState\(\s*['"]networkidle['"]/, 'networkidle is discouraged: assert on what the user sees'],
  [/\b(?:test|describe)\.only\b/, '.only would hide every other test'],
  [/\b(?:test|describe)\.(?:skip|fixme)\b/, 'skipped test: investigate the failure, do not skip it'],
  [/force:\s*true/, 'force: true bypasses the checks a real user depends on'],
  [/\.locator\(\s*['"`](?:\/\/|xpath=)/, 'XPath locator: use getByRole, getByLabel or getByTestId'],
  [/Invoice!Lab1/, 'password written in a test: read it from src/data/users.ts'],
  [/\$\$?\(|\bpage\.\$\(/, 'page.$ is discouraged: use locators'],
];

export function validateTest(absoluteFile, relativeName) {
  const text = readFileSync(absoluteFile, 'utf8');
  const problems = [];
  text.split('\n').forEach((line, index) => {
    if (line.includes('eslint-disable')) return;
    for (const [pattern, message] of rules) {
      // The one documented skip of the repository lives in the setup file.
      if (relativeName.endsWith('auth.setup.ts') && message.startsWith('skipped test')) continue;
      // The demo password has one home: the users file.
      if (relativeName === 'src/data/users.ts' && message.startsWith('password written')) continue;
      if (pattern.test(line)) problems.push(`${relativeName}:${index + 1} ${message}`);
    }
  });
  if (/\.spec\.ts$/.test(relativeName)) {
    const tests = (text.match(/\btest\s*\(/g) ?? []).length;
    const assertions = (
      text.match(/\bexpect(?:\.poll)?\s*\(|\bexpect[A-Z]\w*\s*\(|\.expectMatches\s*\(/g) ?? []
    ).length;
    if (tests > 0 && assertions < tests) {
      problems.push(
        `${relativeName} has ${tests} tests but only ${assertions} assertions: every test must assert something`,
      );
    }
  }
  return problems;
}
