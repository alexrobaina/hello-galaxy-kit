import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { runHook, decision, bash, tempDir } from "./_helpers.mjs";
import { evaluate, countAssertions } from "../guard-edits.mjs";

const edit = (file_path, old_string, new_string) => ({
  tool_name: "Edit",
  tool_input: { file_path, old_string, new_string },
});

test("asks before removing assertions from an existing test file", () => {
  const dir = tempDir();
  const file = join(dir, "sum.test.ts");
  writeFileSync(file, "it('adds', () => { expect(1).toBe(1); expect(2).toBe(2); });\n");

  const d = decision(runHook("guard-edits.mjs", edit(file, "expect(1).toBe(1); expect(2).toBe(2);", "expect(1).toBe(1);")));
  assert.equal(d.permissionDecision, "ask");
  assert.match(d.permissionDecisionReason, /removes 1 expect\/it\/test/);

  const w = decision(runHook("guard-edits.mjs", { tool_name: "Write", tool_input: { file_path: file, content: "// empty\n" } }));
  assert.equal(w.permissionDecision, "ask");

  const multi = evaluate({
    tool_name: "MultiEdit",
    tool_input: { file_path: file, edits: [{ old_string: "it('a', () => {})", new_string: "" }] },
  });
  assert.equal(multi.decision, "ask");
});

test("allows adding assertions, new test files and non-test files", () => {
  const dir = tempDir();
  const file = join(dir, "sum.spec.js");
  writeFileSync(file, "test('x', () => { expect(1).toBe(1); });\n");
  assert.equal(evaluate(edit(file, "expect(1).toBe(1);", "expect(1).toBe(1); expect(2).toBe(2);")), null);
  assert.equal(evaluate({ tool_name: "Write", tool_input: { file_path: join(dir, "new.test.ts"), content: "" } }), null);
  assert.equal(evaluate(edit(join(dir, "src.ts"), "expect(1)", "")), null);
});

test("counts expect, it, test and their modifiers", () => {
  assert.equal(countAssertions("it('a'); test.each([])('b'); expect(x); it.skip('c')"), 4);
  assert.equal(countAssertions("submit(); attest(x)"), 0);
});

test("asks before editing host-executed configuration", () => {
  for (const f of [
    "/repo/.claude/settings.json",
    "/repo/.claude/settings.local.json",
    "/repo/.claude/hooks/x.mjs",
    "/repo/.git/config",
    "/repo/.git/hooks/pre-commit",
    "/repo/.husky/pre-commit",
    "/repo/.vscode/tasks.json",
    "/repo/.vscode/launch.json",
    "/repo/.github/workflows/ci.yml",
  ]) {
    assert.equal(evaluate(edit(f, "a", "b"))?.decision, "ask", f);
  }
  assert.equal(evaluate(edit("/repo/.vscode/extensions.json", "a", "b")), null);
  assert.equal(evaluate(edit("/repo/src/settings.json", "a", "b")), null);
});

test("asks on Bash writes to host config and on git config writes", () => {
  const d = decision(runHook("guard-edits.mjs", bash("echo '{}' > .claude/settings.json")));
  assert.equal(d.permissionDecision, "ask");
  assert.equal(evaluate(bash("git config core.hooksPath /tmp/x"))?.decision, "ask");
  assert.equal(evaluate(bash("sed -i '' s/a/b/ .husky/pre-commit"))?.decision, "ask");
  assert.equal(evaluate(bash("git config --get user.email")), null);
  assert.equal(evaluate(bash("cat .claude/settings.json")), null);
  assert.equal(evaluate(bash("npm test")), null);
});
