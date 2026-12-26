// What a wrong answer costs: the bonus and three seconds, never points. Leaving costs nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomEngine } from '../server/RoomEngine.js';
import { GameState } from '../src/prototype/state/GameState.js';
import { SessionState } from '../src/prototype/network/SessionState.js';
import { bonusBadge } from '../src/prototype/ui/bindMistakes.js';
import { REVEAL_MS } from '../src/prototype/minigames/missionTypes.js';
import { decadeOf, extraTarget } from '../src/prototype/minigames/extraMissions.js';
import { repairAnswer } from '../src/prototype/minigames/repair.js';
import { recordById } from '../src/prototype/minigames/wiring.js';
import { map, terminalFor } from '../src/prototype/map.js';
import { ENGINE_TOLERANCE, FLAWLESS_POINTS, MISSION_POINTS, WRONG_PAUSE_MS } from '../src/shared/rules.js';
import { TYPES, answer, deal } from './answers.js';

const ERA = '1930', START = 10000;
const near = era => { const t = terminalFor(era); return { x: t.x, y: t.y + 50 }; };
const data = (out, type, to) => out.find(o => o.data.type === type && (to === undefined || o.to === to))?.data;
const newRoom = () => { const room = new RoomEngine(); room.join('a', 'A', 'ta', 0); room.join('b', 'B', 'tb', 0); return room; };
const roundOf = (room, id = 'a') => room.sessions.get(id).game.snapshot.round;
// A student in front of a mission of this type.
function open(type, { room = newRoom(), id = 'a', era = ERA, now = START - REVEAL_MS } = {}) {
  const s = room.sessions.get(id), { missions, parked } = s.game.snapshot;
  s.game = new GameState({ terminalOpen: true, terminal: era, round: deal(type, era, now), missions, parked });
  return room;
}
const press = (room, right, now, id = 'a') => data(room.command(id, answer(roundOf(room, id), right), now), 'state').result;
// Solves the open mission and returns the press that finished it.
function finish(room, now, id = 'a') {
  for (let i = 0; i < 9; i++) {
    const last = answer(roundOf(room, id));
    if (data(room.command(id, last, now), 'state').result === 'complete') return last;
  }
  assert.fail(`${roundOf(room, id).type} did not finish`);
}
const progressOf = r => [r.stage, r.hit, r.picked, r.matched, r.caught];
const canFail = TYPES.filter(type => type !== 'frequency');

test('every mission pays 10, and 5 more without a mistake; mistakes never take points away', () => {
  assert.equal(TYPES.length, 14);
  for (const type of TYPES) for (const mistakes of type === 'frequency' ? [0] : [0, 1, 4]) {
    const room = open(type), team = room.me('a').team;
    let now = START;
    for (let i = 0; i < mistakes; i++, now += WRONG_PAUSE_MS) assert.equal(press(room, false, now), 'incorrect', type);
    assert.equal(roundOf(room).mistakes ?? 0, mistakes);
    assert.equal(room.scores[ERA][team], 0);
    const last = finish(room, now), points = MISSION_POINTS + (mistakes ? 0 : FLAWLESS_POINTS);
    assert.equal(room.scores[ERA][team], points, `${type} after ${mistakes}`);
    assert.equal(roundOf(room).points, points, 'the finished window shows the same number');
    assert.equal(room.me('a').missions, 1, 'rights still count missions, not points');
    const { stats } = room.profiles.get('ta');
    assert.deepEqual([stats.points, stats.flawless], [points, mistakes ? 0 : 1]);
    assert.equal(data(room.command('a', last, now), 'state').result, 'ignored', 'paid once');
    assert.equal(room.scores[ERA][team], points);
  }
});

test('after a mistake nothing is judged while the buttons rest, then the same question goes on', () => {
  for (const type of canFail) {
    const room = open(type);
    assert.equal(press(room, true, START), 'correct', type);
    assert.equal(press(room, false, START), 'incorrect', type);
    const resting = roundOf(room);
    assert.equal(resting.pausedUntil, START + WRONG_PAUSE_MS);
    for (const right of [true, false]) assert.equal(press(room, right, START + WRONG_PAUSE_MS - 1), 'ignored', type);
    assert.deepEqual(roundOf(room), resting, 'pressing during the rest changes nothing');
    assert.notEqual(press(room, true, START + WRONG_PAUSE_MS), 'ignored', type);
    assert.equal(roundOf(room).mistakes, 1);
  }
});

