// Stop: before the agent may finish, typecheck and run the related tests of
// the files THIS session edited (recorded by track-edits.mjs).
//
// - Files are grouped by the nearest package.json (walking up) that lists
//   `typescript` and/or `vitest`/`jest` in dependencies or devDependencies.
// - Per package: `tsc --noEmit -p <pkg>` when it has a tsconfig.json, reporting
//   ONLY errors in this session's files, so another agent's half-done work on the
//   same branch does not block; then `vitest related --run` (or
//   `jest --findRelatedTests`) on this session's files.
// - Tools run from the package's local node_modules/.bin. A missing binary, a
//   crash to launch or a timeout is skipped, never blamed on the agent.
// - On failure: exit 2, so the agent sees the errors and must fix them.
// - Cap: after MAX_BLOCKS consecutive blocks it lets the session stop and says
//   so (no endless loop); the edit list is cleared, so only new edits re-arm it.
// - Disable per project with `.claude/hg-kit.json`: {"verify": {"enabled": false}}.
import { readFileSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, relative, sep } from "node:path";
import { readInput, stateDir, stripAnsi, safe, loadKitConfig, projectDir, isMain } from "./lib.mjs";
import { condense } from "./run-filtered.mjs";
import { sessionFile } from "./track-edits.mjs";

export const MAX_BLOCKS = 3;
const SOURCE = /\.[cm]?[jt]sx?$/;
const TYPESCRIPT = /\.[cm]?tsx?$/;
const TIMEOUT_MS = 240_000;

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

export function detectTools(pkgJson) {
  const deps = { ...(pkgJson?.dependencies ?? {}), ...(pkgJson?.devDependencies ?? {}) };
  return { typescript: "typescript" in deps, vitest: "vitest" in deps, jest: "jest" in deps };
}

const hasAny = (tools) => tools.typescript || tools.vitest || tools.jest;

