import test from 'node:test';
import assert from 'node:assert/strict';
import { pathOf, poseAt } from '../src/tv/results.js';
import { minuteStep, niceTop } from '../src/tv/flowGraph.js';
import { existsSync } from 'node:fs';
import { ERAS } from '../src/prototype/map.js';
import { BOARD_MS, RESULT_MS, createRoom } from '../src/teacher/room.js';
import { CUES, PAN, PULSES } from '../src/tv/cues.js';
import { KIT, hz } from '../src/tv/kit.js';
import { LEAD_GAP_MS, LEAD_HOLD_MS, LISTS, SCENES, TRACKS, beatAt, createLeader, noteAt, sceneOf, timeAt } from '../src/tv/music.js';
import { createSoundtrack } from '../src/tv/soundtrack.js';

const scores = (blue = 0, red = 0) => ({ ...Object.fromEntries(ERAS.map(era => [era, { blue: 0, red: 0 }])), 1920: { blue, red } });

// ---- the TV's room client on a fake clock and a fake socket --------------------------------
function connect(t, options) {
  let now = 50000;
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  t.mock.method(performance, 'now', () => now);
  const old = { WebSocket: globalThis.WebSocket, location: globalThis.location }, on = {};
  globalThis.WebSocket = class { static OPEN = 1; readyState = 1; addEventListener(type, fn) { on[type] = fn; } send() {} close() {} };
  globalThis.location = new URL('http://tv.test/tv.html');
  t.after(() => Object.assign(globalThis, old));
  const room = createRoom(options);
  room.connect('ROOM1', 'key');
  const receive = message => on.message({ data: JSON.stringify(message) });
  const wait = ms => { for (let left = ms; left > 0; left -= 50) { now += Math.min(50, left); t.mock.timers.tick(Math.min(50, left)); } };
  const person = (name, team) => ({ name, team, player: null });
  return {
    room, view: room.view, receive, wait,
    welcome: (lesson = {}, extra = {}) => receive({ type: 'teacher-welcome', lesson: { phase: 'playing', left: 600000, event: null, opening: null, ...lesson }, scores: scores(), roster: [], ...extra }),
    lesson: lesson => receive({ type: 'lesson', lesson: { phase: 'playing', left: 600000, event: null, opening: null, ...lesson } }),
    raid: (id, left = 15000) => receive({ type: 'watch-start', raid: { id, attacker: person(`${id}공`, 'blue'), defender: person(`${id}수`, 'red'), left, shocks: 0, maxShocks: 5, stolen: 0, room: [] } }),
    end: (id, shocks = 0) => receive({ type: 'watch-end', id, shocks, stolen: shocks * 5 }),
    now: () => now,
  };
}

test('TV: the scoreboard gets its turn after every raid, then the raid with the most time left follows', t => {
  const tv = connect(t, { boardMs: BOARD_MS }); tv.welcome();
  tv.raid('가'); assert.equal(tv.view.watching, '가', 'the first raid is shown at once');
  tv.wait(6000); tv.raid('나');
  tv.wait(9000); tv.end('가');
  assert.equal(tv.view.result.raid.id, '가');
  tv.wait(RESULT_MS);
  assert.deepEqual([tv.view.watching, tv.view.result], [null, null], 'back to the scoreboard');
  assert.equal(tv.room.upNext(), null, 'raid 나 will be over by then');
  tv.wait(2000); tv.raid('다'); tv.wait(1000); tv.raid('라');
  assert.equal(tv.view.watching, null, 'nothing interrupts the scoreboard');
  assert.equal(tv.room.upNext().id, '라');
  tv.end('나', 2);
  tv.wait(BOARD_MS - 3000 - 100); assert.equal(tv.view.watching, null);
  tv.wait(100); assert.equal(tv.view.watching, '라');
});

test('TV: a raid it could not show leaves its result in the log, one that was cut short does not', t => {
  const tv = connect(t, { boardMs: BOARD_MS }); tv.welcome();
  for (const id of ['가', '나', '다']) tv.raid(id);
  tv.raid('라', 30000);
  tv.wait(15000);
  tv.end('나', 2); tv.end('다'); tv.end('라'); tv.end('가', 1);
  assert.deepEqual(tv.view.feed.map(item => [item.tone, item.text]), [
    ['blue', '🏁 나공 → 나수 · 10점 탈취'],
    ['red', '💨 다공 → 다수 · 완벽 회피!'],
  ]);
  assert.equal(tv.view.result.cut, false);
  tv.wait(RESULT_MS + BOARD_MS); tv.raid('마'); tv.wait(2000); tv.end('마');
  assert.equal(tv.view.result.cut, true, 'a paused raid was not dodged');
});

