export const motions: Record<string, (t: number) => number[]> = {
  h: (t) => [42 * Math.sin(t * 3), 0],
  c: (t) => [68 * Math.cos(t * 2), 0],
  f: (t) => [20 * Math.cos(t * 3), 72 + 30 * Math.sin(t * 3)],
  j: (t) => [0, 72 * Math.max(0, Math.sin(t * 4))],
  s: (t) => [10 * Math.sin(t), 0],
  r: (t) => [54 * Math.sin(t * 4), 0],
  d: (t) => [0, 45 + 44 * Math.cos(t * 2)],
};
export const enemies = Object.fromEntries(
  "rfdfjchs hsjcdj"
    .replace(" ", "")
    .split("")
    .map((motion, i) => [
      i + 6,
      { motion, armor: i === 7, rate: 1 + i * 0.025 },
    ]),
);
enemies[23] = { motion: "h", armor: false, rate: 1.55 };
enemies[24] = { motion: "d", armor: false, rate: 1.3 };
