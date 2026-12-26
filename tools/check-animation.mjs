import { mkdirSync } from "node:fs";
import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
mkdirSync("/tmp/hr-anims", { recursive: true });
const pilot = process.argv.includes("--pilot");
for (const [width, height, engine] of [
  [1280, 720, chromium],
  ...(pilot
    ? []
    : [
        [390, 844, chromium],
        [1024, 768, webkit],
      ]),
]) {
  const browser = await engine.launch({
    args: engine === chromium ? ["--enable-unsafe-swiftshader"] : [],
  });
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (
        ["error", "warning"].includes(m.type()) &&
        !m.text().includes("GPU stall")
      )
        errors.push(m.text().slice(0, 200));
    });
    await page.goto(process.env.URL || "http://127.0.0.1:5177/");
    await page.evaluate(async () => {
      const { create } = await import("/src/engine/sim.ts");
      const { render } = await import("/src/engine/render.ts");
      const { item } = await import("/src/engine/levels.ts");
      const host = document.createElement("div");
      document.body.replaceChildren(host);
      host.className = "stage";
      window.paused = false;
      window.game = create({
        id: 1,
        items: [item(510, "enemy", 0, 40, 7)],
        length: 1400,
        world: 1,
        name: "Piloto",
        time: 10,
        difficulty: 1,
      });
      window.framesDrawn = 0;
      window.stopGame = await render(
        host,
        window.game,
        { speed: 1, motion: 1, trail: "", sound: false },
        () => window.paused,
        () => {},
      );
      let last = performance.now();
      function tick(t) {
        if (t > last) window.framesDrawn++;
        last = t;
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    await page.waitForFunction(() => window.game.s.t > 0.52);
    const t = await page.evaluate(() => {
      window.paused = true;
      return window.game.s.t;
    });
    await page.screenshot({ path: "/tmp/hr-anims/play" + width + ".png" });
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => window.game.s.t), t);
    await page.evaluate(() => {
      window.paused = false;
      window.game.jump();
    });
    await page.waitForFunction(() => window.game.s.y > 65);
    await page.screenshot({ path: "/tmp/hr-anims/jump" + width + ".png" });
    await page.waitForFunction(() => window.game.s.finish);
    console.log(
      width,
      await page.evaluate(() => {
        window.stopGame();
        return [window.framesDrawn, window.game.s.t];
      }),
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
