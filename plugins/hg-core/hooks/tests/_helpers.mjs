// Test helpers: run a hook script as Claude Code would (JSON on stdin) in an
// isolated environment, and parse its PreToolUse decision.
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const HOOKS = join(dirname(fileURLToPath(import.meta.url)), "..");

export const tempDir = (prefix = "hg-kit-test-") => mkdtempSync(join(tmpdir(), prefix));

/** Runs hooks/<script> with `input` on stdin. Env is isolated (own HOME and plugin data). */
export function runHook(script, input = {}, env = {}) {
  const home = env.HOME ?? tempDir();
  const r = spawnSync(process.execPath, [join(HOOKS, script)], {
    input: typeof input === "string" ? input : JSON.stringify(input),
    encoding: "utf8",
    env: {
      PATH: process.env.PATH,
      HOME: home,
      CLAUDE_PLUGIN_DATA: join(home, "plugin-data"),
      CLAUDE_PROJECT_DIR: join(home, "project"),
      ...env,
    },
  });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

/** Parsed PreToolUse decision, or null when the hook printed nothing. */
export function decision(result) {
  if (!result.stdout.trim()) return null;
  const out = JSON.parse(result.stdout).hookSpecificOutput;
  if (out.hookEventName !== "PreToolUse") throw new Error(`unexpected event ${out.hookEventName}`);
  return out;
}

export const bash = (command, extra = {}) => ({
  session_id: "test-session",
  tool_name: "Bash",
  tool_input: { command, ...extra },
});
