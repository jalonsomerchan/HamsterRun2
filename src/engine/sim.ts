import { cast } from "../content/characters";
import { enemies, motions } from "../content/enemies";
import { bosses } from "../content/bosses";
import { powers } from "../content/powerups";
import { generate, type Level, type Item } from "./levels";
import { step as dt, difficulties, gravity, impulse } from "./config";
export const skills: Record<
  string,
  { second?: number; slide?: string; glide?: number; range?: number }
> = {
  double: { second: 1 },
  high: {},
  boost: { slide: "fast" },
  roll: { slide: "roll" },
  glide: { glide: 2 },
  find: { range: 185 },
};
export function create(
  l: Level,
  hero = 0,
  diff = 1,
  mode = 0,
  seed = 1,
  checkpoint = 0,
) {
  const cfg = difficulties[diff],
    char = cast[hero],
    skill = skills[char.id];
  const s = {
    x: checkpoint,
    y: 0,
    prev: checkpoint,
    py: 0,
    v: 0,
    jumps: 0,
    hold: false,
    duck: 0,
    t: 0,
    cp: checkpoint,
    lives: cfg.lives,
    nuts: 0,
    stars: 0,
    points: 0,
    hurt: 0,
    gliding: 0,
    land: 0,
    wall: 0,
    finish: "",
    buff: {} as Record<string, number>,
    fx: (_x: number, _y: number, _sound: number) => {},
    onAttract: () => {},
    onDefeat: (_item: Item, _x: number, _y: number) => {},
    cool: 0,
  };
  const gone = new Set<Item>(),
    broken = new Map<Item, number>(),
    sectors = new Map<number, Item[]>();
  // Index interaction bounds once. A tick only visits the current 96-unit cell.
  const cells=new Map<number,Item[]>()
  function index(items: Item[]) {
    for (const a of items) {
      const i = Math.floor(a.x / 660);
      if (!sectors.has(i)) sectors.set(i, []);
      sectors.get(i)!.push(a);
      const reach=a.k==="boss"?224:a.k==="enemy"?125:a.k==="nut"||a.k==="secret"||a.k==="acorn"?186:46
      for(let j=Math.floor((a.x-reach)/96);j<=Math.floor((a.x+Math.max(a.w+24,reach))/96);j++){
        let group=cells.get(j)
        if(!group){group=[];cells.set(j,group)}
        group.push(a)
      }
    }
  }
  index(l.items.filter((a) => a.x >= checkpoint));
  if (!mode || mode === 4)
    index([{ x: l.length, y: 0, w: 1, k: "goal", id: 0 }]);
  function near(width = 450) {
    const out: Item[] = [];
    for (
      let i = Math.floor((s.x - 660) / 660);
      i <= Math.floor((s.x + width) / 660);
      i++
    )
      for (const a of sectors.get(i) || []) if (!gone.has(a)) out.push(a);
    return out;
  }
  function jump() {
    s.hold = true;
    if (s.jumps >= 2 + (s.buff.extra ? 1 : 0) && !s.wall) return;
    s.v = s.wall
      ? 820
      : impulse * char.jump * (s.jumps ? skill.second || 0.91 : 1);
    s.jumps++;
    s.duck = 0;
    s.wall = 0;
    s.fx(s.x, s.y, 440);
  }
  function down() {
    s.duck = 0.88;
    s.hold = false;
    s.v = -700;
    if (skill.slide && !s.cool) {
      s.buff[skill.slide] = 1.25;
      s.cool = 3;
    }
  }
  function pos(a: Item) {
    let x = a.x,
      y = a.y;
    if (a.k === "moving") y += 30 * Math.sin(s.t * 3);
    if (a.k === "tide") y += 9 * Math.sin(s.t * 3);
    if (a.k === "enemy" || a.k === "boss") {
      const e = enemies[a.id],
        m = e?.motion || bosses[l.world].phases[a.id][a.pass??0];
      const [dx, dy] = motions[m](s.t * cfg.rate * (e?.rate || 1) + a.x);
      x += dx;
      y += dy;
      if (a.k === "boss") {
        const approach = Math.min(1, Math.max(0, (a.x - s.x - 170) / 280));
        x -= approach * 95;
        y += approach * (32 + 24 * Math.sin(s.t * 6));
      }
    }
    return { x, y };
  }
  function hit(fall = false) {
    if (!fall && (s.hurt || s.buff.star || s.buff.roll)) return;
    if (!fall && s.buff.shield) {
      delete s.buff.shield;
      s.hurt = 1;
      return;
    }
    if (mode !== 3 && mode !== 2 && !--s.lives) s.finish = "Fin de la carrera";
    s.hurt = 1.6;
    s.fx(s.x, s.y, 120);
    if (fall) {
      s.prev = s.x = s.cp;
      s.py = s.y = s.v = s.jumps = 0;
      s.duck = 0;
    }
  }
  const empty:Item[]=[]
  function tick() {
    if (s.finish) return;
    s.t += dt;
    s.prev = s.x;
    s.py = s.y;
    for (const key of ["duck", "hurt", "land", "wall", "cool"] as const)
      s[key] = Math.max(0, s[key] - dt);
    for (const key in s.buff) if ((s.buff[key] -= dt) <= 0) delete s.buff[key];
    s.x += dt * cfg.speed * (s.buff.fast ? 1.32 : 1);
    s.v -= gravity * dt * (s.v > 0 && !s.hold ? 1.8 : 1);
    if (
      s.v < -80 &&
      s.hold &&
      s.gliding < (s.buff.glide ? 4 : skill.glide || 0)
    ) {
      s.v = -80;
      s.gliding += dt;
    }
    s.y += s.v * dt;
    let ground = 0;
    const nearby = cells.get(Math.floor(s.x/96))||empty;
    for (const a of nearby) {
      if(gone.has(a)) continue;
      const d = s.x - a.x;
      if (d < 0 || d > a.w) continue;
      if (a.k === "gap") ground = -500;
      if (a.k === "belt" || a.k === "ice" || a.k === "flow") s.x += dt * 45;
      if (a.k === "tide") ground = pos(a).y;
      if (a.k === "magic" && d < 5 && s.y === 0) {
        s.jumps = 1;
        s.v = 650;
        s.fx(s.x, s.y, 700);
      }
      if (a.k === "under" && (s.duck || s.py < 0))
        ground = -76 * Math.min(1, d / 70, (a.w - d) / 70);
      if (a.k === "slide") {
        ground = 60 * Math.min(d / 65, (a.w - d) / 225);
        s.duck = 0.2;
        s.x += dt * 60;
      }
      if (["ledge", "moving", "break"].includes(a.k)) {
        const y = pos(a).y;
        if (s.py >= y - 3 && s.y <= y + 2 && s.v <= 0) {
          ground = y;
          if (a.k === "break") {
            if (!broken.has(a)) broken.set(a, s.t);
            if (s.t - broken.get(a)! > 0.48) gone.add(a);
          }
        }
      }
    }
    if (
      s.py < -20 &&
      nearby.some(
        (a) => a.k === "gap" && s.x >= a.x + a.w && s.x < a.x + a.w + 8,
      )
    ) {
      hit(true);
      return;
    }
    if (s.y <= ground && s.v <= 0) {
      if (s.v < -160) {
        s.land = 0.12;
        s.fx(s.x, s.y, 0);
      }
      s.y = ground;
      s.v = s.jumps = s.gliding = 0;
    }
    if (s.y < -160) {
      hit(true);
      return;
    }
    for (const a of nearby) {
      if(gone.has(a)) continue;
      const { x, y } = pos(a),
        d = s.x - x,
        k = a.k;
      const range = s.buff.magnet ? 175 : skill.range || 38;
      if (["nut", "secret", "acorn"].includes(k) || powers[k]) {
        const distance = Math.hypot(d, s.y + 25 - y);
        if (distance > (powers[k] ? 42 : range)) continue;
        if (!powers[k] && distance > 38) s.onAttract();
        gone.add(a);
        s.fx(x, y, k === "acorn" ? 1050 : 800);
        if (powers[k]) s.buff[k] = powers[k][1];
        else {
          if (k === "acorn") s.stars=Math.min(3,s.stars+1);
          else s.nuts += k === "secret" ? 5 : 1;
          s.points += (k === "nut" ? 10 : 100) * (s.buff.multi ? 2 : 1);
        }
      }
      if (k === "check" && d >= 0 && s.cp < x) {
        s.cp = x;
        s.fx(x, 55, 600);
      }
      if (Math.abs(d) < 22) {
        if (k === "spring" && s.y < 20 && s.v <= 0) {
          s.v = 880;
          s.jumps = 1;
          s.fx(x, y, 550);
        }
        if (k === "vine" && s.hold && s.y > 25 && s.y < 155) {
          s.v = 665;
          s.jumps = 1;
        }
        if (k === "wall" && s.y > 15 && s.y < 145) {
          s.wall = 0.32;
          if (s.hold) {
            s.v = 736;
            s.jumps = 1;
          }
        }
      }
      if (k === "tunnel" && d > -12 && d < a.w + 12 && !s.duck && s.y < 104)
        hit();
      if (k === "block" && Math.abs(d) < cfg.hit + 12 && s.y < 38) hit();
      if (
        (k === "enemy" || k === "boss") &&
        Math.abs(d) < cfg.hit + a.w * 0.38
      ) {
        const h = a.w * 0.88;
        if (s.y > y + h || s.y + (s.duck ? 23 : 45) < y) continue;
        if (
          s.buff.star ||
          s.buff.roll ||
          (s.v < 0 && s.y >= y + h * 0.58 && !enemies[a.id]?.armor)
        ) {
          gone.add(a);
          s.onDefeat(a, x, y);
          s.points += 150 * (s.buff.multi ? 2 : 1);
          s.fx(x, y, 320);
          if (!s.buff.roll) s.v = 465;
        } else hit();
      }
    }
    if (mode === 2 && s.t >= 60) s.finish = "¡Tiempo!";
    if (mode && mode !== 4 && l.length - s.x < 2200) {
      const more = generate(
        seed + Math.floor(l.length),
        l.world,
        mode,
        (l.length - 320) / 660,
      );
      index(more.items);
      l.length = more.length;
      for(const i of cells.keys())if(i<(s.cp-1400)/96)cells.delete(i)
      for (const i of sectors.keys())
        if (i < (s.cp - 1400) / 660) {
          for (const a of sectors.get(i)!) {
            gone.delete(a);
            broken.delete(a);
          }
          sectors.delete(i);
        }
    }
    if (s.x >= l.length) s.finish = "¡Meta!";
  }
  return { s, tick, jump, down, near, pos, l, hero, mode };
}
export type Game = ReturnType<typeof create>;
