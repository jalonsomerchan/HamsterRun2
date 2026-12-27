import { create } from "./sim.ts";
import { difficulties } from "./config.ts";
import { item, type Item } from "./levels.ts";

// El origen es el primer borde del reto, con 400 unidades de aproximación.
export const challenges = {
  pasos: { title: "Dos orillas", rank: 1, span: 380 },
  relevo: { title: "Relevo aéreo", rank: 2, span: 380 },
  grieta: { title: "Isla mínima", rank: 3, span: 380 },
  galeria: { title: "Galería baja", rank: 2, span: 380 },
  puente: { title: "Puente frágil", rank: 4, span: 380 },
  guardia: { title: "Centinela", rank: 3, span: 380 },
};
export type Challenge = keyof typeof challenges;
export function sequence(
  key: Challenge,
  x: number,
  tier: number,
  enemy: number,
): Item[] {
  const n = Math.max(1, Math.min(5, tier));
  switch (key) {
    case "pasos":
      return [
        item(x, "gap", 0, 62 + 7 * n),
        item(x + 85, "ledge", 74, 150),
        item(x + 225, "ledge", 122, 120),
        item(x + 280, "secret", 152),
      ];
    case "relevo":
      return [
        item(x, "block"),
        item(x + 32, "moving", 78, 140),
        item(x + 185, "break", 126, 134),
        item(x + 240, "secret", 158),
      ];
    case "grieta":
      return [
        item(x, "gap", 0, 55 + n * 2),
        item(x + 99, "gap", 0, 60 + n * 4),
        item(x + 92, "nut", 178),
      ];
    case "galeria":
      return [
        item(x, "tunnel", 34, 83 + 6 * n),
        item(x + 158, "under", 0, 220),
        item(x + 269, "secret", -46),
      ];
    case "puente":
      return [
        item(x, "gap", 0, 125 + n * 10),
        item(x + 12, "break", 82, 135),
        item(x + 154, "moving", 128, 145),
        item(x + 230, "secret", 159),
      ];
    case "guardia":
      return [
        item(x, "enemy", 0, 40, enemy),
        item(x + 84, "ledge", 90, 156),
        item(x + 170, "secret", 123),
      ];
  }
}
export function fits(items: Item[], x: number, key: Challenge, length: number) {
  const end = x + challenges[key].span;
  return (
    x >= 400 &&
    end + 100 <= length &&
    !items.some((a) => a.k !== "nut" && a.x < end + 100 && a.x + a.w > x - 400)
  );
}

// Intervalo de entrada común en los tres ritmos, muestreado en milisegundos.
// La segunda pulsación se hace cerca del ápice, igual que en el piloto.
export function timing(key: Challenge, tier: number, enemy: number) {
  const items = sequence(key, 440, tier, enemy);
  const level = {
    id: 0,
    world: 0,
    name: key,
    length: 930,
    items,
    difficulty: tier,
    time: 5,
  };
  const valid: number[] = [];
  for (let ms = 0; ms <= 900; ms += 25) {
    const ok = difficulties.every(({ speed }, diff) => {
      const g = create(level, 0, diff);
      let action = 0;
      while (!g.s.finish) {
        if (!action && 440 - g.s.x <= (speed * ms) / 1000) {
          if (key === "galeria") g.down();
          else g.jump();
          action++;
        }
        if (
          action === 1 &&
          ["guardia", "grieta", "puente"].includes(key) &&
          g.s.v < 100 &&
          g.s.v > 0
        ) {
          g.jump();
          action++;
        }
        g.tick();
        if (g.s.hurt) return false;
      }
      return true;
    });
    if (ok) valid.push(ms);
  }
  let best = 0,
    current = 0;
  for (const [i, t] of valid.entries()) {
    current = t === valid[i - 1] + 25 ? current + 25 : 0;
    best = Math.max(best, current);
  }
  return best;
}
