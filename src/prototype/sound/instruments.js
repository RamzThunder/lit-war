import { KIT, band, fill, filter, hz, mix, random, shaped } from '../../tv/kit.js';
// What the students' devices play on. Their speakers are small and give next to nothing below 300 Hz, so whatever
// strikes here does it with its middle: a drum is driven until it has overtones, and metal does the rest.
const TAU = 2 * Math.PI;
// Partials [ratio, gain, decay per second] on one note.
const partials = (f, list, seconds, rate) => fill(seconds, rate, t => list.reduce((sum, [ratio, gain, decay]) => sum + gain * Math.sin(TAU * f * ratio * t) * Math.exp(-decay * t), 0) * Math.min(1, t / .0012) * Math.min(1, (seconds - t) / .02));

export const INSTRUMENTS = {
  ...KIT,
  // A blow. `f` is where it comes to rest.
  thump: (f, rate) => fill(.3, rate, t => Math.tanh(2.6 * Math.sin(TAU * (f * t + f * 2.4 * (1 - Math.exp(-48 * t)) / 48)) * Math.exp(-6 * t)) * Math.exp(-9 * t) * Math.min(1, t / .001) * Math.min(1, (.3 - t) / .03)),
  // Its skin: two slaps so close together that they are heard as one.
  smack(_, rate) {
    const slap = shaped(band(.09, 420, 4600, rate, 21), rate, t => Math.exp(-52 * t)), late = new Float32Array(slap.length), by = Math.round(.011 * rate);
    late.set(slap.subarray(0, slap.length - by), by);
    return mix(slap.length, [slap, .8], [late, .6]);
  },
  // Current: a rough hum that keeps breaking off.
  zap(seconds, rate) {
    const next = random(22), gap = Math.round(rate / 34);
    let open = 1;
    const x = fill(seconds, rate, (t, i) => { if (i % gap === 0) open = next() > .22 ? .55 + next() * .45 : .12; const saw = (t * 124 % 1) * 2 - 1, high = (t * 1187 % 1) * 2 - 1; return Math.tanh(3 * saw * (1 + .8 * high)) * open; });
    filter(filter(x, 'high', 420, rate), 'low', 5200, rate);
    return shaped(x, rate, t => Math.min(1, t / .002) * (1 - t / seconds) ** 1.4);
  },
  // Something passes: a narrow band of air that climbs and falls away.
  whoosh(seconds, rate) {
    const next = random(23);
    let low = 0, middle = 0;
    return fill(seconds, rate, t => {
      const way = t / seconds, centre = 380 + 2700 * Math.sin(Math.PI * Math.min(1, way * 1.15)) ** 2, f = 2 * Math.sin(Math.PI * centre / rate);
      low += f * middle; middle += f * ((next() * 2 - 1) - low - .55 * middle);
      return middle * Math.sin(Math.PI * way ** 1.5) ** 1.5;
    });
  },
  // Steel on steel; the lower, the heavier.
  clank: (f, rate) => { const x = partials(f, [[1, .8, 13], [1.51, .55, 17], [2.24, .6, 22], [2.87, .4, 27], [4.13, .34, 36], [5.4, .22, 48]], .42, rate); return mix(x.length, [x, .5], [shaped(band(.03, 900, 6000, rate, 24), rate, t => Math.exp(-140 * t)), .7]); },
  // A gate of iron, as heavy as a door: it hardly rings above its middle, and for a long time. Driven, so that a small
  // speaker has something of its weight as well.
  slab(f, rate) {
    const d = 1.1, ring = partials(f, [[1, 1, 5], [1.34, .8, 5.5], [1.83, .8, 6], [2.47, .6, 7], [3.21, .5, 9], [4.4, .3, 13], [6.1, .16, 20]], d, rate).map(v => Math.tanh(1.5 * v));
    const drop = fill(d, rate, t => Math.tanh(3 * Math.sin(TAU * (46 * t + 120 * (1 - Math.exp(-30 * t)) / 30)) * Math.exp(-5 * t)) * Math.exp(-5.5 * t) * Math.min(1, t / .002) * Math.min(1, (d - t) / .05));
    return mix(ring.length, [ring, .6], [drop, .7], [shaped(band(.26, 130, 1500, rate, 29), rate, t => Math.exp(-19 * t)), 1]);
  },
  // Something heavy dragged along the floor, up to where it stops.
  drag(seconds, rate) {
    const next = random(30);
    let grip = 1, step = 0;
    const x = band(seconds, 110, 900, rate, 31).map((v, i) => { if (i >= step) { grip = .35 + next() * .65; step = i + rate * (.012 + next() * .016); } return v * grip; });
    return shaped(x, rate, t => Math.min(1, t / .05) * (.45 + .55 * t / seconds) * Math.min(1, (seconds - t) / .008));
  },
  // A small key.
  tick: (f, rate) => { const x = partials(f, [[1, 1, 120], [2.7, .35, 190]], .06, rate); return mix(x.length, [x, .8], [shaped(band(.012, 1200, 7000, rate, 25), rate, t => Math.exp(-420 * t)), .4]); },
  bell: (note, rate) => partials(hz(note), [[1, .8, 6.5], [2, .3, 9], [3.01, .14, 15], [5.2, .06, 30]], .75, rate),
  // A signal horn, soft at the edges.
  horn: (note, rate) => { const x = fill(.24, rate, t => { let sum = 0; for (let k = 1; k < 9; k++) sum += Math.sin(TAU * hz(note) * k * t) / k; return sum * Math.min(1, t / .008) * Math.min(1, (.24 - t) / .07); }); return filter(x, 'low', 2600, rate).map(v => v * .7); },
  // Splinters of a screen.
  glass(seconds, rate) {
    const next = random(26), out = new Float32Array(Math.round(seconds * rate));
    for (let i = 0; i < 22; i++) {
      const from = Math.round((next() ** 1.7) * seconds * .7 * rate), f = 1900 + next() * 4600, gain = .25 + next() * .5, decay = 26 + next() * 40;
      for (let n = from; n < out.length; n++) { const t = (n - from) / rate; out[n] += gain * Math.sin(TAU * f * t) * Math.exp(-decay * t); }
    }
    return shaped(out, rate, t => Math.min(1, (seconds - t) / .04));
  },
  // An open radio line.
  static(seconds, rate) { const x = band(seconds, 1000, 3400, rate, 27), next = random(28); let level = 1; return x.map((v, i) => { if (i % 480 === 0) level = .45 + next() * .55; const t = i / rate; return v * level * Math.min(1, t / .004) * Math.min(1, (seconds - t) / .03); }); },
};
