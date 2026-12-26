// Instruments of the TV's sound effects, the same recipes as the films (scripts/films/soundkit.py):
// tuned percussion, plucks, relays and air instead of beeps. Pure number crunching: every
// function returns mono samples, so Node can render and measure them. The students' own
// devices play more of the kind (src/prototype/sound/instruments.js).
const TAU = 2 * Math.PI;
export const hz = note => 440 * 2 ** ((note - 69) / 12);

// Repeatable noise, so a cue sounds the same every time.
export const random = seed => () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const fill = (seconds, rate, at) => Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) => at(i / rate, i));
// Second-order low-pass or high-pass, in place.
export function filter(x, type, cutoff, rate) {
  const w = TAU * cutoff / rate, cos = Math.cos(w), alpha = Math.sin(w) / Math.SQRT2, sign = type === 'low' ? 1 : -1;
  const a0 = 1 + alpha, b1 = sign * (1 - sign * cos) / a0, b0 = Math.abs(b1) / 2, a1 = -2 * cos / a0, a2 = (1 - alpha) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}
// Noise between two frequencies, about 9 dB down at both ends, at full scale.
export function band(seconds, low, high, rate, seed) {
  const next = random(seed), x = fill(seconds, rate, () => next() * 2 - 1);
  filter(filter(x, 'high', low * 1.59, rate), 'low', high / 1.59, rate);
  const peak = x.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
  return x.map(v => v / peak);
}
export const mix = (length, ...parts) => {
  const out = new Float32Array(length);
  for (const [x, gain] of parts) for (let i = 0; i < x.length && i < length; i++) out[i] += x[i] * gain;
  return out;
};
export const shaped = (x, rate, envelope) => x.map((v, i) => v * envelope(i / rate));

// Each instrument takes its one argument (a MIDI note, or a length in seconds) and the rate.
export const KIT = {
  drum(note, rate) {
    const f = hz(note), d = .42;
    const body = fill(d, rate, t => Math.sin(TAU * (f * t + f * 1.5 * (1 - Math.exp(-42 * t)) / 42)) * Math.exp(-5.2 * t / d) * Math.min(1, t / .0015) * Math.min(1, (d - t) / .03));
    return mix(body.length, [body, 1], [shaped(band(.03, 500, 3200, rate, 11), rate, t => Math.exp(-150 * t)), .25]);
  },
  boom(note, rate) {
    const f = hz(note), d = 2.4;
    const body = fill(d, rate, t => (.5 * Math.sin(TAU * (f * t + f * 1.2 * (1 - Math.exp(-30 * t)) / 30)) * Math.exp(-2.2 * t)
      + .5 * Math.sin(TAU * (2 * f * t + f * 2.4 * (1 - Math.exp(-34 * t)) / 34)) * Math.exp(-3.4 * t)
      + .26 * Math.sin(TAU * 4 * f * t) * Math.exp(-5.5 * t)) * Math.min(1, t / .002) * Math.min(1, (d - t) / .3));
    return mix(body.length, [body, 1], [shaped(band(.6, 200, 1500, rate, 12), rate, t => Math.exp(-8 * t)), .6], [shaped(band(1.6, 2200, 8000, rate, 13), rate, t => Math.exp(-3.4 * t)), .13]);
  },
  pluck(note, rate) {
    const f = hz(note), d = 1.1;
    return fill(d, rate, t => (Math.sin(TAU * f * t) - .11 * Math.sin(3 * TAU * f * t) + .16 * Math.sin(2 * TAU * f * t) * Math.exp(-7 * t)) * Math.exp(-4.6 * t) * Math.min(1, t / .003) * Math.min(1, (d - t) / .05));
  },
  relay: (_, rate) => shaped(band(.045, 700, 2800, rate, 14), rate, t => Math.exp(-95 * t)),
  shaker: (_, rate) => shaped(band(.05, 3800, 9000, rate, 15), rate, t => Math.exp(-75 * t) * Math.min(1, t / .002)),
  // An electric crackle: noise held in short steps, with gaps.
  crackle(seconds, rate) {
    const next = random(16), step = Math.round(rate / 1412), gap = Math.round(rate / 126);
    let held = 0, open = 1;
    const x = fill(seconds, rate, (_, i) => { if (i % step === 0) held = next() * 2 - 1; if (i % gap === 0) open = next() > .3 ? 1 : 0; return held * open; });
    filter(filter(x, 'high', 260, rate), 'low', 4200, rate);
    return shaped(x, rate, t => Math.min(1, t / .001) * Math.min(1, (seconds - t) / .01) * Math.exp(-2.2 * t / seconds));
  },
  // Air that rises into the moment it leads to.
  swell: (seconds, rate) => shaped(band(seconds, 700, 6500, rate, 17), rate, t => (t / seconds) ** 3.4 * Math.min(1, (seconds - t) / .012)),
};
// The room around the effects: 1.15 s of filtered noise with unit energy, one seed per ear.
export function room(rate, seed) {
  const next = random(seed), d = 1.15;
  const x = fill(d, rate, t => (t < .011 ? 0 : (next() * 2 - 1) * Math.exp(-5.4 * t)));
  filter(filter(x, 'high', 240, rate), 'low', 4600, rate);
  const energy = Math.sqrt(x.reduce((sum, v) => sum + v * v, 0));
  return x.map(v => v / energy);
}
