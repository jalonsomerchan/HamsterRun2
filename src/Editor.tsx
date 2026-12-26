import { useState } from "react";
import { item, validate, type Level } from "./engine/levels";
import { powers } from "./content/powerups";
export function Editor({
  level,
  change,
  play,
}: {
  level: Level;
  change: (l: Level) => void;
  play: () => void;
}) {
  const [kind, set] = useState("ledge"),
    [id, pick] = useState(6);
  const errors = validate(level);
  return (
    <>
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
      <div style={{ overflow: "auto" }}>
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
      <button disabled={!!errors.length} onClick={play}>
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
