// Tiny synthesized WebAudio sounds: no files, no network.
let ctx = null;
export function beep(freq = 660, dur = 0.12, type = 'sine', gain = 0.05) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch (e) { /* audio is optional */ }
}
export const sfx = {
  pickup: () => { beep(880, .1); setTimeout(() => beep(1320, .14), 70); },
  quest: () => { [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, .16), i * 90)); },
  cart: () => beep(220, .18, 'triangle', .06),
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .25), i * 130)); },
};
