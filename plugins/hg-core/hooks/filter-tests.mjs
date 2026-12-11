// PreToolUse (Bash): when the command is ONLY a test or typecheck run
// (`npm test`, `npm run test:<x>`, `npx vitest run`, `npx jest`,
// `npx tsc --noEmit`, `npm run typecheck`, optionally after `cd <dir> &&`),
// rewrites it to go through run-filtered.mjs, which returns only the failures
// and the summary to the agent. The full output is saved to a log file.
// Thousands of passing-test lines cost context and hide the one failure.
//
// Escape hatches: add `CLAUDE_RAW=1` to the command, or use your own pipe or
// redirection. Scripts listed in `.claude/hg-kit.json` `tests.skipScripts`
// (e.g. one that starts a database container) are never rewritten.
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readInput, decide, safe, stateDir, loadKitConfig, projectDir, isMain } from "./lib.mjs";

const ARGS = String.raw`(?: [\w./@:=,*-]+)*`;
const TEST_CMD = String.raw`(?:npm (?:run )?test(?::[\w-]+)?|npm run typecheck|npx vitest(?: run| related)?|vitest run|npx jest|npx tsc --noEmit)`;
const FULL = new RegExp(String.raw`^\s*(?:cd [\w./~-]+ && )?${TEST_CMD}${ARGS}\s*$`);

/** Returns true when `cmd` should be rewritten to the filtered runner. */
export function shouldFilter(cmd, { skipScripts = [] } = {}) {
  if (typeof cmd !== "string") return false;
  if (/CLAUDE_RAW=1|[|><;`]|\$\(/.test(cmd)) return false;
  if (!FULL.test(cmd)) return false;
  if (/--watch\b|\btest:watch\b|--ui\b/.test(cmd)) return false;
  const script = cmd.match(/\bnpm (?:run )?(test(?::[\w-]+)?|typecheck)\b/)?.[1];
  if (script && skipScripts.includes(script)) return false;
  return true;
}

export function rewrite(cmd, runner, logDir) {
  const b64 = Buffer.from(cmd, "utf8").toString("base64");
  return `node "${runner}" ${b64} "${logDir}"`;
}

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    const t = input?.tool_input ?? {};
    if (t.run_in_background) return;
    const cfg = loadKitConfig(projectDir(input));
    const skipScripts = Array.isArray(cfg?.tests?.skipScripts) ? cfg.tests.skipScripts : [];
    if (!shouldFilter(t.command, { skipScripts })) return;

    const runner = join(dirname(fileURLToPath(import.meta.url)), "run-filtered.mjs");
    decide("allow", "test run with filtered output (full log saved to a file)", {
      updatedInput: { ...t, command: rewrite(t.command, runner, stateDir("logs", input)) },
    });
  });
}
