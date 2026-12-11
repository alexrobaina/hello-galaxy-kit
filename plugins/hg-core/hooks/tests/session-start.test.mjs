// SessionStart hooks: principles, weekly-review, memory-size.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runHook, tempDir } from "./_helpers.mjs";
import { reminder, lastRetro, INTERVAL_DAYS } from "../weekly-review.mjs";
import { memoryIndexCandidates, measure, isOver, MAX_LINES } from "../memory-size.mjs";

const context = (r) => JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
const start = { hook_event_name: "SessionStart", source: "startup" };

test("principles prints principles.md as plain stdout, truncated at 9,000 chars", () => {
  const root = tempDir();
  assert.equal(runHook("principles.mjs", start, { CLAUDE_PLUGIN_ROOT: root }).stdout, "");

  writeFileSync(join(root, "principles.md"), "# Principles\n\n1. Rule one.\n");
  const r = runHook("principles.mjs", start, { CLAUDE_PLUGIN_ROOT: root });
  assert.equal(r.code, 0);
  assert.match(r.stdout, /^# Principles/);

  writeFileSync(join(root, "principles.md"), "x".repeat(20_000));
  const big = runHook("principles.mjs", start, { CLAUDE_PLUGIN_ROOT: root });
  assert.ok(big.stdout.length <= 9_001, `length ${big.stdout.length}`);
  assert.match(big.stdout, /truncated/);
});

test("weekly-review reminds when no retro was ever recorded", () => {
  const r = runHook("weekly-review.mjs", start);
  assert.equal(r.code, 0);
  assert.match(context(r), /never done/);
  assert.match(context(r), /\/hg-core:weekly-retro/);
});

test("weekly-review stays quiet after a recent retro and never writes the marker", () => {
  const home = tempDir();
  mkdirSync(join(home, ".claude", "hg-kit"), { recursive: true });
  const marker = join(home, ".claude", "hg-kit", "weekly-retro.last");
  writeFileSync(marker, new Date().toISOString().slice(0, 10));
  const r = runHook("weekly-review.mjs", start, { HOME: home });
  assert.equal(r.stdout, "");

  writeFileSync(marker, "2020-01-01");
  assert.match(context(runHook("weekly-review.mjs", start, { HOME: home })), /days ago/);

  // A newer marker in the plugin data dir wins.
  mkdirSync(join(home, "plugin-data"), { recursive: true });
  writeFileSync(join(home, "plugin-data", "weekly-retro.last"), new Date().toISOString().slice(0, 10));
  assert.equal(runHook("weekly-review.mjs", start, { HOME: home }).stdout, "");
});

test("weekly-review decision function", () => {
  const now = new Date("2026-03-10T12:00:00Z");
  assert.equal(reminder(new Date("2026-03-05T12:00:00Z"), now), null);
  assert.match(reminder(new Date(now - INTERVAL_DAYS * 86_400_000), now), /7 days ago/);
  assert.match(reminder(null, now), /never done/);
  assert.equal(lastRetro(["/does/not/exist"]), null);
});

test("memory-size warns only when MEMORY.md is over the budget", () => {
  const home = tempDir();
  const project = join(home, "work", "my_app.v2");
  const config = join(home, "config");
  const [file] = memoryIndexCandidates(project, { CLAUDE_CONFIG_DIR: config });
  mkdirSync(join(file, ".."), { recursive: true });
  const env = { HOME: home, CLAUDE_PROJECT_DIR: project, CLAUDE_CONFIG_DIR: config };

  writeFileSync(file, "- one\n- two\n");
  assert.equal(runHook("memory-size.mjs", start, env).stdout, "");

  writeFileSync(file, Array.from({ length: MAX_LINES + 10 }, (_, i) => `- entry ${i}`).join("\n"));
  const r = runHook("memory-size.mjs", start, env);
  assert.match(context(r), /close to the load limit/);
  assert.match(context(r), /\d+ lines/);
});

test("memory-size slug candidates and thresholds", () => {
  const c = memoryIndexCandidates("/a/b_c.d", { CLAUDE_CONFIG_DIR: "/cfg" });
  assert.ok(c.includes(join("/cfg", "projects", "-a-b_c.d", "memory", "MEMORY.md")));
  assert.ok(c.includes(join("/cfg", "projects", "-a-b-c-d", "memory", "MEMORY.md")));
  assert.equal(isOver(measure("x\n".repeat(10))), false);
  assert.equal(isOver(measure("x".repeat(23 * 1024))), true);
});
