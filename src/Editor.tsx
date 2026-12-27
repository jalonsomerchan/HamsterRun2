import {
  challenges,
  sequence,
  timing,
  fits,
  type Challenge,
} from "./engine/challenges";
import { traverse } from "./engine/campaignPilot";
import { levelCount, worlds } from "./content/worlds";
import { useMemo, useRef, useState } from "react";
import { loadLevel, item, validate, type Level } from "./engine/levels";
import { powers } from "./content/powerups";
export function Editor({
  level,
  change: saveLevel,
  play,
}: {
  level: Level;
  change: (l: Level) => void;
  play: (cp: number) => void;
}) {
  const [kind, set] = useState("ledge"),
    [id, pick] = useState(6);
  const [start, seek] = useState(0);
  const [pattern, choose] = useState<Challenge>("pasos");
  const [result, report] = useState("");
  function change(l: Level) {
    report("");
    saveLevel({ ...l, items: [...l.items].sort((a, b) => a.x - b.x) });
  }
  const plane = useRef<HTMLDivElement>(null);
  const margin = useMemo(
    () => timing(pattern, level.difficulty, worlds[level.world].enemies[0]),
    [level.difficulty, level.world, pattern],
  );
  const errors = validate(level);
  const unsafe = level.items.some(
    (a) =>
      ["gap", "under", "tunnel", "slide", "boss", "enemy", "block"].includes(
        a.k,
      ) &&
      a.x < start + 90 &&
      a.x + a.w > start - 30,
  );
  if (unsafe)
    errors.push("Inicio sobre un obstáculo. Retrocede el punto de prueba.");
  const controls = level.items
    .filter((a) => a.k === "check")
    .sort((a, b) => a.x - b.x);
  const move = (x: number) => {
    seek(x);
    report("");
    if (plane.current) plane.current.scrollLeft = x / 2;
  };
  const insert = start + 440;
  const sorted = {
    ...level,
    items: [...level.items].sort((a, b) => a.x - b.x),
  };
  function testRoute() {
    const failures = [];
    for (let d = 0; d < 3; d++) {
      const { s, hits } = traverse(
        { ...sorted, items: sorted.items.filter((a) => !powers[a.k]) },
        0,
        d,
        start,
        0,
        true,
      );
      if (hits.length || s.finish !== "¡Meta!")
        failures.push("Revisar " + (hits[0] ?? Math.round(s.x)));
      else if (
        s.stars <
        level.items.filter((a) => a.k === "acorn" && a.x >= start).length
      )
        failures.push("Bellota sin recoger en dificultad " + (d + 1));
    }
    report(
      failures.join(" · ") || "Rojo llegó sin daño en las tres dificultades",
    );
  }
  return (
    <>
      <select
        aria-label="Nivel"
        value={level.id}
        onChange={async (e) => change(await loadLevel(+e.target.value))}
      >
        {Array.from({ length: levelCount }, (_, i) => (
          <option key={i} value={i + 1}>
            Nivel {i + 1}
          </option>
        ))}
      </select>
      <select
        aria-label="Control"
        value={start}
        onChange={(e) => move(+e.target.value)}
      >
        <option value={0}>Inicio</option>
        {controls.map((a) => (
          <option key={a.x} value={a.x}>
            Control {a.x}
          </option>
        ))}
        {start > 0 && !controls.some((a) => a.x === start) && (
          <option value={start}>Tramo {start}</option>
        )}
      </select>
      <label>
        Desde X{" "}
        <input
          type="number"
          min={0}
          max={level.length - 1}
          value={start}
          onChange={(e) =>
            move(
              Math.max(
                0,
                Math.min(level.length - 1, Math.floor(+e.target.value)),
              ),
            )
          }
        />
      </label>
      <button disabled={!!errors.length} onClick={testRoute}>
        Simular sin poderes
      </button>
      <p>{result}</p>
      <select
        aria-label="Secuencia"
        value={pattern}
        onChange={(e) => choose(e.target.value as Challenge)}
      >
        {Object.entries(challenges).map(([key, v]) => (
          <option key={key} value={key}>
            {v.title} · {v.rank}/5
          </option>
        ))}
      </select>
      <p>Margen de entrada con Rojo · {margin} ms en el reto aislado</p>
      <button
        disabled={!fits(level.items, insert, pattern, level.length)}
        onClick={() =>
          change({
            ...level,
            items: [
              ...level.items,
              ...sequence(
                pattern,
                insert,
                level.difficulty,
                worlds[level.world].enemies[0],
              ),
            ].sort((a, b) => a.x - b.x),
          })
        }
      >
        Añadir en {insert}
      </button>
      <select value={kind} onChange={(e) => set(e.target.value)}>
        {[
          "ledge",
          "moving",
          "break",
          "belt",
          "tide",
          "flow",
          "magic",
          "ice",
          "wall",
          "vine",
          "slide",
          "under",
          "spring",
          "tunnel",
          "block",
          "gap",
          "enemy",
          "check",
          "nut",
          "acorn",
          "secret",
          ...Object.keys(powers),
        ].map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      {kind === "enemy" && (
        <select value={id} onChange={(e) => pick(+e.target.value)}>
          {[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 23, 24].map(
            (i) => (
              <option key={i}>{i}</option>
            ),
          )}
        </select>
      )}
      <p>Toca el plano para colocar. Toca una pieza para quitarla.</p>
      <div ref={plane} style={{ overflow: "auto" }}>
        <div
          className="plane"
          style={{ width: level.length / 2 }}
          onClick={(e) => {
            const x = Math.round(e.nativeEvent.offsetX * 2),
              y = 320 - e.nativeEvent.offsetY * 2;
            change({
              ...level,
              items: [
                ...level.items,
                item(
                  x,
                  kind,
                  [
                    "nut",
                    "secret",
                    "acorn",
                    "ledge",
                    "moving",
                    "break",
                    "vine",
                  ].includes(kind)
                    ? y
                    : kind === "tunnel" || powers[kind]
                      ? 34
                      : 0,
                  (
                    {
                      belt: 350,
                      tide: 350,
                      flow: 350,
                      magic: 350,
                      ice: 350,
                      ledge: 280,
                      moving: 280,
                      break: 280,
                      under: 310,
                      gap: 78,
                      tunnel: 130,
                      slide: 290,
                    } as Record<string, number>
                  )[kind] || 40,
                  kind === "enemy" ? id : 0,
                ),
              ],
            });
          }}
        >
          {level.items.map((a, i) => (
            <button
              key={i}
              style={{ left: a.x / 2, bottom: 40 + a.y / 2, width: a.w / 2 }}
              title={a.k}
              onClick={(e) => {
                e.stopPropagation();
                change({ ...level, items: level.items.filter((b) => b !== a) });
              }}
            >
              {a.k}
            </button>
          ))}
        </div>
      </div>
      <p>{errors.join(" · ") || "Validación correcta"}</p>
      <button disabled={!!errors.length} onClick={() => play(start)}>
        Probar
      </button>{" "}
      <a
        download={level.id + ".json"}
        href={
          "data:application/json;charset=utf-8," +
          encodeURIComponent(JSON.stringify(level, null, 2))
        }
      >
        Exportar JSON
      </a>
    </>
  );
}
