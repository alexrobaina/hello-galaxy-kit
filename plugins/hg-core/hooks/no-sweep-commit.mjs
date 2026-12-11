// PreToolUse (Bash): denies git commands that sweep everything in the working
// tree into a commit. When several agents share a folder and a git index,
// `git add -A`, `git add .` or `git commit -a` pull another agent's half-done
// work into your commit. Each agent commits only its own paths.
import { readInput, decide, safe, maskQuotes, GIT, isMain } from "./lib.mjs";

const SWEEP_ADD = new RegExp(
  GIT + String.raw`add\b(?=[^;&|\n]*(?:\s(?:-A|--all|-u|--update)\b|\s\.\/?(?:\s|$|[;&|])|\s:\/?(?:\s|$)|\s\*(?:\s|$)))`,
);
const SWEEP_COMMIT = new RegExp(GIT + String.raw`commit\b(?=[^;&|\n]*\s(?:--all\b|-[a-zA-Z]*a[a-zA-Z]*\b))`);

export const REASON =
  "Blocked: this sweeps every change in the working tree, including other agents' unfinished work " +
  "(they share the folder and the git index). Commit only your own paths: run `git status --short` " +
  "to see them, `git add -- <your new files>`, then `git commit -m \"...\" -- <your paths>`. " +
  "If the user asked to commit everything, list the paths explicitly after showing them to the user.";

export function isSweep(command) {
  const c = maskQuotes(command);
  if (!/\bgit\b/.test(c)) return false;
  return SWEEP_ADD.test(c) || SWEEP_COMMIT.test(c);
}

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    if (input.tool_name !== "Bash") return;
    if (isSweep(input.tool_input?.command ?? "")) decide("deny", REASON);
  });
}
