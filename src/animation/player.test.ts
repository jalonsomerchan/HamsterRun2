import { test, expect } from "vitest";
import { Animator, heroState, approach } from "./player";
import { heroes, rivals, chiefs } from "./catalog";
import { create } from "../engine/sim";
import { generate } from "../engine/levels";
test("conserva la fase, pausa y reinicia al cambiar de estado", () => {
  const a = new Animator(heroes[0]);
  expect(a.advance("run", 0)).toBe(0);
  expect(a.advance("run", 0.15)).toBe(2);
  expect(a.advance("run", 0)).toBe(2);
  expect(a.advance("run", 0.36)).toBe(0);
  expect(a.advance("jump", 0.12)).toBe(16);
  expect(a.advance("jump", 2)).toBe(19);
  expect(new Animator(heroes[0]).advance("run", 0)).toBe(0);
});
test("salto real, planeo, contacto, daño y fin", () => {
  const g = create(generate(1, 0, 3), 3),
    s = g.s;
  expect(heroState(s)).toBe("idle");
  g.tick();
  expect(heroState(s)).toBe("run");
  g.jump();
  expect(heroState(s)).toBe("jump");
  g.jump();
  expect(heroState(s)).toBe("double");
  for (let i = 0; i < 60; i++) g.tick();
  expect(heroState(s)).toBe("glide");
  s.hold = false;
  g.tick();
  expect(heroState(s)).toBe("fall");
  for (let i = 0; i < 100 && !s.land; i++) g.tick();
  expect(heroState(s)).toBe("land");
  g.down();
  expect(heroState(s)).toBe("slide");
  s.hurt = 1.6;
  expect(heroState(s)).toBe("hurt");
  s.finish = "¡Meta!";
  expect(heroState(s)).toBe("victory");
  s.lives = 0;
  expect(heroState(s)).toBe("defeat");
});
test("anticipación, ataque y salida", () => {
  expect([600, 370, 200, 40, -80].map((x) => approach(x, true))).toEqual([
    "idle",
    "move",
    "anticipate",
    "attack",
    "recover",
  ]);
});
test("cada atlas tiene índices y duraciones válidos", () => {
  expect(heroes).toHaveLength(6);
  expect(Object.keys(rivals)).toHaveLength(16);
  expect(chiefs).toHaveLength(8);
  for (const sheet of [...heroes, ...Object.values(rivals), ...chiefs]) {
    for (const clip of Object.values(sheet.clips)) {
      expect(clip.fps).toBeGreaterThan(0);
      expect(
        clip.frames.every((f) => Number.isInteger(f) && f >= 0),
      ).toBeTruthy();
    }
  }
});
test("la derrota emite un solo evento y conserva la puntuación y la colisión originales", () => {
  const level = generate(12, 1, 1);
  level.items = [{ k: "enemy", x: 100, y: 0, id: 14, w: 40 }];
  const game = create(level);
  let impacts = 0;
  game.s.onDefeat = () => {
    impacts++;
  };
  game.s.buff.star = 5;
  for (let n = 0; n < 200; n++) game.tick();
  expect(impacts).toBe(1);
  expect(game.s.points).toBe(150);
  expect(game.near()).toHaveLength(0);
});
test("las habilidades respetan la prioridad física", () => {
  for (const [id, state] of [
    [2, "fast"],
    [4, "roll"],
  ] as const) {
    const g = create(generate(52, 0, 1), id);
    g.down();
    expect(heroState(g.s)).toBe(state);
    g.s.hurt = 1.6;
    expect(heroState(g.s)).toBe("hurt");
  }
});
test("Chispa descubre el premio desde fuera del alcance normal", () => {
  const level = generate(12, 1, 1);
  level.items = [{ k: "secret", x: 160, y: 30, w: 40, id: 0 }];
  const g = create(level, 5);
  let until = 0;
  g.s.onAttract = () => {
    until = g.s.t + 0.31;
  };
  g.tick();
  expect(heroState(g.s, until)).toBe("find");
  expect(g.s.nuts).toEqual(5);
});
