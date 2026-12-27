import { attack } from "../content/bosses/index.ts";
import { create } from "./sim.ts";
import type { Level } from "./levels";
import { difficulties, step } from "./config.ts";
export function traverse(
  l: Level,
  hero: number,
  diff: number,
  checkpoint = 0,
  phase = 0,
  explore = false,
) {
  const g = create(l, hero, diff, 0, 1, checkpoint),
    { s } = g;
  s.t = phase;
  const acorns = l.items.filter((a) => a.k === "acorn");
  const cues = l.items.filter(
    (a) =>
      a.x >= checkpoint &&
      (["block", "gap", "enemy", "boss", "tunnel"].includes(a.k) ||
        (explore && a.k === "under" && acorns.some((b) => b.x - a.x === 186))),
  );
  const hits: string[] = [];
  let i = 0,
    second = false;
  const limit = Math.ceil((l.time * 2 + 10) / step);
  for (let tick = 0; !s.finish && tick < limit; tick++) {
    const a = cues[i];
    const speed = difficulties[diff].speed * (s.buff.fast ? 1.32 : 1);
    if (second && s.jumps === 1 && s.v < 100 && s.v > 0) {
      g.jump();
      second = false;
    }
    if (s.v < 0) s.hold = false;
    if (a) {
      const duckBoss = a.k === "boss" && attack(l.world, a.id, a.pass).low;
      const chain =
        a.k === "block" &&
        cues[i + 1]?.k === "block" &&
        cues[i + 1].x - a.x < 120;
      const seek =
        explore &&
        a.k === "block" &&
        acorns.some((b) => b.x - a.x >= 296 && b.x - a.x <= 314);
      const island =
        a.k === "gap" && cues[i + 1]?.k === "gap" && cues[i + 1].x - a.x === 99;
      const long = a.k === "gap" && a.w > 120 && a.w < 300;
      const lead = duckBoss
        ? 78
        : a.k === "under"
          ? 36
          : seek
            ? 110
            : a.k === "gap"
              ? 36
              : a.k === "tunnel"
                ? 29
                : speed *
                  (a.k === "boss"
                    ? 0.59 + 60 / speed
                    : a.k === "enemy"
                      ? 0.6
                      : chain
                        ? 0.29
                        : 0.37);
      if (a.x - s.x < lead) {
        if (duckBoss || a.k === "tunnel" || a.k === "under") {
          g.down();
          second = false;
        } else {
          g.jump();
          second =
            island ||
            seek ||
            chain ||
            long ||
            a.k === "boss" ||
            a.k === "enemy";
        }
        i += chain || island ? 2 : 1;
      }
    }
    const lives = s.lives,
      prev = s.x;
    g.tick();
    if (s.lives !== lives || s.x < prev) {
      const last = cues[i - 1];
      hits.push(
        [
          l.id,
          hero,
          diff,
          Math.round(prev),
          last?.k,
          last?.x,
          last?.w,
          Math.round(s.y),
          s.jumps,
        ].join(":"),
      );
      if (s.x < prev) break;
    }
  }
  return { s, hits };
}
