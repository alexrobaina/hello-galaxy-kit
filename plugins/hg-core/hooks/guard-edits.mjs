// PreToolUse (Edit|Write|MultiEdit and Bash): asks the user for confirmation in two cases.
//
// 1. A change to an EXISTING test file that lowers the number of `expect(`,
//    `it(` or `test(` calls. The most common way to "fix" a failing test is to
//    weaken it, and that must be a human decision.
// 2. A change to files the host executes outside the agent: Claude settings and
//    hooks, .git/config and git hooks, husky, VS Code tasks/settings/launch and
//    CI workflows. Writing to them is how an agent escapes its sandbox.
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { readInput, decide, safe, isMain } from "./lib.mjs";

export const SENSITIVE =
  /(^|\/)\.claude\/(settings[^/]*\.json$|hooks\/)|(^|\/)\.git\/(config$|hooks\/)|(^|\/)\.husky\/|(^|\/)\.vscode\/(tasks|settings|launch)\.json$|(^|\/)\.github\/workflows\//;

const SENSITIVE_IN_COMMAND =
  /\.claude\/(settings|hooks)|\.git\/config|\.git\/hooks|\.husky\/|\.vscode\/(tasks|settings|launch)\.json|\.github\/workflows/;

export const TEST_FILE = /(\.(test|spec)\.[cm]?[jt]sx?$)|((^|\/)__tests__\/.+\.[cm]?[jt]sx?$)/;

export const countAssertions = (s) =>
  (String(s ?? "").match(/\bexpect\(|\b(it|test)(\.\w+)?\(/g) ?? []).length;

/** Returns { decision, reason } or null. Pure apart from reading the existing test file. */
export function evaluate(input) {
  const t = input?.tool_input ?? {};

  if (input?.tool_name === "Bash") {
    const c = String(t.command ?? "");
    const writes = /(>|\btee\b|sed -i|\bcp\b|\bmv\b|\brm\b|\bln\b|\bchmod\b)/.test(c);
    const gitConfigWrite = /\bgit\s+config\b(?![^;&|\n]*(--get|--list|-l\b))/.test(c);
    if ((writes && SENSITIVE_IN_COMMAND.test(c)) || gitConfigWrite) {
      return {
        decision: "ask",
        reason:
          "This command changes configuration the host executes outside the agent " +
          "(Claude settings/hooks, git config or hooks, husky, VS Code, CI). Review it before allowing.",
      };
    }
    return null;
  }

  const file = String(t.file_path ?? "");
  if (!file) return null;
  if (SENSITIVE.test(file)) {
    return {
      decision: "ask",
      reason: `Change to ${file}: this file is executed by the host outside the agent. Review it before accepting.`,
    };
  }

  const abs = resolve(input?.cwd ?? process.cwd(), file);
  if (TEST_FILE.test(file) && existsSync(abs)) {
    let before, after;
    if (input.tool_name === "Write") {
      before = countAssertions(readFileSync(abs, "utf8"));
      after = countAssertions(t.content);
    } else {
      const edits = Array.isArray(t.edits) ? t.edits : [{ old_string: t.old_string, new_string: t.new_string }];
      before = edits.reduce((n, e) => n + countAssertions(e?.old_string), 0);
      after = edits.reduce((n, e) => n + countAssertions(e?.new_string), 0);
    }
    if (after < before) {
      return {
        decision: "ask",
        reason:
          `This change removes ${before - after} expect/it/test call(s) from ${file}. ` +
          "Is that intended, or is it to make a failing test pass?",
      };
    }
  }
  return null;
}

if (isMain(import.meta.url)) {
  safe(() => {
    const result = evaluate(readInput());
    if (result) decide(result.decision, result.reason);
  });
}
