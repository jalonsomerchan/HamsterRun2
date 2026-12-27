import type { Game } from "./sim";
export function input(
  canvas: HTMLCanvasElement,
  g: Game,
  pause: () => void,
  blocked: () => boolean,
) {
  const c = new AbortController(),
    o = { signal: c.signal };
  let y = Infinity,
    active: number | undefined;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (blocked() || active !== undefined) return;
      active = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      y = e.clientY;
      g.jump();
    },
    o,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (blocked() || active !== e.pointerId) return;
      if (e.clientY - y > 22) {
        g.down();
        y = Infinity;
      }
    },
    o,
  );
  const release = () => {
    active = undefined;
    y = Infinity;
    g.s.hold = false;
  };
  for (const ev of [
    "pointerup",
    "pointercancel",
    "lostpointercapture",
  ] as const)
    canvas.addEventListener(
      ev,
      (e) => {
        if (active === e.pointerId) release();
      },
      o,
    );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.repeat || blocked()) return;
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
        e.preventDefault();
        g.jump();
      }
      if (["ArrowDown", "KeyS"].includes(e.code)) g.down();
      if (e.key === "Escape") pause();
    },
    o,
  );
  window.addEventListener(
    "keyup",
    (e) => {
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) release();
    },
    o,
  );
  const suspend = () => {
    release();
    pause();
  };
  window.addEventListener("blur", suspend, o);
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) suspend();
    },
    o,
  );
  screen.orientation?.addEventListener("change", suspend, o);
  return () => {
    release();
    c.abort();
  };
}
