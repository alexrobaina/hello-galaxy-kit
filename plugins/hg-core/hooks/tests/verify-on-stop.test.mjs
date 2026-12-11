import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, readFileSync, existsSync, chmodSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { runHook, tempDir } from "./_helpers.mjs";
import { detectTools, findPackage, groupByPackage, filterTscOutput, nextAction, MAX_BLOCKS } from "../verify-on-stop.mjs";

test("detectTools reads dependencies and devDependencies", () => {
  assert.deepEqual(detectTools({ devDependencies: { typescript: "5", vitest: "3" } }), { typescript: true, vitest: true, jest: false });
  assert.deepEqual(detectTools({ dependencies: { jest: "29" } }), { typescript: false, vitest: false, jest: true });
  assert.deepEqual(detectTools(null), { typescript: false, vitest: false, jest: false });
});

test("findPackage walks up to the nearest package.json with a known tool", () => {
  const files = {
    "/r/package.json": { devDependencies: { typescript: "5" } },
    "/r/apps/web/package.json": { name: "web" }, // no tools: keep walking
    "/r/apps/api/package.json": { devDependencies: { vitest: "3" } },
  };
  const opts = { read: (p) => files[p], exists: (p) => p in files };
  assert.equal(findPackage("/r/apps/api/src/a.ts", opts).dir, "/r/apps/api");
  assert.equal(findPackage("/r/apps/web/src/a.ts", opts).dir, "/r");
  assert.equal(findPackage("/r/node_modules/x/index.js", opts), null);
  assert.equal(findPackage("/elsewhere/a.ts", { read: () => null, exists: () => false }), null);
});

test("groupByPackage keeps only JS/TS sources that belong to a package", () => {
  const finder = (f) => (f.startsWith("/r/") ? { dir: "/r", tools: { typescript: true } } : null);
  const groups = groupByPackage(["/r/a.ts", "/r/b.tsx", "/r/readme.md", "/x/c.ts", "/r/c.mjs"], finder);
  assert.deepEqual([...groups.keys()], ["/r"]);
  assert.deepEqual(groups.get("/r").files, ["/r/a.ts", "/r/b.tsx", "/r/c.mjs"]);
});

test("filterTscOutput reports only this session's files, with continuation lines", () => {
  const out = [
    "src/mine.ts(3,5): error TS2322: Type 'string' is not assignable to type 'number'.",
    "  The expected type comes from property 'n'.",
    "src/theirs.ts(1,1): error TS2304: Cannot find name 'x'.",
    "  continuation of theirs",
    "src/mine.ts(9,1): error TS1005: ';' expected.",
  ].join("\n");
  const kept = filterTscOutput(out, ["src/mine.ts"]);
  assert.equal(kept.length, 3);
  assert.ok(kept.every((l) => !l.includes("theirs")));
});

test("nextAction blocks at most MAX_BLOCKS times in a row, then gives up", () => {
  assert.deepEqual(nextAction(0, 2), { action: "pass", blocks: 0 });
  assert.deepEqual(nextAction(1, 0), { action: "block", blocks: 1 });
  assert.deepEqual(nextAction(1, MAX_BLOCKS - 1), { action: "block", blocks: MAX_BLOCKS });
  assert.deepEqual(nextAction(1, MAX_BLOCKS), { action: "giveup", blocks: 0 });
});

// End to end with a fake `tsc` so the test does not need TypeScript installed.
function fakeProject() {
  const home = tempDir();
  const pkg = join(home, "project", "app");
  mkdirSync(join(pkg, "src"), { recursive: true });
  mkdirSync(join(pkg, "node_modules", ".bin"), { recursive: true });
  writeFileSync(join(pkg, "package.json"), JSON.stringify({ devDependencies: { typescript: "5" } }));
  writeFileSync(join(pkg, "tsconfig.json"), "{}");
  writeFileSync(join(pkg, "src", "mine.ts"), "export const n: number = 'x';\n");
  const tsc = join(pkg, "node_modules", ".bin", "tsc");
  writeFileSync(tsc, "#!/bin/sh\necho \"src/mine.ts(1,14): error TS2322: bad type\"\necho \"src/theirs.ts(1,1): error TS2304: not mine\"\nexit 2\n");
  chmodSync(tsc, 0o755);
  return { home, pkg };
}

const stop = (home, env = {}) => runHook("verify-on-stop.mjs", { session_id: "s1", hook_event_name: "Stop" }, { HOME: home, ...env });

test("track-edits records the session's files and verify-on-stop blocks on its own errors only", () => {
  const { home, pkg } = fakeProject();
  const tracked = runHook(
    "track-edits.mjs",
    { session_id: "s1", tool_name: "Edit", cwd: pkg, tool_input: { file_path: "src/mine.ts" } },
    { HOME: home },
  );
  assert.equal(tracked.code, 0);
  const dataDir = join(home, "plugin-data");
  const [slugDir] = readdirSync(dataDir);
  const editsFile = join(dataDir, slugDir, "edits", "s1.txt");
  assert.equal(readFileSync(editsFile, "utf8").trim(), join(pkg, "src", "mine.ts"));

  for (let i = 1; i <= MAX_BLOCKS; i++) {
    const r = stop(home);
    assert.equal(r.code, 2, `block ${i}`);
    assert.match(r.stderr, new RegExp(`verify ${i}/${MAX_BLOCKS}`));
    assert.match(r.stderr, /src\/mine\.ts\(1,14\)/);
    assert.doesNotMatch(r.stderr, /theirs/);
  }
  const last = stop(home);
  assert.equal(last.code, 0);
  assert.match(last.stderr, /letting the session stop/);
  assert.equal(existsSync(editsFile), false);
});

test("verify-on-stop is a no-op without edits, when disabled, or outside a package", () => {
  const { home, pkg } = fakeProject();
  assert.equal(stop(home).code, 0);

  mkdirSync(join(home, "project", ".claude"), { recursive: true });
  writeFileSync(join(home, "project", ".claude", "hg-kit.json"), JSON.stringify({ verify: { enabled: false } }));
  runHook("track-edits.mjs", { session_id: "s1", tool_input: { file_path: join(pkg, "src", "mine.ts") } }, { HOME: home });
  assert.equal(stop(home).code, 0);

  const other = tempDir();
  writeFileSync(join(other, "loose.ts"), "x");
  const home2 = tempDir();
  runHook("track-edits.mjs", { session_id: "s1", tool_input: { file_path: join(other, "loose.ts") } }, { HOME: home2 });
  const r = stop(home2);
  assert.equal(r.code, 0);
  assert.equal(r.stderr, "");
});
