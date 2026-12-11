// PreToolUse (Bash): denies commands that kill processes by name or by port.
// Several sessions often run dev servers, watchers and test runners on the
// same machine with the same command lines and ports. `pkill -f next`,
// `killall node` or `kill $(lsof -ti :3000)` take down another session's work.
// Kill only the PID that your own launch returned.
import { readInput, decide, safe, maskQuotes, isMain } from "./lib.mjs";

export const REASON =
  "Blocked: killing processes by name or by port can take down another session's server or test run " +
  "(same command line, same port). Kill only the PID your own launch returned (`kill <pid>`), or stop " +
  "the background task you started. A port you did not start may belong to another session: ask the user.";

const RULES = [
  /\bpkill\b/, // by pattern (-f) or by name
  /\bkillall\b/,
  /\bfuser\b[^;&|\n]*\s-[a-zA-Z]*k/, // fuser -k <port>/tcp
  // kill $(lsof ...), kill $(pgrep ...), kill `ps ...` (a PID from your own pidfile is fine)
  /\bkill\b[^;&|\n]*(\$\(|`)\s*(lsof|pgrep|pidof|ps|fuser|ss|netstat)\b/,
  /\|\s*xargs\b[^;&|\n]*\bkill\b/, // lsof -ti :3000 | xargs kill
  /\bkill-port\b/, // npx kill-port 3000
];

export function isBroadKill(command) {
  // Single-quoted text never runs; double-quoted text runs only through $( ) or backticks.
  const c = maskQuotes(command, { keepSubstitutions: true });
  return RULES.some((re) => re.test(c));
}

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    if (input.tool_name !== "Bash") return;
    if (isBroadKill(input.tool_input?.command ?? "")) decide("deny", REASON);
  });
}
