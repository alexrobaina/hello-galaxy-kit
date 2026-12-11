// SessionStart: warns when a LOCAL development database is missing migrations.
// A local database one migration behind makes signups or screens fail in ways
// that look like code bugs (an error swallowed in a callback, an empty list).
//
// - Finds Prisma packages under the project (depth <= 3, skipping node_modules
//   and dot dirs): a `prisma/` dir with a schema (`schema.prisma` or `schema/`)
//   and a `migrations/` dir.
// - Reads the datasource URL (the env var named in the schema, DATABASE_URL by
//   default) from `<pkg>/.env` or `<pkg>/prisma/.env`. The URL is never printed.
// - Runs `prisma migrate status` (read-only, local node_modules/.bin only, 20 s
//   timeout) ONLY when the host is localhost/127.0.0.1 and the port is allowed:
//   `.claude/hg-kit.json` `{"prisma": {"localDbPorts": [5432]}}`, or any port
//   when not configured. Configure it when a tunnel to a shared database also
//   listens on localhost.
// - Caches the newest migration name once it is seen applied, so it does not
//   query again until a new migration appears.
// - Silent on any error (database down, prisma missing, timeout).
import { readFileSync, readdirSync, existsSync, writeFileSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { dirname, join, relative } from "node:path";
import { readInput, safe, stateDir, loadKitConfig, projectDir, sessionContext, isMain } from "./lib.mjs";

export const MAX_DEPTH = 3;
const TIMEOUT_MS = 20_000;
const MIGRATION = /^\d{14}_[\w-]+$/;

/** Package dirs (parents of `prisma/`) that have a schema and a migrations dir. */
export function findPrismaPackages(root, maxDepth = MAX_DEPTH) {
  const found = [];
  const walk = (dir, depth) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isDirectory() || e.name === "node_modules" || e.name.startsWith(".")) continue;
      const full = join(dir, e.name);
      if (e.name === "prisma") {
        const hasSchema = existsSync(join(full, "schema.prisma")) || existsSync(join(full, "schema"));
        if (hasSchema && existsSync(join(full, "migrations"))) found.push(dir);
        continue;
      }
      if (depth < maxDepth) walk(full, depth + 1);
    }
  };
  walk(root, 1);
  return found.sort();
}

/** Env var named in the datasource block (`url = env("X")`), default DATABASE_URL. */
export function datasourceEnvVar(schemaText) {
  const block = String(schemaText).match(/datasource\s+\w+\s*\{([\s\S]*?)\}/)?.[1] ?? "";
  return block.match(/\burl\s*=\s*env\(\s*"([^"]+)"\s*\)/)?.[1] ?? "DATABASE_URL";
}

/** Reads `name=value` from .env text, stripping quotes. Returns null when absent. */
export function readEnvVar(envText, name) {
  for (const line of String(envText).split("\n")) {
    const m = line.match(/^\s*(?:export\s+)?([\w.]+)\s*=\s*(.*)$/);
    if (m && m[1] === name) {
      return m[2].trim().replace(/\s+#.*$/, "").replace(/^(["'])(.*)\1$/, "$2");
    }
  }
  return null;
}

/** { host, port } when the URL points at an allowed local database, else null. */
export function allowedLocal(url, localDbPorts) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (!["localhost", "127.0.0.1"].includes(u.hostname)) return null;
  const port = u.port || "5432";
  if (Array.isArray(localDbPorts) && localDbPorts.length && !localDbPorts.map(String).includes(port)) return null;
  return { host: u.hostname, port };
}

/**
 * Interprets `prisma migrate status`: "ok" (up to date), "pending" (with the
 * missing migration names) or "skip" (database unreachable, timeout, unknown).
 */
export function parseStatus({ out, exitCode, timedOut }) {
  const text = String(out ?? "");
  if (timedOut) return { state: "skip" };
  if (/P1001|P1000|Can't reach database|ECONNREFUSED|ETIMEDOUT|Authentication failed/i.test(text)) return { state: "skip" };
  if (exitCode === 0 && /Database schema is up to date/i.test(text)) return { state: "ok" };
  const names = [...text.matchAll(/^\s*(\d{14}_[\w-]+)\s*$/gm)].map((m) => m[1]);
  if (names.length || /not yet been applied|have not yet been applied|following migration/i.test(text)) {
    return { state: "pending", names };
  }
  return { state: "skip" };
}

export function message({ pkgLabel, host, port, names }) {
  return (
    `The local database at ${host}:${port} (from ${pkgLabel}/.env) is behind ${pkgLabel}/prisma/migrations` +
    (names.length ? `: missing ${names.join(", ")}.` : ".") +
    " Before testing anything in the app, tell the user and propose " +
    `\`cd ${pkgLabel} && npx prisma migrate deploy\` (never \`prisma db push\`, never \`prisma migrate reset\`), ` +
    "after confirming that port is a local dev database and not a tunnel to a shared one. " +
    "A screen or signup broken by a missing migration fails silently."
  );
}

function schemaText(pkg) {
  const single = join(pkg, "prisma", "schema.prisma");
  if (existsSync(single)) return readFileSync(single, "utf8");
  const dir = join(pkg, "prisma", "schema");
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return "";
  return readdirSync(dir).filter((f) => f.endsWith(".prisma")).map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
}

function localPrismaBin(pkg) {
  let dir = pkg;
  for (;;) {
    const bin = join(dir, "node_modules", ".bin", process.platform === "win32" ? "prisma.cmd" : "prisma");
    if (existsSync(bin)) return bin;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function checkPackage(pkg, root, ports, input) {
  const varName = datasourceEnvVar(schemaText(pkg));
  const url = [join(pkg, ".env"), join(pkg, "prisma", ".env")]
    .filter(existsSync)
    .map((f) => readEnvVar(readFileSync(f, "utf8"), varName))
    .find(Boolean);
  if (!url) return null;
  const local = allowedLocal(url, ports);
  if (!local) return null;
  const bin = localPrismaBin(pkg);
  if (!bin) return null;

  const migDir = join(pkg, "prisma", "migrations");
  const latest = readdirSync(migDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && MIGRATION.test(d.name))
    .map((d) => d.name)
    .sort()
    .at(-1);
  if (!latest) return null;

  const key = createHash("sha1").update(`${pkg}|${local.port}`).digest("hex").slice(0, 16);
  const cacheFile = join(stateDir("migrate-status", input), key);
  if (existsSync(cacheFile) && readFileSync(cacheFile, "utf8").trim() === latest) return null;

  const r = spawnSync(bin, ["migrate", "status"], {
    cwd: pkg,
    shell: process.platform === "win32",
    env: { ...process.env, [varName]: url, NO_COLOR: "1", FORCE_COLOR: "0" },
    timeout: TIMEOUT_MS,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const status = parseStatus({
    out: `${r.stdout ?? ""}${r.stderr ?? ""}`,
    exitCode: r.status,
    timedOut: !!r.error || r.status === null,
  });
  if (status.state === "ok") {
    writeFileSync(cacheFile, latest);
    return null;
  }
  if (status.state !== "pending") return null;
  return message({ pkgLabel: relative(root, pkg) || ".", host: local.host, port: local.port, names: status.names });
}

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    const root = projectDir(input);
    const ports = loadKitConfig(root)?.prisma?.localDbPorts;
    const notes = [];
    for (const pkg of findPrismaPackages(root)) {
      try {
        const note = checkPackage(pkg, root, ports, input);
        if (note) notes.push(note);
      } catch {
        // One broken package must not hide the others.
      }
    }
    if (notes.length) sessionContext(notes.join("\n"));
  });
}
