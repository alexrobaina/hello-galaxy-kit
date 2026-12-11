// SessionStart: when 7 days or more have passed since the last weekly retro,
// adds a one-line reminder to suggest `/hg-core:weekly-retro` once the user's
// task is done. This hook only READS the marker; it never updates it.
//
// Marker (a file holding an ISO date such as 2026-01-31, or an empty file whose
// mtime counts): the most recent of
//   1. ~/.claude/hg-kit/weekly-retro.last            <- the retro skill writes this one:
//        mkdir -p ~/.claude/hg-kit && date +%F > ~/.claude/hg-kit/weekly-retro.last
//   2. ${CLAUDE_PLUGIN_DATA}/weekly-retro.last       (when the plugin data dir is set)
// The retro reviews the way of working across projects, so the marker is per user.
import { readFileSync, existsSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { safe, sessionContext, isMain } from "./lib.mjs";

export const INTERVAL_DAYS = 7;
export const MARK_COMMAND = "mkdir -p ~/.claude/hg-kit && date +%F > ~/.claude/hg-kit/weekly-retro.last";

export function markerFiles(env = process.env) {
  const files = [join(homedir(), ".claude", "hg-kit", "weekly-retro.last")];
  if (env.CLAUDE_PLUGIN_DATA) files.push(join(env.CLAUDE_PLUGIN_DATA, "weekly-retro.last"));
  return files;
}

export function lastRetro(files) {
  let latest = null;
  for (const f of files) {
    if (!existsSync(f)) continue;
    let d = new Date(readFileSync(f, "utf8").trim());
    if (isNaN(d)) d = statSync(f).mtime;
    if (!latest || d > latest) latest = d;
  }
  return latest;
}

/** Reminder text, or null when the last retro is recent enough. */
export function reminder(last, now = new Date()) {
  const days = last ? Math.floor((now - last) / 86_400_000) : null;
  if (days !== null && days < INTERVAL_DAYS) return null;
  return (
    `Weekly retro of the way of working: ${days === null ? "never done" : `last one ${days} days ago`}. ` +
    "When the user's task is finished (not before), suggest it in one line: `/hg-core:weekly-retro`. " +
    `If it is done, it records itself with \`${MARK_COMMAND}\`.`
  );
}

if (isMain(import.meta.url)) {
  safe(() => {
    const text = reminder(lastRetro(markerFiles()));
    if (text) sessionContext(text);
  });
}
