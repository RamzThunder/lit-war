import { RATE, piecesOf, render } from './render.js';
import { READY } from './cues.js';
// Plays the cues on a student's device. The switch in the menu is remembered there, and holds for the exercise in its
// frame as well.
const KEY = 'lit-war:sound', VOLUME = .8, AGAIN = 40;   // AGAIN: ms in which the same cue is one and the same.
const memory = { get: () => { try { return localStorage.getItem(KEY); } catch { return null; } }, set: value => { try { localStorage.setItem(KEY, value); } catch { /* private mode */ } } };

export function createPlayer() {
  const made = new Map(), last = new Map();
  let ctx = null, out = null, off = memory.get() === 'off';
  const isOn = () => (memory.get() ?? (off ? 'off' : 'on')) !== 'off';
  const bufferOf = (name, detail) => {
    const key = JSON.stringify([name, detail]);
    if (!made.has(key)) { const samples = render(name, detail), buffer = ctx.createBuffer(1, samples.length, RATE); buffer.copyToChannel(samples, 0); made.set(key, buffer); }
    return made.get(key);
  };
  // Piece by piece, whenever the page has nothing better to do.
  const idle = globalThis.requestIdleCallback ?? (act => setTimeout(act, 60));
  function work([first, ...rest]) { if (first) idle(() => { first(); work(rest); }); }
  // A browser keeps a page silent until somebody touches it.
  function wake() {
    if (!isOn()) return;
    if (!ctx) {
      if (!globalThis.AudioContext) return;
      ctx = new AudioContext({ latencyHint: 'interactive' });
      out = new GainNode(ctx, { gain: VOLUME }); out.connect(ctx.destination);
      work(READY.flatMap(cue => [...piecesOf(...cue), () => bufferOf(...cue)]));
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  for (const type of ['pointerdown', 'pointerup', 'keydown']) addEventListener(type, wake, { capture: true });

  return {
    isOn,
    turn(on) { off = !on; memory.set(on ? 'on' : 'off'); if (on) wake(); else ctx?.suspend().catch(() => {}); },
    // `after`: seconds from now. `vary`: how much higher or lower it may come out, so that no two are quite the same.
    play(name, detail = {}, { after = 0, vary = 0 } = {}) {
      if (!ctx || ctx.state === 'closed' || !isOn() || document.hidden) return;
      const now = performance.now();
      if (now - (last.get(name) ?? -Infinity) < AGAIN) return;
      last.set(name, now);
      const source = new AudioBufferSourceNode(ctx, { buffer: bufferOf(name, detail), playbackRate: 1 + (Math.random() * 2 - 1) * vary });
      source.connect(out); source.start(ctx.currentTime + after);
    },
  };
}