test('TV: while the scores are hidden raids follow each other without the scoreboard', t => {
  const tv = connect(t, { boardMs: BOARD_MS }); tv.welcome({ sealed: true, left: 30000 });
  tv.raid('가'); tv.wait(9000); tv.raid('나'); tv.wait(6000); tv.end('가');
  tv.wait(RESULT_MS); assert.equal(tv.view.watching, '나');
  tv.wait(6000); tv.end('나'); tv.wait(RESULT_MS); assert.equal(tv.view.watching, null);
  tv.wait(1000); tv.raid('다'); assert.equal(tv.view.watching, '다', 'no scoreboard turn to wait for');
});

test('console: raids still follow each other directly and the log stays the server\'s', t => {
  const desk = connect(t); desk.welcome();
  desk.raid('가'); desk.wait(6000); desk.raid('나'); desk.raid('다');
  desk.wait(9000); desk.end('가'); desk.end('다');
  desk.wait(RESULT_MS); assert.equal(desk.view.watching, '나');
  assert.deepEqual(desk.view.feed, []);
});

// ---- music ---------------------------------------------------------------------------------
test('music: every track is there and its beats run evenly from the first bar to the last', () => {
  for (const [key, track] of Object.entries(TRACKS)) {
    assert.ok(existsSync(new URL(track.url)), key);
    const beat = (track.end - track.marks[0]) / (track.bars * 4);
    for (let n = 0; n < track.bars * 4; n++) assert.ok(Math.abs(timeAt(track, n + 1) - timeAt(track, n) - beat) < .003, `${key} beat ${n}`);
    for (const n of [0, 5.5, 31, 32, 100.25]) assert.ok(Math.abs(beatAt(track, timeAt(track, n)) - n) < 1e-6);
    assert.equal(timeAt(track, track.bars * 4), track.end);
  }
  for (const list of Object.values(LISTS)) for (const [key, from, to = TRACKS[key].bars] of list) assert.ok(from < to && to <= TRACKS[key].bars && from % 4 === 0);
});

test('music: the leader\'s theme comes after a steady lead, not too often, and never while scores are hidden', () => {
  const playing = { phase: 'playing' }, leader = createLeader();
  assert.equal(leader.side, 'blue');
  assert.equal(leader.update(playing, scores(10, 20), 0), false);
  assert.equal(leader.next, 'red');
  assert.equal(leader.update(playing, scores(20, 20), LEAD_HOLD_MS - 1), false, 'a tie starts the wait again');
  assert.equal(leader.update(playing, scores(20, 30), LEAD_HOLD_MS), false);
  assert.equal(leader.update(playing, scores(20, 30), 2 * LEAD_HOLD_MS), true);
  assert.equal(leader.side, 'red');
  const changed = 2 * LEAD_HOLD_MS;
  leader.update(playing, scores(50, 30), changed + 1000);
  assert.equal(leader.update(playing, scores(50, 30), changed + LEAD_GAP_MS - 1), false);
  for (const lesson of [{ phase: 'playing', sealed: true }, { phase: 'paused' }, { phase: 'ended', sealed: true }]) assert.equal(leader.update(lesson, scores(50, 30), changed + 2 * LEAD_GAP_MS), false);
  assert.equal(leader.update(playing, scores(50, 30), changed + LEAD_GAP_MS), true);
  assert.equal(leader.side, 'blue');
});

test('music: silent when films, the opening or the teacher need the room', () => {
  const at = (lesson, rest = {}) => sceneOf({ lesson, ending: null, results: null, slide: null, raiding: false, left: 300000, ...rest });
  const opening = ready => ({ phase: 'opening', opening: { ready, total: 3 } });
  assert.deepEqual([at(null), at(opening(false)), at({ phase: 'paused' }), at({ phase: 'ended', sealed: true })], Array(4).fill('silent'));
  assert.deepEqual([at({ phase: 'lobby' }), at(opening(true)), at({ phase: 'playing' }), at({ phase: 'playing', event: {} }), at({ phase: 'playing', event: {} }, { raiding: true })], ['lobby', 'lobby', 'board', 'alert', 'raid']);
  assert.deepEqual([at({ phase: 'playing', sealed: true }, { left: 20000, raiding: true }), at({ phase: 'playing', sealed: true }, { left: 9000 })], ['sealed', 'countdown']);
  assert.equal(at({ phase: 'ended', sealed: true }, { ending: { film: 'draw' } }), 'silent');
  assert.deepEqual(['winner', 'awards', 'stats', null].map(slide => at({ phase: 'ended' }, { results: {}, slide })), ['show', 'show', 'silent', 'silent']);
  assert.equal(SCENES.silent ?? SCENES.countdown, undefined);
});

