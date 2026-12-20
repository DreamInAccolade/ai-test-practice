// Shared helpers for the hooks of this repository.
// Hooks are plain Node scripts so they behave the same on Windows, macOS and Linux.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

/** The repository root: the hooks live in <root>/.claude/hooks. */
export const root = path.resolve(here, '..', '..');

/** Settings every hook reads. Change behaviour in config.json, not in the scripts. */
export const config = JSON.parse(readFileSync(path.join(here, 'config.json'), 'utf8'));

/** Reads the JSON that Claude Code sends to a hook on standard input. */
export async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return JSON.parse(raw || '{}');
  } catch {
    return {};
  }
}

/** The edited file as a path relative to the repository root, with forward slashes. Empty if outside. */
export function relativeFile(input) {
  // Edit and Write send file_path. The Playwright generator tool sends fileName.
  const file = input?.tool_input?.file_path ?? input?.tool_input?.fileName;
  if (!file) return '';
  const relative = path.relative(root, path.resolve(input.cwd ?? root, file));
  return relative.startsWith('..') ? '' : relative.split(path.sep).join('/');
}

export const isUnder = (file, folders) => folders.some((folder) => file.startsWith(folder));
export const isTypeScript = (file) => /\.(ts|mts|cts)$/.test(file);
export const isSpec = (file) => /\.(spec|setup)\.ts$/.test(file);

/** Every decision a hook takes is appended to the audit log, one JSON object per line. */
export function audit(hook, input, outcome, detail = '') {
  try {
    const logFile = path.join(root, config.auditLog);
    mkdirSync(path.dirname(logFile), { recursive: true });
    appendFileSync(
      logFile,
      JSON.stringify({
        time: new Date().toISOString(),
        hook,
        event: input?.hook_event_name ?? '',
        tool: input?.tool_name ?? '',
        file: relativeFile(input),
        outcome,
        detail: String(detail).slice(0, 2000),
        session: input?.session_id ?? '',
      }) + '\n',
    );
  } catch {
    // An audit failure must never break the session.
  }
}

/** PreToolUse answer: "deny" blocks the call, "ask" hands the decision to the human. */
export function decide(permissionDecision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision,
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
}

/** PostToolUse answer: exit code 2 sends the message to Claude so it can fix the problem. */
export function reportProblem(message) {
  process.stderr.write(message + '\n');
  process.exit(2);
}
