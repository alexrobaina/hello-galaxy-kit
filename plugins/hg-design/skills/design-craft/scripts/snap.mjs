#!/usr/bin/env node
// Screenshots for visual review: agents look at what they designed before delivering it.
//
// Usage:
//   node scripts/snap.mjs <file.html | URL> [--size android,mobile,desktop] [--full] [--out folder]
//                         [--selector ".piece"] [--wait 800] [--dark] [--reduced-motion]
//
// Examples:
//   node scripts/snap.mjs http://localhost:3000 --size android,desktop --full
//   node scripts/snap.mjs carousel/index.html --size ig --selector ".slide"
//   node scripts/snap.mjs http://localhost:3000 --size small --reduced-motion
//
// Public pages only: for screens behind a login, use the Playwright MCP (log in once, then capture).
//
// --selector captures every matching element (useful for carousels: one image per slide).
// --full captures the whole page; very tall pages are split into numbered chunks, because Chrome
//   repeats parts of the page past ~16,000 device pixels (and chunks are easier to read anyway).
// Default output: a _screenshots/ folder next to the file (or in the current directory for a URL).
// Prints the path of each PNG so the agent can open it with Read and critique it.
//
// Requirements: `puppeteer-core` (or `puppeteer`) resolvable from the current directory or from this
// script's folder (`npm i -D puppeteer-core`), and Chrome/Chromium/Edge installed. The browser is
// auto-detected; set CHROME_PATH (or PUPPETEER_EXECUTABLE_PATH) to point at another executable.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const SIZES = {
  ig: { width: 1080, height: 1350 }, // 4:5 post and carousel
  square: { width: 1080, height: 1080 }, // highlight covers
  story: { width: 1080, height: 1920 }, // story and reel (250 px safe zone top and bottom)
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  small: { width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  android: { width: 360, height: 800, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }, // mid-range Android
  tablet: { width: 820, height: 1180, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { width: 1440, height: 900 },
  wide: { width: 1920, height: 1080 },
  a4: { width: 794, height: 1123, deviceScaleFactor: 2 }, // A4 at 96 dpi
  og: { width: 1200, height: 630 }, // link preview image
};

const USAGE = `Usage: node snap.mjs <file.html | URL> [options]

Options:
  --size a,b,c        sizes to capture (default: desktop). One of: ${Object.keys(SIZES).join(", ")}
  --full              capture the full page (split into chunks when very tall)
  --selector ".x"     capture every element matching the selector, one PNG each
  --out folder        output folder (default: _screenshots/ next to the file, or in the cwd for a URL)
  --wait ms           extra wait after load and scroll (default: 600)
  --dark              emulate prefers-color-scheme: dark
  --reduced-motion    emulate prefers-reduced-motion: reduce
  --help              show this help

Env: CHROME_PATH or PUPPETEER_EXECUTABLE_PATH to choose the browser executable.`;

function chromeCandidates() {
  const env = [process.env.CHROME_PATH, process.env.PUPPETEER_EXECUTABLE_PATH];
  const platform = os.platform();
  if (platform === "darwin") {
    return [
      ...env,
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    ];
  }
  if (platform === "win32") {
    const roots = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean);
    return [
      ...env,
      ...roots.map((r) => path.join(r, "Google", "Chrome", "Application", "chrome.exe")),
      ...roots.map((r) => path.join(r, "Microsoft", "Edge", "Application", "msedge.exe")),
    ];
  }
  return [
    ...env,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
    "/usr/bin/microsoft-edge",
  ];
}

function parseArgs(argv) {
  const opts = { sizes: ["desktop"], full: false, wait: 600, dark: false, reducedMotion: false };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--size") opts.sizes = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--full") opts.full = true;
    else if (a === "--out") opts.out = argv[++i];
    else if (a === "--selector") opts.selector = argv[++i];
    else if (a === "--wait") opts.wait = Number(argv[++i]);
    else if (a === "--dark") opts.dark = true;
    else if (a === "--reduced-motion") opts.reducedMotion = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else if (a.startsWith("--")) {
      console.error(`Unknown option "${a}".\n\n${USAGE}`);
      process.exit(1);
    } else rest.push(a);
  }
  opts.target = rest[0];
  return opts;
}

// Resolve puppeteer from the project first (cwd), then from next to this script.
async function loadPuppeteer() {
  const bases = [path.join(process.cwd(), "noop.js"), import.meta.url];
  for (const base of bases) {
    const require = createRequire(base);
    for (const name of ["puppeteer-core", "puppeteer"]) {
      try {
        const resolved = require.resolve(name);
        const mod = await import(pathToFileURL(resolved).href);
        return mod.default ?? mod;
      } catch {
        // try the next candidate
      }
    }
  }
  console.error("puppeteer-core not found. Install it in the project: npm i -D puppeteer-core");
  process.exit(1);
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log(USAGE);
  process.exit(0);
}
if (!opts.target) {
  console.error(`Missing file or URL.\n\n${USAGE}`);
  process.exit(1);
}
for (const s of opts.sizes) {
  if (!SIZES[s]) {
    console.error(`Unknown size "${s}". Options: ${Object.keys(SIZES).join(", ")}`);
    process.exit(1);
  }
}
if (!Number.isFinite(opts.wait) || opts.wait < 0) {
  console.error("--wait needs a number of milliseconds.");
  process.exit(1);
}

