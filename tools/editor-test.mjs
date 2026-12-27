import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  await page.goto(process.env.URL || "http://127.0.0.1:4918/");
  const save = () => page.evaluate(() => localStorage.getItem("hr2"));
  await page.getByLabel("Ajustes").click();
  await page.getByText("Editor de niveles", { exact: true }).click();
  const before = await save();
  await page.getByLabel("Nivel", { exact: true }).selectOption("60");
  const select = page.getByLabel("Control", { exact: true });
  await select.locator("option").nth(20).waitFor({ state: "attached" });
  await select.selectOption({ index: 20 });
  await page.getByText("Simular sin poderes").click();
  await page.getByText(/Rojo llegó/).waitFor();
  await page.getByText("Probar", { exact: true }).click();
  await page.waitForFunction(
    () => document.querySelector("progress")?.value > 0.5,
  );
  await page.getByLabel("Pausa").click();
  await page.getByText("Repetir", { exact: true }).click();
  await page.waitForFunction(
    () => document.querySelector("progress")?.value > 0.5,
  );
  await page.getByLabel("Pausa").click();
  await page.getByText("Salir", { exact: true }).click();
  assert.equal(await save(), before);
  console.log("Editor, control, reintento y partida intacta");
} finally {
  await browser.close();
}
