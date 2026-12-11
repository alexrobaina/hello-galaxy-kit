// Runs a test or typecheck command and prints only what is useful to the agent:
// - when it passes: the last lines (the summary);
// - when it fails: the error lines with a little context, then the summary.
// The full output is saved to a log file whose path is printed first.
// Exits with the same code as the original command.
//
// Usage (written by filter-tests.mjs): node run-filtered.mjs <base64 command> [log dir]
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stateDir, stripAnsi, isMain } from "./lib.mjs";

const FAILURE_LINE =
  /\bFAIL\b|✗|×|\bError\b|error TS\d+|AssertionError|Expected|Received|expected .* to|❯ .+:\d+:\d+|● |Test Files|Tests:?\s+\d|Unhandled/;

export function condense(out, ok, { maxLines = 150, tail = 15 } = {}) {
  const lines = String(out).split("\n").map((l) => l.replace(/\s+$/, ""));
  const nonEmpty = lines.filter((l) => l.trim());
  if (ok) return nonEmpty.slice(-tail).join("\n");

  const keep = new Set();
  lines.forEach((l, i) => {
    if (FAILURE_LINE.test(l)) for (let j = i; j <= Math.min(i + 3, lines.length - 1); j++) keep.add(j);
  });
  const picked = [...keep].sort((a, b) => a - b).map((i) => lines[i]).filter((l) => l.trim());
  const body = picked.length > maxLines
    ? [...picked.slice(0, maxLines), `... (${picked.length - maxLines} more lines in the log)`]
    : picked;
  const summary = nonEmpty.slice(-tail).filter((l) => !body.includes(l));
  return [...body, "", ...summary].join("\n").trim();
}

if (isMain(import.meta.url)) {
  const cmd = Buffer.from(process.argv[2] ?? "", "base64").toString("utf8");
  if (!cmd.trim()) process.exit(0);
  const res = spawnSync(cmd, {
    shell: process.env.SHELL || "/bin/sh",
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    env: { ...process.env, CI: "1", FORCE_COLOR: "0", NO_COLOR: "1" },
  });
  const out = stripAnsi(`${res.stdout ?? ""}${res.stderr ?? ""}${res.error ? `\n${res.error.message}` : ""}`);
  const status = res.status ?? 1;

  let log = "(log not saved)";
  try {
    const dir = process.argv[3] || stateDir("logs");
    mkdirSync(dir, { recursive: true });
    log = join(dir, `run-${Date.now()}.log`);
    writeFileSync(log, `$ ${cmd}\n${out}`);
  } catch {
    // The filtered summary is still useful without the log.
  }
  const total = out.split("\n").length;
  process.stdout.write(
    `[filtered output of \`${cmd}\`: ${total} lines, exit ${status}; full log in ${log}]\n` +
      condense(out, status === 0) +
      "\n",
  );
  process.exit(status);
}
