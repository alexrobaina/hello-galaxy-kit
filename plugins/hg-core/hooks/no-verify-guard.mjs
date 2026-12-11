// PreToolUse (Bash): denies skipping git hooks on commit or push:
// `--no-verify`, `git commit -n`, `HUSKY=0`, or pointing core.hooksPath away.
// The pre-commit hook (secret scanning, lint, tests) may be the only safety
// net between an agent's change and the shared history.
import { readInput, decide, safe, maskQuotes, GIT, isMain } from "./lib.mjs";

export const REASON =
  "Blocked: skipping git hooks. The pre-commit/pre-push hook may be the only safety net " +
  "(secret scanning, lint, tests). Fix what the hook reports instead; if it is broken or wrong, tell the user.";

const COMMIT_OR_PUSH = new RegExp(GIT + String.raw`(commit|push)\b([^;&|\n]*)`, "g");

export function skipsHooks(command) {
  const c = maskQuotes(command);
  if (!/\bgit\b/.test(c)) return false;
  for (const m of c.matchAll(COMMIT_OR_PUSH)) {
    const [whole, sub, args] = m;
    if (/\s--no-verify\b/.test(args)) return true;
    // `-n` is --no-verify on commit (on push it means --dry-run, which is fine).
    if (sub === "commit" && /\s-(?!-)[a-zA-Z]*n[a-zA-Z]*\b/.test(args)) return true;
    if (/-c\s+core\.hooksPath=/.test(whole)) return true;
  }
  // Env-var escapes in front of a git commit/push.
  if (/\b(HUSKY=0|HUSKY_SKIP_HOOKS=1)\b[^;&|\n]*\bgit\b[^;&|\n]*\b(commit|push)\b/.test(c)) return true;
  return false;
}

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    if (input.tool_name !== "Bash") return;
    if (skipsHooks(input.tool_input?.command ?? "")) decide("deny", REASON);
  });
}
