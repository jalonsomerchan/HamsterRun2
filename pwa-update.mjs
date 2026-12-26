import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

// Emulate two consecutive Pages deployments, including its ten-minute
// HTTP cache. The second version really changes the precached HTML revision.
const root = resolve("dist");
const base = (process.env.PAGES_BASE_PATH || "").replace(/\/+$/, "") + "/";
const original = await readFile(resolve(root, "index.html"), "utf8");
const worker = await readFile(resolve(root, "sw.js"), "utf8");
const hash = (value) => createHash("md5").update(value).digest("hex");
const second = original.replace(
  "</head>",
  '<meta name="test-release" content="2"></head>',
);
const secondWorker = worker.replace(
  /url:"index.html",revision:"[^"]+"/,
  'url:"index.html",revision:"' + hash(second) + '"',
);
assert.notEqual(secondWorker, worker);
let version = 1;
let workerFetches = 0;
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost").pathname;
  if (!url.startsWith(base)) {
    res.writeHead(404).end();
    return;
  }
  const name = url.slice(base.length) || "index.html";
  const path = resolve(root, name);
  if (!path.startsWith(root + "/")) {
    res.writeHead(404).end();
    return;
  }
  try {
    let body;
    if (name === "index.html") body = version === 1 ? original : second;
    else if (name === "sw.js") {
      workerFetches++;
      body = version === 1 ? worker : secondWorker;
    } else body = await readFile(path);
    const type =
      {
        ".html": "text/html",
        ".js": "application/javascript",
        ".css": "text/css",
        ".png": "image/png",
        ".svg": "image/svg+xml",
        ".webmanifest": "application/manifest+json",
        ".webp": "image/webp",
        ".woff2": "font/woff2",
        ".mp3": "audio/mpeg",
      }[extname(name)] || "application/octet-stream";
    res
      .writeHead(200, {
        "Content-Type": type,
        "Cache-Control": "max-age=600",
        ETag: '"' + hash(body) + '"',
      })
      .end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
let browser;
try {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  browser = await chromium.launch(
    executablePath
      ? {
          executablePath,
          args: [
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
          ],
        }
      : { args: ["--enable-unsafe-swiftshader"] },
  );
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const read = () => page.evaluate(() => JSON.parse(localStorage.hr2));
  await page.goto("http://127.0.0.1:" + server.address().port + base);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  assert.equal(
    await page.evaluate(
      async () => (await navigator.serviceWorker.ready).updateViaCache,
    ),
    "none",
  );
  assert.equal(
    await page.evaluate(
      async () => new URL((await navigator.serviceWorker.ready).scope).pathname,
    ),
    base,
  );
  await page.getByText("Jugar", { exact: true }).tap();
  await page.getByText("¡A correr!").tap();
  await page.waitForSelector("canvas");
  await page.waitForFunction(
    () => document.querySelector("progress")?.value > 0,
  );
  await page.getByLabel("Pausa").tap();
  const before = await read();
  assert.equal(before.resume.id, 1);
  const fetchesBefore = workerFetches;
  version = 2;
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page
    .getByRole("status")
    .filter({ hasText: "Actualización lista" })
    .waitFor({ timeout: 20000 });
  assert(
    workerFetches > fetchesBefore,
    "The HTTP-cached worker was not revalidated",
  );
  assert.equal(await page.locator('meta[name="test-release"]').count(), 0);
  await page.getByText("Seguir").tap();
  await page.getByLabel("Pausa").tap();
  await page.getByText("Salir").tap();
  await page
    .locator('meta[name="test-release"]')
    .waitFor({ state: "attached" });
  const after = await read();
  assert.equal(after.resume.id, before.resume.id);
  assert.equal(after.wallet, before.wallet);
  assert.deepEqual(after.records, before.records);
  await context.setOffline(true);
  await page.reload();
  await page.getByText("Continuar", { exact: true }).tap();
  await page.getByText("¡A correr!").tap();
  await page.waitForSelector("canvas");
  await page.waitForFunction(
    () => document.querySelector("progress")?.value > 0,
  );
  assert.equal(
    await page.locator('meta[name="test-release"]').getAttribute("content"),
    "2",
  );
  assert.deepEqual(errors, []);
  console.log(
    "PWA: cache revalidation, deferred update after leaving run, checkpoint and offline run OK",
    base,
  );
} finally {
  await browser?.close();
  server.close();
}
