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
  phases: ["hch", "jhj", "cfc", "fhf", "jjc", "chf", "hcj", "fjf"][i],
}));
