import type { Sheet } from "./catalog";
import type { Game } from "../engine/sim";

export class Animator {
  sheet: Sheet;
  state = "";
  elapsed = 0;
  constructor(sheet: Sheet) {
    this.sheet = sheet;
  }
  advance(state: string, dt: number, rate = 1) {
    const clip = this.sheet.clips[state];
    if (this.state !== state) {
      this.state = state;
      this.elapsed = 0;
    } else this.elapsed += dt * rate;
    const offset = Math.floor(this.elapsed * clip.fps + 1e-6);
    return clip.frames[
      clip.loop
        ? offset % clip.frames.length
        : Math.min(offset, clip.frames.length - 1)
    ];
  }
}

export function heroState(s: Game["s"], findUntil = 0) {
  if (s.finish) return s.lives === 0 ? "defeat" : "victory";
  if (s.hurt > 1.3) return "hurt";
  if (s.buff.roll) return "roll";
  if (s.buff.fast && s.duck) return "fast";
  if (s.duck) return "slide";
  if (s.v > 0) return s.jumps > 1 ? "double" : "jump";
  if (s.v < 0) return s.gliding && s.hold && s.v === -80 ? "glide" : "fall";
  if (s.land) return "land";
  if (s.t < findUntil) return "find";
  if (s.buff.fast) return "fast";
  return s.x === s.prev ? "idle" : "run";
}
export function approach(distance: number, boss: boolean) {
  if (distance < -48) return boss ? "recover" : "move";
  if (distance < 85) return "attack";
  if (boss && distance < 245) return "anticipate";
  return distance < 480 ? "move" : "idle";
}
