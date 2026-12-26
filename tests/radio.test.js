import test from 'node:test';
import assert from 'node:assert/strict';
import { ERAS } from '../src/prototype/minigames/wiring.js';
import { Director, HOLD_MS, IDLE_MS, KINDS, SPACE_MS, TURN_REST_MS, raidRemark } from '../src/prototype/radio.js';
import { RULES } from '../server/RoomEngine.js';

// `blue` eras held by the Guardians, the others by the Luddites; `more` points on top for one side.
const board = (blue, more = {}) => Object.fromEntries(ERAS.map((era, i) => [era, { blue: (i < blue ? 20 : 10) + (more.blue ?? 0), red: (i < blue ? 10 : 20) + (more.red ?? 0) }]));
const facts = (extra = {}) => ({ team: 'blue', who: '김하늘 보존관', live: true, sealed: false, left: 400000, scores: board(4), sabotageRights: 0, raidRights: 0, trap: '1920', traps: [], ...extra });
// Runs the director from `from` to `to` and gives back what was said, with its time.
const run = (director, make, from, to, step = 200) => { const said = []; for (let now = from; now <= to; now += step) { const f = make(now); director.watch(f, now); const cue = director.next(f, now); if (cue) said.push({ ...cue, now }); } return said; };

test('both teams have a line for everything that can be said to them', () => {
  assert.deepEqual(KINDS.red, KINDS.blue.filter(kind => kind !== 'trap'));
  for (const team of ['blue', 'red']) for (const kind of KINDS[team]) for (let i = 0; i < 2; i++) {
    const director = new Director(() => i / 2), { say } = director.line(kind, facts({ team }), { n: 3 });
    assert.doesNotMatch(say, /undefined|NaN|null/, `${team} ${kind}`);
    assert.ok(say.length <= 64, `${team} ${kind}: ${say.length}`);
    if (team === 'red') assert.doesNotMatch(say, /김하늘/, 'no name on the air');
  }
});

test('a lead is spoken of once it has lasted, to each side in its own words, and not again at once', () => {
  for (const [team, first, second] of [['blue', 'lead', 'lost'], ['red', 'lost', 'lead']]) {
    const director = new Director(), at = (blue, from, to) => run(director, () => facts({ team, scores: board(blue) }), from, to);
    assert.deepEqual(at(3, 0, 20000), [], 'whoever leads first has turned nothing around');
    assert.deepEqual(at(5, 20200, 20200 + HOLD_MS - 400), [], 'not yet');
    const [turn] = at(5, 20200 + HOLD_MS - 200, 40000);
    assert.equal(turn.kind, first);
    assert.match(turn.say, team === 'blue' ? /5\s대\s3/ : /3\s대\s5/);
    const later = at(3, 40200, 120000);
    assert.deepEqual(later.map(cue => cue.kind), [second]);
    assert.ok(later[0].now - turn.now >= TURN_REST_MS);
  }
});

test('a wide gap is told to both sides, unless eras and points point different ways', () => {
  const wide = board(6, { blue: 40 });
  assert.deepEqual(run(new Director(), () => facts({ scores: wide }), 0, 100000).map(cue => cue.kind), ['ahead']);
  const [behind] = run(new Director(), () => facts({ team: 'red', scores: wide }), 0, 100000);
  assert.equal(behind.kind, 'behind'); assert.match(behind.say, /360점/);
  const odd = { ...board(3), [ERAS[0]]: { blue: 500, red: 0 } };
  assert.deepEqual(run(new Director(), () => facts({ scores: odd }), 0, 100000), []);
});

test('nothing about the score once it is hidden, and that it is hidden goes before everything else', () => {
  const director = new Director();
  run(director, () => facts({ scores: board(3) }), 0, 10000);
  director.hear('dodge', {}, 10000);
  const said = run(director, now => facts({ sealed: true, left: 40000 - now, scores: board(6, { blue: 40 }) }), 10200, 39000);
  assert.deepEqual(said.map(cue => cue.kind), ['sealed', 'dodge']);
  assert.match(said[0].say, /30초/);
  const late = new Director(); late.watch(facts({ sealed: true, left: 3000 }), 0);
  assert.equal(late.next(facts({ sealed: true, left: 3000 }), 0), null, 'too late to be read');
});

test('a right left unused is called to mind with its key, and using it or a break starts the wait again', () => {
  const director = new Director(), own = { sabotageRights: 2 };
  assert.deepEqual(run(director, () => facts(own), 0, IDLE_MS - 200), []);
  const [cue] = run(director, () => facts(own), IDLE_MS, IDLE_MS + 1000);
  assert.equal(cue.kind, 'sabotage'); assert.match(cue.say, /2개/); assert.match(cue.keys, /\[1\] 통로 봉쇄/); assert.equal(cue.slot, '#use-sabotage');
  const used = new Director();
  run(used, now => facts({ sabotageRights: now < 60000 ? 2 : 1 }), 0, IDLE_MS + 1000).forEach(() => assert.fail('it has just been used'));
  const paused = new Director();
  assert.deepEqual(run(paused, now => facts({ ...own, live: now < 60000 || now > 160000 }), 0, 170000), []);
});

test('what a student just did is remarked on at once, other things keep their distance', () => {
  assert.deepEqual([{ role: 'defender', shocks: 0 }, { role: 'defender', shocks: 2 }, { role: 'defender', shocks: RULES.maxShocks }, { role: 'attacker', shocks: 0 }, { role: 'attacker', shocks: 3 }, { role: 'attacker', shocks: RULES.maxShocks }, { role: 'defender', shocks: 0, reason: '상대 연결 끊김' }].map(raidRemark), ['dodge', null, 'beaten', 'miss', null, 'perfect', null]);
  const director = new Director();
  director.hear('streak', { n: 3 }, 0); director.hear('perfect', {}, 0);
  const said = run(director, () => facts(), 0, 30000);
  assert.deepEqual(said.map(cue => cue.kind), ['perfect', 'streak']);
  assert.ok(said[1].now >= SPACE_MS); assert.match(said[1].say, /3회/);
});

test('during the alert only what the student just did is spoken of', () => {
  const director = new Director(), make = now => facts({ alert: now < IDLE_MS + 60000, sabotageRights: 1 });
  director.watch(make(0), 0); director.hear('alert', {}, 0);
  assert.deepEqual(run(director, make, 0, IDLE_MS + 60000).map(cue => [cue.kind, cue.now]), [['alert', 0], ['sabotage', IDLE_MS + 60000]]);
});

test('no line comes twice running', () => {
  const director = new Director(), says = Array.from({ length: 4 }, () => director.line('dodge', facts()).say);
  for (let i = 1; i < says.length; i++) assert.notEqual(says[i], says[i - 1]);
});
