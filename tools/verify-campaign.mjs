import { readFileSync, writeFileSync } from "node:fs";
import { traverse } from "../src/engine/campaignPilot.ts";
import { powers } from "../src/content/powerups/index.ts";
import { levelCount } from "../src/content/worlds/index.ts";
import { validate } from "../src/engine/levels.ts";
const rows = [],
  errors = [];
for (let id = 1; id <= levelCount; id++) {
  const l = JSON.parse(readFileSync("src/content/levels/" + id + ".json"));
  const items = l.items.filter((a) => !powers[a.k]);
  const count = (...keys) => items.filter((a) => keys.includes(a.k)).length;
  const checks = items.filter((a) => a.k === "check");
  const times = [],
    before = errors.length;
  errors.push(...validate(l).map((e) => [id, e]));
  for (let d = 0; d < 3; d++) {
    for (let h = 0; h < 6; h++) {
      for (const explore of [false, true]) {
        const { s, hits } = traverse({ ...l, items }, h, d, 0, 0, explore);
        if (explore && h === 0) times.push(s.t.toFixed(1));
        if (s.finish !== "¡Meta!" || (explore && s.stars !== 3) || hits.length)
          errors.push([id, h, d, explore, s.stars, ...hits]);
      }
    }
    if (process.argv.includes("--quick")) continue;
    for (const [n, c] of checks.entries()) {
      const end = checks[n + 1]?.x ?? l.length;
      const section = {
        ...l,
        items: items.filter((a) => a.x >= c.x && a.x <= end + 250),
        length: end,
      };
      for (let h = 0; h < 6; h++)
        for (let q = 0; q < 4; q++) {
          const { s, hits } = traverse(
            section,
            h,
            d,
            c.x,
            (q * Math.PI) / 6 + id,
          );
          if (s.finish !== "¡Meta!" || hits.length)
            errors.push([id, c.x, h, d, q, ...hits]);
        }
    }
  }
  const challenges = count("block", "enemy", "gap", "tunnel", "boss");
  rows.push(
    [
      id,
      l.name,
      times.join(" / "),
      l.difficulty,
      challenges,
      count("enemy"),
      count("boss"),
      l.sections.length,
      count("ledge", "moving", "break"),
      count("under"),
      checks.length,
      errors.length - before,
    ].join(" | "),
  );
}
console.log(errors.length, JSON.stringify(errors.slice(0, 40)));
if (errors.length) process.exitCode = 1;
else if (!process.argv.includes("--quick"))
  writeFileSync(
    "CAMPAÑA.md",
    `# Auditoría de campaña

Tiempo de simulación en segundos con Rojo a velocidad de juego 1× en fácil, normal y difícil. Cada fila incluye 36 carreras completas sin poderes ni daño (18 por la ruta principal y 18 recogiendo las tres bellotas), y 72 salidas por control hasta el siguiente o la meta (cuatro desfases en cada dificultad, con cada personaje). Retos cuenta bloques, huecos, túneles, enemigos y pasadas de jefe. Altas y bajas cuentan plataformas y entradas subterráneas disponibles. Nivel de dificultad de diseño sobre cinco. Ejecuta \`node tools/verify-campaign.mjs\` para actualizar.

ID | Mapa | Segundos | Dificultad | Retos | Enemigos | Pasadas | Secciones | Altas | Bajas | Controles | Fallos
---|---|---|---|---|---|---|---|---|---|---|---
` +
      rows.join("\n") +
      "\n",
  );
