// Procedural sound with the Web Audio API: no audio files. A low drone and wind run in the
// background; one-shot effects mark the big moments. Browsers only allow sound after a user
// gesture, so start() is called from the first click, and the mute choice is remembered.

const KEY = 'anniyan.sound';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let enabled = localStorage.getItem(KEY) !== 'off';
const listeners = new Set<(on: boolean) => void>();

export const isSoundOn = (): boolean => enabled;
export const onSoundChange = (fn: (on: boolean) => void): void => void listeners.add(fn);

function noise(): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const len = ctx!.sampleRate * 3;
  noiseBuffer = ctx!.createBuffer(1, len, ctx!.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    // brown-ish noise: deeper than white noise, closer to wind
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return noiseBuffer;
}

function ambience(): void {
  const c = ctx!;
  // drone: two detuned saws through a slow-moving low-pass, plus a sub
  const droneGain = c.createGain();
  droneGain.gain.value = 0.05;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 220;
  lp.Q.value = 6;
  for (const f of [55, 55.35, 82.4]) {
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.connect(lp);
    o.start();
  }
  const sweep = c.createOscillator();
  const sweepAmt = c.createGain();
  sweep.frequency.value = 0.05;
  sweepAmt.gain.value = 120;
  sweep.connect(sweepAmt).connect(lp.frequency);
  sweep.start();
  lp.connect(droneGain).connect(master!);

  const sub = c.createOscillator();
  const subGain = c.createGain();
  sub.frequency.value = 36.7;
  subGain.gain.value = 0.08;
  sub.connect(subGain).connect(master!);
  sub.start();

  // wind: looping noise through a wandering band-pass
  const wind = c.createBufferSource();
  wind.buffer = noise();
  wind.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 500;
  bp.Q.value = 0.8;
  const windGain = c.createGain();
  windGain.gain.value = 0.12;
  const gust = c.createOscillator();
  const gustAmt = c.createGain();
  gust.frequency.value = 0.09;
  gustAmt.gain.value = 0.08;
  gust.connect(gustAmt).connect(windGain.gain);
  const bpLfo = c.createOscillator();
  const bpAmt = c.createGain();
  bpLfo.frequency.value = 0.13;
  bpAmt.gain.value = 300;
  bpLfo.connect(bpAmt).connect(bp.frequency);
  wind.connect(bp).connect(windGain).connect(master!);
  wind.start();
  gust.start();
  bpLfo.start();
}

/** Call from a user gesture. Safe to call more than once. */
export function startAudio(): void {
  if (ctx) {
    void ctx.resume();
    return;
  }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = enabled ? 0.9 : 0;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);
  ambience();
}

export function setSound(on: boolean): void {
  enabled = on;
  localStorage.setItem(KEY, on ? 'on' : 'off');
  if (ctx && master) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.15);
  listeners.forEach((fn) => fn(on));
}

function live(): AudioContext | null {
  return ctx && master && enabled ? ctx : null;
}

/** Deep hit: a falling sine and a burst of filtered noise. */
export function impact(strength = 1): void {
  const c = live();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(28, t + 1.4);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.9 * strength, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + 2);

  const n = c.createBufferSource();
  n.buffer = noise();
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2400, t);
  lp.frequency.exponentialRampToValueAtTime(80, t + 1.2);
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.7 * strength, t);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  n.connect(lp).connect(ng).connect(master!);
  n.start(t);
  n.stop(t + 1.5);
}

/** Rushing air, rising then falling. */
export function whoosh(duration = 1.2): void {
  const c = live();
  if (!c) return;
  const t = c.currentTime;
  const n = c.createBufferSource();
  n.buffer = noise();
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(180, t);
  bp.frequency.exponentialRampToValueAtTime(2200, t + duration * 0.6);
  bp.frequency.exponentialRampToValueAtTime(300, t + duration);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.8, t + duration * 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  n.connect(bp).connect(g).connect(master!);
  n.start(t);
  n.stop(t + duration + 0.1);
}

/** A temple bell for the verdict: inharmonic partials with long decay. */
export function bell(): void {
  const c = live();
  if (!c) return;
  const t = c.currentTime;
  for (const [ratio, amp, decay] of [[1, 0.35, 5], [2.01, 0.18, 3.5], [2.74, 0.14, 3], [4.07, 0.08, 2], [5.43, 0.05, 1.4]]) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = 98 * ratio;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(amp, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(master!);
    o.start(t);
    o.stop(t + decay + 0.1);
  }
}

/** A soft stone tick for typing and hovering. */
export function tick(pitch = 1): void {
  const c = live();
  if (!c) return;
  const t = c.currentTime;
  const n = c.createBufferSource();
  n.buffer = noise();
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1800 * pitch;
  bp.Q.value = 4;
  const g = c.createGain();
  g.gain.setValueAtTime(0.25, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  n.connect(bp).connect(g).connect(master!);
  n.start(t, Math.random() * 2);
  n.stop(t + 0.08);
}

/** Low thunder roll for lightning. */
export function thunder(): void {
  const c = live();
  if (!c) return;
  const t = c.currentTime;
  const n = c.createBufferSource();
  n.buffer = noise();
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 160;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(1.1, t + 0.08);
  g.gain.exponentialRampToValueAtTime(0.35, t + 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  n.connect(lp).connect(g).connect(master!);
  n.start(t);
  n.stop(t + 2.8);
}
