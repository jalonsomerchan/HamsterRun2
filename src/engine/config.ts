export const step = 1 / 120,
  gravity = 1500,
  impulse = 600;
export const difficulties = [
  { speed: 205, hit: 13, lives: 5, rate: 0.7 },
  { speed: 245, hit: 17, lives: 3, rate: 1 },
  { speed: 295, hit: 21, lives: 2, rate: 1.35 },
];
export const modes = [
  "Aventura",
  "Infinito",
  "Contrarreloj",
  "Paseo tranquilo",
  "Desafío",
  "Plaga",
];

// El tiempo restante solo se utiliza para interpolar el dibujo.
export function advance(
  acc: number,
  seconds: number,
  speed: number,
  tick: () => void,
) {
  acc += Math.min(0.08, seconds) * speed;
  while (acc + 1e-12 >= step) {
    tick();
    acc -= step;
  }
  return Math.max(0, acc);
}
