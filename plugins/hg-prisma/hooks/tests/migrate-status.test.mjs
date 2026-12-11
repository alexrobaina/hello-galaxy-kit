import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";
import { runHook, tempDir } from "./_helpers.mjs";
import {
  findPrismaPackages,
  datasourceEnvVar,
  readEnvVar,
  allowedLocal,
  parseStatus,
  message,
} from "../migrate-status.mjs";

const SECRET_URL = "postgresql://appuser:s3cretpw@localhost:5433/appdb?schema=public";

function prismaPackage(root, rel, { schema = 'datasource db {\n  provider = "postgresql"\n  url = env("DATABASE_URL")\n}\n' } = {}) {
  const pkg = join(root, rel);
  mkdirSync(join(pkg, "prisma", "migrations", "20260101000000_init"), { recursive: true });
  mkdirSync(join(pkg, "prisma", "migrations", "20260102000000_add_orders"), { recursive: true });
  writeFileSync(join(pkg, "prisma", "schema.prisma"), schema);
  return pkg;
}

test("findPrismaPackages finds schema + migrations up to depth 3, skipping node_modules", () => {
  const root = tempDir();
  prismaPackage(root, ".");
  prismaPackage(root, "web");
  prismaPackage(root, "apps/api");
  prismaPackage(root, "a/b/c"); // too deep
  prismaPackage(root, "node_modules/lib");
  mkdirSync(join(root, "docs", "prisma"), { recursive: true }); // no schema
  const found = findPrismaPackages(root).map((p) => p.slice(root.length) || "/");
  assert.deepEqual(found.sort(), ["/", "/apps/api", "/web"].sort());
});

test("datasourceEnvVar and readEnvVar", () => {
  assert.equal(datasourceEnvVar('datasource db {\n provider = "postgresql"\n url = env("POSTGRES_URL")\n}'), "POSTGRES_URL");
  assert.equal(datasourceEnvVar("generator client {}"), "DATABASE_URL");
  const env = 'OTHER=1\nexport DATABASE_URL="postgres://u:p@localhost:5432/db" # local\n';
  assert.equal(readEnvVar(env, "DATABASE_URL"), "postgres://u:p@localhost:5432/db");
  assert.equal(readEnvVar(env, "MISSING"), null);
});

test("allowedLocal accepts only localhost and the configured ports", () => {
  assert.deepEqual(allowedLocal("postgres://u:p@localhost:5433/db"), { host: "localhost", port: "5433" });
  assert.deepEqual(allowedLocal("postgres://u:p@127.0.0.1/db", []), { host: "127.0.0.1", port: "5432" });
  assert.equal(allowedLocal("postgres://u:p@example.com:5432/db"), null);
  assert.equal(allowedLocal("postgres://u:p@localhost:6000/db", [5433]), null);
  assert.ok(allowedLocal("postgres://u:p@localhost:5433/db", [5433]));
  assert.equal(allowedLocal("file:./dev.db"), null);
  assert.equal(allowedLocal("not a url"), null);
});

test("parseStatus distinguishes up to date, pending and unreachable", () => {
  assert.deepEqual(parseStatus({ out: "2 migrations found\nDatabase schema is up to date!", exitCode: 0 }), { state: "ok" });
  assert.deepEqual(
    parseStatus({
      out: "Following migration have not yet been applied:\n20260102000000_add_orders\n\nTo apply migrations...",
      exitCode: 1,
    }),
    { state: "pending", names: ["20260102000000_add_orders"] },
  );
  assert.equal(parseStatus({ out: "Error: P1001: Can't reach database server", exitCode: 1 }).state, "skip");
  assert.equal(parseStatus({ out: "", exitCode: null, timedOut: true }).state, "skip");
  assert.equal(parseStatus({ out: "something odd", exitCode: 1 }).state, "skip");
});

test("message names the safe fix and never the forbidden ones as advice", () => {
  const m = message({ pkgLabel: "web", host: "localhost", port: "5433", names: ["20260102000000_add_orders"] });
  assert.match(m, /cd web && npx prisma migrate deploy/);
  assert.match(m, /never `prisma db push`, never `prisma migrate reset`/);
  assert.match(m, /20260102000000_add_orders/);
});

function withFakePrisma(home, output, exitCode) {
  const pkg = prismaPackage(join(home, "project"), "web");
  writeFileSync(join(pkg, ".env"), `DATABASE_URL="${SECRET_URL}"\n`);
  mkdirSync(join(pkg, "node_modules", ".bin"), { recursive: true });
  const bin = join(pkg, "node_modules", ".bin", "prisma");
  writeFileSync(bin, `#!/bin/sh\nprintf '%s\\n' "${output}"\nexit ${exitCode}\n`);
  chmodSync(bin, 0o755);
  return pkg;
}

test("end to end: warns about pending migrations without printing the URL", () => {
  const home = tempDir();
  withFakePrisma(home, "Following migration have not yet been applied:\n20260102000000_add_orders", 1);
  const r = runHook("migrate-status.mjs", { hook_event_name: "SessionStart" }, { HOME: home });
  assert.equal(r.code, 0);
  const ctx = JSON.parse(r.stdout).hookSpecificOutput.additionalContext;
  assert.match(ctx, /localhost:5433/);
  assert.match(ctx, /20260102000000_add_orders/);
  assert.doesNotMatch(r.stdout + r.stderr, /s3cretpw|appuser/);
});

test("end to end: silent when up to date (and cached), disallowed port, or no prisma", () => {
  const home = tempDir();
  const pkg = withFakePrisma(home, "Database schema is up to date!", 0);
  assert.equal(runHook("migrate-status.mjs", {}, { HOME: home }).stdout, "");
  // Cached: the newest migration was seen applied, so prisma is not asked again.
  const bin = join(pkg, "node_modules", ".bin", "prisma");
  writeFileSync(bin, "#!/bin/sh\necho 'Following migration have not yet been applied:'\necho 20260102000000_add_orders\nexit 1\n");
  assert.equal(runHook("migrate-status.mjs", {}, { HOME: home }).stdout, "");
  // A new migration invalidates the cache.
  mkdirSync(join(pkg, "prisma", "migrations", "20260103000000_more"), { recursive: true });
  assert.match(runHook("migrate-status.mjs", {}, { HOME: home }).stdout, /add_orders/);

  const home2 = tempDir();
  withFakePrisma(home2, "Following migration have not yet been applied:\n20260102000000_add_orders", 1);
  mkdirSync(join(home2, "project", ".claude"), { recursive: true });
  writeFileSync(join(home2, "project", ".claude", "hg-kit.json"), JSON.stringify({ prisma: { localDbPorts: [5432] } }));
  assert.equal(runHook("migrate-status.mjs", {}, { HOME: home2 }).stdout, "");

  const empty = runHook("migrate-status.mjs", {});
  assert.equal(empty.code, 0);
  assert.equal(empty.stdout, "");
});