test('a signal that is not tuned yet is not a mistake, and repairs have no rest', () => {
  const room = open('frequency');
  assert.equal(press(room, false, START), 'incorrect');
  finish(room, START);
  assert.equal(room.scores[ERA][room.me('a').team], MISSION_POINTS + FLAWLESS_POINTS);
  const state = new GameState({ sabotages: [{ kind: 'broken', era: ERA, until: null }] });
  state.openRepair('broken', ERA, START);
  const order = repairAnswer(state.snapshot.round);
  assert.equal(state.pickRepair(order[1], START), 'incorrect');
  assert.equal(state.pickRepair(order[0], START), 'correct');
});

test('the engine accepts one year off, and keeps the judged year to say which way to turn', () => {
  assert.equal(ENGINE_TOLERANCE, 1);
  for (let i = 0; i < 40; i++) {
    const room = open('engine'), year = extraTarget(roundOf(room)), decade = decadeOf(year);
    for (let value = decade - 1; value <= decade + 10; value++) {
      const game = new GameState(room.sessions.get('a').game.snapshot), off = Math.abs(value - year);
      const expected = decadeOf(value) !== decade ? 'ignored' : off <= 1 ? 'correct' : 'incorrect';
      assert.equal(game.submitExtra(value, { stage: 0, now: START }), expected, `${value} for ${year}`);
      assert.equal(game.snapshot.round.miss, expected === 'incorrect' ? value : undefined);
    }
  }
});

test('a double press never answers the next question and never undoes a finished step', () => {
  for (const type of ['engine', 'upload', 'truth', 'mail', 'identity', 'filter']) {
    const room = open(type), first = answer(roundOf(room));
    assert.equal(data(room.command('a', first, START), 'state').result, 'correct', type);
    assert.equal(data(room.command('a', first, START), 'state').result, 'ignored', `${type}: the same press again`);
    assert.equal(roundOf(room).mistakes ?? 0, 0);
  }
  for (const type of ['memory', 'cooking', 'puzzle', 'chronology', 'shooter', 'fishing', 'wiring']) {
    const room = open(type), first = answer(roundOf(room));
    assert.equal(data(room.command('a', first, START), 'state').result, 'correct', type);
    const before = roundOf(room);
    assert.equal(data(room.command('a', first, START), 'state').result, 'ignored', type);
    assert.deepEqual(roundOf(room), before, type);
  }
});

test('leaving keeps the mission: same question, progress, mistakes and rest', () => {
  for (const type of TYPES) {
    const room = open(type);
    assert.equal(press(room, true, START), 'correct', type);
    const failed = type !== 'frequency' && press(room, false, START) === 'incorrect';
    const before = roundOf(room);
    room.command('a', { type: 'close' }, START + 100);
    assert.equal(room.sessions.get('a').game.snapshot.terminalOpen, false);
    assert.equal(roundOf(room), null);
    const state = data(room.command('a', { type: 'open', era: ERA, ...near(ERA) }, START + 200), 'state').state;
    const { resumed, revealUntil, ...after } = state.round, { revealUntil: shown, ...kept } = before;
    assert.equal(resumed, true, type);
    assert.deepEqual(after, kept, type);
    // Memory words are shown once more, after the answer that stands in front of them; nobody could go on without them.
    const free = failed ? before.pausedUntil : START + 200;
    assert.equal(revealUntil, type === 'memory' ? free + REVEAL_MS : undefined);
    assert.equal('parked' in state, false, 'waiting missions stay on the server');
    if (failed) assert.equal(press(room, true, START + 300), 'ignored', 'closing the window does not end the rest');
    const then = START + WRONG_PAUSE_MS + REVEAL_MS;
    finish(room, then);
    assert.equal(room.scores[ERA][room.me('a').team], failed ? MISSION_POINTS : MISSION_POINTS + FLAWLESS_POINTS, type);
    room.command('a', { type: 'close' }, then + 100);
    room.command('a', { type: 'open', era: ERA, ...near(ERA) }, then + 200);
    assert.equal(roundOf(room).resumed, undefined, 'a finished mission does not come back');
    assert.equal(roundOf(room).mistakes ?? 0, 0);
  }
});

