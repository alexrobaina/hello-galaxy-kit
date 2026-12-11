// SessionStart (startup|resume|clear|compact): prints the always-on principles
// (`<plugin root>/principles.md`) to stdout, which Claude Code adds to the
// context. Hook output is capped at 10,000 characters, so the text is cut at
// 9,000 as a safety margin (the file itself has a 7,000-character budget).
// Missing or empty file: prints nothing.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { safe, isMain } from "./lib.mjs";

export const MAX_CHARS = 9_000;

export function truncate(text, max = MAX_CHARS) {
  if (text.length <= max) return text;
  const marker = "\n\n[principles truncated: the file is over the size budget]\n";
  return text.slice(0, max - marker.length) + marker;
}

if (isMain(import.meta.url)) {
  safe(() => {
    const root = process.env.CLAUDE_PLUGIN_ROOT || join(dirname(fileURLToPath(import.meta.url)), "..");
    const file = join(root, "principles.md");
    if (!existsSync(file)) return;
    const text = readFileSync(file, "utf8").trim();
    if (text) process.stdout.write(truncate(text) + "\n");
  });
}
