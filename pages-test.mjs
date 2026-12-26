import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";

const server = await preview({ preview: { host: "127.0.0.1", port: 4923 } });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const base = server.resolvedUrls.local[0];
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (req) => {
    if (req.url().startsWith("http") && !req.url().startsWith(base))
      errors.push(req.url());
  });
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  await page.goto(base);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, {
    timeout: 15000,
  });
  assert.equal(
    await page.evaluate(
      async () => (await navigator.serviceWorker.ready).scope,
    ),
    base,
  );
  await page.context().setOffline(true);
  await page.reload();
  await page.getByText("Aventura", { exact: true }).click();
  await page.locator(".path button").first().click();
  await page.getByText("¡A correr!").click();
  await page.waitForSelector("canvas");
  await page.waitForFunction(
    () => document.querySelector("progress")?.value > 0,
  );
  await page.keyboard.press("Space");
  assert.deepEqual(errors, []);
  console.log("Carrera offline verificada en", base);
} finally {
  await browser.close();
  await server.close();
}