// ---- effects ---------------------------------------------------------------------------------
const DETAIL = { count: 3, left: 2, index: 5, teams: ['blue', 'red'] };
test('effects: every note fits every track, and both sides sound alike in number and strength', () => {
  const shared = new Set([0, 2, 7, 9, 10]);  // C D G A, and B flat in the draw's C minor
  for (const [name, cue] of Object.entries(CUES)) {
    const [blue, red] = ['blue', 'red'].map(team => cue.score({ ...DETAIL, team }));
    for (const [instrument, step, , gain, pan] of [...blue, ...red, ...(cue.now ?? [])]) {
      assert.ok(KIT[instrument] && gain > 0 && gain <= 1 && Math.abs(pan) <= 1, name);
      if (['pluck', 'drum', 'boom'].includes(instrument)) for (const track of Object.values(TRACKS)) assert.ok(shared.has(noteAt(track, step) % 12), `${name} ${step}`);
    }
    const plucks = list => list.filter(([instrument]) => instrument === 'pluck').map(([, , beat, gain]) => [beat, gain]);
    assert.deepEqual(plucks(blue), plucks(red), name);
  }
  assert.ok(PAN.blue === -PAN.red);
  assert.deepEqual(Object.keys(PULSES).filter(scene => !SCENES[scene]), []);
});

test('effects: instruments are in tune, start and end without a click', () => {
  const rate = 48000;
  for (const [name, value] of [['drum', 43], ['boom', 36], ['pluck', 69], ['relay', 0], ['shaker', 0], ['crackle', .2], ['swell', 1.2]]) {
    const samples = KIT[name](value, rate);
    assert.ok(samples.every(v => Number.isFinite(v) && Math.abs(v) < 1.6), name);
    assert.ok(Math.abs(samples.at(-1)) < .02, `${name} ends quietly`);
  }
  const pluck = KIT.pluck(69, rate).subarray(4800, 28800);
  const power = f => { let re = 0, im = 0; pluck.forEach((v, i) => { re += v * Math.cos(2 * Math.PI * f * i / rate); im += v * Math.sin(2 * Math.PI * f * i / rate); }); return re * re + im * im; };
  assert.equal(hz(69), 440);
  assert.ok(power(440) > 20 * power(466) && power(440) > 20 * power(415));
});

// ---- what the class hears ----------------------------------------------------------------------
function listen(t, lesson, extra) {
  const heard = [], prepared = [], tv = connect(t, { boardMs: BOARD_MS });
  let state = '';
  const sound = {
    levels() {}, prepare: name => prepared.push(name), tick() {},
    onBeats: (name, count) => Array.from({ length: count }, (_, i) => { heard.push(name); return i / 2; }),
    cue: (name, detail) => heard.push(detail?.team ? `${name}:${detail.team}` : name),
    music(list, scene, { cue, detail, restart }) { if (cue) this.cue(cue, detail); const next = `${list}/${scene}`; if (next !== state || restart) heard.push(`♪${next}`); state = next; },
  };
  const track = createSoundtrack(tv.room, sound);
  tv.room.subscribe(track.on);
  tv.welcome(lesson, extra);
  // What was heard since the last look; the clock runs in the TV's own steps.
  const since = ms => { for (let left = ms ?? 0; left > 0; left -= 250) { tv.wait(Math.min(250, left)); track.tick(); } return heard.splice(0); };
  return { ...tv, track, since, prepared };
}

