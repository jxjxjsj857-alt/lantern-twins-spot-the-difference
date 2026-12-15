// Tiny synthesized sound kit — no audio files, everything is oscillators.
// A soft pentatonic pluck climbs with your streak; a dull thud marks a wrong click.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (muted || !ensureContext()) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, ctx.currentTime + at);
  amp.gain.linearRampToValueAtTime(gain, ctx.currentTime + at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function playFound(streak) {
  const base = PENTA[Math.min(streak, PENTA.length - 1)];
  tone(base, 0, 0.35, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
  tone(base * 2, 0.14, 0.5, 'sine', 0.09);
}

export function playMiss() {
  tone(150, 0, 0.22, 'square', 0.07);
  tone(110, 0.05, 0.28, 'sine', 0.16);
}

export function playHint() {
  tone(1567.98, 0, 0.3, 'sine', 0.1);
  tone(2093.0, 0.1, 0.42, 'sine', 0.08);
}

export function playLevelClear() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.55, 'triangle', 0.16));
}

export function playGameOver() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.18, 0.6, 'triangle', 0.15));
}

export function playTick() {
  tone(987.77, 0, 0.08, 'sine', 0.06);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
