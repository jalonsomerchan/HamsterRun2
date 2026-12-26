export type Clip = { frames: number[]; fps: number; loop: boolean };
export type Sheet = {
  path: string;
  cell: number;
  columns: number;
  size: number;
  anchor: [number, number];
  clips: Record<string, Clip>;
};
function seq(start: number, count: number, fps: number, loop = false): Clip {
  return {
    frames: Array.from({ length: count }, (_, i) => start + i),
    fps,
    loop,
  };
}
export const heroNames = [
  "rojo",
  "azul",
  "turbo",
  "ardilla",
  "erizo",
  "chispa",
];
export const rivalNames: Record<number, string> = {
  6: "castana",
  7: "murcielago",
  8: "polilla",
  9: "avispa",
  10: "seta",
  11: "salamandra",
  12: "pina",
  13: "caracol",
  14: "hormiga",
  15: "escarabajo",
  16: "arana",
  17: "raton",
  18: "rana",
  19: "juguete",
  23: "cangrejo",
  24: "fantasma",
};
export const bossNames = [
  "escarabajo-gigante",
  "ardilla-colosal",
  "rata-guardiana",
  "batidora",
  "muneco",
  "robot",
  "cangrejo-gigante",
  "dragon",
];
function sheet(
  name: string,
  cell: number,
  columns: number,
  size: number,
  clips: Sheet["clips"],
): Sheet {
  return {
    path: "animations/" + name + ".png",
    cell,
    columns,
    size,
    anchor: [0.5, 0.9375],
    clips,
  };
}
export const heroes = heroNames.map((name) =>
  sheet(name, 112, 8, 79, {
    run: seq(0, 8, 16, true),
    idle: seq(8, 6, 6, true),
    jump: seq(16, 4, 15),
    fall: seq(20, 4, 14),
    land: seq(24, 4, 34),
    hurt: seq(28, 4, 14),
    defeat: seq(34, 6, 9),
    victory: seq(40, 8, 10, true),
    slide: seq(48, 4, 12, true),

    double: seq(52, 4, 16),
    glide: seq(60, 4, 8, true),
    fast: seq(56, 4, 18, true),
  }),
);
const specials = ["double", "jump", "fast", "glide", "roll", "find"];
for (const [i, state] of specials.entries()) {
  heroes[i].clips[state] = {
    frames: [14, 15, 32, 33],
    fps: [16, 14, 18, 9, 16, 13][i],
    loop: ["fast", "glide", "roll"].includes(state),
  };
}
function rival(name: string, boss: boolean) {
  return sheet(name, boss ? 144 : 96, 4, boss ? 124 : 64, {
    idle: seq(0, 4, 6, true),
    move: seq(4, 4, 12, true),
    attack: seq(8, 4, 13),
    hurt: seq(12, 4, 24),
    defeat: seq(16, 4, 12),
    ...(boss ? { anticipate: seq(20, 4, 9), recover: seq(24, 4, 11) } : {}),
  });
}
export const rivals: Record<number, Sheet> = Object.fromEntries(
  Object.entries(rivalNames).map(([id, name]) => [id, rival(name, false)]),
);
export const chiefs = bossNames.map((name) => rival(name, true));

const cadence: Record<number, number> = {
  6: 10,
  7: 12,
  8: 10,
  9: 18,
  10: 8,
  11: 11,
  12: 10,
  13: 5,
  14: 15,
  15: 9,
  16: 13,
  17: 16,
  18: 8,
  19: 12,
  23: 10,
  24: 7,
};
for (const [id, fps] of Object.entries(cadence))
  rivals[Number(id)].clips.move.fps = fps;
for (const id of [7, 8, 9, 24]) rivals[id].anchor = [0.5, 0.5];
