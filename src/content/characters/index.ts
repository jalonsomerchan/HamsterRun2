export const cast = [
  ["Rojo", "Salto doble reforzado", 0, 1, "double"],
  ["Azul", "Salta más alto", 0, 1.15, "high"],
  ["Turbo", "Impulso al deslizar", 20, 1, "boost"],
  ["Ardilla", "Mantén para planear", 40, 1, "glide"],
  ["Erizo", "Rueda contra enemigos", 60, 1, "roll"],
  ["Chispa", "Atrae tesoros ocultos", 100, 1, "find"],
].map(([name, label, cost, jump, id], sprite) => ({
  name: String(name),
  label: String(label),
  cost: +cost,
  jump: +jump,
  id: String(id),
  sprite,
  frame: sprite < 6 ? 33 + 4 * sprite : 73 + 4 * (sprite - 6),
}));
