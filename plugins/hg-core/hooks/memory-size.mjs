// SessionStart: warns when the auto-memory index (MEMORY.md) gets close to the
// load limit (about 25 KB / 200 lines). Past the limit the bottom of the index
// is cut off and the agent silently stops seeing those memories.
//
// Claude Code keeps it at <config dir>/projects/<slug>/memory/MEMORY.md, where
// the slug is the project path with path separators (and other non-alphanumeric
// characters) replaced by "-". The config dir is $CLAUDE_CONFIG_DIR or ~/.claude.
import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { readInput, safe, sessionContext, projectDir, isMain } from "./lib.mjs";

export const MAX_LINES = 185;
export const MAX_BYTES = 22 * 1024;

export function memoryIndexCandidates(dir, env = process.env) {
  const config = env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
  const abs = resolve(dir);
  const slugs = new Set([abs.replace(/[\\/]/g, "-"), abs.replace(/[^a-zA-Z0-9]/g, "-")]);
  return [...slugs].map((s) => join(config, "projects", s, "memory", "MEMORY.md"));
}

export function measure(text) {
  return { lines: text.split("\n").length, bytes: Buffer.byteLength(text) };
}

export const isOver = ({ lines, bytes }) => lines > MAX_LINES || bytes > MAX_BYTES;

export function warning(file, { lines, bytes }) {
  return (
    `The memory index ${file} is close to the load limit (about 25 KB / 200 lines): ` +
    `${lines} lines, ${Math.round(bytes / 1024)} KB. Past the limit the end of the index is silently dropped. ` +
    "When the user's task is finished (not before), suggest compacting it in one line: merge entries for " +
    `finished work (the detail stays in each memory file or in an archive file) until it is under ${MAX_LINES} lines.`
  );
}

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    const file = memoryIndexCandidates(projectDir(input)).find(existsSync);
    if (!file) return;
    const m = measure(readFileSync(file, "utf8"));
    if (isOver(m)) sessionContext(warning(file, m));
  });
}
