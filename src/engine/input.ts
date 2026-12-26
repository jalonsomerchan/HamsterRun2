import type { Game } from "./sim";
export function input(
  canvas: HTMLCanvasElement,
  g: Game,
  pause: () => void,
  blocked: () => boolean,
) {
  const c = new AbortController(),
    o = { signal: c.signal };
  let y = Infinity;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (blocked()) return;
      canvas.setPointerCapture(e.pointerId);
      y = e.clientY;
      g.jump();
    },
    o,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (blocked()) return;
      if (e.clientY - y > 22) {
        g.down();
        y = Infinity;
      }
    },
    o,
  );
  const release = () => {
    y = Infinity;
    g.s.hold = false;
  };
  for (const ev of ["pointerup", "pointercancel"])
    canvas.addEventListener(ev, release, o);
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
  window.addEventListener("keyup", release, o);
  window.addEventListener("blur", pause, o);
  return () => {
    release();
    c.abort();
  };
}
