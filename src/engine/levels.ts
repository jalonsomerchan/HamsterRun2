import { worlds } from "../content/worlds/index.ts";
import { powers } from "../content/powerups/index.ts";
export type Item = {
  pass?: number;
  x: number;
  y: number;
  k: string;
  w: number;
  id: number;
};
export type Level = {
  sections?: { x: number; name: string; theme: string }[];
  legacy?: Record<string, number>;
  id: number;
  world: number;
  name: string;
  length: number;
  time: number;
  difficulty: number;
  items: Item[];
};
export const item = (x: number, k: string, y = 0, w = 40, id = 0): Item => ({
  x,
  k,
  y,
  w,
  id,
});
export function sector(world: number, x: number, code: string, n: number) {
  const list = worlds[world].enemies;
  const a = [item(x + 90, "nut", 30), item(x + 160, "nut", 30)];
  const add = (...args: Parameters<typeof item>) => a.push(item(...args));
  const path = (k: string, y = 108) => {
    add(x + 210, k, y, 320);
    add(x + 370, "secret", y + 35);
  };
  const recipes: Record<string, () => void> = {
    a: () => path("ledge"),
    m: () => path("moving"),
    b: () => path("break"),
    l: () => {
      add(x + 180, "vine", 110);
      path("ledge", 192);
    },
    s: () => {
      add(x + 150, "spring");
      path("ledge", 202);
    },
    t: () => add(x + 340, "tunnel", 34, 130),
    g: () => {
      add(x + 360, "gap", 0, 77);
      add(x + 390, "nut", 90);
    },
    w: () => {
      add(x + 270, "wall", 0, 40);
      path("ledge", 165);
    },
    u: () => {
      add(x + 250, "under", 0, 310);
      add(x + 366, "secret", -42);
    },
    r: () => add(x + 220, "slide", 0, 290),
    p: () => add(x + 300, Object.keys(powers)[n % 7], 34),
    o: () => add(x + 345, "block"),
    e: () => add(x + 340, "enemy", 0, 40, list[n % list.length]),
    z: () => add(x + 350, "boss", 0, 90, n % 3),
  };
  recipes[code]();
  return a;
}
export function generate(seed: number, world: number, mode: number, start = 0) {
  let s = seed >>> 0;
  const items: Item[] = [];
  for (let n = start; n < start + 36; n++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const codes =
      mode === 3 ? "amslurpbw" : mode === 5 ? "eeeeepem" : "aegmslopbrtwu";
    items.push(...sector(world, 320 + n * 660, codes[s % codes.length], s));
    if (n % 5 === 0) items.push(item(320 + n * 660, "check"));
  }
  return {
    id: 0,
    name: "Libre",
    world,
    length: 320 + (start + 36) * 660,
    time: 60,
    difficulty: 2,
    items,
  };
}
export const loadLevel = async (id: number): Promise<Level> =>
  (await import(`../content/levels/${id}.json`)).default;
export function validate(l: Level) {
  const errors: string[] = [];
  for (const a of l.items) {
    if (a.x < 0 || a.x + a.w > l.length || a.y > 300 || a.y < -80 || a.w <= 0)
      errors.push("Fuera de límites " + a.x);
    if (![a.x, a.y, a.w].every(Number.isFinite))
      errors.push("Coordenadas inválidas " + a.k);
    if (a.k === "tunnel" && (a.w > 155 || a.y > 44 || a.y < 23) && a.y !== 0)
      errors.push("Gálibo o distancia de deslizamiento " + a.x);
    if (a.k === "under" && a.w < 140) errors.push("Rampas solapadas " + a.x);
    if (
      ["gap", "slide", "under", "tide"].includes(a.k) &&
      l.items.some(
        (b) =>
          a !== b &&
          ["gap", "slide", "under", "tide"].includes(b.k) &&
          b.x >= a.x &&
          b.x < a.x + a.w,
      )
    )
      errors.push("Terrenos solapados " + a.x);
    if (
      a.k === "enemy" &&
      l.items.some((b) => b.k === "under" && a.x > b.x && a.x - b.x - b.w < 170)
    )
      errors.push("Salida sin margen " + a.x);
    if (
      a.k === "acorn" &&
      a.y < -13 &&
      !l.items.some((b) => b.k === "under" && b.x < a.x && b.x + b.w > a.x)
    )
      errors.push("Bellota enterrada " + a.x);
    if (a.k === "check" && a.y !== 0) errors.push("Control sin suelo " + a.x);
    if (
      a.k === "gap" &&
      l.items.some(
        (b) =>
          a !== b &&
          b.k === "gap" &&
          b.x >= a.x &&
          b.x <= a.x + a.w + 20 &&
          b.x + b.w - a.x > 193,
      )
    )
      errors.push("Hueco combinado " + a.x);
    if (
      (a.k === "gap" &&
        a.w > 193 &&
        !l.items.some(
          (p) =>
            ["ledge", "moving"].includes(p.k) &&
            p.x >= a.x &&
            p.x <= a.x + 90 &&
            p.x + p.w >= a.x + a.w - 10 &&
            p.y >= 30 &&
            p.y + (p.k === "moving" ? 30 : 0) <= 105,
        )) ||
      (["ledge", "moving", "break"].includes(a.k) && a.y > 245)
    )
      errors.push("Salto imposible " + a.x);
    if (
      a.k === "check" &&
      l.items.some(
        (b) =>
          ["enemy", "boss", "gap", "block", "under", "tunnel"].includes(b.k) &&
          b.x < a.x + 240 &&
          b.x + b.w > a.x - 80,
      )
    )
      errors.push("Control inseguro " + a.x);
    if (
      a.k === "tunnel" &&
      l.items.some(
        (b) => ["block", "gap"].includes(b.k) && Math.abs(b.x - a.x) < 145,
      )
    )
      errors.push("Ruta bloqueada " + a.x);
  }
  if (l.id && l.items.filter((a) => a.k === "acorn").length !== 3)
    errors.push("Se necesitan tres bellotas");
  if (l.sections) {
    const checks = l.items.filter((a) => a.k === "check");
    if (l.sections.length < 3 || l.sections.length > 6 || l.sections[0].x !== 0)
      errors.push("Secciones inválidas");
    for (const section of l.sections.slice(1))
      if (!checks.some((c) => c.x >= section.x && c.x < section.x + 200))
        errors.push("Sección sin control " + section.x);
    if (!l.items.some((a) => a.k === "secret"))
      errors.push("Falta ruta secundaria");
  }
  return errors;
}
export function checkpointFor(l: Level, saved: number) {
  const isSafe = (x: number) =>
    l.items.some((a) => a.k === "check" && a.x === x);
  if (!saved || isSafe(saved)) return saved;
  const mapped = l.legacy?.[saved];
  return mapped && isSafe(mapped) ? mapped : 0;
}
export function clock(seconds: number) {
  const n = Math.round(seconds);
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
