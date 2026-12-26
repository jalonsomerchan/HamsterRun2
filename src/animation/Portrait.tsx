import { useEffect, useRef } from "react";
import { heroes } from "./catalog";
import available from "./available.json";
const installed = new Set<string>(available);
export function Portrait({
  id,
  state = "idle",
  motion = 1,
}: {
  id: number;
  state?: "idle" | "victory" | "defeat";
  motion?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const sheet = heroes[id];
  const ready = installed.has(sheet.path);
  useEffect(() => {
    if (!ref.current || !ready) return;
    const clip = sheet.clips[state];
    const positions = clip.frames.map((index) => ({
      backgroundPosition:
        ((index % sheet.columns) * 100) / (sheet.columns - 1) +
        "% " +
        (Math.floor(index / sheet.columns) * 100) / 7 +
        "%",
      easing: "steps(1,end)",
    }));
    const player = ref.current.animate([...positions, positions.at(-1)!], {
      duration: (1000 * clip.frames.length) / clip.fps,
      iterations: clip.loop ? Infinity : 1,
      fill: "both",
    });
    player.playbackRate = motion;
    return () => player.cancel();
  }, [sheet, state, motion, ready]);
  return (
    <i
      ref={ref}
      className="portrait"
      aria-hidden="true"
      style={
        ready
          ? {
              backgroundImage:
                "url(" + import.meta.env.BASE_URL + sheet.path + ")",
              backgroundSize: sheet.columns * 100 + "% 800%",
              animation: "none",
            }
          : { backgroundPosition: (id * 100) / 7 + "% 0" }
      }
    />
  );
}
