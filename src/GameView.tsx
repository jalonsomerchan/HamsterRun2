import { Portrait } from "./animation/Portrait";
import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { input } from "./engine/input";
import { render } from "./engine/render";
import type { Game } from "./engine/sim";
import type { initial } from "./save";
import { powers } from "./content/powerups";
import { Pause, Play, Home, RotateCcw } from "lucide-react";
import {clock} from "./engine/levels"
import { modes } from "./engine/config";
import { levelCount } from "./content/worlds";
import { bosses } from "./content/bosses";
export function GameView({
  game: g,
  data,
  pwaUpdate,
  checkpoint,
  finish,
  back,
  retry,
  next,
}: {
  game: Game;
  data: typeof initial;
  pwaUpdate: boolean;
  checkpoint: (cp: number) => void;
  finish: () => void;
  back: () => void;
  retry: () => void;
  next: () => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    hud = useRef<HTMLDivElement>(null),
    pause = useRef(false);
  const [screen, set] = useState("Cargando…");
  const { s, l, mode } = g;
  function toggle(value: boolean) {
    pause.current = value;
    set(value ? "Pausa" : "");
  }
  // The keyed view owns one simulation. Saving a checkpoint must not recreate its renderer.
  /* oxlint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    let dead = false,
      stop = () => {},
      unbind = () => {},
      cp = s.cp,
      done = false;
    render(
      host.current!,
      g,
      data,
      () => pause.current || done,
      () => {
        if (dead || done) return;
        if (cp !== s.cp) {
          cp = s.cp;
          checkpoint(cp);
        }
        const boss = g.near(600).find((a) => a.k === "boss" && a.x > s.x - 50);
        const hudNode = hud.current!;
        hudNode.querySelector("b")!.textContent =
          (mode === 3 || mode === 2 ? "∞" : s.lives) + "";
        hudNode.querySelector("strong")!.textContent = String(s.nuts);
        hudNode.querySelector("em")!.textContent = mode
          ? (mode === 2 ? Math.ceil(60 - s.t) + " s · " : "") +
            (s.points + Math.floor(s.x / 10)) +
            " pts"
          : s.stars + "/3";
        const sectionIndex=l.sections?.findLastIndex(a=>a.x<=s.x)??-1
        const current=l.sections?.[sectionIndex]
        const banner=current&&s.x-current.x<760&&sectionIndex>0?current.name:""
        const status=hudNode.querySelector("output")
        if(status) status.textContent=(sectionIndex+1)+"/"+l.sections!.length+" · "+clock(s.t)
        const bar = hudNode.querySelector("progress");
        if (bar) bar.value = s.x / l.length;
        hudNode.querySelector("small")!.textContent =
          (boss?bosses[l.world].name+" · Fase "+(boss.id+1):banner)||Object.entries(s.buff)
            .map(([k, t]) => (powers[k]?.[0] || "Rodar") + " " + Math.ceil(t))
            .join(" · ") ||
          (s.t < 4
              ? "Toca para saltar · Desliza ↓ para rodar"
              : "");
        if (s.finish) {
          done = true;
          set(s.finish);
          finish();
          if (s.finish === "¡Meta!" && data.motion)
            void confetti({
              particleCount: Math.floor(135 * data.motion),
              spread: 130,
              origin: { y: 0.63 },
            });
        }
      },
    )
      .then((d) => {
        if (dead) {
          d();
          return;
        }
        stop = d;
        set("");
        unbind = input(
          host.current!.querySelector("canvas")!,
          g,
          () => {
            if (!done && !s.finish) toggle(true);
          },
          () => pause.current || done || !!s.finish,
        );
      })
      .catch((e) => {
        console.error(e);
        set("Error gráfico");
      });
    return () => {
      dead = true;
      stop();
      unbind();
    };
  }, [g]);
  /* oxlint-enable react-hooks/exhaustive-deps */
  return (
    <div className="game">
      <div ref={host} className="stage" />
      <div className="hud" ref={hud}>
        <span>
          <i className="heart" />
          <b /> <i className="nut" />
          <strong /> {!mode && <i className="acorn" />}
          <em />
        </span>
        <div>
          {mode ? modes[mode] : l.name} {!mode&&l.sections&&<output/>}
          {(!mode || mode === 4) && <progress max={1} />}
        </div>
        <button aria-label="Pausa" onClick={() => !s.finish && toggle(true)}>
          <Pause fill="currentColor" />
        </button>
        <small />
      </div>
      {screen && (
        <div className="veil">
          <section>
            <h2>{screen}</h2>
            {pwaUpdate && <p role="status">Actualización lista · se aplicará al volver al inicio</p>}
            {s.finish && (
              <Portrait
                id={g.hero}
                state={s.lives ? "victory" : "defeat"}
                motion={data.motion}
              />
            )}
            {screen !== "Cargando…" && (
              <>
                <p>
                  {s.nuts} cacahuetes · {s.points + Math.floor(s.x / 10)} puntos
                  · {s.t.toFixed(1)} s
                </p>
                {!mode && <h3>{s.stars} / 3 bellotas</h3>}
                {screen === "Pausa" && (
                  <button className="green" onClick={() => toggle(false)}>
                    <Play /> Seguir
                  </button>
                )}
                {screen === "¡Meta!" && !mode && l.id < levelCount && (
                  <button className="green" onClick={next}>
                    Siguiente
                  </button>
                )}
                <button onClick={retry}>
                  <RotateCcw /> {!mode&&s.cp&&s.finish==="Fin de la carrera"?"Desde el control":"Repetir"}
                </button>
                <button onClick={back}>
                  <Home /> Salir
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