test('soundtrack: a lesson from the lobby to the last second', t => {
  const { lesson, receive, since } = listen(t, { phase: 'lobby', left: null });
  assert.deepEqual(since(), ['♪lobby/lobby']);
  const student = (name, team) => ({ name, team, online: true });
  receive({ type: 'roster', roster: [student('가', 'blue')] }); receive({ type: 'roster', roster: [student('가', 'blue'), student('나', 'red')] });
  assert.deepEqual(since(), ['join', 'join'], 'the same for both: nobody is to hear a side before it is told');
  lesson({ phase: 'opening', left: null, opening: { ready: false, total: 2 } });
  receive({ type: 'roster', roster: [student('가', 'blue'), student('나', 'red'), student('다', 'blue')] });
  assert.deepEqual(since(), ['♪lobby/silent'], 'students are watching their films');
  lesson({ phase: 'opening', left: null, opening: { ready: true, total: 3 } });
  assert.deepEqual(since(), ['ready', '♪lobby/lobby']);
  lesson({ left: 120000 }); assert.deepEqual(since(), ['start', '♪blue/board']);
  lesson({ left: 90000, event: { left: 60000 } }); assert.deepEqual(since(), ['alert', '♪blue/alert']);
  lesson({ phase: 'paused', left: 80000 }); assert.deepEqual(since(), ['pause', '♪blue/silent']);
  lesson({ left: 80000 }); assert.deepEqual(since(), ['resume', '♪blue/board']);
  lesson({ left: 30000, sealed: true }); assert.deepEqual(since(), ['seal', '♪blue/sealed']);
  const last = since(30000);
  assert.deepEqual([last.filter(name => name === 'count').length, last.filter(name => name !== 'count')], [10, ['♪blue/countdown']], 'one tick for every number, over silence');
  lesson({ phase: 'ended', left: null, sealed: true }); assert.deepEqual(since(), ['end', '♪blue/silent']);
});

test('soundtrack: the music that comes next is loaded before it is needed', t => {
  const { lesson, receive, since, prepared } = listen(t, { phase: 'lobby', left: null });
  since(500); assert.deepEqual(prepared, ['blue'], 'the game starts on it, so it waits in the lobby');
  lesson({ left: 120000 }); since(500); assert.deepEqual(prepared, ['blue']);
  receive({ type: 'scores', scores: scores(0, 50) }); since(500); assert.deepEqual(prepared, ['blue', 'red']);
});

test('soundtrack: the class quiz has its own quiet music, a cue for each stage and three ticks', t => {
  const { lesson, view, receive, since } = listen(t); since();
  const quiz = (stage, left) => ({ quiz: { id: 1, stage, left, eras: ['1920', '1930', '1940'] } });
  lesson(quiz('notice', 5000)); assert.deepEqual(since(), ['quiz', '♪blue/quiz']);
  lesson(quiz('ask', 7000)); receive({ type: 'quiz-count', count: { answered: 3, total: 9 } });
  assert.deepEqual([since(3000), view.quizCount.answered], [['quizAsk'], 3]);
  assert.deepEqual(since(4000), Array(3).fill('quizTick'));
  lesson(quiz('hold', 1000)); assert.deepEqual(since(1000), ['quizHold']);
  lesson(quiz('result', 10000)); assert.deepEqual(since(9000), ['quizResult']);
  lesson({}); assert.deepEqual([since(), view.quiz], [['♪blue/board'], null]);
});

test('soundtrack: raids sound only while the TV shows them, and a raid that was cut gets no result', t => {
  const { raid, end, receive, since } = listen(t); since();
  raid('가'); assert.deepEqual(since(), ['raid', '♪blue/raid']);
  raid('나'); receive({ type: 'watch-shock', id: '나', shocks: 1, totalStolen: 5 }); assert.deepEqual(since(), []);
  receive({ type: 'watch-shock', id: '가', shocks: 1, totalStolen: 5 }); assert.deepEqual(since(), ['shock:blue']);
  since(15000); end('나'); end('가', 1); assert.deepEqual(since(), ['stolen:blue']);
  assert.deepEqual(since(RESULT_MS), ['♪blue/board']);
  since(BOARD_MS); raid('다'); since(15000); end('다'); assert.equal(since().at(-1), 'escaped:red');
  since(RESULT_MS + BOARD_MS); raid('라'); since(3000); end('라'); assert.deepEqual(since(), []);
});

