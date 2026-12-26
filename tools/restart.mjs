import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
try {
  await page.goto(process.env.URL || "http://127.0.0.1:4917/");
  await page.getByText("Jugar", { exact: true }).click();
  await page.getByText("¡A correr!").click();
  for (let n = 0; n < 3; n++) {
    await page.waitForSelector("canvas");
    assert.equal(await page.locator("canvas").count(), 1);
    await page.keyboard.press("Space");
    await page.waitForFunction(
      () => document.querySelector("progress")?.value > 0.04,
    );
    await page.getByLabel("Pausa").click();
    await page.getByText("Seguir").click();
    await page.keyboard.press("ArrowDown");
    await page.getByLabel("Pausa").click();
    const old = await page.locator("canvas").elementHandle();
    await page.getByText(n === 2 ? "Salir" : "Repetir").click();
    await old.waitForElementState("hidden");
  }
  assert.equal(await page.locator("canvas").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Pausa, reanudación, dos reinicios y salida correctos");
} finally {
  await browser.close();
}
