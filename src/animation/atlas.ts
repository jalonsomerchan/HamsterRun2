import available from "./available.json";
const installed = new Set<string>(available);
import { Assets, Rectangle, Texture } from "pixi.js";
import type { Game } from "../engine/sim";
import { worlds } from "../content/worlds";
import { heroes, chiefs, rivals, type Sheet } from "./catalog";
import { Animator } from "./player";
const cache = new Map<Sheet, Promise<Texture[]>>();
function textures(spec: Sheet) {
  let promise = cache.get(spec);
  if (!promise) {
    promise = Assets.load<Texture>(import.meta.env.BASE_URL + spec.path).then(
      (texture) => {
        const { cell, columns } = spec;
        if (texture.width !== columns * cell || texture.height % cell)
          throw Error("Cuadrícula incorrecta " + spec.path);
        return Array.from(
          { length: (columns * texture.height) / cell },
          (_, i) =>
            new Texture({
              source: texture.source,
              frame: new Rectangle(
                (i % columns) * cell,
                Math.floor(i / columns) * cell,
                cell,
                cell,
              ),
            }),
        );
      },
    );
    cache.set(spec, promise);
    promise.catch(() => cache.delete(spec));
  }
  return promise;
}
export async function preload(g: Game) {
  const stage = new Map<Sheet, Texture[]>();
  const sheets = new Set([heroes[g.hero]]);
  if (g.mode && g.mode !== 3)
    for (const id of worlds[g.l.world].enemies) sheets.add(rivals[id]);
  for (const a of g.l.items) {
    if (a.k === "enemy") sheets.add(rivals[a.id]);
    if (a.k === "boss") sheets.add(chiefs[g.l.world]);
  }
  await Promise.all(
    [...sheets].map(async (spec) => {
      if (!spec || !installed.has(spec.path)) return;
      try {
        stage.set(spec, await textures(spec));
      } catch (e) {
        console.warn("Atlas clásico activo", spec.path, e);
      }
    }),
  );
  const tracks = new WeakMap<object, Animator>();
  return (actor: object, spec: Sheet, state: string, dt: number, rate = 1) => {
    const frames = stage.get(spec);
    if (!frames) return;
    let track = tracks.get(actor);
    if (!track) {
      track = new Animator(spec);
      tracks.set(actor, track);
    }
    const frame = track.advance(state, dt, rate);
    return frames[frame];
  };
}