const isUrl = /^https?:\/\//.test(opts.target);
if (!isUrl && !fs.existsSync(opts.target)) {
  console.error(`File not found: ${opts.target}`);
  process.exit(1);
}
const url = isUrl ? opts.target : pathToFileURL(path.resolve(opts.target)).href;
const base = isUrl
  ? new URL(opts.target).hostname.replace(/[^a-z0-9]+/gi, "-") + new URL(opts.target).pathname.replace(/[^a-z0-9]+/gi, "-")
  : path.basename(opts.target, path.extname(opts.target));
const outDir = path.resolve(opts.out ?? (isUrl ? "_screenshots" : path.join(path.dirname(path.resolve(opts.target)), "_screenshots")));
fs.mkdirSync(outDir, { recursive: true });

const executablePath = chromeCandidates().filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error("Chrome not found. Install Chrome or Chromium, or set CHROME_PATH to the executable.");
  process.exit(1);
}

const puppeteer = await loadPuppeteer();
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--hide-scrollbars", "--font-render-hinting=none", "--allow-file-access-from-files"],
});
const written = [];
try {
  for (const size of opts.sizes) {
    const page = await browser.newPage();
    await page.setViewport({ deviceScaleFactor: 1, ...SIZES[size] });
    await page.emulateMediaFeatures([
      { name: "prefers-color-scheme", value: opts.dark ? "dark" : "light" },
      { name: "prefers-reduced-motion", value: opts.reducedMotion ? "reduce" : "no-preference" },
    ]);
    // Dev servers keep a hot-reload connection open (and analytics may keep polling), so
    // "networkidle0" never arrives: wait for load, then for a quiet spell with at most 2 requests.
    await page.goto(url, { waitUntil: "load", timeout: 90000 });
    await page.waitForNetworkIdle({ idleTime: 500, concurrency: 2, timeout: 15000 }).catch(() => {
      console.error(`Warning [${size}]: the network did not settle in 15 s; capturing anyway.`);
    });
    await page.evaluate(() => document.fonts.ready);

    // Scroll through the page to trigger entrance animations and lazy loading, then back to the top.
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await new Promise((r) => setTimeout(r, opts.wait));

    const suffix = `${size}${opts.dark ? "-dark" : ""}${opts.reducedMotion ? "-reduced" : ""}`;
    if (opts.selector) {
      const els = await page.$$(opts.selector);
      if (els.length === 0) console.error(`Warning: "${opts.selector}" matches no element at ${size}.`);
      for (const [i, el] of els.entries()) {
        const file = path.join(outDir, `${base}-${suffix}-${String(i + 1).padStart(2, "0")}.png`);
        await el.screenshot({ path: file });
        written.push(file);
      }
    } else if (opts.full) {
      const dpr = SIZES[size].deviceScaleFactor ?? 1;
      const { width, height } = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        height: document.documentElement.scrollHeight,
      }));
      const maxCss = Math.floor(14000 / dpr);
      if (height <= maxCss) {
        const file = path.join(outDir, `${base}-${suffix}-full.png`);
        await page.screenshot({ path: file, fullPage: true });
        written.push(file);
      } else {
        const chunk = Math.min(maxCss, SIZES[size].height * 3);
        for (let y = 0, i = 1; y < height; y += chunk, i++) {
          const file = path.join(outDir, `${base}-${suffix}-full-${String(i).padStart(2, "0")}.png`);
          await page.screenshot({
            path: file,
            clip: { x: 0, y, width, height: Math.min(chunk, height - y) },
            captureBeyondViewport: true,
          });
          written.push(file);
        }
      }
    } else {
      const file = path.join(outDir, `${base}-${suffix}.png`);
      await page.screenshot({ path: file });
      written.push(file);
    }

    // Problems that look bad and the eye sometimes misses in a small screenshot.
    const issues = await page.evaluate(() => {
      const out = [];
      const vw = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > vw + 1) {
        out.push(`horizontal scroll: the content is ${document.documentElement.scrollWidth}px wide and the window ${vw}px`);
      }
      for (const img of document.images) {
        if (img.complete && img.naturalWidth === 0) out.push(`broken image: ${img.getAttribute("src")}`);
      }
      const fams = new Set();
      for (const el of document.querySelectorAll("body *")) {
        const cs = getComputedStyle(el);
        if (el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
          fams.add(cs.fontFamily.split(",")[0].replace(/["']/g, "").trim());
          const px = parseFloat(cs.fontSize);
          if (px < 12 && cs.display !== "none" && cs.visibility !== "hidden") {
            out.push(`${px}px text: "${el.textContent.trim().slice(0, 40)}"`);
          }
        }
      }
      const loaded = [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, ""));
      for (const f of fams) {
        if (!loaded.includes(f) && !/^(system-ui|sans-serif|serif|monospace|-apple-system|ui-sans-serif|ui-serif|ui-monospace)$/i.test(f)) {
          out.push(`font not loaded (falls back to the system font): ${f}`);
        }
      }
      return [...new Set(out)].slice(0, 15);
    });
    if (issues.length) console.log(`\n[${size}] check:\n  - ${issues.join("\n  - ")}`);
    await page.close();
  }
} finally {
  await browser.close();
}
console.log("\nScreenshots:");
for (const f of written) console.log(f);