test('every terminal keeps its own unfinished mission', () => {
  const room = open('truth');
  press(room, false, START);
  room.command('a', { type: 'close' }, START);
  open('puzzle', { room, era: '1950' });
  press(room, true, START);
  room.command('a', { type: 'close' }, START);
  room.command('a', { type: 'open', era: '1970', ...near('1970') }, START);
  assert.equal(roundOf(room).resumed, undefined);
  room.command('a', { type: 'close' }, START);
  room.command('a', { type: 'open', era: ERA, ...near(ERA) }, START);
  assert.deepEqual([roundOf(room).type, roundOf(room).mistakes], ['truth', 1]);
  room.command('a', { type: 'close' }, START);
  room.command('a', { type: 'open', era: '1950', ...near('1950') }, START);
  assert.deepEqual([roundOf(room).type, roundOf(room).picked.length], ['puzzle', 1]);
});

test('a raid, a broken terminal, a teacher pause and a reload all keep the mission', () => {
  const reopen = (room, id, now) => { room.command(id, { type: 'open', era: ERA, ...near(ERA) }, now); return roundOf(room, id); };
  const started = (room, id) => { open('mail', { room, id }); press(room, true, START, id); press(room, false, START, id); return roundOf(room, id); };
  const same = (round, before, how) => { const { resumed, ...rest } = round; assert.equal(resumed, true, how); assert.deepEqual(rest, before, how); };
  { // both sides of a raid
    const room = newRoom(), a = started(room, 'a'), b = started(room, 'b');
    room.sessions.get('a').profile.raidRights = 1;
    const raid = data(room.command('a', { type: 'raid' }, START + 100), 'raid', 'a');
    assert.equal(raid.state.round, null);
    room.tick(START + 100 + raid.ms);
    same(reopen(room, 'a', START + 20000), a, 'attacker'); same(reopen(room, 'b', START + 20000), b, 'defender');
  }
  { // a Luddite breaks the terminal the Guardian is working at
    const room = newRoom(), guardian = room.me('a').team === 'blue' ? 'a' : 'b', luddite = guardian === 'a' ? 'b' : 'a';
    const before = started(room, guardian);
    room.sessions.get(luddite).profile.sabotageRights = 1;
    room.command(luddite, { type: 'sabotage-start' }, START + 100);
    assert.equal(data(room.command(luddite, { type: 'sabotage', kind: 'broken', era: ERA }, START + 200), 'sabotaged', guardian).state.terminalOpen, false);
    const repair = data(room.command(guardian, { type: 'repair', kind: 'broken', era: ERA, ...near(ERA) }, START + 300), 'state').state.round;
    for (const id of repairAnswer(repair)) room.command(guardian, { type: 'pick', id }, START + 400);
    room.command(guardian, { type: 'close' }, START + 500);
    same(reopen(room, guardian, START + 600), before, 'after the repair');
  }
  { // the teacher pauses the lesson
    const room = newRoom(); room.joinTeacher('t', 'hash', 0); room.command('t', { type: 'start', minutes: 10 }, 0);
    const before = started(room, 'a');
    room.command('t', { type: 'pause' }, START + 100); room.command('t', { type: 'resume' }, START + 60000);
    same(reopen(room, 'a', START + 61000), before, 'after a pause');
  }
  { // the page is reloaded, and the room itself wakes up from storage in between
    const room = newRoom(), before = started(room, 'a');
    room.remove('a', START + 100);
    const stored = structuredClone(room.takeDirty()['p:ta']);
    const woken = new RoomEngine({ profiles: [['ta', stored]] });
    woken.join('a2', 'A', 'ta', START + 200);
    same(reopen(woken, 'a2', START + 300), before, 'after a reload');
    // From here the socket attachment holds it. Finished once, it must not wait there again.
    const again = new RoomEngine({ profiles: [['ta', structuredClone(woken.takeDirty()['p:ta'])]] });
    assert.equal(again.restore(woken.serialize('a2')), true);
    finish(again, START + WRONG_PAUSE_MS, 'a2');
    again.command('a2', { type: 'close' }, START + 5000);
    assert.equal(reopen(again, 'a2', START + 5100).resumed, undefined);
  }
});

