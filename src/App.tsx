import { track } from "./analytics";
import { Portrait } from "./animation/Portrait";
import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import {
  Play,
  Settings,
  Volume2,
  VolumeX,
  Trophy,
  Map,
  Users,
  Lock,
  X,
  Star,
  Gamepad2,
  ChevronLeft,
  ChevronRight,
  Medal,
  Check,
  Flag,
  Timer,
  Infinity as Loop,
  Leaf,
  Skull,
  Dices,
} from "lucide-react";
import { cast } from "./content/characters";
import { worlds, levelCount } from "./content/worlds";
import { modes,difficulties } from "./engine/config";
import { generate, loadLevel, type Level, checkpointFor,clock } from "./engine/levels";
import { create, type Game } from "./engine/sim";
import { music } from "./engine/audio";
import { initial, recover, save, result } from "./save";
import { GameView } from "./GameView";
import { Editor } from "./Editor";
import { hasPwaUpdate, subscribePwaUpdate } from "./pwa";
const titles = [
  "",
  "Modos de juego",
  "Mapa de aventura",
  "Personajes",
  "Logros",
  "Ajustes",
  "Preparados",
  "Editor de niveles",
];
const icons = [Flag, Loop, Timer, Leaf, Dices, Skull];
const desc = [
  "60 niveles · 8 mundos",
  "Llega tan lejos como puedas",
  "Suma puntos en 60 segundos",
  "Explora sin enemigos",
  "Repite el recorrido con la misma semilla",
  "Sobrevive a las oleadas",
];
export default function App() {
  const [data, setData] = useState(() => {
    try {
      return recover(localStorage.getItem("hr2"));
    } catch {
      return recover(null);
    }
  });
  const latest = useRef(data);
  const [session, sessionId] = useState(0);
  function patch(p: Partial<typeof data>) {
    const d = { ...latest.current, ...p };
    latest.current = d;
    setData(d);
    save(d);
  }
  const [page, go] = useState(0),
    [mode, choose] = useState(0),
    [world, view] = useState(0),
    [level, select] = useState<Level>(),
    [seed, setSeed] = useState(42),
    [game, setGame] = useState<Game>(),
    [editing, edit] = useState(false);
  const pwaUpdate = useSyncExternalStore(subscribePwaUpdate, hasPwaUpdate);
  const reloading = useRef(false);
  const preparing = useRef(false);
  // A run's checkpoint is not a full simulation snapshot. Never reload
  // a live run or its result screen; only apply the update at the home menu.
  useEffect(() => {
    if (!pwaUpdate || reloading.current || game || page !== 0 || preparing.current) return;
    if (!save(latest.current)) return;
    reloading.current = true;
    location.reload();
  }, [pwaUpdate, game, page]);
  const current = Math.min(data.open, levelCount);
  const start = (i: number) =>
    worlds.slice(0, i).reduce((a, b) => a + b.count, 1);
  async function setup(id = current, mode = 0) {
    music(data.music);
    if (mode !== 4 && mode) setSeed(Math.floor(Math.random() * 999999));
    choose(mode);
    edit(false);
    preparing.current = true;
    try {
      const l = mode
        ? generate(seed, mode === 4 ? 0 : world, mode)
        : await loadLevel(id);
      select(l);
      view(l.world);
      go(6);
    } finally {
      preparing.current = false;
    }
  }
  function map() {
    choose(0);
    view(worlds.findLastIndex((w) => start(w.id) <= current));
    go(2);
  }
  async function launch(l = level!, cp = 0) {
    music(data.music);
    const snapshot = data.resume;
    if(!editing)cp=checkpointFor(l,cp)
    if(!editing && cp && cp!==snapshot.cp)patch({resume:{...snapshot,cp}})
    if (!mode && !editing && !cp)
      patch({ resume: { ...initial.resume, id: l.id } });
    const loaded = create(
      structuredClone(mode ? generate(seed, world, mode) : l),
      data.hero,
      data.diff,
      mode,
      seed,
      cp,
    );
    if (!editing && cp && snapshot.id===l.id && snapshot.cp===cp) {
      Object.assign(loaded.s, {
        t: snapshot.time || 0,
        nuts: snapshot.nuts || 0,
        stars: snapshot.stars || 0,
        points: snapshot.points || 0,
      });
    }
    if (!editing && !cp) {
      track("game_start", { mode: "normal", ...(mode ? {} : {level: l.id}) });
      if (mode === 1 || mode === 5) track("mode_endless", { mode: "normal" });
    }
    sessionId((n) => n + 1);
    setGame(loaded);
  }
  if (game)
    return (
      <GameView
        key={session}
        game={game}
        data={data}
        pwaUpdate={pwaUpdate}
        checkpoint={(cp) => {
          if (!mode && !editing)
            patch({
              resume: {
                id: game.l.id,
                cp,
                time: game.s.t,
                nuts: game.s.nuts,
                stars: game.s.stars,
                points: game.s.points,
              },
            });
        }}
        finish={() => {
          if (!editing) {
            const won = game.s.finish === "¡Meta!";
            const metrics = { mode: "normal" as const, ...(mode ? {} : {level: game.l.id}), duration_ms: game.s.t * 1000, score: game.s.points };
            track("game_end", { ...metrics, ...(won ? {outcome: "win" as const} : game.s.finish === "Fin de la carrera" ? {outcome: "loss" as const} : {}) });
            if (won && !mode) track("level_complete", {...metrics, outcome:"win"});
            patch(result(latest.current, game));
          }
        }}
        retry={() => {
          launch(game.l,editing?game.start:!mode&&game.s.finish==="Fin de la carrera"?game.s.cp:0);
        }}
        back={() => {
          if (mode && !game.s.finish) patch(result(data, game));
          setGame(undefined);
          go(editing ? 7 : 0);
        }}
        next={async () => {
          const l = await loadLevel(game.l.id + 1);
          select(l);
          launch(l);
        }}
      />
    );
  const record = data.records[[mode, level?.id, data.diff].join("-")];
  return (
    <main>
      <header>
        <div className="counter">
          <i className="nut" />
          {data.wallet}
        </div>
        <div>
          <button
            aria-label="Sonido"
            onClick={() => {
              music(!data.music);
              patch({ music: !data.music, sound: !data.music });
            }}
          >
            {data.music ? <Volume2 /> : <VolumeX />}
          </button>
          <button aria-label="Ajustes" onClick={() => go(5)}>
            <Settings />
          </button>
        </div>
      </header>
      <div className="menu">
        <img src={import.meta.env.BASE_URL + "logo.webp"} alt="Hamster Run 2" />
        <button
          className="green play"
          onClick={() => setup(data.resume.id || current)}
        >
          <Play strokeWidth={3} fill="white" />
          {data.resume.id ? "Continuar" : "Jugar"}
        </button>
        <button className="modes" onClick={() => go(1)}>
          <Gamepad2 /> Modos de juego
        </button>
      </div>
      <nav>
        {[
          [Map, "Aventura"],
          [Users, "Personajes"],
          [Trophy, "Logros"],
        ].map(([Icon, label], i) => (
          <button key={String(label)} onClick={() => (i ? go(i + 2) : map())}>
            <Icon />
            {String(label)}
          </button>
        ))}
      </nav>
      {page > 0 && (
        <div className="veil">
          <section>
            <button className="close" aria-label="Cerrar" onClick={() => go(0)}>
              <X />
            </button>
            <h2>{titles[page]}</h2>
            {page === 1 && (
              <div className="grid">
                {modes.map((m, i) => {
                  const Icon = icons[i];
                  return (
                    <button key={m} onClick={() => (i ? setup(0, i) : map())}>
                      <Icon />
                      {m}
                      <small>{desc[i]}</small>
                    </button>
                  );
                })}
              </div>
            )}
            {page === 2 && (
              <>
                <div
                  className="world"
                  style={{
                    backgroundImage:
                      "url(" +
                      import.meta.env.BASE_URL +
                      "w" +
                      world +
                      ".webp)",
                  }}
                >
                  <button disabled={!world} onClick={() => view(world - 1)}>
                    <ChevronLeft />
                  </button>
                  <h3>
                    {world + 1} · {worlds[world].name}
                  </h3>
                  <button
                    disabled={world === worlds.length - 1}
                    onClick={() => view(world + 1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
                <div className="path">
                  {Array.from({ length: worlds[world].count }, (_, i) => {
                    const n = start(world) + i,
                      stars = Math.max(
                        ...[0, 1, 2].map(
                          (d) => data.records["0-" + n + "-" + d]?.stars || 0,
                        ),
                      );
                    return (
                      <button
                        key={i}
                        className={n === current ? "green" : ""}
                        disabled={n > data.open}
                        onClick={() => setup(n)}
                      >
                        {n > data.open ? <Lock /> : n}
                        <small>
                          {[1, 2, 3].map((j) => (
                            <Star
                              key={j}
                              size={13}
                              fill={j <= stars ? "gold" : "none"}
                            />
                          ))}
                        </small>
                      </button>
                    );
                  })}
                </div>
                <p>
                  {data.open - 1} / {levelCount} niveles completados
                </p>
              </>
            )}
            {page === 3 && (
              <>
                <div className="grid">
                  {cast.map((c, i) => (
                    <button
                      key={c.name}
                      disabled={data.total < c.cost}
                      className={data.hero === i ? "green" : ""}
                      onClick={() => patch({ hero: i })}
                    >
                      <Portrait id={i} motion={data.motion} />
                      {c.name}
                      <small>
                        {data.total < c.cost
                          ? "Consigue " + c.cost + " cacahuetes"
                          : c.label}
                      </small>
                    </button>
                  ))}
                </div>
                <p>Estela · {data.wallet} cacahuetes</p>
                {["", "#fff345", "#ff78a6", "#39efff"].map((trail, i) => {
                  const has = data.owned.includes(trail);
                  return (
                    <button
                      key={i}
                      disabled={!has && data.wallet < 15}
                      onClick={() =>
                        patch({
                          trail,
                          ...(has
                            ? {}
                            : {
                                wallet: data.wallet - 15,
                                owned: [...data.owned, trail],
                              }),
                        })
                      }
                    >
                      {data.trail === trail && <Check />}
                      {["Ninguna", "Sol", "Rosa", "Hielo"][i]}
                      {!has && " · 15"}
                    </button>
                  );
                })}
              </>
            )}
            {page === 4 && (
              <>
                <h3>
                  {Math.round(((data.open - 1) * 100) / levelCount)} % de
                  aventura
                </h3>
                <p>
                  {data.runs} carreras · {data.total} cacahuetes
                </p>
                {[
                  "Primera meta",
                  "20 cacahuetes",
                  "Primer mundo",
                  "100 cacahuetes",
                  "Aventura completa",
                ].map((a, i) => (
                  <p key={a}>
                    <Medal /> {a}{" "}
                    {[
                      data.open > 1,
                      data.total >= 20,
                      data.open > 7,
                      data.total >= 100,
                      data.open > levelCount,
                    ][i] ? (
                      <Check />
                    ) : (
                      <Lock />
                    )}
                  </p>
                ))}
              </>
            )}
            {page === 5 && (
              <>
                <p>
                  <button
                    onClick={() => {
                      music(!data.music);
                      patch({ music: !data.music });
                    }}
                  >
                    Música {data.music ? "Sí" : "No"}
                  </button>
                  <button onClick={() => patch({ sound: !data.sound })}>
                    Efectos {data.sound ? "Sí" : "No"}
                  </button>
                </p>
                {(["speed", "motion"] as const).map((k) => (
                  <p key={k}>
                    {k === "speed" ? "Velocidad" : "Animación"} ·{" "}
                    {Math.round(data[k] * 100)} %{" "}
                    <input
                      type="range"
                      min={k === "speed" ? 0.65 : 0}
                      max={k === "speed" ? 1.3 : 1}
                      step=".05"
                      value={data[k]}
                      onChange={(e) => patch({ [k]: +e.target.value })}
                    />
                  </p>
                ))}
                <p>
                  Toca o pulsa espacio para saltar. Mantén para subir más y
                  repite en el aire para el doble salto. Desliza hacia abajo o
                  pulsa ↓ para rodar. Esc pausa la carrera.
                </p>
                <p>
                  En las lianas y paredes mantén el salto. Entra en los túneles
                  con ↓. Los poderes distintos se combinan y repetir uno renueva
                  su duración. El escudo absorbe un golpe.
                </p>
                <p><small>Analítica de uso: AlonApi contabiliza aperturas y acciones de juego, navegador y tipo de dispositivo de forma agregada. No utiliza cookies de analítica ni guarda IP, User-Agent completo ni identificadores personales. Respeta las preferencias DNT y GPC.</small></p>
                {import.meta.env.DEV && (
                  <button
                    onClick={async () => {
                      select(await loadLevel(current));
                      choose(0);
                      edit(true);
                      go(7);
                    }}
                  >
                    Editor de niveles
                  </button>
                )}
              </>
            )}
            {page === 6 && level && (
              <>
                <h3>{mode ? modes[mode] : level.id + " · " + level.name}</h3>
                <p>
                  {mode
                    ? desc[mode]
                    : Math.round(level.length / 10) +
                      " m · " +
                      clock(level.time*245/difficulties[data.diff].speed/data.speed) +
                      " min · " + (level.sections?.length??1) + " tramos · Dificultad " +
                      level.difficulty +
                      "/5"}
                </p>
                {!!mode && mode !== 4 && (
                  <select
                    aria-label="Mundo"
                    value={world}
                    onChange={(e) => view(+e.target.value)}
                  >
                    {worlds.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                )}
                {mode === 4 && (
                  <p>
                    Semilla{" "}
                    <input
                      type="number"
                      value={seed}
                      onChange={(e) => setSeed(+e.target.value)}
                    />
                  </p>
                )}
                <div className="runner">
                  <button
                    onClick={() => {
                      let i = data.hero;
                      do {
                        i = (i + cast.length - 1) % cast.length;
                      } while (cast[i].cost > data.total);
                      patch({ hero: i });
                    }}
                  >
                    <ChevronLeft />
                  </button>
                  <Portrait id={data.hero} motion={data.motion} />
                  <button
                    onClick={() =>
                      patch({
                        hero:
                          cast[(data.hero + 1) % cast.length].cost <= data.total
                            ? (data.hero + 1) % cast.length
                            : 0,
                      })
                    }
                  >
                    <ChevronRight />
                  </button>
                </div>
                {cast[data.hero].name} · {cast[data.hero].label}
                <p>
                  {["Fácil", "Normal", "Difícil"].map((d, i) => (
                    <button
                      key={i}
                      className={data.diff === i ? "green" : ""}
                      onClick={() => patch({ diff: i })}
                    >
                      {d}
                    </button>
                  ))}
                </p>
                {record && (
                  <p>
                    Récord · {record.score} pts · {record.time.toFixed(1)} s ·{" "}
                    {record.nuts} cacahuetes
                  </p>
                )}
                {!mode && data.resume.id === level.id && data.resume.cp > 0 && (
                  <button onClick={() => launch(level)}>Desde el inicio</button>
                )}
                <button
                  className="green"
                  onClick={() =>
                    launch(
                      level,
                      !mode && data.resume.id === level.id ? data.resume.cp : 0,
                    )
                  }
                >
                  <Play fill="white" /> ¡A correr!
                </button>
              </>
            )}
            {page === 7 && level && (
              <Editor key={level.id} level={level} change={select} play={cp => launch(level,cp)} />
            )}
          </section>
        </div>
      )}
    </main>
  );
}
