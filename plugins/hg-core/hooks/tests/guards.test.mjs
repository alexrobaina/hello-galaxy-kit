// Bash guards: no-sweep-commit, process-guard, no-verify-guard.
import { test } from "node:test";
import assert from "node:assert/strict";
import { runHook, decision, bash } from "./_helpers.mjs";

function expectDecision(script, command, expected) {
  const r = runHook(script, bash(command));
  assert.equal(r.code, 0, `${script} exit code for: ${command}`);
  const d = decision(r);
  if (expected === null) {
    assert.equal(d, null, `${script} should allow: ${command}`);
  } else {
    assert.ok(d, `${script} should ${expected}: ${command}`);
    assert.equal(d.permissionDecision, expected, command);
    assert.ok(d.permissionDecisionReason.length > 20);
  }
}

test("no-sweep-commit denies sweeping adds and commits", () => {
  for (const c of [
    "git add -A",
    "git add .",
    "git add --all",
    "git add -u",
    "git add :/",
    "git -C sub add -A",
    "git add . && git commit -m 'x'",
    "git commit -am 'msg'",
    "git commit --all -m 'msg'",
    "git commit -a",
  ]) expectDecision("no-sweep-commit.mjs", c, "deny");
});

test("no-sweep-commit allows explicit paths and quoted text", () => {
  for (const c of [
    "git add -- src/a.ts src/b.ts",
    "git add ./src/a.ts",
    'git commit -m "add -A support" -- src/a.ts',
    "git commit -m 'git add .' -- README.md",
    "git status --short",
  ]) expectDecision("no-sweep-commit.mjs", c, null);
  // The deny message names the safe alternative.
  const d = decision(runHook("no-sweep-commit.mjs", bash("git add -A")));
  assert.match(d.permissionDecisionReason, /git commit -m .* -- <your paths>/);
});

test("no-sweep-commit ignores other tools and bad input", () => {
  assert.equal(runHook("no-sweep-commit.mjs", { tool_name: "Edit", tool_input: { file_path: "a" } }).stdout, "");
  const r = runHook("no-sweep-commit.mjs", "not json");
  assert.equal(r.code, 0);
  assert.equal(r.stdout, "");
});

test("process-guard denies kills by name or port", () => {
  for (const c of [
    "pkill -f 'next dev'",
    "pkill node",
    "killall node",
    "kill $(lsof -ti :3000)",
    "kill -9 $(lsof -t -i:3000)",
    'kill "$(pgrep -f vite)"',
    "kill `lsof -ti:5173`",
    "lsof -ti :3000 | xargs kill -9",
    "pgrep -f jest | xargs -r kill",
    "fuser -k 3000/tcp",
    "npx kill-port 3000",
  ]) expectDecision("process-guard.mjs", c, "deny");
});

test("process-guard allows killing your own PID", () => {
  for (const c of [
    "kill 12345",
    "kill -TERM $SERVER_PID",
    "kill $(cat .dev-server.pid)",
    "lsof -i :3000",
    "git commit -m 'stop using pkill -f' -- a.ts",
    'echo "killall is banned"',
  ]) expectDecision("process-guard.mjs", c, null);
  const d = decision(runHook("process-guard.mjs", bash("killall node")));
  assert.match(d.permissionDecisionReason, /PID your own launch returned/);
  assert.match(d.permissionDecisionReason, /another session/);
});

test("no-verify-guard denies skipping git hooks", () => {
  for (const c of [
    "git commit --no-verify -m 'x'",
    "git commit -n -m 'x'",
    "git commit -nm 'x'",
    "git push --no-verify",
    "git push origin main --no-verify",
    "HUSKY=0 git commit -m 'x'",
    "git -c core.hooksPath=/dev/null commit -m 'x'",
    "git add a.ts && git commit --no-verify -m 'x' -- a.ts",
  ]) expectDecision("no-verify-guard.mjs", c, "deny");
});

test("no-verify-guard allows normal commits and push dry runs", () => {
  for (const c of [
    "git commit -m 'skip --no-verify in docs' -- a.ts",
    "git commit --amend --no-edit",
    "git push -n origin main",
    "git push origin main",
    "git log -n 5",
    "npm run lint -- --no-verify-thing",
  ]) expectDecision("no-verify-guard.mjs", c, null);
  const d = decision(runHook("no-verify-guard.mjs", bash("git commit -n -m x")));
  assert.match(d.permissionDecisionReason, /only safety net/);
});
