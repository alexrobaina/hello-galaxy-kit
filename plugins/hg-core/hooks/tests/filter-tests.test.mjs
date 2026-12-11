import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { runHook, decision, bash, tempDir, HOOKS } from "./_helpers.mjs";
import { shouldFilter } from "../filter-tests.mjs";
import { condense } from "../run-filtered.mjs";

test("rewrites plain test and typecheck runs", () => {
  for (const c of [
    "npm test",
    "npm run test",
    "npm run test:unit",
    "npm run typecheck",
    "npx vitest run",
    "npx vitest run src/a.test.ts",
    "npx vitest related src/a.ts",
    "npx jest",
    "npx jest --runInBand src/a.test.ts",
    "npx tsc --noEmit",
    "npx tsc --noEmit -p tsconfig.json",
    "cd web && npm test",
    "cd ./packages/api && npx vitest run",
  ]) assert.equal(shouldFilter(c), true, c);
});

test("leaves escapes, pipes, watch mode and skipped scripts alone", () => {
  for (const c of [
    "CLAUDE_RAW=1 npm test",
    "npm test | tail -5",
    "npm test > out.txt",
    "npm test; echo done",
    "npx vitest --watch",
    "npm run test:watch",
    "npm run build",
    "npx tsc",
    "npm test && rm -rf dist",
    "echo $(npm test)",
  ]) assert.equal(shouldFilter(c), false, c);
  assert.equal(shouldFilter("npm run test:db", { skipScripts: ["test:db"] }), false);
  assert.equal(shouldFilter("npm test", { skipScripts: ["test"] }), false);
  assert.equal(shouldFilter("npm run test:unit", { skipScripts: ["test:db"] }), true);
});

test("hook output: allow + updatedInput pointing at the runner; honors hg-kit.json", () => {
  const home = tempDir();
  const project = join(home, "project");
  mkdirSync(join(project, ".claude"), { recursive: true });
  writeFileSync(join(project, ".claude", "hg-kit.json"), JSON.stringify({ tests: { skipScripts: ["test:db"] } }));

  const r = runHook("filter-tests.mjs", bash("npm test", { description: "run tests" }), { HOME: home });
  const d = decision(r);
  assert.equal(d.permissionDecision, "allow");
  assert.match(d.updatedInput.command, /^node ".*run-filtered\.mjs" [A-Za-z0-9+/=]+ ".*logs"$/);
  assert.equal(d.updatedInput.description, "run tests");
  assert.ok(d.updatedInput.command.includes(join(home, "plugin-data")));

  assert.equal(runHook("filter-tests.mjs", bash("npm run test:db"), { HOME: home }).stdout, "");
  assert.equal(runHook("filter-tests.mjs", bash("npm test", { run_in_background: true }), { HOME: home }).stdout, "");
});

test("run-filtered keeps failures and summary, saves the full log, keeps the exit code", () => {
  const logs = tempDir();
  const script = join(logs, "fake.sh");
  const noise = Array.from({ length: 300 }, (_, i) => `ok line ${i}`).join("\\n");
  writeFileSync(script, `printf '${noise}\\n'; echo 'FAIL src/a.test.ts > adds'; echo 'AssertionError: expected 2 to be 3'; echo 'Tests  1 failed | 299 passed'; exit 1\n`);
  const run = (cmd) =>
    spawnSync(process.execPath, [join(HOOKS, "run-filtered.mjs"), Buffer.from(cmd).toString("base64"), logs], {
      encoding: "utf8",
      env: { PATH: process.env.PATH, SHELL: "/bin/sh" },
    });

  const fail = run(`sh ${script}`);
  assert.equal(fail.status, 1);
  assert.match(fail.stdout, /FAIL src\/a\.test\.ts/);
  assert.match(fail.stdout, /AssertionError/);
  assert.doesNotMatch(fail.stdout, /ok line 10\b/);
  const log = fail.stdout.match(/full log in (\S+)\]/)[1];
  assert.ok(existsSync(log));
  assert.match(readFileSync(log, "utf8"), /ok line 10\b/);

  const pass = run("echo 'Tests 3 passed'");
  assert.equal(pass.status, 0);
  assert.match(pass.stdout, /Tests 3 passed/);
});

test("condense caps long failure output", () => {
  const out = Array.from({ length: 500 }, (_, i) => `Error number ${i}`).join("\n");
  const text = condense(out, false, { maxLines: 20 });
  assert.match(text, /more lines in the log/);
  assert.ok(text.split("\n").length < 60);
});
