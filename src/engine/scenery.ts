import { Texture, TilingSprite } from "pixi.js";

// Cielo, horizonte, perfil lejano y decoración. El periodo es de 1024 px.
const palettes = [
  ["#63c9f8", "#fff8c4", "#9acfb0", "#68b994"],
  ["#58b9c9", "#f6f7bd", "#85c1a6", "#4b9d91"],
  ["#295277", "#81d7cf", "#5298a6", "#39798e"],
  ["#f69d93", "#ffedc5", "#f4be99", "#de9286"],
  ["#739fea", "#fff4eb", "#adc9ed", "#799fd2"],
  ["#9384da", "#ffd5c1", "#c597ca", "#986fb2"],
  ["#48c5e8", "#fff1b7", "#74ced2", "#40b2c2"],
  ["#463886", "#f7a9cf", "#9e83c8", "#705daa"],
];
export function landscape(world: number, layer: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const c = canvas.getContext("2d")!;
  const [sky, haze, far, near] = palettes[world] ?? palettes[0];
  const oval = (x: number, y: number, r: number, h = r) => {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, Math.PI * 2);
    c.fill();
  };
  const triangle = (x: number, y: number, w: number, h: number) => {
    c.beginPath();
    c.moveTo(x - w, y + h);
    c.lineTo(x, y);
    c.lineTo(x + w, y + h);
    c.fill();
  };
  if (!layer) {
    const gradient = c.createLinearGradient(0, 0, 0, 348);
    gradient.addColorStop(0, sky);
    gradient.addColorStop(1, haze);
    c.fillStyle = gradient;
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#fffbda";
    oval(756, 105, 42);
    if (world === 7) {
      c.fillStyle = sky;
      oval(739, 93, 35);
    }
    c.fillStyle = "#ffffff66";
    for (let i = 0; i < 5; i++) {
      const x = 100 + i * 201,
        y = 84 + ((i * 59) % 114);
      oval(x, y, 78, 13);
      oval(x - 19, y - 10, 32, 21);
      oval(x + 16, y - 7, 25, 15);
    }
  } else {
    const close = layer === 2;
    const count = close ? 16 : 8;
    for (const offset of [-1024, 0, 1024])
      for (let i = 0; i < count; i++) {
        const x = offset + (i * 1024) / count;
        const y = (close ? 351 : 290) + Math.sin(i * 8) * 19;
        c.fillStyle = close ? near : far;
        oval(x, y + 100, close ? 94 : 176, 120);
        if (close) {
          if (world === 6) {
            c.fillStyle = "#ffffff76";
            oval(x, y - 16, 24, 3);
          } else if (world === 2 || world === 5 || world === 7) {
            c.fillRect(x - 18, y - 39, 36, 82);
            c.fillRect(x - 22, y - 45, 44, 12);
          } else {
            oval(x, y - 18, 29, 25);
            oval(x + 20, y - 12, 18);
            c.fillStyle = "#ffffff45";
            oval(x - 8, y - 30, 9, 4);
          }
          continue;
        }
        switch (world) {
          case 0:
            c.fillRect(x - 6, y - 72, 12, 105);
            oval(x, y - 64, 45, 36);
            oval(x + 17, y - 85, 29);
            break;
          case 1:
            for (let j = 0; j < 3; j++)
              triangle(x, y - 118 + j * 33, 35 + j * 9, 86);
            break;
          case 2:
            c.fillRect(x - 33, y - 109, 66, 136);
            c.fillRect(x - 39, y - 109, 78, 18);
            c.fillStyle = haze;
            oval(x, y - 64, 13);
            break;
          case 3:
            c.beginPath();
            c.roundRect(x - 39, y - 78, 78, 110, 15);
            c.fill();
            c.fillRect(x - 34, y - 91, 68, 16);
            c.fillStyle = haze;
            oval(x, y - 42, 18);
            break;
          case 4:
            triangle(x, y - 127, 131, 164);
            c.fillStyle = "#fff9ef";
            triangle(x, y - 127, 35, 44);
            break;
          case 5:
            c.fillRect(x - 56, y - 51, 112, 95);
            c.fillRect(x - 30, y - 105, 29, 66);
            c.fillStyle = haze;
            for (let j = -1; j <= 1; j++)
              c.fillRect(x + 29 * j - 8, y - 35, 15, 20);
            break;
          case 6:
            triangle(x, y - 80, 113, 115);
            c.fillStyle = haze;
            oval(x, y + 4, 56, 4);
            break;
          case 7:
            c.fillRect(x - 34, y - 68, 68, 128);
            triangle(x, y - 139, 48, 74);
            c.fillStyle = haze;
            oval(x, y - 42, 7, 15);
            break;
        }
      }
  }
  return canvas;
}
export function scenery(world: number) {
  const layers = [0.035, 0.2, 0.5].map((rate, i) => {
    const texture = Texture.from(landscape(world, i), true);
    const sprite = new TilingSprite({ texture });
    return { sprite, rate };
  });
  return {
    layers,
    place(left: number, width: number, height: number) {
      for (const { sprite, rate } of layers) {
        sprite.width = width;
        sprite.height = height;
        const scale = (height + 2) / 512;
        sprite.tileScale.set(scale);
        sprite.tilePosition.set(-((left * rate) % (1024 * scale)), -1);
      }
    },
    dispose() {
      for (const { sprite } of layers) sprite.texture.destroy(true);
    },
  };
}
