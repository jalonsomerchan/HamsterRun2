import { levelCount } from "./content/worlds";
import { cast } from "./content/characters";
import type { Game } from "./engine/sim";
type RecordRun = { time: number; score: number; nuts: number; stars: number };
export const initial = {
  version: 2,
  hero: 0,
  diff: 1,
  open: 1,
  total: 0,
  wallet: 0,
  music: true,
  sound: true,
  speed: 1,
  motion: 1,
  trail: "",
  owned: [""],
  records: {} as Record<string, RecordRun>,
  resume: { id: 0, cp: 0, stars: 0, nuts: 0, points: 0, time: 0 },
  runs: 0,
};
export function recover(raw: string | null) {
  try {
    const d = JSON.parse(raw || "{}");
    if (
      d.version === 2 &&
      d.records &&
      Array.isArray(d.owned) &&
      d.open >= 1 &&
      d.open <= levelCount + 1 &&
      Number.isInteger(d.open) &&
      cast[d.hero] &&
      [0, 1, 2].includes(d.diff) &&
      d.speed >= 0.65 &&
      d.speed <= 1.3 &&
      d.resume &&
      Number.isFinite(d.resume.cp) &&
      d.resume.cp >= 0 &&
      d.resume.id <= Math.min(d.open, levelCount) &&
      Number.isFinite(d.wallet) &&
      Number.isFinite(d.total)
    )
      return { ...initial, ...d } as typeof initial;
  } catch {
    /* empty save */
  }
  return structuredClone(initial);
}
export function save(d: typeof initial) {
  try {
    localStorage.setItem("hr2", JSON.stringify(d));
    return true;
  } catch {
    console.warn("No se pudo guardar");
    return false;
  }
}
export function result(d: typeof initial, g: Game) {
  const { s, l, mode } = g;
  const key = [mode, l.id, d.diff].join("-"),
    old = d.records[key];
  const victory = s.finish === "¡Meta!";
  const records = { ...d.records };
  if (victory || mode)
    records[key] = {
      time: Math.min(old?.time ?? Infinity, s.t),
      stars: Math.max(old?.stars || 0, s.stars),
      nuts: Math.max(old?.nuts || 0, s.nuts),
      score: Math.max(old?.score || 0, s.points + Math.floor(s.x / 10)),
    };
  const earned = mode || victory ? s.nuts : 0;
  return {
    ...d,
    records,
    runs: d.runs + 1,
    total: d.total + earned,
    wallet: d.wallet + earned,
    open: !mode && victory ? Math.max(l.id + 1, d.open) : d.open,
    resume: !mode && victory ? initial.resume : d.resume,
  };
}