test('soundtrack: the hidden lead stays hidden, the winner gets their theme', t => {
  const { lesson, receive, since, track } = listen(t); since();
  receive({ type: 'scores', scores: scores(0, 50) });
  assert.deepEqual(since(LEAD_HOLD_MS + 500), ['lead:red', '♪red/board']);
  lesson({ left: 30000, sealed: true }); since();
  receive({ type: 'scores', scores: scores(500, 50) }); track.flips(['blue']);
  assert.deepEqual(since(15000), []);
  receive({ type: 'teacher-welcome', lesson: { phase: 'playing', left: 15000, sealed: true }, scores: scores(500, 50), roster: [] });
  assert.deepEqual(since(), [], 'nor does a reconnect tell');
  lesson({ phase: 'ended', left: null, sealed: true }); receive({ type: 'ending', ending: { film: 'guardian', at: 1 } }); since();
  lesson({ phase: 'ended', left: null }); receive({ type: 'ending', ending: null }); receive({ type: 'scores', scores: scores(500, 50) }); track.flips(['blue']);
  receive({ type: 'results', results: { at: 2, winner: 'blue' } }); assert.deepEqual(since(), []);
  track.show.onSlide('winner'); assert.deepEqual(since(), ['winner', '♪show-blue/show']);
  track.show.onSlide('awards'); assert.deepEqual(track.show.onAwards(2), [0, .5]); assert.deepEqual(since(), ['award', 'award']);
  track.show.onSlide('stats'); assert.deepEqual(since(), ['♪show-blue/silent']);
  lesson({ phase: 'lobby', left: null }); receive({ type: 'results', results: null }); assert.equal(since().at(-1), '♪lobby/lobby');
});

test('soundtrack: a TV that joins midway starts on the leader\'s music without replaying the past', t => {
  const contam = [{ id: 1, era: '1920', status: 'planted' }];
  const { receive, since, track } = listen(t, { event: { left: 30000 } }, { scores: scores(10, 40), contam });
  assert.deepEqual(since(1000), ['♪red/alert']);
  receive({ type: 'contam-log', log: [{ ...contam[0], status: 'fixed' }, { id: 2, era: '1930', status: 'planted' }] });
  assert.deepEqual(since(), ['bait', 'cleanse']);
  track.flips(['blue']); track.flips(['red']); assert.deepEqual(since(), ['flip'], 'changes in quick succession share one phrase');
  receive({ type: 'teacher-welcome', lesson: { phase: 'playing', left: 20000 }, scores: scores(50, 40), roster: [], contam });
  assert.deepEqual([since(1000), since(LEAD_HOLD_MS)], [['♪red/board'], ['lead:blue', '♪blue/board']], 'a reconnect alone does not change sides');
});

test('soundtrack: trouble with the sound never reaches the scoreboard', t => {
  t.mock.method(console, 'error', () => {});
  const { view } = connect(t), broken = createSoundtrack({ view }, new Proxy({}, { get() { throw new Error('no sound'); } }));
  Object.assign(view, { lesson: { phase: 'playing' }, scores: scores() });
  for (const run of [() => broken.on('welcome'), () => broken.tick(), () => broken.flips(['blue']), () => broken.show.onSlide('winner'), () => broken.show.onAwards(3)]) assert.doesNotThrow(run);
});
test('replay: figures walk evenly from one recorded position to the next', () => {
  const replay = { attacker: { player: { x: 0, y: 0, direction: 'up', moving: false } }, defender: { player: null },
    moves: [[100, 0, 10, 0, 3, 1], [150, 1, 5, 5, 0, 0], [200, 0, 20, 0, 3, 1], [1200, 0, 30, 0, 3, 1]] };
  const attacker = pathOf(replay, 'attacker'), xs = [0, 25, 50, 100, 150, 200].map(t => poseAt(attacker, t).x);
  assert.deepEqual(xs, [0, 2.5, 5, 10, 15, 20]);
  assert.equal(poseAt(attacker, 150).moving, true);
  assert.deepEqual([poseAt(attacker, 700).x, poseAt(attacker, 700).moving], [20, false], 'rests where it stood');
  assert.equal(poseAt(attacker, 1150).x, 25, 'and sets off just before the next position');
  assert.deepEqual([poseAt(attacker, 5000).x, poseAt(attacker, 5000).moving], [30, false]);
  assert.equal(poseAt(pathOf(replay, 'defender'), 100), null, 'not on the map before its first position');
});
test('graph: round scales for any game', () => {
  assert.deepEqual([0, 20, 21, 85, 130, 900, 2600].map(niceTop), [20, 20, 50, 100, 150, 1000, 3000]);
  assert.deepEqual([60, 300, 900, 1800, 2700, 5400].map(minuteStep), [.5, 1, 2, 5, 10, 15]);
});
