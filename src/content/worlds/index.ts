export const worlds = [
  ["Jardín", 7, "#84ce32", "#994925", "fence", "6 10 11"],
  ["Bosque", 7, "#53b752", "#693b26", "log", "6 7 9 10 12"],
  ["Alcantarillas", 7, "#62d9b4", "#275667", "pipe", "7 13 16 17"],
  ["Cocina gigante", 7, "#ffb658", "#b75637", "toast", "8 14 17"],
  ["Montaña nevada", 8, "#eefaff", "#458cca", "ice", "12 18 7"],
  ["Fábrica de juguetes", 8, "#ffd437", "#b33453", "gear", "19 15"],
  ["Playa", 8, "#fff291", "#cf7739", "shell", "18 23 11"],
  ["Castillo encantado", 8, "#b68ef7", "#543875", "gate", "24 16 8 9"],
].map(([name, count, top, base, prop, ids], i) => ({
  name: String(name),
  count: +count,
  top: String(top),
  base: String(base),
  prop: String(prop),
  enemies: String(ids).split(" ").map(Number),
  id: i,
  obstacle: i < 8 ? 57 + i : 57,
}));
export const levelCount = worlds.reduce((sum, w) => sum + w.count, 0);
