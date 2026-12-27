export const bosses = [
  "Escarabajo gigante",
  "Ardilla colosal",
  "Rata guardiana",
  "Batidora rebelde",
  "Muñeco gigante",
  "Robot de cuerda",
  "Cangrejo gigante",
  "Dragón de peluche",
].map((name, i) => ({
  name,
  sprite: i < 8 ? 65 + i : 65,
  phases: [
    ["hs", "ch", "rcj"],
    ["jh", "hj", "jdc"],
    ["ch", "fc", "cdh"],
    ["fh", "hr", "dfj"],
    ["js", "jj", "hcj"],
    ["ch", "hr", "cfd"],
    ["hs", "ch", "jcr"],
    ["fj", "jd", "fch"],
  ][i],
}));

// Cada letra marca una pasada del mismo rival. El vuelo rasante deja
// espacio para rodar, la embestida obliga a saltar y el rebote a encadenar.
export function attack(world: number, phase: number, pass = 0) {
  const motion = bosses[world].phases[phase][pass];
  return {
    motion,
    low: motion === "f" || motion === "d",
    leap: motion === "j",
  };
}
