import { INSTRUMENTS } from './instruments.js';
import { filter } from '../../tv/kit.js';
import { CUES } from './cues.js';
// Makes one finished piece of sound out of a score, so that playing it costs a Chromebook nothing. Node can do it too.
export const RATE = 32000;      // The highest thing any instrument has to say is at 9 kHz.
const BLOW = .3, WINDOW = .05;  // How strong the loudest 50 ms of a blow are, as small speakers give it.
const TAIL = .22, ECHOES = [[.013, .26], [.021, .22], [.034, .17], [.055, .12], [.083, .085], [.127, .05], [.181, .028]];

// The loudest stretch of it without what a small speaker leaves out.
export function strength(x) {
  const heard = filter(x.slice(), 'high', 320, RATE), size = Math.round(WINDOW * RATE);
  let sum = 0, most = 0;
  for (let i = 0; i < heard.length; i++) { sum += heard[i] ** 2 - (i >= size ? heard[i - size] ** 2 : 0); most = Math.max(most, sum); }
  return Math.sqrt(most / size);
}
// The same few notes come back in most of the scores.
const played = new Map();
function note(instrument, value) {
  const key = `${instrument} ${value}`;
  if (!played.has(key)) played.set(key, INSTRUMENTS[instrument](value, RATE));
  return played.get(key);
}
// The same work in small pieces, for a page that has something else to do as well.
export const piecesOf = (name, detail = {}) => CUES[name].score(detail).map(([instrument, value]) => () => note(instrument, value));
export function render(name, detail = {}) {
  const { score, level } = CUES[name];
  const notes = score(detail).map(([instrument, value, at, gain]) => ({ samples: note(instrument, value), from: Math.round((instrument === 'swell' ? at - value : at) * RATE), gain }));
  const dry = new Float32Array(Math.max(...notes.map(note => note.from + note.samples.length)) + Math.round(TAIL * RATE));
  for (const { samples, from, gain } of notes) for (let i = 0; i < samples.length; i++) dry[from + i] += samples[i] * gain;
  // A room of steel and glass, small enough to stay out of the way.
  const wet = filter(dry.slice(), 'low', 3400, RATE), out = dry.slice();
  for (const [seconds, gain] of ECHOES) { const by = Math.round(seconds * RATE); for (let i = by; i < out.length; i++) out[i] += wet[i - by] * gain; }
  const gain = BLOW * 10 ** (level / 20) / strength(out);
  // Whatever still sticks out is rounded off.
  return out.map(v => Math.tanh(v * gain * 1.1) / 1.1);
}
