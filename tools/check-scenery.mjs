import { chromium } from "playwright";
import sharp from "sharp";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.goto(process.env.URL || "http://127.0.0.1:4918");
  const snapshots = [];
  for (const [width, height] of [
    [390, 844],
    [1024, 768],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    const data = await page.evaluate(async () => {
      const { scenery } = await import("/src/engine/scenery.ts");
      const { render } = await import("/src/engine/render.ts");
      const { create } = await import("/src/engine/sim.ts");
      const { loadLevel, generate } = await import("/src/engine/levels.ts");
      const results = [];
      for (const id of [1, 8, 15, 22, 29, 37, 45, 53]) {
        const l = await loadLevel(id);
        const host = document.createElement("div");
        host.style.cssText = "position:fixed;inset:0;z-index:9999";
        document.body.appendChild(host);
        const infinite = id === 45 && innerWidth === 1024;
        const g = infinite ? create(generate(18, 6, 1), 0, 1, 1) : create(l);
        if (infinite) {
          for (let i = 0; i < 5; i++) {
            g.s.x = g.l.length - 2100;
            g.tick();
          }
        }
        const h = Math.max(500, (innerHeight * 620) / innerWidth);
        const layers = scenery(l.world);
        layers.place(0, 1000, h);
        for (const { sprite, rate } of layers.layers) {
          const period = 1024 * sprite.tileScale.x;
          layers.place((period - 0.01) / rate, 1000, h);
          const before = sprite.tilePosition.x;
          layers.place((period + 0.01) / rate, 1000, h);
          if (Math.abs(sprite.tilePosition.x - before - period) > 0.03)
            throw Error("Discontinuidad " + id);
        }
        layers.dispose();
        const w = (innerWidth * h) / innerHeight;
        const end = g.l.length - 1100;
        const period = 4 * (h + 2);
        const seam =
          Math.floor((end - w * 0.205) / period) * period + w * 0.205;
        g.s.x = g.s.prev = seam - 0.001;
        const stop = await render(
          host,
          g,
          { speed: 1, sound: false, motion: 0, trail: "" },
          () => true,
          () => {},
        );
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        const appCanvas = host.querySelector("canvas");
        const out = document.createElement("canvas");
        out.width = 320;
        out.height = Math.round((320 * innerHeight) / innerWidth);
        out.getContext("2d").drawImage(appCanvas, 0, 0, out.width, out.height);
        const ctx = out.getContext("2d");
        const pixels = () =>
          ctx.getImageData(0, 0, out.width, Math.floor(out.height * 0.45)).data;
        const before = pixels();
        if (!before.some((v) => v > 0)) throw Error("Fotograma vacío " + id);
        g.s.x = g.s.prev = seam + 0.001;
        await new Promise((resolve) => requestAnimationFrame(resolve));
        ctx.drawImage(appCanvas, 0, 0, out.width, out.height);
        const after = pixels();
        const change =
          before.reduce((n, v, i) => n + Math.abs(v - after[i]), 0) /
          before.length;
        if (change > 1) throw Error("Salto de imagen " + id + " " + change);
        results.push(out.toDataURL());
        stop();
        host.remove();
      }
      return results;
    });
    const h = Math.round((320 * height) / width);
    for (const [i, url] of data.entries())
      snapshots.push({
        input: Buffer.from(url.split(",")[1], "base64"),
        left: (i % 4) * 320,
        top:
          Math.floor(i / 4) * h +
          (width === 390 ? 0 : width === 1024 ? 1386 : 1866),
      });
  }
  await sharp({
    create: { width: 1280, height: 2226, channels: 3, background: "#fff" },
  })
    .composite(snapshots)
    .png()
    .toFile("/tmp/hr-worlds.png");
} finally {
  await browser.close();
}