/** Nearest ancestor dir whose package.json lists typescript/vitest/jest, or null. */
export function findPackage(file, { read = readJson, exists = existsSync } = {}) {
  if (file.split(sep).includes("node_modules")) return null;
  let dir = dirname(file);
  for (;;) {
    const pj = join(dir, "package.json");
    if (exists(pj)) {
      const tools = detectTools(read(pj));
      if (hasAny(tools)) return { dir, tools };
    }
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/** Map<pkgDir, { tools, files }> for the edited source files that belong to a package. */
export function groupByPackage(files, finder = findPackage) {
  const pkgs = new Map();
  for (const f of files) {
    if (!SOURCE.test(f)) continue;
    const pkg = finder(f);
    if (!pkg) continue;
    if (!pkgs.has(pkg.dir)) pkgs.set(pkg.dir, { tools: pkg.tools, files: [] });
    pkgs.get(pkg.dir).files.push(f);
  }
  return pkgs;
}

/**
 * Keeps only tsc errors (`--pretty false` format: `path(line,col): error TS...`)
 * that point at one of `relFiles`, plus their indented continuation lines.
 */
export function filterTscOutput(out, relFiles) {
  const norm = (p) => p.split(sep).join("/");
  const wanted = relFiles.map(norm);
  const kept = [];
  let keeping = false;
  for (const line of String(out).split("\n")) {
    if (/^\s/.test(line) && line.trim()) {
      if (keeping) kept.push(line);
      continue;
    }
    const path = line.match(/^(.+?)\(\d+,\d+\): /)?.[1];
    keeping = !!path && wanted.includes(norm(path));
    if (keeping) kept.push(line);
  }
  return kept;
}

/** What to do after a check: "pass" (clean), "block" (exit 2) or "giveup" (cap reached). */
export function nextAction(problemCount, previousBlocks, max = MAX_BLOCKS) {
  if (problemCount === 0) return { action: "pass", blocks: 0 };
  const blocks = previousBlocks + 1;
  if (blocks > max) return { action: "giveup", blocks: 0 };
  return { action: "block", blocks };
}

function localBin(pkgDir, name) {
  let dir = pkgDir;
  for (;;) {
    const bin = join(dir, "node_modules", ".bin", process.platform === "win32" ? `${name}.cmd` : name);
    if (existsSync(bin)) return bin;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function run(bin, args, cwd) {
  const r = spawnSync(bin, args, {
    cwd,
    shell: process.platform === "win32",
    encoding: "utf8",
    maxBuffer: 128 * 1024 * 1024,
    timeout: TIMEOUT_MS,
    env: { ...process.env, CI: "1", FORCE_COLOR: "0", NO_COLOR: "1" },
  });
  if (r.error || r.status === null) return { skipped: true };
  return { ok: r.status === 0, out: stripAnsi(`${r.stdout ?? ""}${r.stderr ?? ""}`) };
}

function checkPackage(pkg, { tools, files }) {
  const problems = [];
  const rel = files.map((f) => relative(pkg, f));

  const tsc = tools.typescript && existsSync(join(pkg, "tsconfig.json")) && files.some((f) => TYPESCRIPT.test(f))
    ? localBin(pkg, "tsc")
    : null;
  if (tsc) {
    const r = run(tsc, ["--noEmit", "--pretty", "false", "-p", pkg], pkg);
    if (!r.skipped && !r.ok) {
      const mine = filterTscOutput(r.out, rel);
      if (mine.length) problems.push(`## tsc in ${pkg}\n${mine.slice(0, 60).join("\n")}`);
    }
  }

  const vitest = tools.vitest ? localBin(pkg, "vitest") : null;
  const jest = !vitest && tools.jest ? localBin(pkg, "jest") : null;
  const r = vitest
    ? run(vitest, ["related", "--run", "--passWithNoTests", ...rel], pkg)
    : jest
      ? run(jest, ["--findRelatedTests", "--passWithNoTests", ...rel], pkg)
      : null;
  if (r && !r.skipped && !r.ok) {
    problems.push(`## ${vitest ? "vitest related" : "jest --findRelatedTests"} in ${pkg}\n${condense(r.out, false, { maxLines: 80 })}`);
  }
  return problems;
}

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    if (!input.session_id) return;
    if (loadKitConfig(projectDir(input))?.verify?.enabled === false) return;

    const dir = stateDir("edits", input);
    const editsFile = sessionFile(dir, input.session_id);
    const blocksFile = editsFile.replace(/\.txt$/, ".blocks");
    if (!existsSync(editsFile)) return;

    const files = [...new Set(readFileSync(editsFile, "utf8").split("\n").filter(Boolean))].filter((f) => existsSync(f));
    const pkgs = groupByPackage(files);
    if (pkgs.size === 0) return rmSync(editsFile, { force: true });

    const problems = [];
    for (const [pkg, group] of pkgs) problems.push(...checkPackage(pkg, group));

    const previous = existsSync(blocksFile) ? Number(readFileSync(blocksFile, "utf8")) || 0 : 0;
    const { action, blocks } = nextAction(problems.length, previous);

    if (action === "pass") {
      rmSync(editsFile, { force: true });
      rmSync(blocksFile, { force: true });
      return;
    }
    if (action === "giveup") {
      rmSync(editsFile, { force: true });
      rmSync(blocksFile, { force: true });
      process.stderr.write(
        `[verify] still failing after ${MAX_BLOCKS} attempts; letting the session stop. ` +
          "Tell the user exactly what is still broken.\n",
      );
      return;
    }
    writeFileSync(blocksFile, String(blocks));
    process.stderr.write(
      `[verify ${blocks}/${MAX_BLOCKS}] The files you edited do not pass the typecheck or their related tests. ` +
        "Fix them (do not weaken the tests to make them pass), or, if the failure is not yours, say so.\n\n" +
        problems.join("\n\n") +
        "\n",
    );
    process.exit(2);
  });
}
