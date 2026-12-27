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
  phases: [["hs","ch","rcj"],["jh","hj","jdc"],["ch","fc","cdh"],["fh","hr","dfj"],["js","jj","hcj"],["ch","hr","cfd"],["hs","ch","jcr"],["fj","jd","fch"]][i],
}));
