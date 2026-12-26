import { chromium } from "playwright";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(7500);
  await p.goto(process.env.URL || "http://127.0.0.1:4917/");
  for (let n = 1; n < 6; n++) {
    await p.getByText("Modos de juego", { exact: true }).click();
    await p.locator(".grid button").nth(n).click();
    await p.getByText("¡A correr!").click();
    await p.waitForSelector("canvas");
    await p.keyboard.press("Space");
    await p.waitForTimeout(650);
    await p.keyboard.press("ArrowDown");
    console.log(n, await p.locator(".hud").innerText());
    await p.getByLabel("Pausa").click();
    await p.getByText("Salir").click();
  }
  if (errors.length) throw Error(errors[0]);
} finally {
  await browser.close();
}
