let ctx: AudioContext | undefined, track: HTMLAudioElement;
export function music(on: boolean) {
  ctx ??= new AudioContext();
  void ctx.resume();
  track ??= new Audio(import.meta.env.BASE_URL + "music.mp3");
  track.volume = 0.28;
  track.loop = true;
  if (on) void track.play().catch(() => {});
  else track.pause();
}
export function beep(freq: number) {
  if (!ctx || !freq) return;
  const a = ctx.createOscillator(),
    v = ctx.createGain(),
    t = ctx.currentTime;
  a.connect(v);
  v.connect(ctx.destination);
  a.frequency.value = freq;
  a.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 0.09);
  v.gain.value = 0.065;
  v.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
  a.start();
  a.stop(t + 0.14);
}
