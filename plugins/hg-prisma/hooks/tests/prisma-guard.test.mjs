import { test } from "node:test";
import assert from "node:assert/strict";
import { runHook, bash } from "./_helpers.mjs";
import { evaluate } from "../prisma-guard.mjs";

test("denies prisma db push in every spelling", () => {
  for (const c of [
    "npx prisma db push",
    "prisma db push --accept-data-loss",
    "pnpm prisma db push",
    "cd api && npx prisma db push --force-reset",
    "npm run db:push",
    "pnpm db:push",
    "yarn db:push",
    "npm run prisma:db:push",
  ]) assert.equal(evaluate(c)?.decision, "deny", c);
});

test("asks before prisma migrate reset", () => {
  assert.equal(evaluate("npx prisma migrate reset")?.decision, "ask");
  assert.equal(evaluate("npx prisma migrate reset --force")?.decision, "ask");
});

test("allows migrations and quoted mentions", () => {
  for (const c of [
    "npx prisma migrate dev --name add_orders",
    "npx prisma migrate deploy",
    "npx prisma migrate status",
    "npx prisma generate",
    "git commit -m 'never use prisma db push' -- docs/db.md",
    "npm run db:seed",
  ]) assert.equal(evaluate(c), null, c);
});

test("hook output shape", () => {
  const deny = JSON.parse(runHook("prisma-guard.mjs", bash("npx prisma db push")).stdout).hookSpecificOutput;
  assert.equal(deny.hookEventName, "PreToolUse");
  assert.equal(deny.permissionDecision, "deny");
  assert.match(deny.permissionDecisionReason, /migrate dev/);

  const ask = JSON.parse(runHook("prisma-guard.mjs", bash("npx prisma migrate reset")).stdout).hookSpecificOutput;
  assert.equal(ask.permissionDecision, "ask");

  const none = runHook("prisma-guard.mjs", bash("npm test"));
  assert.equal(none.code, 0);
  assert.equal(none.stdout, "");
  assert.equal(runHook("prisma-guard.mjs", "garbage").code, 0);
});