test('a teacher reset forgets the waiting missions; rooms saved before this rule still open', () => {
  const room = open('truth'); room.joinTeacher('t', 'hash', 0); room.command('t', { type: 'start', minutes: 10 }, 0);
  press(room, false, START); room.command('a', { type: 'close' }, START);
  assert.deepEqual(Object.keys(room.profiles.get('ta').game.parked), [ERA]);
  room.command('t', { type: 'reset' }, START);
  assert.deepEqual(room.profiles.get('ta').game, { missions: 0, sabotages: [], parked: {}, visited: [] });
  const old = new RoomEngine({ profiles: [['ta', { name: 'A', team: 'blue', sabotageRights: 0, raidRights: 0, trap: null, stats: { points: 40 }, game: { missions: 4, sabotages: [] } }]] });
  old.join('a', 'A', 'ta', 0);
  assert.equal(data(old.command('a', { type: 'open', era: ERA, ...near(ERA) }, START), 'state').state.terminal, ERA);
  open('truth', { room: old }); finish(old, START);
  assert.deepEqual([old.profiles.get('ta').stats.points, old.profiles.get('ta').stats.flawless], [55, 1]);
});

test('the award for flawless missions goes to the student with the most of them', () => {
  const room = newRoom(); room.joinTeacher('t', 'hash', 0); room.command('t', { type: 'start', minutes: 10 }, 0);
  for (let i = 0; i < 3; i++) { open('truth', { room }); press(room, false, START + i * 9000); finish(room, START + i * 9000 + WRONG_PAUSE_MS); }
  open('truth', { room, id: 'b' }); finish(room, START, 'b');
  room.command('t', { type: 'end' }, 60000);
  const { awards } = data(room.command('t', { type: 'reveal' }, 61000), 'results', 't').results;
  const won = Object.fromEntries(awards.map(a => [a.id, [a.name, a.value]]));
  assert.deepEqual(won.restorer, ['A', 3]);
  assert.deepEqual(won.flawless, ['B', 1]);
});

test('a wrong clock on the student device changes neither the words nor the rest', t => {
  for (const wrongBy of [0, 3000, -3000, 3600000]) {
    t.mock.timers.enable({ apis: ['Date'], now: 1_700_000_000_000 + wrongBy });
    const server = 1_700_000_000_000, client = new SessionState();
    const state = (elapsed, patch) => ({ now: server + elapsed, terminalOpen: true, terminal: ERA, sabotages: [], round: { ...deal('memory', ERA, server), ...patch } });
    const left = key => client.snapshot.round[key] - Date.now();
    client.online = true;
    client.setRemote(state(0));
    assert.equal(left('revealUntil'), REVEAL_MS, `${wrongBy} ms off`);
    // A later message about the same round, delayed by the network, must not move its times.
    const { revealUntil } = client.snapshot.round;
    t.mock.timers.setTime(Date.now() + 1000);
    client.setRemote(state(940, { stage: 1 }));
    assert.equal(client.snapshot.round.revealUntil, revealUntil);
    client.setRemote(state(1000, { pausedUntil: server + 1000 + WRONG_PAUSE_MS }));
    assert.equal(left('pausedUntil'), WRONG_PAUSE_MS);
    client.setRemote({ ...state(1100), round: null });
    assert.equal(client.snapshot.round, null);
    t.mock.timers.reset();
  }
});

test('the badge says what is still to win, what is lost and what was won', () => {
  assert.equal(bonusBadge({}), `실수 없이 깨면 +${FLAWLESS_POINTS}`);
  assert.equal(bonusBadge({ mistakes: 2 }), `실수 2번 · +${FLAWLESS_POINTS} 놓침`);
  assert.equal(bonusBadge({ mistakes: 2, complete: true }), `실수 2번 · +${FLAWLESS_POINTS} 놓침`);
  assert.equal(bonusBadge({ complete: true }), `실수 없음 +${FLAWLESS_POINTS}`);
});
