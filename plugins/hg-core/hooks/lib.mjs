// Shared helpers for the hg-core hooks.
//
// Every hook reads one JSON object on stdin and must never break the session:
// on any unexpected error it exits 0 silently (see `safe`).
// Other plugins keep their own copy of the few helpers they need; plugins must
// not import across plugins.
import { readFileSync, mkdirSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

export function readInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

export function emit(obj) {
  process.stdout.write(JSON.stringify(obj));
}

/** PreToolUse decision: "allow" | "deny" | "ask". */
export function decide(permissionDecision, permissionDecisionReason, extra = {}) {
  emit({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision,
      permissionDecisionReason,
      ...extra,
    },
  });
}

/** SessionStart context injected as JSON (plain stdout also works). */
export function sessionContext(additionalContext) {
  emit({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext } });
}

export function safe(fn) {
  try {
    fn();
  } catch (err) {
    if (process.env.HG_KIT_DEBUG) process.stderr.write(`[hg-kit hook] internal error ignored: ${err?.message}\n`);
    process.exit(0);
  }
}

export const stripAnsi = (s) => String(s).replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, "");

/** The project the session runs in. */
export function projectDir(input) {
  return resolve(process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd());
}

/** Same scheme Claude Code uses for ~/.claude/projects/<slug>: every non-alphanumeric char becomes "-". */
export function projectSlug(dir) {
  return resolve(dir).replace(/[^a-zA-Z0-9]/g, "-");
}

/**
 * Per-project state directory:
 *   ${CLAUDE_PLUGIN_DATA}/<project-slug>/<name>   when the plugin data dir is set
 *   <os.tmpdir()>/hg-kit/<project-slug>/<name>    otherwise
 * The slug keeps projects apart, because the plugin data dir is shared by all of them.
 */
export function stateDir(name, input) {
  const slug = projectSlug(projectDir(input));
  const base = process.env.CLAUDE_PLUGIN_DATA
    ? join(process.env.CLAUDE_PLUGIN_DATA, slug)
    : join(tmpdir(), "hg-kit", slug);
  const dir = join(base, name);
  mkdirSync(dir, { recursive: true });
  return dir;
}

/** Optional per-project settings in <project>/.claude/hg-kit.json. Missing or invalid = {}. */
export function loadKitConfig(dir) {
  try {
    const cfg = JSON.parse(readFileSync(join(dir, ".claude", "hg-kit.json"), "utf8"));
    return cfg && typeof cfg === "object" ? cfg : {};
  } catch {
    return {};
  }
}

/** Replaces quoted strings so text inside commit messages or echo is not read as a command. */
export function maskQuotes(cmd, { keepSubstitutions = false } = {}) {
  return String(cmd)
    .replace(/'[^']*'/g, "''")
    .replace(/"(?:[^"\\]|\\.)*"/g, (m) => (keepSubstitutions && /\$\(|`/.test(m) ? m : '""'));
}

/** `git` plus optional global options (-C dir, -c k=v, --no-pager...) before the subcommand. */
export const GIT = String.raw`\bgit(?:\s+(?:-C\s+\S+|-c\s+\S+|--[\w-]+(?:=\S+)?))*\s+`;

/** True when this file is the entry point (so tests can import the module without running it). */
export function isMain(importMetaUrl) {
  try {
    return realpathSync(fileURLToPath(importMetaUrl)) === realpathSync(process.argv[1] ?? "");
  } catch {
    return false;
  }
}
