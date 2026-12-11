import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { tempDir } from "./_helpers.mjs";
import { stripAnsi, projectSlug, stateDir, loadKitConfig, maskQuotes } from "../lib.mjs";

test("stripAnsi removes color codes", () => {
  assert.equal(stripAnsi("\x1b[31mFAIL\x1b[0m ok"), "FAIL ok");
});

test("projectSlug replaces every non-alphanumeric character", () => {
  assert.equal(projectSlug("/work/my_app.v2"), "-work-my-app-v2");
});

test("stateDir uses CLAUDE_PLUGIN_DATA per project, else the temp dir", () => {
  const saved = { ...process.env };
  try {
    const data = tempDir();
    process.env.CLAUDE_PLUGIN_DATA = data;
    process.env.CLAUDE_PROJECT_DIR = "/work/app";
    const dir = stateDir("logs");
    assert.equal(dir, join(data, "-work-app", "logs"));
    assert.ok(existsSync(dir));

    delete process.env.CLAUDE_PLUGIN_DATA;
    assert.equal(stateDir("logs"), join(tmpdir(), "hg-kit", "-work-app", "logs"));
  } finally {
    process.env = saved;
  }
});

test("loadKitConfig returns {} when missing or invalid", () => {
  const dir = tempDir();
  assert.deepEqual(loadKitConfig(dir), {});
  mkdirSync(join(dir, ".claude"));
  writeFileSync(join(dir, ".claude", "hg-kit.json"), "{ not json");
  assert.deepEqual(loadKitConfig(dir), {});
  writeFileSync(join(dir, ".claude", "hg-kit.json"), JSON.stringify({ verify: { enabled: false } }));
  assert.deepEqual(loadKitConfig(dir), { verify: { enabled: false } });
});

test("maskQuotes hides quoted text, optionally keeping command substitutions", () => {
  assert.equal(maskQuotes(`git commit -m "add -A" -- 'a b'`), `git commit -m "" -- ''`);
  assert.equal(maskQuotes(`kill "$(pgrep x)"`, { keepSubstitutions: true }), `kill "$(pgrep x)"`);
});
