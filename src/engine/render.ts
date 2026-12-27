import { scenery } from "./scenery";
import { preload } from "../animation/atlas";
import { heroState, approach } from "../animation/player";
import { heroes, chiefs, rivals, type Sheet } from "../animation/catalog";
import type { Item } from "./levels";
import {
  Application,
  Assets,
  Sprite,
  Texture,
  Rectangle,
  Graphics,
  Text,
} from "pixi.js";
import { cast } from "../content/characters";
import { bosses, attack } from "../content/bosses";
import { worlds } from "../content/worlds";
import { powers } from "../content/powerups";
import type { Game } from "./sim";
import { advance, step } from "./config";
import { beep } from "./audio";
export async function render(
  host: HTMLElement,
  g: Game,
  opt: { motion: number; speed: number; sound: boolean; trail: string },
  paused: () => boolean,
  update: () => void,
) {
  const app = new Application();
  await app.init({
    resizeTo: host,
    resolution: Math.min(devicePixelRatio, 2),
    autoDensity: true,
    antialias: true,
    background: "#8fdafa",
  });
  const { s, l } = g,
    w = worlds[l.world];
  const [sheet, frames, animate] = await Promise.all([
    Assets.load<Texture>(import.meta.env.BASE_URL + "atlas.webp"),
    Assets.load<Texture>(import.meta.env.BASE_URL + "frames.webp"),
    preload(g),
  ]);
  const tex = Array.from(
    { length: 33 },
    (_, i) =>
      new Texture({
        source: sheet.source,
        frame: new Rectangle((i % 8) * 192, Math.floor(i / 8) * 192, 192, 192),
      }),
  );
  tex.push(
    ...Array.from(
      { length: Math.floor(frames.height / 160) * 8 },
      (_, i) =>
        new Texture({
          source: frames.source,
          frame: new Rectangle(
            (i % 8) * 160,
            Math.floor(i / 8) * 160,
            160,
            160,
          ),
        }),
    ),
  );
  const backs = scenery(w.id);
  for (const { sprite } of backs.layers) app.stage.addChild(sprite);
  const draw = new Graphics();
  app.stage.addChild(draw);
  const sprites: Sprite[] = [],
    texts: Text[] = [];
  let si = 0,
    ti = 0;
  function sprite(
    i: number | Texture,
    x: number,
    y: number,
    size: number,
    height = size,
    angle = 0,
  ) {
    let a = sprites[si++];
    if (!a) {
      a = new Sprite();
      sprites.push(a);
      a.anchor.set(0.5);
      app.stage.addChild(a);
    }
    a.visible = true;
    a.anchor.set(0.5);
    a.texture = typeof i === "number" ? tex[i] : i;
    a.position.set(x, y);
    a.width = size;
    a.height = height;
    a.rotation = angle;
    a.alpha = 1;
    return a;
  }
  function label(str: string, x: number, y: number) {
    let a = texts[ti++];
    if (!a) {
      a = new Text({
        text: str,
        style: {
          fontFamily: "Fredoka",
          fontWeight: "bold",
          fontSize: 21,
          fill: "white",
          stroke: { color: "#542c20", width: 5 },
        },
      });
      texts.push(a);
      a.anchor.set(0.5);
      app.stage.addChild(a);
    }
    a.text = str;
    a.position.set(x, y);
    a.visible = true;
  }
  const particles = Array.from({ length: 96 }, () => ({
    x: 0,
    y: 0,
    t: 0,
    v: 0,
    c: "",
  }));
  let pi = 0;
  let findUntil = 0;
  if (heroes[g.hero]?.clips.find)
    s.onAttract = () => {
      findUntil = s.t + 0.31;
    };
  s.fx = (x, y, f) => {
    if (opt.sound) beep(f);
    for (let i = 0; i < 8 * opt.motion; i++)
      Object.assign(particles[pi++ % 96], {
        x,
        y,
        t: s.t + 0.32,
        v: i - 4,
        c: f > 600 ? "#ffe843" : "#fffad9",
      });
  };
  const removals = new Map<Item, { x: number; y: number; time: number }>();
  s.onDefeat = (a, x, y) => removals.set(a, { x, y, time: s.t });
  const actorSheet = (a: Item) =>
    a.k === "boss" ? chiefs[w.id] : rivals[a.id];
  let delta = 0,
    finalTime = 0;
  function animated(
    actor: object,
    spec: Sheet,
    state: string,
    x: number,
    y: number,
    rate = 1,
  ) {
    const frame = animate(actor, spec, state, delta, rate);
    if (!frame) return false;
    const a = sprite(
      frame,
      x,
      y - (spec.anchor[1] === 0.5 ? spec.size * 0.32 : 0),
      spec.size,
    );
    a.anchor.set(...spec.anchor);
    return true;
  }
  let acc = 0,
    last = -1;
  app.ticker.add((t) => {
    const start = s.t;
    const seconds = Math.min(0.08, t.deltaMS / 1000);
    if (!paused() && !s.finish) {
      acc = advance(acc, seconds, opt.speed, g.tick);
    }
    delta = s.t - start;
    if (s.finish && !paused()) {
      delta = seconds;
      finalTime += delta;
    }
    if (s.finish ? finalTime >= 0.85 : s.t - last > 0.1) {
      update();
      last = s.t;
    }
    if (!app.screen.height || !app.screen.width) return;
    const scale = Math.min(app.screen.height / 500, app.screen.width / 620),
      W = app.screen.width / scale,
      H = app.screen.height / scale;
    app.stage.scale.set(scale);
    const X = s.prev + ((s.x - s.prev) * acc) / step,
      Y = s.py + ((s.y - s.py) * acc) / step;
    const left = X - W * 0.205,
      B = H * 0.75 + Math.max(0, Y - 190) * 0.45,
      T = s.t * opt.motion;
    backs.place(left, W, H);
    si = ti = 0;
    draw.clear();
    const rect = (
      x: number,
      y: number,
      a: number,
      h: number,
      c: string,
      r = 0,
    ) => {
      if (a > 0) draw.roundRect(x, y, a, h, r).fill(c);
    };
    const dot = (x: number, y: number, r: number, c: string) =>
      draw.circle(x, y, r).fill(c);
    const items = g
      .near(W + 180, W * 0.205 + 700)
      .filter((a) => a.x + a.w >= left - 185 && a.x <= left + W + 170);
    function tile(x: number, y: number, width: number, h: number, top = w.top) {
      rect(x, y, width, h, w.base, 9);
      rect(x, y, width, 15, "#482113", 6);
      rect(x, y - 3, width, 14, top, 6);
      rect(x + 3, y - 3, width - 6, 4, "#ffffb3", 2);
    }
    let cursor = -600;
    for (const a of items
      .filter((a) => ["gap", "under"].includes(a.k))
      .sort((a, b) => a.x - b.x)) {
      tile(cursor, B, a.x - left - cursor, H);
      cursor = a.x - left + a.w;
      if (a.k === "under") {
        const entry = a.x - left;
        tile(entry, B + 76, a.w, H);
        for (const side of [1, -1]) {
          const x = side === 1 ? entry : cursor;
          draw.poly([x, B, x + side * 70, B + 76, x, B + 90]).fill(w.base);
          draw
            .moveTo(x, B)
            .lineTo(x + side * 70, B + 76)
            .stroke({ color: w.top, width: 9 });
        }
        rect(a.x - left + 65, B, a.w - 130, 13, w.base, 4);
        label("↓", a.x - left + 22, B - 36);
      } else if (a.w > 120 && a.w <= 193) {
        label("↑↑", a.x - left - 42, B - 64);
      }
    }
    if (cursor < W + 800) tile(cursor, B, W + 800 - cursor, H);
    for (let i = 0; i < W / 48 + 4; i++) {
      const x = i * 48 - (X % 48);
      if (
        items.some(
          (a) =>
            ["gap", "under"].includes(a.k) &&
            x + left >= a.x &&
            x + left < a.x + a.w,
        )
      )
        continue;
      draw.ellipse(x, B + 39, 14, 8).fill({ color: 0x341414, alpha: 0.19 });
      draw
        .ellipse(x + 22, B + 70, 18, 11)
        .fill({ color: 0xffddaa, alpha: 0.16 });
      if ((i + Math.floor(X / 48)) % 3 === 0) {
        for (let j = -1; j < 2; j++)
          draw.ellipse(x + 7 * j, B - 8, 5, 11).fill(w.top);
        dot(x, B - 20, 7, "#fffada");
        dot(x, B - 20, 3, "#ffb310");
      }
    }
    // Las marcas del duelo son objetivos de un único actor. Entre
    // ataques se retira por arriba, fuera del alcance del corredor.
    const { passes, stagger } = g.duel;
    const target = passes.find((a) => a.x >= g.start && a.x >= X - 68);
    const previous = passes.findLast((a) => a.x >= g.start && a.x < X - 68);
    if (target || previous) {
      const mark = (target ?? previous)!;
      const d = mark.x - X;
      const p = g.pos(mark);
      const flying = previous && target && d > 340;
      const retreat = previous ? Math.min(1, (X - previous.x - 68) / 310) : 0;
      const dive = Math.max(0, Math.min(1, (520 - d) / 180));
      const origin = previous ? g.pos(previous) : p;
      const hoverX = origin.x + (X + 245 - origin.x) * retreat;
      const hoverY =
        origin.y + (240 - origin.y) * Math.sin((retreat * Math.PI) / 2);
      const px = (flying ? hoverX + (p.x - hoverX) * dive : p.x) - left;
      const py = B - (flying ? hoverY + (p.y - hoverY) * dive : p.y);
      const state =
        s.t < stagger
          ? "hurt"
          : !target
            ? "defeat"
            : flying
              ? retreat < 0.4
                ? "recover"
                : "move"
              : approach(d, true);
      if (px > -150 && px < W + 140) {
        if (!flying && target) {
          draw.ellipse(px, B, 48, 7).fill({ color: 0x551211, alpha: 0.35 });
          const pattern = attack(w.id, mark.id, mark.pass);
          label(
            mark.id +
              1 +
              "/3  " +
              (pattern.low ? "↓" : pattern.leap ? "↑↑" : "↑"),
            px,
            py - 123,
          );
        }
        if (!animated(g.duel, chiefs[w.id], state, px, py))
          sprite(bosses[w.id].sprite, px, py - 48, 105);
      }
    }
    for (const a of items) {
      const p = g.pos(a),
        x = p.x - left,
        y = B - p.y,
        k = a.k;
      if (x + a.w < -230 || x > W + 170) continue;
      if (["flow", "ice", "belt", "tide", "magic"].includes(k)) {
        const colors: Record<string, string> = {
          flow: "#42deba",
          ice: "#a1ecff",
          belt: "#575370",
          tide: "#3ebaf4",
          magic: "#944ffe",
        };
        rect(x, y, a.w, 19, colors[k], 7);
        for (let z = 0; z < a.w - 40; z += 40) {
          const u = x + z + ((T * 65) % 40);
          if (k === "belt") dot(u, y + 10, 7, "#efbf48");
          else rect(u, y + 5 + 3 * Math.sin(z + T * 5), 21, 3, "#f5fcff", 1);
        }
        if (k === "magic") label("↑", x, y - 24);
      }
      if (["nut", "secret", "acorn"].includes(k)) {
        const size = k === "nut" ? 32 : 45;
        sprite(
          k === "acorn" ? 21 : 20,
          x,
          y + 4 * Math.sin(T * 5 + x / 40),
          size,
        );
        if (k === "secret") label("×5", x, y - 33);
      }
      if (k === "enemy") {
        if (x - X + left > 90 && x - X + left < 260)
          label("!", x, y - 74 + 4 * Math.sin(T * 9));
        const state = approach(x - X + left, false);
        if (
          animated(
            a,
            actorSheet(a),
            state,
            x,
            y,
            state === "move" ? opt.motion : 1,
          )
        )
          continue;
        const size = 53;
        sprite(
          a.id,
          x,
          y - size * 0.46,
          size,
          size * (1 + 0.06 * Math.sin(T * 8)),
          a.id === 6 && k === "enemy" ? T * 5 : Math.sin(T * 5) * 0.1,
        );
      }
      if (["break", "ledge", "moving"].includes(k)) {
        tile(x, y, a.w, 32, k === "break" ? "#ffac34" : w.top);
        if (k === "break")
          for (let j = 40; j < a.w; j += 40) rect(x + j, y, 3, 32, "#764328");
      }
      if (k === "tunnel") {
        tile(x, y - 70, a.w, 70);
        label("↓", x - 24, B - 64);
      }
      if (k === "wall") tile(x, y - 145, 22, 96);
      if (k === "spring") {
        for (let j = 0; j < 3; j++)
          rect(x - 18, y - 8 * j - 8, 36, 7, "#525781", 3);
        rect(x - 29, y - 29, 58, 14, "#ff3949", 6);
        label("↑", x, y - 51);
      }
      if (k === "vine") {
        rect(x - 4, -10, 8, y + 12, "#386526");
        for (let j = 0; j < y; j += 26)
          draw.ellipse(x + 8, j, 12, 6).fill("#8bc328");
      }
      if (k === "slide")
        draw
          .poly([x, y, x + 65, y - 60, x + a.w, y])
          .fill(w.top)
          .stroke({ color: "#fff49a", width: 4 });
      if (k === "block") {
        sprite(w.obstacle, x, y - 22, 53, 53, w.prop === "gear" ? T * 2 : 0);
        label("!", x, y - 63 + 4 * Math.sin(T * 6));
      }
      if (k === "check" || k === "goal") {
        rect(x, y - 105, 6, 105, "#fff8cd", 3);
        draw
          .poly([x, y - 104, x + 56, y - 86, x, y - 66])
          .fill(k === "goal" ? "#ff3344" : "#48cd86");
      }
      if (powers[k]) {
        dot(x, y, 25, "#6435b8");
        dot(
          x,
          y - 2,
          21,
          (
            {
              extra: "#228cff",
              star: "#ffca00",
              fast: "#ff4138",
              shield: "#32cdb2",
              magnet: "#e146be",
              multi: "#ff8a2c",
            } as Record<string, string>
          )[k] || "#ab66ff",
        );
        label(powers[k][2], x, y);
      }
    }
    if (w.prop === "ice" || w.prop === "gate" || w.prop === "log") {
      for (let n = 0; n < 45; n++) {
        const u = (n * 317 + W - ((X * 0.27) % W)) % W,
          v = (n * 67 + T * 52) % H;
        draw
          .circle(u, v, (n % 3) + 1)
          .fill({ color: w.prop === "ice" ? 0xffffff : 0xffec6a, alpha: 0.68 });
      }
    }
    for (const [a, impact] of removals) {
      const age = s.t + finalTime - impact.time;
      const spec = actorSheet(a);
      if (!spec) {
        removals.delete(a);
        continue;
      }
      const { hurt, defeat } = spec.clips;
      const reaction = hurt.frames.length / hurt.fps;
      if (age >= reaction + defeat.frames.length / defeat.fps)
        removals.delete(a);
      else
        animated(
          a,
          spec,
          age < reaction ? "hurt" : "defeat",
          impact.x - left,
          B - impact.y,
        );
    }
    for (const p of particles) {
      const t = p.t - s.t;
      if (t > 0)
        dot(
          p.x - left + p.v * (0.32 - t) * 50,
          B - p.y - Math.sin(t * 9) * 33,
          t * 15,
          p.c,
        );
    }
    const x = X - left,
      y = B - Y,
      run = Math.abs(Math.sin(T * 13)),
      h = s.duck ? 30 : s.land ? 50 : 64 + run * 3;
    draw.ellipse(x, B + 2, 29, 6).fill({ color: 0x281208, alpha: 0.32 });
    if (s.duck || s.buff.fast || s.gliding)
      for (let i = 0; i < 4; i++)
        rect(
          x - 50 - i * 7,
          y - 10 - 7 * i,
          17 + 12 * Math.sin(T * 21 + i),
          3,
          "#fff6bb",
          1,
        );
    if (opt.trail)
      for (let i = 1; i < 8; i++)
        dot(
          x - 22 - 9 * i,
          y - 20 + 7 * Math.sin(T * 15 + i),
          8 - i,
          opt.trail,
        );
    if (s.buff.shield || s.buff.star)
      draw.circle(x, y - 31, 44).stroke({ width: 5, color: 0xffea65 });
    const state = heroState(s, findUntil);
    const rate =
      state === "run" ? (Math.abs(s.x - s.prev) / step / 245) * opt.motion : 1;
    if (!animated(s, heroes[g.hero], state, x, y, rate)) {
      const pose = s.hurt
        ? 3
        : s.duck || s.land
          ? 1
          : s.v > 0
            ? 2
            : s.v < 0
              ? 3
              : Math.floor(T * 12) % 4;
      sprite(
        cast[g.hero].frame + pose,
        x,
        y - h / 2 - (s.jumps ? 0 : run * 6),
        s.duck ? 74 : 66,
        h,
        s.buff.roll
          ? T * 15
          : s.hurt
            ? -0.35
            : s.v > 0
              ? -0.23
              : s.v < 0
                ? 0.21
                : 0.07 * Math.sin(T * 13),
      ).alpha = s.hurt && Math.sin(T * 35) > 0 ? 0.4 : 1;
    }
    while (si < sprites.length) sprites[si++].visible = false;
    while (ti < texts.length) texts[ti++].visible = false;
  });
  host.appendChild(app.canvas);
  return () => {
    s.onAttract = () => {};
    s.onDefeat = () => {};
    s.fx = () => {};
    backs.dispose();
    app.destroy(true, { children: true });
  };
}
