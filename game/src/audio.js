// audio.js — original WebAudio feedback: a soft bell for quiet deeds, a low
// toll when the echo returns. No audio files, no network.
let ctx = null;
export function tone(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* audio is feedback only; silence is fine */ }
}
export const sfx = {
  move: () => tone(220, 0.05, 'triangle', 0.02),
  strike: () => tone(140, 0.15, 'square', 0.04),
  quiet: () => tone(880, 0.2, 'sine', 0.04),
  echo: () => { tone(110, 0.5, 'sine', 0.07); tone(165, 0.5, 'sine', 0.04); },
  pickup: () => tone(660, 0.12, 'sine', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3), i * 140)),
  lose: () => [330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35), i * 180)),
};
