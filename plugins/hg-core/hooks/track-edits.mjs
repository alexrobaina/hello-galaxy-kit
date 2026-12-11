// PostToolUse (Edit|Write|MultiEdit): records which files THIS session edited,
// so verify-on-stop.mjs checks only this session's work and not the
// half-finished work of other agents on the same branch.
// State: <stateDir>/edits/<session_id>.txt, one absolute path per line.
import { appendFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { readInput, stateDir, safe, isMain } from "./lib.mjs";

export const sessionFile = (dir, sessionId) => join(dir, `${String(sessionId).replace(/[^\w.-]/g, "_")}.txt`);

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    const file = input?.tool_input?.file_path;
    if (!file || !input.session_id) return;
    const abs = resolve(input.cwd ?? process.cwd(), file);
    appendFileSync(sessionFile(stateDir("edits", input), input.session_id), `${abs}\n`);
  });
}
