// Small helpers for the hg-prisma hooks: a private copy of the hg-core pattern
// (plugins must not import across plugins).
// Every hook must never break the session: on an internal error it exits 0.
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

export function decide(permissionDecision, permissionDecisionReason) {
  emit({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision, permissionDecisionReason } });
}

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

export function projectDir(input) {
  return resolve(process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd());
}

export function projectSlug(dir) {
  return resolve(dir).replace(/[^a-zA-Z0-9]/g, "-");
}

/** ${CLAUDE_PLUGIN_DATA}/<project-slug>/<name>, else <tmpdir>/hg-kit/<project-slug>/<name>. */
export function stateDir(name, input) {
  const slug = projectSlug(projectDir(input));
  const base = process.env.CLAUDE_PLUGIN_DATA
    ? join(process.env.CLAUDE_PLUGIN_DATA, slug)
    : join(tmpdir(), "hg-kit", slug);
  const dir = join(base, name);
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function loadKitConfig(dir) {
  try {
    const cfg = JSON.parse(readFileSync(join(dir, ".claude", "hg-kit.json"), "utf8"));
    return cfg && typeof cfg === "object" ? cfg : {};
  } catch {
    return {};
  }
}

export function maskQuotes(cmd) {
  return String(cmd).replace(/'[^']*'/g, "''").replace(/"(?:[^"\\]|\\.)*"/g, '""');
}

export function isMain(importMetaUrl) {
  try {
    return realpathSync(fileURLToPath(importMetaUrl)) === realpathSync(process.argv[1] ?? "");
  } catch {
    return false;
  }
}
