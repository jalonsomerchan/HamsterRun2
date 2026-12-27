import { expect, test } from "vitest";
import { advance } from "./config";
import { item, generate, type Item } from "./levels";
import { create } from "./sim";
import { heroState } from "../animation/player";
function course(...items: Item[]) {
  return {
    length: 1400,
    id: 0,
    name: "Pista",
    world: 0,
    difficulty: 1,
    time: 6,
    items,
  };
}
test("El dibujo y la pausa no alteran las colisiones", () => {
  function run(fps: number, animate: boolean) {
    const g = create(
      course(
        item(100, "gap", 0, 80),
        item(450, "tunnel", 34, 130),
        item(850, "block"),
      ),
    );
    let ticks = 0,
      acc = 0;
    const log: number[][] = [];
    for (let i = 0; i < fps * 7; i++) {
      if (i >= 2 * fps && i < 3 * fps) continue;
      acc = advance(acc, 1 / fps, 1, () => {
        if (ticks === 30 || ticks === 370) g.jump();
        if (ticks === 202) g.down();
        g.tick();
        const { x, y, lives } = g.s;
        log.push([x, y, lives]);
        ticks++;
      });
      if (animate) heroState(g.s);
    }
    expect(g.s.finish).toBe("¡Meta!");
    expect(g.s.lives).toBe(3);
    return log;
  }
  const baseline = run(60, false);
  for (const fps of [20, 30, 60, 90, 120, 144])
    expect(run(fps, true)).toEqual(baseline);
});
test("Una caída restaura el puente y cancela el gesto", () => {
  const bridge = item(380, "break", 60, 360);
  const g = create(course(item(50, "check"), bridge, item(350, "gap", 0, 400)));
  while (g.s.x < 308) g.tick();
  g.jump();
  let broken = false;
  for (let i = 0; i < 300 && g.s.lives === 3; i++) {
    g.tick();
    if (!g.near().includes(bridge)) broken = true;
  }
  expect(broken).toBe(true);
  expect(g.s).toMatchObject({ lives: 2, x: 50, y: 0, jumps: 0, hold: false });
  expect(g.near()).toContain(bridge);
});
test("El imán no atraviesa el suelo para recoger bellotas", () => {
  const g = create(
    course(
      item(40, "magnet", 28),
      item(500, "under", 0, 310),
      item(670, "acorn", -46),
    ),
    5,
  );
  for (let i = 0; i < 500; i++) g.tick();
  expect(g.s.stars).toBe(0);
});
test("Derrota congelada y reintento limpio desde la bandera", () => {
  const l = course(item(90, "check"), item(500, "block"), item(1150, "block"));
  const g = create(l, 0, 2);
  for (let i = 0; i < 650; i++) g.tick();
  expect(g.s.finish).toBe("Fin de la carrera");
  const state = { ...g.s };
  g.jump();
  g.down();
  g.tick();
  expect(g.s).toEqual(state);
  expect(create(l, 0, 2, 0, 1, g.s.cp).s).toMatchObject({
    x: 90,
    lives: 2,
    finish: "",
  });
});
test("El índice se mantiene acotado tras varias ampliaciones", () => {
  const g = create(generate(18, 1, 3), 0, 1, 3);
  for (let i = 0; i < 125000; i++) g.tick();
  expect(g.s.x).toBeGreaterThan(240000);
  const size = g.indexSize();
  expect(size.cells).toBeLessThan(400);
  expect(size.sectors).toBeLessThan(50);
  expect(size.gone).toBeLessThan(80);
});
