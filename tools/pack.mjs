import sharp from "sharp";
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { heroes, rivals, chiefs } from "../src/animation/catalog.ts";
import gifenc from "gifenc";
const { GIFEncoder, quantize, applyPalette } = gifenc;
const actor = Number(process.argv[2]);
const spec =
  [...heroes, ...Object.values(rivals), ...chiefs].find(
    (sheet) => sheet.path === "animations/" + process.argv[2] + ".png",
  ) ??
  heroes[actor] ??
  rivals[actor] ??
  chiefs[actor - 25];
if (!spec) throw Error("Actor desconocido");
const { cell, columns, clips, path } = spec;
const name = path.split("/")[1].slice(0, -4);
const rows = heroes.includes(spec) ? 8 : chiefs.includes(spec) ? 7 : 5;
const folder = "previews/" + name;
mkdirSync(folder, { recursive: true });
mkdirSync("public/animations", { recursive: true });
async function extract(file, rows, columns, cutoff) {
  const {
    data,
    info: { width, height },
  } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const input = { raw: { width, height, channels: 4 } };

  const histY = new Float64Array(height);
  for (let i = 0; i < width * height; i++) {
    const a = data[4 * i + 3];
    if (a < cutoff) {
      data[4 * i + 3] = 0;
      continue;
    }

    histY[Math.floor(i / width)]++;
  }
  function cuts(hist, n) {
    const unit = hist.length / n;
    return Array.from({ length: n + 1 }, (_, i) => {
      if (i === 0 || i === n) return i * unit;
      let best = Infinity,
        at = 0;
      for (
        let x = Math.round((i - 0.33) * unit);
        x < Math.round((i + 0.33) * unit);
        x++
      ) {
        const score =
          hist[x] + hist[x + 1] + hist[x - 1] + Math.abs(x - unit * i) * 0.16;
        if (score < best) {
          best = score;
          at = x;
        }
      }
      return at;
    });
  }
  const ys = cuts(histY, rows),
    boxes = [];
  for (let row = 0; row < rows; row++) {
    const rowHist = new Float64Array(width);
    for (let y = ys[row]; y < ys[row + 1]; y++)
      for (let x = 0; x < width; x++)
        if (data[4 * (y * width + x) + 3] > 100) rowHist[x]++;
    const xs = cuts(rowHist, columns);
    for (let c = 0; c < columns; c++) {
      const x0 = xs[c],
        x1 = xs[c + 1],
        y0 = ys[row],
        y1 = ys[row + 1];
      let left = x1,
        right = x0,
        top = y1,
        bottom = y0;
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++)
          if (data[4 * (y * width + x) + 3] > 145 && rowHist[x] > 1) {
            left = Math.min(x, left);
            right = Math.max(x, right);
            top = Math.min(y, top);
            bottom = Math.max(y, bottom);
          }
      if (left >= right || top >= bottom)
        throw Error("Missing cell " + boxes.length);
      boxes.push({
        left,
        top,
        width: right - left + 1,
        height: bottom - top + 1,
      });
    }
  }
  const median = (list) =>
    list.sort((a, b) => a - b)[Math.floor(list.length / 2)];
  const typical = median(boxes.map((b) => Math.max(b.width, b.height)));
  const frames = [];
  for (const box of boxes) {
    const size = Math.max(box.width, box.height);
    const scale = Math.min((cell * 0.9) / size, (cell * 0.84) / typical);
    const w = Math.round(box.width * scale),
      h = Math.round(box.height * scale);
    const top =
        spec.anchor[1] === 0.5
          ? Math.round((cell - h) / 2)
          : Math.round(cell * spec.anchor[1]) - h,
      left = Math.round((cell - w) / 2);
    const frame = await sharp(data, input)
      .extract(box)
      .resize(w, h, { fit: "fill" })
      .extend({
        left,
        top,
        right: cell - w - left,
        bottom: cell - h - top,
        background: "#00000000",
      })
      .raw()
      .toBuffer();
    frames.push(frame);
  }
  return frames;
}
async function pack() {
  if (!process.argv[3] || process.argv[3] === "--ready")
    return readFileSync("public/" + path);
  const raw = { width: cell, height: cell, channels: 4 };
  const frames = await extract(
    process.argv[3],
    rows,
    columns,
    Number(process.env.ALPHA_MIN || 65),
  );
  if (process.argv[4]) {
    const extra = await extract(process.argv[4], 6, 4, 65);
    const from = heroes.indexOf(spec) * 4;
    for (const [j, i] of [14, 15, 32, 33].entries())
      frames[i] = extra[from + j];
  }
  const atlas = sharp({
    create: {
      width: columns * cell,
      height: rows * cell,
      channels: 4,
      background: "#00000000",
    },
  }).composite(
    frames.map((input, i) => ({
      input,
      raw,
      left: (i % columns) * cell,
      top: Math.floor(i / columns) * cell,
    })),
  );
  const packed = await atlas
    .png({ palette: true, colours: 256, dither: 0.2, effort: 7 })
    .toBuffer();
  writeFileSync("public/" + path, packed);
  return packed;
}
const packed = await pack();
const decoded = await sharp(packed).ensureAlpha().raw().toBuffer();
for (const [state, clip] of Object.entries(clips)) {
  const gif = GIFEncoder();
  for (const i of clip.frames) {
    const frame = Buffer.alloc(cell * cell * 4);
    for (let y = 0; y < cell; y++) {
      const start =
        ((Math.floor(i / columns) * cell + y) * cell * columns +
          (i % columns) * cell) *
        4;
      decoded.copy(frame, y * cell * 4, start, start + cell * 4);
    }
    const pixels = new Uint8ClampedArray(frame);
    for (let j = 3; j < pixels.length; j += 4)
      if (pixels[j] < 128) pixels.fill(0, j - 3, j + 1);
    const palette = quantize(pixels, 256, {
      format: "rgba4444",
      oneBitAlpha: true,
    });
    const index = applyPalette(pixels, palette, "rgba4444");
    gif.writeFrame(index, cell, cell, {
      palette,
      delay: 1000 / clip.fps,
      transparent: true,
      transparentIndex: palette.findIndex((p) => p[3] === 0),
      dispose: 2,
    });
  }
  gif.finish();
  writeFileSync(folder + "/" + state + ".gif", gif.bytes());
}
console.log(name, rows * columns, packed.length);

writeFileSync(
  "src/animation/available.json",
  JSON.stringify(
    readdirSync("public/animations")
      .filter((p) => p.endsWith(".png"))
      .sort()
      .map((p) => "animations/" + p),
    null,
    2,
  ) + "\n",
);
