import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
import { heroes, rivals, chiefs } from "../src/animation/catalog.ts";
import assert from "node:assert/strict";
const specs = [...heroes, ...Object.values(rivals), ...chiefs];
const names = JSON.parse(readFileSync("src/animation/available.json"));
const html = [
  '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hamster Run 2 · Animaciones</title><style>body{margin:4%;font:16px system-ui;background:#172330;color:white}section{display:flex;flex-wrap:wrap;gap:12px}figure{display:grid;place-items:center;min-width:145px;margin:0;background:#31455b;border-radius:16px;padding:12px}img{object-fit:contain}figcaption{font-size:14px}a{color:#ffdc7f}</style><h1>Hamster Run 2 · Animaciones</h1>',
];
let count = 0,
  total = 0;
for (const spec of specs) {
  if (!names.includes(spec.path)) continue;
  const name = spec.path.split("/")[1].split(".")[0];
  const { cell, columns } = spec;
  const { data, info } = await sharp("public/" + spec.path)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  assert.equal(info.width, cell * columns);
  assert.equal(info.height % cell, 0);
  const cells = (info.height / cell) * columns;
  const occupied = [],
    margins = [];
  for (let i = 0; i < cells; i++) {
    let n = 0,
      margin = cell;
    for (let y = 0; y < cell; y++)
      for (let x = 0; x < cell; x++) {
        const j =
          4 *
          ((Math.floor(i / columns) * cell + y) * info.width +
            (i % columns) * cell +
            x);
        if (data[j + 3] > 100) {
          n++;
          margin = Math.min(margin, x, y, cell - 1 - x, cell - 1 - y);
        }
      }
    assert.ok(
      margin >= 1 && n > cell * cell * 0.04,
      name + " " + i + " cell contents",
    );
    occupied.push(n);
    margins.push(margin);
  }
  const typical = occupied.slice().sort((a, b) => a - b)[Math.floor(cells / 2)];
  const odd = occupied.flatMap((n, i) =>
    n < typical * 0.48 || n > typical * 1.72 ? [i] : [],
  );
  if (odd.length) console.log(name, odd);
  html.push(
    '<h2><a href="../public/' + spec.path + '">' + name + "</a></h2><section>",
  );
  for (const [key, clip] of Object.entries(spec.clips)) {
    assert.ok(clip.frames.every((i) => i < cells && i >= 0));
    const src = name + "/" + key + ".gif";
    const gif = await sharp("previews/" + src, { animated: true }).metadata();
    assert.equal(gif.pages, clip.frames.length, src);
    assert.equal(gif.width, cell);
    html.push(
      '<figure><img loading="lazy" src="' +
        src +
        '" alt="' +
        key +
        '"><figcaption>' +
        key +
        " · " +
        clip.frames.length +
        " f · " +
        clip.fps +
        " fps</figcaption></figure>",
    );
    count++;
  }
  total += cells;
  html.push("</section>");
}
writeFileSync("previews/index.html", html.join("\n") + "</html>");
console.log(names.length + " atlas, " + total + " celdas, " + count + " GIF");
if (process.argv.includes("--all")) assert.equal(names.length, specs.length);
