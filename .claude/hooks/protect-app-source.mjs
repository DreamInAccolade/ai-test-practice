#!/usr/bin/env node
// PreToolUse (Edit|Write): a testing task must not change the application under test.
// If a test fails because the app is wrong, the right output is a bug report, not a patched app.
import { audit, config, decide, isUnder, readInput, relativeFile } from './lib.mjs';

const input = await readInput();
const file = relativeFile(input);

if (file && isUnder(file, config.protectedPaths) && !config.allowAppEdits) {
  audit('protect-app-source', input, 'deny', file);
  decide(
    'deny',
    `${file} belongs to the application under test and is read-only during testing tasks. ` +
      'If the application is wrong, write a bug report with /bug-report instead of changing it. ' +
      'A human can lift this rule by setting "allowAppEdits": true in .claude/hooks/config.json.',
  );
}
audit('protect-app-source', input, 'pass', file);
