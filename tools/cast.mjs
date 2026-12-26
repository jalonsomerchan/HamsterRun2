import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
mkdirSync("/tmp/hr-anims", { recursive: true });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1180, height: 650 },
  });
  const errors = [],
    sheets = new Set();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || m.text().includes("Atlas clásico activo"))
      errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.url().includes("/animations/") && r.ok()) sheets.add(r.url());
  });
  await page.goto(process.env.URL || "http://127.0.0.1:5177/");
  for (let world = 0; world < 8; world++) {
    await page.evaluate(async (w) => {
      const { create } = await import("/src/engine/sim.ts");
      const { render } = await import("/src/engine/render.ts");
      const { item } = await import("/src/engine/levels.ts");
      const { worlds } = await import("/src/content/worlds/index.ts");
      const host = document.createElement("div");
      document.body.replaceChildren(host);
      host.className = "stage";
      const items = [
        item(295, "boss", 0, 90, 0),
        ...worlds[w].enemies.map((id, i) =>
          item(505 + 125 * i, "enemy", 0, 40, id),
        ),
      ];
      const g = create(
        {
          id: 1,
          items,
          length: 1600,
          world: w,
          name: "QA",
          time: 10,
          difficulty: 1,
        },
        w % 6,
      );
      window.sim = g;
      g.s.buff.star = 8;
      window.stopGame = await render(
        host,
        g,
        { speed: 1, motion: 1, trail: "", sound: false },
        () => false,
        () => {},
      );
    }, world);
    await page.waitForFunction(() => window.sim.s.t > 0.19);
    await page.screenshot({ path: "/tmp/hr-anims/world" + world + ".png" });
    await page.waitForFunction(() => window.sim.s.points >= 150);
    await page.evaluate(() => window.stopGame());
  }
  assert.deepEqual(errors, []);
  assert.equal(sheets.size, 30);
  console.log("Ocho mundos, 30 hojas cargadas y ocho derrotas sin errores.");
} finally {
  await browser.close();
}
