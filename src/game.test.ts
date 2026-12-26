import { cast } from "./content/characters";
import { levelCount } from "./content/worlds";
import { expect, test } from "vitest";
import { create } from "./engine/sim";
import {
  item,
  generate,
  loadLevel,
  validate,
  type Level,
} from "./engine/levels";
import { initial, result, recover } from "./save";
import { difficulties } from "./engine/config";
const empty: Level = {
  id: 0,
  name: "test",
  world: 0,
  length: 2000,
  difficulty: 1,
  time: 8,
  items: [],
};
test("saltos y gravedad", () => {
  const g = create(empty);
  g.jump();
  for (let i = 0; i < 45; i++) g.tick();
  expect(g.s.y).toBeGreaterThan(110);
  g.jump();
  g.jump();
  expect(g.s.jumps).toBe(2);
  for (let i = 0; i < 140; i++) g.tick();
  expect(g.s.y).toBe(0);
});
test("habilidades", () => {
  const a = create(empty, 1),
    b = create(empty, 2),
    c = create(empty, 4);
  a.jump();
  b.jump();
  expect(a.s.v).toBeGreaterThan(b.s.v);
  b.down();
  c.down();
  expect(c.s.buff.roll).toBeTruthy();
  expect(b.s.buff.fast).toBeTruthy();
});
test("colisiones y guardado", () => {
  const g = create({
    ...empty,
    id: 1,
    items: [item(120, "block"), item(300, "nut", 30)],
  });
  for (let i = 0; i < 1100; i++) g.tick();
  expect(g.s.lives).toBe(2);
  const d = result(initial, g);
  expect(d.open).toBe(2);
  expect(d.total).toBe(1);
  expect(recover(JSON.stringify(d))).toEqual(d);
  expect(recover("!")).toEqual(initial);
});
test("errores", () =>
  expect(
    validate({
      ...empty,
      items: [
        item(80, "check"),
        item(120, "gap", 0, 400),
        item(100, "tunnel"),
        item(20, "nut", 900),
      ],
    }),
  ).toHaveLength(4));
test("semillas", () => {
  for (let i = 0; i < 100; i++) {
    const l = generate(i, i % 8, 1);
    expect(validate(l)).toEqual([]);
    expect(l).toEqual(generate(i, i % 8, 1));
  }
});
test("60 mapas", async () => {
  for (let id = 1; id <= levelCount; id++)
    expect(validate(await loadLevel(id)), String(id)).toEqual([]);
});
test("carrera completa por la ruta principal", async () => {
  const failures: string[] = [];
  for (let id = 1; id <= levelCount; id++) {
    const l = await loadLevel(id);
    for (let hero = 0; hero < cast.length; hero++) {
      for (let diff = 0; diff < 3; diff++) {
        const g = create(l, hero, diff),
          s = g.s;
        const obstacles = l.items.filter((a) =>
          ["block", "gap", "tunnel", "enemy", "boss"].includes(a.k),
        );
        for (let n = 0; n < 8000 && !s.finish; n++) {
          if (s.jumps === 2 && s.v < 0) s.hold = false;
          if (s.jumps === 1 && s.v < 130 && s.v > 0) g.jump();
          const a = obstacles[0];
          if (
            a &&
            a.x - s.x <
              difficulties[diff].speed *
                (a.k === "gap"
                  ? 0.22
                  : a.k === "tunnel"
                    ? 0.1
                    : a.k === "boss"
                      ? 0.76
                      : a.k === "enemy"
                        ? 0.65
                        : 0.36)
          ) {
            if (a.k === "tunnel") g.down();
            else g.jump();
            obstacles.shift();
          }
          g.tick();
        }
        if (s.finish !== "¡Meta!") failures.push(id + "-" + hero);
      }
    }
  }
  expect(failures).toEqual([]);
}, 30000);
test("un hueco devuelve al último control", () => {
  const g = create({
    ...empty,
    items: [item(120, "check"), item(500, "gap", 0, 80)],
  });
  for (let i = 0; i < 400 && g.s.lives === 3; i++) g.tick();
  expect(g.s.x).toBe(120);
  expect(g.s.lives).toBe(2);
});
test("contrarreloj y paseo", () => {
  const g = create(generate(52, 0, 2), 0, 1, 2);
  for (let i = 0; i < 7202; i++) g.tick();
  expect(g.s.finish).toBe("¡Tiempo!");
  expect(generate(52, 2, 3).items.some((a) => a.k === "enemy")).toBe(false);
});
test("avance continuo y reproducción de poderes", () => {
  const g = create(generate(54, 0, 3), 0, 1, 3);
  for (let i = 0; i < 16000; i++) g.tick();
  expect(g.s.x).toBeGreaterThan(25000);
  expect(g.s.finish).toBe("");
  const p = create({
    ...empty,
    items: [item(30, "shield", 30), item(220, "block")],
  });
  for (let i = 0; i < 125; i++) p.tick();
  expect(p.s.lives).toBe(3);
  expect(p.s.buff.shield).toBeUndefined();
});
