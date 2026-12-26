import test from 'node:test';
import assert from 'node:assert/strict';
import { CUES, HOLD, READY, cutKind } from '../src/prototype/sound/cues.js';
import { INSTRUMENTS } from '../src/prototype/sound/instruments.js';
import { RATE, render, strength } from '../src/prototype/sound/render.js';
import { TRACKS } from '../src/tv/music.js';
import { cutFor } from '../src/shared/cutRules.js';
import { roundCue } from '../src/prototype/sound/roundCue.js';
import { RoomEngine } from '../server/RoomEngine.js';
import { GameState } from '../src/prototype/state/GameState.js';
import { TYPES, answer, deal } from './answers.js';
import { readFileSync } from 'node:fs';

const KINDS = ['attack', 'alarm', 'win', 'dodge', 'hurt', 'trap', 'broken', 'barricade'];
const EVERY = [
  ...READY, ['missed'], ['wrong', { shut: true }], ['taint'], ['cleansed'], ['lock'], ['enter'], ['told'], ['gain', { count: 4 }], ['points', { count: 8 }], ['step', { index: 12 }],
  ...['blue', 'red'].map(team => ['voice', { team }]), ...['broken', 'barricade'].flatMap(kind => [['fix', { kind, index: 0 }], ['fixed', { kind }]]),
  ...KINDS.flatMap(kind => [true, false].map(foe => ['cut', { kind, foe }])), ['hit', { hold: 0, last: true }], ['hurt', { hold: 0, last: false }], ['open', { wait: 0 }],
];

test('student sounds: every cue can be made, as loud as it is meant to be and never clipped', () => {
  assert.deepEqual([...new Set(EVERY.map(([name]) => name))].sort(), Object.keys(CUES).sort(), 'none is left out here');
  for (const [name, detail = {}] of EVERY) {
    for (const [instrument, , at, gain] of CUES[name].score(detail)) assert.ok(INSTRUMENTS[instrument] && at >= 0 && gain > 0, name);
    const samples = render(name, detail), level = 20 * Math.log10(strength(samples) / .3);
    assert.ok(samples.every(v => Math.abs(v) < .95), `${name} ${JSON.stringify(detail)}`);
    assert.ok(Math.abs(level - CUES[name].level) < 2, `${name}: ${level.toFixed(1)} dB, not ${CUES[name].level}`);
    assert.ok(Math.abs(samples.at(-1)) < .002 && samples.length / RATE < 2.5, `${name} comes to an end`);
  }
});
test('student sounds: tuned notes belong to all the music of the TV, but for the ones that are to sound wrong', () => {
  for (const [name, detail = {}] of EVERY) if (!['wrong', 'hurt', 'taint'].includes(name)) for (const [instrument, note] of CUES[name].score(detail)) {
    if (instrument === 'bell' || instrument === 'horn') assert.ok([0, 2, 7, 9].includes(note % 12), `${name}: ${note}`);
  }
  for (const { scale } of Object.values(TRACKS)) for (const tone of [0, 2, 7]) assert.ok(scale.some(note => note % 12 === tone));
});
test('student sounds: every cut-in has its own', () => {
  const opponent = { name: '박바다' };
  const kind = (type, detail, team) => cutKind(cutFor(type, { opponent, name: '박바다', by: '박바다', era: '1930', shocks: 2, stolen: 10, ...detail }, { team }), team);
  assert.equal(kind('raid', { role: 'attacker' }, 'blue'), 'attack'); assert.equal(kind('raid', { role: 'defender' }, 'blue'), 'alarm');
  assert.equal(kind('raid-end', { role: 'attacker' }, 'red'), 'win'); assert.equal(kind('raid-end', { role: 'defender' }, 'red'), 'hurt'); assert.equal(kind('raid-end', { role: 'defender', shocks: 0 }, 'red'), 'dodge');
  assert.equal(kind('sabotage-done', { kind: 'broken' }, 'red'), 'broken'); assert.equal(kind('sabotaged', { kind: 'broken' }, 'blue'), 'broken'); assert.equal(kind('sabotage-done', { kind: 'barricade' }, 'blue'), 'barricade');
  assert.equal(kind('trap-sprung', {}, 'blue'), 'trap'); assert.equal(kind('trap-penalty', {}, 'red'), 'hurt');
});
test('student sounds: a blow lets go when the picture does', () => {
  const [, stop, heavy] = readFileSync(new URL('../src/prototype/scenes/strike.js', import.meta.url), 'utf8').match(/STOP = (\d+)[\s\S]*?last \? ([\d.]+) : 1\)\);/);
  assert.equal(Number(stop) / 1000, HOLD);
  for (const last of [false, true]) assert.ok(READY.some(([name, detail]) => name === 'hit' && detail.last === last && detail.hold === stop * (last ? Number(heavy) : 1) / 1000), 'made ahead');
});
test('student sounds: opening, right and wrong answers and the end of every mission', () => {
  let seen = null;
  const hear = snapshot => { const next = roundCue(seen, snapshot); seen = next.seen; return next.cue; };
  for (const type of TYPES) {
    const room = new RoomEngine(); room.join('a', '김하늘', 'ta', 0); room.join('b', '박바다', 'tb', 0);
    const session = room.sessions.get('a'), state = () => session.game.snapshot;
    session.game = new GameState({ terminalOpen: true, terminal: '1930', round: deal(type), missions: 0, parked: {} });
    const press = (right, now) => { room.command('a', answer(state().round, right), now); return hear(state()); };
    assert.equal(hear({ terminalOpen: false, round: null }), null); assert.deepEqual(hear(state()), ['open', { wait: .5 }], type);
    assert.equal(hear(state()), null, 'the same again is silent');
    const fails = type !== 'frequency';
    if (fails) assert.deepEqual(press(false, 10000), ['wrong', {}], type);
    for (let i = 0; !state().round.complete; i++) {
      const cue = press(true, 20000 + i);
      assert.deepEqual(cue, state().round.complete ? ['done', { flawless: !fails }] : ['step', { index: i }], `${type} ${i}`);
    }
  }
  const repair = (picked, complete = false) => ({ terminalOpen: true, round: { type: 'repair', kind: 'broken', order: ['가', '나', '다'], picked, complete } });
  hear({ terminalOpen: false, round: null });
  assert.deepEqual([repair([]), repair(['가']), repair([]), repair(['가']), repair(['가', '나', '다'], true)].map(hear).map(cue => cue?.[0] ?? null), ['open', 'fix', null, 'fix', 'fixed']);
});
