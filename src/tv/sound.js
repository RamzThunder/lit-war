import { CUES, PULSES } from './cues.js';
import { KIT, room } from './kit.js';
import { LISTS, SCENES, TRACKS, beatAt, noteAt, timeAt } from './music.js';
import { DEFAULT_SOUND } from '../teacher/room.js';
// The classroom TV's sound: music, and effects that land on its beat. Everything is timed on the
// audio clock. This file only plays; soundtrack.js decides what and when.
const LOUDNESS = -22;    // LUFS of the music at level 1 and the default volume (the films are at -18)
const EFFECTS = .5;      // brings the scores in cues.js down to sit just above that music
const EDGE = .012;       // s; a downbeat is let in a little before its mark
const AHEAD = .6;        // s; how far ahead pulses are placed, longer than two ticks
const LOAD_AHEAD = 20;   // s before a track ends, to get the next one ready
const RETRY = 8;         // s until a download that failed is tried again
const KEEP = 2;          // decoded tracks to hold on to: each takes 50 to 80 MB
const TUNED = new Set(['drum', 'boom', 'pluck']);
// A slider at its default is the level this was mixed for; 100 is 6 dB louder.
const volume = value => (value / DEFAULT_SOUND.music) ** 2;

export function createSound({ onState = () => {} } = {}) {
  const ctx = new AudioContext({ latencyHint: 'balanced' });
  const gain = value => new GainNode(ctx, { gain: value });
  const wire = (...nodes) => { nodes.reduce((from, to) => from.connect(to)); return nodes[0]; };
  const glide = (param, value, seconds = .05) => param.setTargetAtTime(value, ctx.currentTime, seconds);
  const running = () => ctx.state === 'running';

  // The limiter only catches a pile-up. Its node adds 1.7 dB of its own, taken back right after.
  const master = gain(1);
  const limiter = wire(new DynamicsCompressorNode(ctx, { threshold: -3, knee: 0, ratio: 20, attack: .002, release: .15 }), gain(.82), master, ctx.destination);
  const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: SCENES.lobby.cutoff, Q: -3 });
  const level = gain(0), duck = gain(1), musicVolume = gain(1), effectVolume = gain(EFFECTS);
  wire(tone, level, duck, musicVolume, limiter);
  const effectBus = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 7600, Q: -3 });
  wire(effectBus, effectVolume, limiter);
  const echo = new AudioBuffer({ length: Math.round(1.15 * ctx.sampleRate), numberOfChannels: 2, sampleRate: ctx.sampleRate });
  for (const ear of [0, 1]) echo.copyToChannel(room(ctx.sampleRate, 51 + ear), ear);
  wire(effectBus, new ConvolverNode(ctx, { buffer: echo, disableNormalization: true }), gain(.32), effectVolume);

  // ---- files: kept as downloaded, decoded when needed -------------------------------------
  const files = new Map(), decoded = new Map();
  const remember = (map, key, make) => {
    if (!map.has(key)) map.set(key, make().catch(error => { map.delete(key); throw error; }));
    return map.get(key);
  };
  const download = key => remember(files, key, async () => {
    const response = await fetch(TRACKS[key].url);
    if (!response.ok) throw new Error(`${key}: ${response.status}`);
    return response.arrayBuffer();
  });
  function decode(key) {
    const ready = remember(decoded, key, async () => ctx.decodeAudioData((await download(key)).slice(0)));
    decoded.delete(key); decoded.set(key, ready);  // most recently used last
    for (const old of [...decoded.keys()].slice(0, -KEEP)) decoded.delete(old);
    return ready;
  }

  // ---- music: `deck` plays or is about to, `previous` is the one it takes over from ----------
  let list = 'lobby', scene = 'silent', deck = null, previous = null, entering = null, retryAt = 0, last = TRACKS.steps;
  const places = {};  // list → where it goes on
  const placeOf = name => places[name] ?? { entry: 0, bar: LISTS[name][0][1] };
  const following = d => { const entry = (d.entry + 1) % LISTS[d.list].length; return { entry, bar: LISTS[d.list][entry][1] }; };
  const load = (name, place) => decode(LISTS[name][place.entry][0]);
  const audible = () => Boolean(SCENES[scene]);

  function begin(name, { entry, bar }, buffer, at) {
    const [key, , stop] = LISTS[name][entry], track = TRACKS[key];
    const source = new AudioBufferSourceNode(ctx, { buffer }), fader = gain(0);
    wire(source, fader, tone);
    const from = timeAt(track, bar * 4), start = Math.max(at - EDGE, ctx.currentTime), full = 10 ** ((LOUDNESS - track.lufs) / 20);
    source.start(start, Math.max(0, from - (at - start)));
    fader.gain.setValueAtTime(0, start); fader.gain.linearRampToValueAtTime(full, Math.max(at, start + .005));
    if (deck && deck.at < at) previous = deck;
    const zero = at - from, bars = stop ?? track.bars;  // `zero`: when the start of the file would have played
    deck = { list: name, entry, track, bars, source, fader, full, at, zero, until: zero + timeAt(track, bars * 4), stopAt: Infinity, beat: -Infinity, followed: false };
    // The file goes on after its stop bar, under the music that follows, unless it is ended there.
    if (stop) { fader.gain.setValueAtTime(full, deck.until); fader.gain.linearRampToValueAtTime(0, deck.until + .12); source.stop(deck.until + .14); }
    last = track;
  }
  // Fades a track out and remembers the next four-bar line, where the song takes a breath.
  function fadeOut(d, at, seconds) {
    if (!d || d.stopAt <= at || d.until <= at) return;
    d.stopAt = at;
    if (at <= d.at) { d.source.stop(); return; }
    d.fader.gain.cancelScheduledValues(at); d.fader.gain.setValueAtTime(d.full, at); d.fader.gain.linearRampToValueAtTime(0, at + seconds);
    d.source.stop(at + seconds + .02);
    const bar = Math.ceil(beatAt(d.track, at - d.zero) / 16 - .05) * 4;
    places[d.list] = bar < d.bars ? { entry: d.entry, bar } : following(d);
  }
  function hush(seconds) {
    entering = null;
    for (const d of [previous, deck]) fadeOut(d, ctx.currentTime, seconds);
    previous = deck = null;
  }
  // Brings in the list that should be playing: on a bar line of the music it replaces, or as
  // soon as its cue allows when nothing plays.
  async function enter({ cue = null, detail } = {}) {
    const mine = entering = {}, name = list, place = placeOf(name);
    const buffer = await load(name, place).catch(() => null);
    if (entering !== mine) return;  // silence, or another change, came first
    entering = null;
    if (!buffer) { retryAt = ctx.currentTime + RETRY; if (cue) play(cue, detail); return; }
    const lead = Math.max(.1, cue ? needs(CUES[cue], TRACKS[LISTS[name][place.entry][0]]) : 0);
    const at = deck ? grid(4, lead) : ctx.currentTime + lead;
    for (const d of [previous, deck]) fadeOut(d, at, .12);
    begin(name, place, buffer, at);
    if (cue) play(cue, detail, at);
  }
  // At the end of a track the next one of its list comes in exactly on the bar line.
  async function follow(from) {
    from.followed = true;
    const place = following(from), buffer = await load(from.list, place).catch(() => null);
    if (buffer && deck === from && from.stopAt === Infinity && from.until > ctx.currentTime) begin(from.list, place, buffer, from.until);
    else if (deck === from) places[from.list] = place;  // not in time: tick() starts it later
  }

  // ---- beats and effects ------------------------------------------------------------------
  const deckAt = time => (deck && time >= deck.at ? deck : previous && time < Math.min(previous.stopAt, previous.until) ? previous : null);
  const beatOf = track => timeAt(track, 5) - timeAt(track, 4);
  const needs = ({ swell = 0, pickup = 0 }, track = last) => Math.max(swell, pickup * beatOf(track) + .02);
  function grid(step, lead = 0) {
    const from = ctx.currentTime + Math.max(lead, .02), d = deckAt(from);
    if (!d || !step) return from;
    return d.zero + timeAt(d.track, Math.ceil(beatAt(d.track, from - d.zero) / step - 1e-6) * step);
  }
  const later = (at, beats) => { const d = deckAt(at); return d ? d.zero + timeAt(d.track, beatAt(d.track, at - d.zero) + beats) : at + beats * beatOf(last); };
  const samples = new Map();
  function sample([instrument, value], track) {
    const argument = TUNED.has(instrument) ? noteAt(track, value) : value, key = `${instrument} ${argument}`;
    if (!samples.has(key)) {
      const data = KIT[instrument](argument, ctx.sampleRate), buffer = new AudioBuffer({ length: data.length, sampleRate: ctx.sampleRate });
      buffer.copyToChannel(data, 0); samples.set(key, buffer);
    }
    return samples.get(key);
  }
  function voice(note, at, track) {
    const [instrument, value, , loudness, pan] = note, source = new AudioBufferSourceNode(ctx, { buffer: sample(note, track) });
    const start = instrument === 'swell' ? at - value : at;
    if (start < ctx.currentTime - .05) return;
    // The panner is 3 dB down in the middle.
    wire(source, gain(loudness * Math.SQRT2), new StereoPannerNode(ctx, { pan }), effectBus);
    source.start(Math.max(start, ctx.currentTime));
  }
  function play(name, detail = {}, at = null) {
    if (!running()) return;
    const cue = CUES[name], now = cue.now ?? [], score = cue.score(detail);
    // Making a sound for the first time takes a moment: done before looking at the clock.
    for (const note of [...now, ...score]) sample(note, deckAt(at ?? ctx.currentTime)?.track ?? last);
    const start = at ?? grid(cue.step, needs(cue)), track = deckAt(start)?.track ?? last;
    for (const note of now) voice(note, ctx.currentTime, track);
    for (const note of score) voice(note, later(start, note[2]), track);
    if (!cue.duck) return;
    const [depth, seconds] = cue.duck, from = Math.max(ctx.currentTime, start - .03);
    duck.gain.cancelScheduledValues(from); duck.gain.setTargetAtTime(depth, from, .02); duck.gain.setTargetAtTime(1, from + seconds, .25);
  }

  // ---- the browser keeps a page silent until someone clicks on it -----------------------------
  for (const type of ['pointerdown', 'pointerup', 'keydown']) addEventListener(type, () => { if (!running()) ctx.resume(); }, { capture: true });
  let warm = false, soon = null;  // `soon`: a list asked for before the click
  ctx.addEventListener('statechange', async () => {
    onState(running());
    if (!running() || warm) return;
    warm = true;
    if (soon) load(soon, placeOf(soon)).catch(() => {});
    // Fetch what the lesson may need, one file after another, so a network drop stays unheard.
    for (const key of Object.keys(TRACKS)) await download(key).catch(() => {});
  });

  return {
    get running() { return running(); },
    levels(sound) {
      const { music, effects, muted } = sound ?? DEFAULT_SOUND;
      glide(musicVolume.gain, volume(music)); glide(effectVolume.gain, volume(effects) * EFFECTS); glide(master.gain, muted ? 0 : 1);
    },
    // The music to hear from now on. A cue marks the change and lands where the new music comes in;
    // `restart` takes the list from its top without waiting for a bar line.
    music(nextList, nextScene, { cue = null, detail, restart = false } = {}) {
      const change = restart || nextList !== list;
      list = nextList;
      if (nextScene !== scene) {
        scene = nextScene;
        if (audible()) { glide(level.gain, SCENES[scene].level, .25); glide(tone.frequency, SCENES[scene].cutoff, .2); }
        else hush(scene === 'countdown' ? 1.2 : .4);
      }
      if (restart) { hush(.4); delete places[list]; }
      if (!running()) return;
      if (audible() && (change || (cue && !deck))) enter({ cue, detail });
      else if (cue) play(cue, detail);
    },
    cue: (name, detail, delay = null) => play(name, detail, delay == null ? null : ctx.currentTime + delay),
    // Plays a cue on each of the next beats and tells when they fall, in seconds from now, so
    // pictures can move in time.
    onBeats(name, count) {
      if (!running() || !deckAt(ctx.currentTime + .1)) return null;
      const now = ctx.currentTime, first = grid(1, .1), beats = Array.from({ length: count }, (_, i) => later(first, i));
      beats.forEach((at, index) => play(name, { index }, at));
      return beats.map(at => at - now);
    },
    prepare(name) { soon = name; if (running()) load(name, placeOf(name)).catch(() => {}); },
    // Called a few times a second: keeps the music going and places the pulses ahead of time.
    tick() {
      if (!running()) return;
      const now = ctx.currentTime;
      if (deck && deck.until <= now) deck = null;
      if (!audible()) return;
      if ((!deck || deck.list !== list) && !entering && now >= retryAt) enter();
      if (!deck) return;
      if (!deck.followed && deck.stopAt === Infinity && deck.until - now < LOAD_AHEAD) follow(deck);
      if (!PULSES[scene]) return;
      for (let beat = Math.max(deck.beat + 1, Math.ceil(beatAt(deck.track, Math.max(now + .02, deck.at) - deck.zero) - .01)); ; beat++) {
        const at = deck.zero + timeAt(deck.track, beat);
        if (at > now + AHEAD || at >= deck.until) break;
        for (const note of PULSES[scene](beat)) voice(note, later(at, note[2]), deck.track);
        deck.beat = beat;
      }
    },
  };
}
