import { chromium, webkit } from "playwright";
for (const [width, height, browser] of [
  [1366, 768, chromium],
  [390, 844, chromium],
  [844, 390, webkit],
]) {
  const b = await browser.launch({
    args: browser === chromium ? ["--enable-unsafe-swiftshader"] : [],
  });
  try {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: true });
    p.on("pageerror", console.error);
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 200));
    });
    p.setDefaultTimeout(9000);
    await p.goto(process.env.URL || "http://127.0.0.1:4917/");
    if (browser === chromium && !process.env.URL) {
      await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await p.context().setOffline(true);
      await p.reload();
    }
    await p.waitForTimeout(1000);
    await p.screenshot({ path: "/tmp/menu" + width + ".png" });
    await p.getByText("Jugar", { exact: true }).tap();
    await p.getByText("¡A correr!").tap();
    await p.waitForSelector("canvas");
    await p.waitForTimeout(1300);
    await p.touchscreen.tap(width / 2, height / 2);
    await p.waitForTimeout(300);
    await p.screenshot({ path: "/tmp/game" + width + ".png" });
    await p.getByLabel("Pausa").tap();
    await p.getByText("Seguir").tap();
    await p.getByLabel("Pausa").tap();
    await p.getByText("Salir").tap();
    await p.getByText("Aventura", { exact: true }).tap();
    await p.locator(".path button").first().tap();
    await p.getByText("¡A correr!").tap();
    await p.waitForSelector("canvas");
    console.log(width, await p.locator(".hud").innerText());
  } finally {
    await b.close();
  }
}
