import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomEngine, RULES, endingFilm } from '../server/RoomEngine.js';
import { map, solids, terminalFor, terminalRoute, doorFor, validPosition, isNearTerminal } from '../src/prototype/map.js';
import { wiringRecords, recordById, createWiringRound } from '../src/prototype/minigames/wiring.js';
import { createRepairRound, repairAnswer } from '../src/prototype/minigames/repair.js';
import { createMissionRound } from '../src/prototype/minigames/missionTypes.js';
import { GameState } from '../src/prototype/state/GameState.js';
import { createExtraRound, extraTarget, COOKING } from '../src/prototype/minigames/extraMissions.js';
import { createFrequencyRound, frequencyRecords } from '../src/prototype/minigames/frequency.js';
import { FIRST_VISIT_POINTS, FLAWLESS_POINTS, MAX_PLAYERS, MISSION_POINTS, toNextRaid, toNextSabotage } from '../src/shared/rules.js';
import { joinHost, newCode } from '../src/teacher/room.js';
const FLAWLESS = MISSION_POINTS + FLAWLESS_POINTS, FIRST = FIRST_VISIT_POINTS;
const near = era => { const t=terminalFor(era); return [-58,50].map(dy=>({x:t.x,y:t.y+dy})).find(p=>validPosition(p.x,p.y)&&isNearTerminal(p,t)); };
const progress = ({ done, total, ready }) => ({ done, total, ready });
const data = (out, type, to) => out.find(o => o.data.type === type && (to === undefined || o.to === to))?.data;
function mission(room, id, era = '1920', now = 1000) {
  room.command(id, { type: 'open', era, ...near(era) }, now);
  let out = [];
  for (const work of room.sessions.get(id).game.snapshot.round.works) out = room.command(id, { type: 'connect', author: work, work }, now);
  room.command(id, { type: 'close' }, now);
  return out;
}
const setup = () => {
  const room = new RoomEngine({}, () => .92);
  room.join('a', 'A', 'ta', 0); room.join('b', 'B', 'tb', 0); room.join('c', 'C', 'tc', 0); room.join('d', 'D', 'td', 0);
  return room;
};
test('capacity, duplicate names, alternating teams and profile reuse on rejoin', () => {
  const room = new RoomEngine();
  room.join('one', '학생1', 'token1', 0);
  assert.throws(() => room.join('two', '학생1', 'token2', 0));
  for (let i = 2; i <= MAX_PLAYERS; i++) room.join(String(i), `학생${i}`, `token${i}`, 0);
  assert.throws(() => room.join('more', '더', 'more', 0), /35명/);
  const teams = room.players().map(p => p.team);
  assert.equal(teams.filter(t => t === 'blue').length, 18, 'an odd class splits 18 to 17');
  const team = room.me('one').team;
  room.remove('one'); room.join('again', '학생1', 'token1', 0);
  assert.equal(room.me('again').team, team, 'same token keeps its team');
});
test('missions award team points per era; sabotage every 5, live raid at 5, 15, 25', () => {
  const room = setup();
  const team = room.me('a').team;
  let out;
  const earned = {};
  for (let i = 1; i <= 25; i++) {
    out = mission(room, 'a', i % 2 ? '1920' : '1950', 1000 * i);
    const right = data(out, 'right');
    if (right) earned[i] = right.rights.join('+');
    // The countdown on the student screen reaches zero exactly when the server pays out.
    assert.equal(toNextRaid(i - 1) === 1, Boolean(right?.rights.includes('raid')), `raid countdown before mission ${i}`);
    assert.equal(toNextSabotage(i - 1) === 1, Boolean(right?.rights.includes('sabotage')), `sabotage countdown before mission ${i}`);
  }
  assert.deepEqual(earned, { 5: 'raid+sabotage', 10: 'sabotage', 15: 'raid+sabotage', 20: 'sabotage', 25: 'raid+sabotage' });
  assert.equal(room.scores['1920'][team], 13 * FLAWLESS + FIRST); assert.equal(room.scores['1950'][team], 12 * FLAWLESS + FIRST);
  assert.deepEqual({ s: room.me('a').sabotageRights, r: room.me('a').raidRights }, { s: 5, r: 3 });
  assert.ok(data(out, 'scores', '*'));
  const dirty = room.takeDirty(); assert.ok(dirty['p:ta'] && dirty.scores);
});
test('server checks the claimed position against the requested terminal', () => {
  const room = setup();
  assert.equal(data(room.command('a', { type: 'open', era: '1920', ...map.spawn }), 'error').message.includes('가까이'), true);
  assert.equal(data(room.command('a', { type: 'open', era: '1920', ...near('1950') }), 'error').message.includes('가까이'), true);
  assert.equal(data(room.command('a', { type: 'open', era: '1920', ...near('1920') }), 'state').state.terminal, '1920');
  assert.deepEqual(room.command('a', { type: 'move', x: 480, y: 360, direction: 'up', moving: true }), [], 'no position relay outside raids');
});
test('server judges filter and chronology without accepting a direct score command', () => {
  const room = setup();
  const player = room.sessions.get('a');
  for (const type of ['filter', 'chronology']) {
    player.game = new GameState({ terminalOpen: true, terminal: '1930', round: createMissionRound('1930', type, () => .4) });
    const round = player.game.snapshot.round;
    if (type === 'filter') {
      for (const id of round.order) room.command('a', { type: 'classify', id, era: wiringRecords['1930'].some(r => r.id === id) ? 'current' : 'other' });
    } else {
      const order = [...round.order].sort((a, b) => {
        const left = recordById(a), right = recordById(b);
        return left.year - right.year || left.title.localeCompare(right.title, 'ko');
      });
      for (const id of order) room.command('a', { type: 'shelve', id });
    }
  }
  assert.equal(room.scores['1930'].blue, 2 * FLAWLESS);
  assert.deepEqual(room.command('a', { type: 'score', amount: 999 }), []);
  assert.equal(room.scores['1930'].blue, 2 * FLAWLESS);
});
test('server judges every additional mission before awarding points', () => {
  const room = setup();
  const player = room.sessions.get('a');
  for (const type of ['engine', 'upload', 'truth', 'mail', 'cooking', 'fishing', 'puzzle']) {
    player.game = new GameState({ terminalOpen: true, terminal: '1930', round: createExtraRound('1930', type, () => .3) });
    let round = player.game.snapshot.round;
    const total = type === 'truth' ? round.claims.length : type === 'mail' ? round.order.length : type === 'cooking' ? COOKING['1930'].steps.length : type === 'puzzle' ? round.pieces.length : 3;
    for (let i = 0; i < total; i++) {
      const value = type === 'fishing' ? round.concepts[i].word : extraTarget(round);
      const out = room.command('a', { type: 'extra', value });
      round = data(out, 'state').state.round;
      assert.equal(data(out, 'state').result, i === total - 1 ? 'complete' : 'correct');
    }
  }
  assert.equal(room.scores['1930'].blue, 7 * FLAWLESS);
  assert.deepEqual(room.command('a', { type: 'score', amount: 9999 }), []);
  assert.equal(room.scores['1930'].blue, 7 * FLAWLESS);
});
test('server reports a wrong answer in every mission and in repairs, even on the first try', () => {
  const room = setup(), player = room.sessions.get('a');
  const answer = (round, message, terminal = '1930') => {
    player.game = new GameState({ terminalOpen: true, terminal, round, sabotages: [] });
    const before = structuredClone(room.scores), { result, state } = data(room.command('a', message, 9000), 'state');
    assert.equal(result, 'incorrect', `${round.type} ${JSON.stringify(message)}`);
    assert.equal(state.round.complete, false);
    assert.deepEqual(room.scores, before, 'a wrong answer takes no points');
  };
  const deal = type => createMissionRound('1930', type, () => .4, 0);
  const memory = deal('memory'); answer(memory, { type: 'recall', word: memory.order[1] });
  const shooter = deal('shooter'); answer(shooter, { type: 'shoot', word: shooter.concepts[0].word });
  const identity = deal('identity'); answer(identity, { type: 'identify', author: identity.order[0], work: identity.order[1], swiped: true });
  const filter = deal('filter'); answer(filter, { type: 'classify', id: filter.order[0], era: filter.works.includes(filter.order[0]) ? 'other' : 'current' });
  const chronology = deal('chronology'); answer(chronology, { type: 'shelve', id: [...chronology.order].sort((a, b) => recordById(b).year - recordById(a).year)[0] });
  const wiring = createWiringRound('1930'); answer(wiring, { type: 'connect', author: wiring.works[0], work: wiring.works[1] });
  answer(createFrequencyRound('1930'), { type: 'lock', value: 0 });
  for (const type of ['engine', 'upload', 'truth', 'mail', 'cooking', 'fishing', 'puzzle']) {
    const round = createExtraRound('1930', type, () => .3), right = extraTarget(round);
    const value = { engine: right % 10 > 4 ? right - 2 : right + 2, truth: !right, mail: right === '1910' ? '1920' : '1910', cooking: 2, puzzle: 2, fishing: round.pond?.find(word => !round.concepts.some(c => c.word === word)) }[type] ?? '틀린 키워드';
    answer(round, { type: 'extra', value });
  }
  const repair = createRepairRound('broken', '1930'); answer(repair, { type: 'pick', id: repairAnswer(repair)[1] }, null);
});
test('team sabotage types, caps and broken terminal repair', () => {
  const room = setup();
  const red = room.sessions.get('b'); red.profile.sabotageRights = 2;
  const target = data(room.command('b', { type: 'sabotage-start' }, 10), 'sabotage-target');
  assert.equal(target.kind, 'broken'); assert.equal(target.max, 1);
  const victim = [...room.sessions.values()].find(x => x.name === target.name);
  room.command(victim.id, { type: 'open', era: '1940', ...near('1940') }, 10);
  assert.ok(data(room.command('b', { type: 'sabotage', kind: 'barricade', era: '1940' }, 11), 'error'));
  const out = room.command('b', { type: 'sabotage', kind: 'broken', era: '1940' }, 20);
  assert.equal(data(out, 'sabotaged', victim.id).state.terminalOpen, false);
  assert.ok(data(room.command(victim.id, { type: 'open', era: '1940', ...near('1940') }, 40), 'error'));
  assert.ok(data(room.command(victim.id, { type: 'repair', kind: 'broken', era: '1940', ...map.spawn }, 40), 'error'));
  const opened = data(room.command(victim.id, { type: 'repair', kind: 'broken', era: '1940', ...near('1940') }, 40), 'state').state.round;
  let last;
  for (const id of repairAnswer(opened)) last = room.command(victim.id, { type: 'pick', id }, 41);
  assert.equal(data(last, 'state').result, 'repaired');
  assert.equal(room.state(victim.id, 50).sabotages.length, 0);
  const blue = room.sessions.get('a'); blue.profile.sabotageRights = 4;
  for (const era of ['1910','1920','1930']) {
    const pick = data(room.command('a', { type: 'sabotage-start' }, 60), 'sabotage-target');
    assert.equal(pick.kind, 'barricade'); assert.equal(pick.max, 3);
    assert.ok(data(room.command('a', { type: 'sabotage', kind: 'barricade', era }, 61), 'sabotage-done'));
  }
  assert.equal(RULES.barricadeMs, 120000);
  assert.ok(doorFor('1920'));
});
test('sabotage reaches offline enemies through their stored profile', () => {
  const room = setup();
  const s = room.sessions.get('a'); s.profile.sabotageRights = 1;
  for (const x of [...room.sessions.values()]) if (x.id !== 'a' && x.profile.team !== s.profile.team) room.remove(x.id);
  const target = data(room.command('a', { type: 'sabotage-start' }, 10), 'sabotage-target');
  assert.ok(data(room.command('a', { type: 'sabotage', kind: 'barricade', era: '1930' }, 11), 'sabotage-done'));
  const token = [...room.profiles.entries()].find(([, p]) => p.name === target.name)[0];
  assert.equal(room.profiles.get(token).game.sabotages.length, 1);
  room.join('back', target.name, token, 12);
  assert.equal(room.state('back', 12).sabotages[0].era, '1930');
});
// A raid with student A standing at `from`, and what the server answers to their next positions.
function walker(from, now = 1000) {
  const room = setup(); room.sessions.get('a').profile.raidRights = 1; room.command('a', { type: 'raid' }, now);
  Object.assign(room.sessions.get('a'), { player: { ...from, direction: 'down', moving: false }, lastMove: now });
  return (x, y, at) => !data(room.command('a', { type: 'move', x, y, direction: 'down', moving: true }, now + at), 'correction');
}
test('live raid: whoever turns a corner is not sent back, but nobody gets through a wall', () => {
  // Down along the hall side of a wall and in at the door: the straight line between the two positions cuts the corner.
  const door = doorFor('1930'), hall = door.x + door.width + 7, edge = door.y - 5;
  assert.equal(validPosition((hall + hall - 7) / 2, edge - 2), false, 'the corner is in the way');
  assert.ok(walker({ x: hall, y: edge - 5 })(hall - 7, edge + 2, 100), 'round the corner');
  assert.ok(walker({ x: hall - 7, y: edge + 2 })(hall, edge - 5, 100), 'and back');
  const other = door.x - 7;
  assert.ok(validPosition(hall, door.y - 30) && validPosition(other, door.y - 30));
  assert.equal(walker({ x: hall, y: door.y - 30 })(other, door.y - 30, 1000), false, 'the other side of the wall');
});
test('live raid: a late position counts for the time it was late, and no more', () => {
  const { x, y } = map.entry, step = 13;
  const move = walker({ x, y });
  assert.ok(move(x, y - step, 200), 'held up on the way'); assert.ok(move(x, y - 2 * step, 203), 'and the next one right behind it');
  assert.equal(move(x, y - 8 * step, 210), false, 'too far for that');
  const run = walker({ x, y }); let far = 0;
  for (let i = 1; i <= 20; i++) if (run(x, y - far - 20, i * 100)) far += 20;
  assert.ok(far <= 330, `${far} in two seconds: nobody runs faster than the walk for long`);
});
test('map: no two pieces of a wall leave a seam that a figure could be caught on', () => {
  for (const a of solids) for (const b of solids) assert.ok(a === b || a.x !== b.x || a.width !== b.width || a.y + a.height !== b.y, JSON.stringify([a, b]));
});
test('live raid: positions relayed only between the pair, shock range/cooldown/stun/limit, steal, end', () => {
  const room = setup();
  const a = room.sessions.get('a'); a.profile.raidRights = 1;
  for (let i = 0; i < 3; i++) mission(room, [...room.sessions.values()].find(x => x.profile.team !== a.profile.team).id, '1950', 5);
  const out = room.command('a', { type: 'raid' }, 1000);
  const attack = data(out, 'raid', 'a'); assert.equal(attack.role, 'attacker');
  const defenderId = out.find(o => o.data.role === 'defender').to;
  assert.equal(room.me('a').raidRights, 0);
  assert.ok(data(room.command('a', { type: 'open', era: '1920', ...near('1920') }, 1001), 'error'), 'no terminals during raid');
  // Defender syncs its position with the first move; attacker walks up from the entry.
  room.command(defenderId, { type: 'move', x: map.entry.x, y: map.entry.y - 44, direction: 'down', moving: false }, 1100);
  assert.equal(data(room.command('a', { type: 'shock' }, 1100), 'shock-miss').reason.includes('가까이'), true);
  const step = room.command('a', { type: 'move', x: map.entry.x, y: map.entry.y - 24, direction: 'up', moving: true }, 1300);
  assert.equal(step[0].to, defenderId, 'move relayed to the defender only');
  assert.equal(data(room.command('a', { type: 'move', x: map.entry.x, y: 100, direction: 'up', moving: true }, 1350), 'correction').player.y, map.entry.y - 24);
  const shock = room.command('a', { type: 'shock' }, 1400);
  assert.equal(data(shock, 'shock', defenderId).shocks, 1);
  assert.equal(data(shock, 'shock', defenderId).stolen, 5);
  assert.ok(data(room.command(defenderId, { type: 'move', x: map.entry.x, y: map.entry.y - 64, direction: 'up', moving: true }, 1500), 'correction'), 'stunned');
  const move = { type: 'move', x: map.entry.x, y: map.entry.y - 60, direction: 'up', moving: true };
  assert.ok(data(room.command(defenderId, move, 2000), 'peer', 'a'), 'defender can escape');
  assert.ok(data(room.command('a', move, 2000), 'correction'), 'attacker cannot follow during recovery');
  assert.equal(data(room.command('a', { type: 'shock' }, 2500), 'shock-miss').reason.includes('무적'), true, 'invulnerable right after stun');
  assert.equal(data(room.command('a', { type: 'shock' }, 4000), 'shock', 'a').shocks, 2);
  const blue = room.scores['1950'][a.profile.team]; assert.equal(blue, 10);
  assert.deepEqual(room.tick(15999), []);
  const end = room.tick(16000);
  assert.equal(data(end, 'raid-end', 'a').shocks, 2); assert.equal(data(end, 'raid-end', defenderId).stolen, 10);
  assert.deepEqual(room.command('a', { type: 'move', x: map.entry.x, y: map.entry.y - 44, direction: 'up', moving: true }, 16100), []);
});
test('raid without a free target keeps the right; disconnect ends the raid for the partner', () => {
  const room = new RoomEngine({}, () => 0);
  room.join('a', 'A', 'ta', 0); room.sessions.get('a').profile.raidRights = 1;
  assert.ok(data(room.command('a', { type: 'raid' }, 10), 'error'));
  assert.equal(room.me('a').raidRights, 1);
  room.join('b', 'B', 'tb', 0);
  room.command('a', { type: 'raid' }, 20);
  assert.equal(data(room.remove('b', 30), 'raid-end', 'a').reason.includes('끊김'), true);
  assert.equal(room.raids.size, 0);
});
test('hibernation restore keeps open rounds and profiles', () => {
  const room = setup();
  room.command('a', { type: 'open', era: '1930', ...near('1930') }, 1);
  const stored = room.takeDirty();
  const profiles = Object.entries(stored).filter(([k]) => k.startsWith('p:')).map(([k, v]) => [k.slice(2), structuredClone(v)]);
  const restored = new RoomEngine({ scores: stored.scores, profiles });
  assert.equal(restored.restore(room.serialize('a')), true);
  assert.equal(restored.state('a').round.era, '1930');
  assert.equal(restored.me('a').team, room.me('a').team);
  assert.equal(restored.restore({ id: 'x', name: 'X', token: 'missing', game: {} }), false);
});
test('students can enter only after a teacher opens the room', () => {
  const room = new RoomEngine();
  assert.equal(room.open, false);
  assert.throws(() => room.assertOpen(), /아직 열리지 않은 방/);
  room.joinTeacher('t', 'hash', 0);
  assert.equal(room.open, true);
  assert.doesNotThrow(() => room.assertOpen());
  const restored = new RoomEngine({ lesson: room.lesson });
  assert.equal(restored.open, true, 'opened state survives a restart');
});
test('opening video: no timer, students report finishing, start waits for everyone online', () => {
  const room = new RoomEngine({}, () => .92);
  room.joinTeacher('t', 'hash', 0);
  room.join('a', 'A', 'ta', 0); room.join('b', 'B', 'tb', 0);
  assert.equal(data(room.command('a', { type: 'opening-done' }, 0), 'lesson', '*'), undefined, 'ignored outside the opening');
  const opening = data(room.command('t', { type: 'opening' }, 10), 'lesson', '*').lesson;
  assert.deepEqual(progress(opening.opening), { done: 0, total: 2, ready: false });
  assert.equal(opening.left, null, 'timer does not run');
  assert.equal(room.nextDeadline(), Infinity);
  assert.equal(data(room.command('a', { type: 'open', era: '1920', ...near('1920') }, 20), 'error').message, '영상·튜토리얼 종료 후 게임 시작');
  assert.deepEqual(progress(data(room.command('a', { type: 'opening-done' }, 30), 'lesson', '*').lesson.opening), { done: 1, total: 2, ready: false });
  assert.deepEqual(room.command('a', { type: 'opening-done' }, 31), [], 'reported once');
  assert.match(data(room.command('t', { type: 'start', minutes: 30 }, 40), 'error').message, /1\/2명 완료/);
  // A reload keeps the finished state; a student who leaves no longer blocks the start.
  room.remove('a'); room.join('a2', 'A', 'ta', 50);
  assert.equal(room.welcome('a2', 50).openingWatched, true);
  const left = room.remove('b', 60);
  assert.deepEqual(progress(data(left, 'lesson', '*').lesson.opening), { done: 1, total: 1, ready: true });
  room.join('b2', 'B', 'tb', 70);
  assert.equal(room.welcome('b2', 70).openingWatched, false);
  assert.ok(data(room.command('t', { type: 'start', minutes: 30, force: true }, 80), 'lesson', '*'), 'teacher may start without waiting');
  assert.equal(room.lesson.phase, 'playing'); assert.equal(room.lesson.opening, null);
});
test('opening status: students report loading/playing and the teacher roster shows it', () => {
  const room = new RoomEngine({}, () => .92);
  room.joinTeacher('t', 'hash', 0); room.join('a', 'A', 'ta', 0);
  assert.deepEqual(room.command('a', { type: 'opening-status', status: 'loading', pct: 30 }, 1), [], 'ignored outside the opening');
  const started = room.command('t', { type: 'opening' }, 2);
  assert.deepEqual(data(started, 'roster', 't').roster[0].opening, { status: 'waiting' });
  assert.deepEqual(data(room.command('a', { type: 'opening-status', status: 'loading', pct: 250 }, 3), 'roster', 't').roster[0].opening, { status: 'loading', pct: 100 });
  assert.deepEqual(room.command('a', { type: 'opening-status', status: 'hacked' }, 4), [], 'unknown status ignored');
  assert.deepEqual(data(room.command('a', { type: 'opening-status', status: 'playing' }, 5), 'roster', 't').roster[0].opening, { status: 'playing' });
  assert.deepEqual(data(room.command('a', { type: 'opening-status', status: 'tutorial' }, 5), 'roster', 't').roster[0].opening, { status: 'tutorial' });
  assert.equal(room.lessonView(5).opening.ready, false, 'tutorial is not ready until completion');
  assert.ok(data(room.command('t', { type: 'start', minutes: 30 }, 5), 'error'), 'start waits for tutorial completion');
  assert.deepEqual(data(room.command('a', { type: 'opening-done' }, 6), 'roster', 't').roster[0].opening, { status: 'done' });
  room.command('t', { type: 'opening' }, 7);
  assert.deepEqual(room.roster()[0].opening, { status: 'waiting' }, 'replay resets statuses');
  room.command('a', { type: 'opening-done' }, 8); room.command('t', { type: 'start', minutes: 30 }, 9);
  assert.equal(room.roster()[0].opening, null, 'no status outside the opening');
});
test('leaving the game tab: counted during the opening and the game, shown to teachers, told on return', () => {
  const room = new RoomEngine({}, () => .92);
  room.joinTeacher('t', 'hash', 0); room.join('a', 'A', 'ta', 0);
  assert.deepEqual(room.command('a', { type: 'focus', away: true }, 1), [], 'not counted while waiting to start');
  room.command('t', { type: 'start', minutes: 30 }, 2);
  const left = room.command('a', { type: 'focus', away: true }, 1000);
  assert.equal(data(left, 'roster', 't').roster[0].away, true);
  assert.match(data(left, 'feed', 't').item.text, /A 수업 이탈 \(1번째\)/);
  assert.deepEqual(room.command('a', { type: 'focus', away: true }, 1500), [], 'still away: no second count');
  assert.equal(room.roster(4000)[0].awayFor, 3000);
  const back = room.command('a', { type: 'focus', away: false }, 13000);
  assert.deepEqual(data(back, 'away-back', 'a'), { type: 'away-back', count: 1, seconds: 12, reason: 'tab' });
  assert.equal(data(back, 'roster', 't').roster[0].away, false);
  const fs = room.command('a', { type: 'focus', away: true, reason: 'fullscreen' }, 14000);
  assert.equal(room.roster()[0].awayCount, 2);
  assert.equal(room.roster(14000)[0].awayFor, 0);
  room.command('a', { type: 'focus', away: false }, 14500);
  room.command('a', { type: 'focus', away: true, ms: 9000 }, 20000);
  assert.equal(room.roster(20000)[0].awayFor, 9000, 'duration counts from when the game went off screen');
  room.command('a', { type: 'focus', away: false }, 20500);
  room.command('a', { type: 'focus', away: true, ms: 1e9 }, 30000);
  assert.equal(room.roster(30000)[0].awayFor, 60000, 'capped at a minute');
  assert.equal(data(fs, 'roster', 't').roster[0].awayReason, 'fullscreen');
  assert.match(data(fs, 'feed', 't').item.text, /A 수업 이탈 \(2번째\)/);
  room.command('t', { type: 'end' }, 15000);
  assert.equal(room.roster()[0].away, false, 'ending the game clears the warning');
  room.command('t', { type: 'reset' }, 16000);
  assert.equal(room.roster()[0].awayCount, 0, 'reset clears the count');
});
test('opening restart clears progress; finishing all students unlocks start', () => {
  const room = new RoomEngine({}, () => .92);
  room.joinTeacher('t', 'hash', 0); room.join('a', 'A', 'ta', 0);
  room.command('t', { type: 'opening' }, 0); room.command('a', { type: 'opening-done' }, 1);
  assert.equal(room.lessonView(2).opening.ready, true);
  const firstId = room.lessonView(2).opening.id;
  room.command('t', { type: 'opening' }, 3);
  assert.equal(room.lessonView(4).opening.done, 0, 'replay asks everyone to watch again');
  assert.notEqual(room.lessonView(4).opening.id, firstId, 'replay gets a new id so clients restart the film');
  assert.equal(data(room.command('t', { type: 'opening' }, 5), 'lesson', '*').lesson.phase, 'opening');
  room.command('a', { type: 'opening-done' }, 6);
  assert.equal(data(room.command('t', { type: 'start', minutes: 30 }, 7), 'lesson', '*').lesson.phase, 'playing');
  assert.equal(data(room.command('t', { type: 'opening' }, 8), 'error').message, '게임 중에는 오프닝 재생 불가');
});
test('teacher claims room: lobby blocks missions, start/pause/resume/end timer, wrong key rejected', () => {
  const room = new RoomEngine({}, () => .92);
  room.join('a', 'A', 'ta', 0);
  assert.equal(room.welcome('a', 0).lesson.phase, 'free');
  assert.equal(room.command('a', { type: 'open', era: '1920', ...near('1920') }, 0)[0].data.type, 'state', 'free room plays without a teacher');
  room.command('a', { type: 'close' }, 0);
  const welcome = room.joinTeacher('t', 'hash', 0);
  assert.equal(welcome.lesson.phase, 'lobby');
  assert.equal(welcome.roster[0].name, 'A');
  assert.throws(() => room.joinTeacher('t2', 'other', 0));
  assert.doesNotThrow(() => room.joinTeacher('t3', 'hash', 0));
  assert.equal(data(room.command('a', { type: 'open', era: '1920', ...near('1920') }, 10), 'error').message, '게임 시작 전');
  assert.equal(data(room.command('a', { type: 'start' }, 10), 'error').message, '게임 시작 전', 'students cannot send teacher commands');
  assert.equal(data(room.command('t', { type: 'start', minutes: 0 }, 10), 'error').message, '수업 시간은 1~90분');
  const start = room.command('t', { type: 'start', minutes: 5 }, 1000);
  assert.deepEqual(data(start, 'lesson', '*').lesson, { phase: 'playing', durationMs: 300000, left: 300000, event: null, opening: null });
  assert.equal(room.nextDeadline(), 76000, 'the first quiz with 75% of the time left');
  room.lesson.quizMarks = [];
  assert.equal(room.nextDeadline(), 151000, 'auto alert at half of a short lesson');
  room.command('a', { type: 'open', era: '1920', ...near('1920') }, 2000);
  const paused = room.command('t', { type: 'pause' }, 61000);
  assert.equal(data(paused, 'lesson', '*').lesson.left, 240000);
  assert.equal(data(paused, 'state', 'a').state.terminalOpen, false, 'pause closes open terminals');
  assert.equal(room.nextDeadline(), Infinity);
  assert.equal(data(room.command('t', { type: 'resume' }, 100000), 'lesson', '*').lesson.left, 240000);
  assert.equal(room.tick(339999).filter(o => o.data.type === 'lesson' && o.data.lesson.phase === 'ended').length, 0);
  assert.equal(room.tick(340000).filter(o => o.data.type === 'lesson').at(-1).data.lesson.phase, 'ended', 'timer ends the lesson (and any running alert)');
  assert.equal(room.lesson.event, null);
  assert.ok(data(room.command('a', { type: 'open', era: '1920', ...near('1920') }, 340001), 'error'));
  assert.equal(room.takeDirty().lesson.phase, 'ended');
  assert.equal(room.remove('t3').length, 0);
  assert.equal(room.teachers.size, 1);
});
test('teacher reset zeroes scores and rights, kick closes a student, feed reports rights', () => {
  const room = setup();
  room.joinTeacher('t', 'hash', 0); room.command('t', { type: 'start', minutes: 30 }, 0);
  let feed = [];
  for (let i = 0; i < 5; i++) feed.push(...mission(room, 'a', '1920', 1000));
  assert.equal(room.scores['1920'][room.profiles.get('ta').team], 5 * FLAWLESS + FIRST);
  assert.ok(feed.some(o => o.to === 't' && o.data.type === 'feed' && o.data.item.text.includes('방해 공작 권한')));
  assert.equal(room.roster().find(p => p.name === 'A').missions, 5);
  room.command('t', { type: 'end' }, 2000);
  const reset = room.command('t', { type: 'reset' }, 3000);
  assert.equal(data(reset, 'lesson', '*').lesson.phase, 'lobby');
  assert.equal(room.scores['1920'].blue + room.scores['1920'].red, 0);
  assert.equal(room.me('a').missions, 0); assert.equal(room.me('a').sabotageRights, 0);
  const kick = room.command('t', { type: 'kick', name: 'B' }, 3000);
  assert.equal(kick[0].to, 'b'); assert.equal(kick[0].close, 4004); assert.equal(kick[0].data.fatal, true);
  assert.ok(data(room.command('t', { type: 'kick', name: '없음' }, 3000), 'error'));
});
test('teachers spectate live raids: start snapshot, moves, shocks, end, and mid-raid welcome', () => {
  const room = setup();
  room.joinTeacher('t', 'hash', 0); room.command('t', { type: 'start', minutes: 30 }, 0);
  for (let i = 0; i < 10; i++) mission(room, 'a', '1920', 1000);
  const start = room.command('a', { type: 'raid' }, 2000);
  const watch = data(start, 'watch-start', 't').raid;
  assert.equal(watch.attacker.name, 'A'); assert.equal(watch.left, RULES.raidMs);
  assert.deepEqual({ x: watch.attacker.player.x, y: watch.attacker.player.y }, map.entry);
  const defender = start.find(o => o.data.role === 'defender').to;
  const move = room.command(defender, { type: 'move', x: map.entry.x, y: map.entry.y - 30, direction: 'down', moving: false }, 2100);
  assert.equal(data(move, 'watch-move', 't').role, 'defender');
  assert.equal(room.teacherWelcome(2200).raids[0].defender.player.y, map.entry.y - 30, 'a teacher joining mid-raid sees positions');
  const shock = room.command('a', { type: 'shock' }, 2600);
  assert.equal(data(shock, 'watch-shock', 't').shocks, 1);
  const end = room.tick(2000 + RULES.raidMs);
  assert.equal(data(end, 'watch-end', 't').shocks, 1);
  assert.equal(room.teacherWelcome(20000).raids.length, 0);
});
test('guardian trap: breaking the decoy fails and triggers a counter raid, or auto-steal when the owner is away', () => {
  const room = setup();
  assert.equal(room.profiles.get('ta').team, 'blue'); assert.equal(room.profiles.get('tb').team, 'red');
  assert.equal(data(room.command('b', { type: 'trap', era: '1930' }, 0), 'error').message, '함정 설치는 보존관 전용');
  assert.equal(data(room.command('a', { type: 'trap', era: '1930' }, 0), 'me').me.trap, '1930');
  for (let i = 0; i < 5; i++) mission(room, 'b', '1920', 1000);
  room.command('b', { type: 'sabotage-start' }, 1000); room.sessions.get('b').pending = 'ta';
  const sprung = room.command('b', { type: 'sabotage', kind: 'broken', era: '1930' }, 1000);
  assert.equal(data(sprung, 'sabotage-done', 'b').trapped, true);
  assert.equal(data(sprung, 'trap-sprung', 'a').by, 'B');
  const counter = data(sprung, 'raid', 'a');
  assert.equal(counter.role, 'attacker'); assert.equal(counter.counter, true); assert.equal(counter.opponent.name, 'B');
  assert.equal(room.me('b').sabotageRights, 0); assert.equal(room.me('a').trap, null);
  assert.equal(room.sessions.get('a').game.hasSabotage('broken', '1930', 1000), false, 'the decoy is not broken');
  room.tick(1000 + RULES.raidMs);
  // Owner away: points are taken automatically.
  room.profiles.get('tc').trap = '1940'; room.remove('c');
  for (let i = 0; i < 5; i++) mission(room, 'b', '1920', 20000);
  room.command('b', { type: 'sabotage-start' }, 20000); room.sessions.get('b').pending = 'tc';
  const before = room.scores['1920'].red;
  const away = room.command('b', { type: 'sabotage', kind: 'broken', era: '1940' }, 20000);
  assert.equal(data(away, 'trap-penalty', 'b').stolen, RULES.trapSteal);
  assert.equal(room.scores['1920'].red, before - RULES.trapSteal);
  assert.deepEqual(room.lesson.highlight, { weight: 55, kind: 'trap', name: 'C', team: 'blue', line: `${RULES.trapSteal}점 탈취`, other: 'B' });
  assert.equal(room.profiles.get('ta').stats.traps, 1, 'a counter raid counts as a sprung trap'); assert.equal(room.profiles.get('tc').stats.traps, 1);
});
test('a guardian trap covers its era in every guardian room, is used up, and stays hidden from luddites', () => {
  const room = setup();
  room.command('a', { type: 'trap', era: '1930' }, 0);
  assert.deepEqual(room.me('c').traps, [{ era: '1930', by: 'A' }], 'teammates see the trap');
  assert.equal(room.me('b').traps, undefined); assert.equal(JSON.stringify(room.welcome('b', 0)).includes('"traps"'), false, 'luddites are never told');
  const breakIn = (now, target, era) => { room.sessions.get('b').profile.sabotageRights = 1; room.command('b', { type: 'sabotage-start' }, now); room.sessions.get('b').pending = target; return room.command('b', { type: 'sabotage', kind: 'broken', era }, now); };
  // B breaks 1930 in C's room; A's trap springs, C is told who saved the terminal, A strikes back.
  const sprung = breakIn(1000, 'tc', '1930');
  assert.equal(data(sprung, 'sabotage-done', 'b').trapped, true); assert.equal(data(sprung, 'sabotage-done', 'b').name, 'A');
  assert.equal(data(sprung, 'trap-saved', 'c').owner, 'A'); assert.equal(data(sprung, 'trap-saved', 'a'), undefined);
  assert.equal(data(sprung, 'raid', 'a').role, 'attacker');
  assert.equal(room.sessions.get('c').game.hasSabotage('broken', '1930', 1000), false);
  assert.deepEqual(data(sprung, 'me', 'c').me.traps, [], 'the spent trap leaves every guardian screen');
  room.tick(1000 + RULES.raidMs);
  assert.equal(data(breakIn(20000, 'tc', '1930'), 'sabotage-done', 'b').trapped, undefined, 'a spent trap does not spring twice');
  assert.equal(room.sessions.get('c').game.hasSabotage('broken', '1930', 20000), true);
});
test('the guardians hold at most three trapped eras, one owner each', () => {
  const room = new RoomEngine({}, () => .92);
  for (let i = 0; i < 10; i++) room.join(`p${i}`, `학생${i}`, `t${i}`, 0);
  const [g1, g2, g3, g4, g5] = [...room.sessions.values()].filter(s => s.profile.team === 'blue').map(s => s.id);
  const set = (id, era) => { const out = room.command(id, { type: 'trap', era }, 0); return data(out, 'error', id)?.message ?? data(out, 'me', id).me.trap; };
  assert.equal(set(g1, '1910'), '1910'); assert.equal(set(g2, '1920'), '1920');
  assert.match(set(g3, '1910'), /함정이 있는 시대/); assert.equal(set(g3, '1930'), '1930');
  assert.match(set(g4, '1940'), /3곳 모두 사용 중/); assert.equal(room.me(g4).trap, null);
  assert.equal(set(g1, '1950'), '1950', 'moving my own trap is allowed when the places are full');
  assert.equal(set(g2, null), null); assert.equal(set(g4, '1940'), '1940', 'a freed place can be taken');
  assert.match(set(g5, '1980'), /3곳 모두 사용 중/);
  assert.deepEqual(room.me(g5).traps.map(t => t.era).sort(), ['1930', '1940', '1950']);
});
test('contamination alert: luddite bait (one try) lands in a guardian room, guardian cleanses once for a bigger reward', () => {
  const room = setup();
  room.joinTeacher('t', 'hash', 0); room.command('t', { type: 'start', minutes: 30 }, 0);
  assert.equal(data(room.command('t', { type: 'event' }, 1000), 'lesson', '*').lesson.event.left, RULES.eventMs);
  const done = mission(room, 'b', '1920', 2000);
  const offer = data(done, 'bait-offer', 'b').offer;
  assert.equal(offer.options.length, 4);
  const { truth } = room.sessions.get('b').bait;
  const wrong = offer.options.find(v => v !== truth);
  const red = room.scores['1920'].red;
  const planted = room.command('b', { type: 'bait', value: wrong }, 2000);
  assert.equal(data(planted, 'bait-result', 'b').ok, true);
  assert.equal(room.scores['1920'].red, red + RULES.baitPoints);
  const victimId = planted.find(o => o.data.type === 'contaminated').to;
  const contam = room.state(victimId, 2000).sabotages.find(x => x.kind === 'contam');
  assert.equal(contam.truth, undefined, 'the answer is not sent to clients');
  assert.ok(contam.options.includes(truth));
  assert.equal(room.teacherWelcome(2000).contam[0].status, 'planted');
  assert.equal(room.teacherWelcome(2000).contam[0].era, contam.era, 'contam log names the era so screens can flag it');
  const blue = room.scores['1920'].blue;
  const fixed = room.command(victimId, { type: 'cleanse', id: contam.id, value: truth, ...near(contam.era) }, 3000);
  assert.equal(data(fixed, 'cleanse-result', victimId).correct, true);
  assert.deepEqual([room.lesson.highlight.kind, room.lesson.highlight.team, /^「.+」 (시대|작가) 복원$/.test(room.lesson.highlight.line)], ['cleanse', 'blue', true]);
  assert.equal(room.scores['1920'].blue, blue + RULES.cleansePoints); assert.deepEqual([RULES.baitPoints, RULES.cleansePoints], [20, 30]);
  assert.equal(room.state(victimId, 3000).sabotages.some(x => x.kind === 'contam'), false);
  // Picking the true value wastes the bait.
  const again = mission(room, 'b', '1920', 4000);
  assert.ok(data(again, 'bait-offer', 'b'));
  const failed = room.command('b', { type: 'bait', value: room.sessions.get('b').bait.truth }, 4000);
  assert.equal(data(failed, 'bait-result', 'b').ok, false);
  assert.equal(room.sessions.get('b').bait, null);
  // The alert ends by itself after a minute; no more offers.
  assert.equal(room.tick(1000 + RULES.eventMs).filter(o => o.data.type === 'lesson').at(-1).data.lesson.event, null);
  assert.equal(data(mission(room, 'b', '1920', 70000), 'bait-offer', 'b'), undefined);
});

const lessonRoom = () => {
  const room = setup();
  room.joinTeacher('t', 'hash', 0);
  room.command('t', { type: 'start', minutes: 1 }, 1000);
  room.lesson.eventFired = true;  // Keep the automatic alert out of these timing checks.
  return room;
};
const scoreTargets = out => out.filter(o => o.data.type === 'scores').map(o => o.to);

test('the last 30 seconds hide live scores from students but not the teacher', () => {
  const room = lessonRoom();
  const endsAt = room.lesson.endsAt;
  assert.equal(room.nextDeadline() <= endsAt - RULES.sealScoresMs, true);
  assert.equal(room.tick(endsAt - RULES.sealScoresMs - 1).length, 0);
  const sealed = room.tick(endsAt - RULES.sealScoresMs);
  assert.equal(data(sealed, 'lesson').lesson.sealed, true);
  const frozen = structuredClone(room.scores);
  const out = mission(room, 'a', '1920', endsAt - 20000);
  assert.deepEqual(scoreTargets(out), ['t']);
  assert.notDeepEqual(room.scores, frozen);
  assert.deepEqual(room.welcome('b', endsAt - 10000).scores, frozen);
  assert.deepEqual(room.teacherWelcome(endsAt - 10000).scores, room.scores);
});

test('ending plays only after the game and reveals the final score to everyone', () => {
  const room = lessonRoom();
  assert.equal(data(room.command('t', { type: 'ending' }, 2000), 'error').message, '게임 종료 후 엔딩 재생 가능');
  room.scores['1920'].blue = 10;
  room.command('t', { type: 'end' }, 3000);
  assert.equal(room.lesson.sealed, true);
  const started = data(room.command('t', { type: 'ending' }, 4000), 'ending', 't').ending;
  assert.deepEqual(started, { film: 'guardian', at: 4000 });
  assert.equal(room.command('a', { type: 'ending' }, 4100).some(o => o.data.type === 'ending'), false);
  assert.deepEqual(room.command('t', { type: 'reveal', at: 1 }, 5000), []);
  const revealed = room.command('t', { type: 'reveal', at: 4000 }, 5000);
  assert.deepEqual(scoreTargets(revealed), ['*']);
  assert.equal(data(revealed, 'lesson').lesson.sealed, undefined);
  assert.equal(room.welcome('b', 5000).scores['1920'].blue, 10);
});

test('ending film follows eras held, with equal counts as a draw', () => {
  const scores = eras => Object.fromEntries(Object.keys(wiringRecords).map(era => [era, eras[era] ?? { blue: 0, red: 0 }]));
  assert.equal(endingFilm(scores({ 1920: { blue: 90, red: 0 } })), 'guardian');
  assert.equal(endingFilm(scores({ 1920: { blue: 90, red: 0 }, 1930: { blue: 0, red: 10 }, 1940: { blue: 0, red: 10 } })), 'luddite');
  assert.equal(endingFilm(scores({ 1920: { blue: 90, red: 0 }, 1930: { blue: 0, red: 10 } })), 'draw');
  assert.equal(endingFilm(scores({})), 'draw');
});

test('starting a new game clears the seal and the pending ending', () => {
  const room = lessonRoom();
  room.command('t', { type: 'end' }, 3000);
  room.command('t', { type: 'ending' }, 4000);
  const out = room.command('t', { type: 'start', minutes: 5 }, 5000);
  assert.equal(room.lesson.sealed, false);
  assert.equal(data(out, 'ending', 't').ending, null);
  assert.deepEqual(scoreTargets(out), ['*']);
});

test('a live raid shock stays off student sockets during the hidden last 30 seconds', () => {
  const room = lessonRoom();
  room.scores['1920'] = { blue: 50, red: 50 };
  const [attacker, defender] = ['a', 'b'].map(id => room.sessions.get(id));
  room.tick(room.lesson.endsAt - RULES.sealScoresMs);
  const raid = { id: 'r', attacker: 'a', defender: 'b', endsAt: room.lesson.endsAt, shocks: 0, stolen: 0, cooldownUntil: 0, stunUntil: 0, invulnUntil: 0 };
  room.raids.set('r', raid); attacker.raid = defender.raid = 'r';
  attacker.player = { x: 100, y: 100, direction: 'up', moving: false }; defender.player = { x: 100, y: 110, direction: 'up', moving: false };
  const out = room.command('a', { type: 'shock' }, room.lesson.endsAt - 20000);
  assert.equal(raid.shocks, 1);
  assert.deepEqual(scoreTargets(out), ['t']);
});

test('results name awards and the best moment, and give each student their own card', () => {
  const room = lessonRoom();
  room.tick(room.lesson.endsAt - RULES.sealScoresMs);
  room.scores['1920'] = { blue: 0, red: 10 };
  const flipAt = room.lesson.endsAt - 12000;
  mission(room, 'a', '1920', flipAt);
  mission(room, 'a', '1920', flipAt);
  room.command('t', { type: 'end' }, flipAt + 1000);
  assert.equal(room.teacherWelcome(flipAt + 1000).results, null);
  room.command('t', { type: 'ending' }, flipAt + 2000);
  const out = room.command('t', { type: 'reveal' }, flipAt + 3000);
  const shared = data(out, 'results', 't').results;
  assert.deepEqual(shared.blow, { name: 'A', team: 'blue', era: '1920', from: 'red', at: 48, left: 1 });
  const restorer = shared.awards.find(award => award.id === 'restorer');
  assert.deepEqual([restorer.name, restorer.value], ['A', 2]);
  assert.equal(JSON.stringify(shared).includes('"ta"'), false);
  assert.deepEqual(data(out, 'results', 'a').mine.awards.map(award => award.id), ['restorer', 'flawless', 'clutch']);
  assert.deepEqual(data(out, 'results', 'b').mine.awards, []);
  assert.equal(room.welcome('a', flipAt + 4000).mine.missions, 2);
  room.command('t', { type: 'reset' }, flipAt + 5000);
  assert.equal(room.lesson.results, null);
  assert.equal(room.lesson.highlight, null);
  assert.deepEqual([room.lesson.takes, room.lesson.flow], [{}, null]);
  assert.equal(room.profiles.get('ta').stats.clutch, 0);
});

const raidOn = (room, at) => {
  const [attacker, defender] = ['a', 'b'].map(id => room.sessions.get(id));
  attacker.profile.team = 'blue'; defender.profile.team = 'red'; attacker.profile.raidRights = 1;
  for (const id of ['c', 'd']) room.sessions.get(id).raid = 'busy';
  room.command('a', { type: 'raid' }, at);
  const raid = [...room.raids.values()][0];
  attacker.player = { x: 288, y: 500, direction: 'up', moving: true };
  defender.player = { x: 288, y: 520, direction: 'up', moving: true };
  return raid;
};

test('the best raid becomes a clipped replay that only teachers receive', () => {
  const room = lessonRoom();
  room.scores['1920'] = { blue: 40, red: 40 };
  const raid = raidOn(room, 2000);
  room.command('b', { type: 'move', x: 288, y: 519, direction: 'up', moving: true }, 2200);
  room.command('a', { type: 'shock' }, 12000);
  room.tick(raid.endsAt);
  assert.equal(room.lesson.replay.kind, 'shock');
  assert.equal(room.lesson.replay.durationMs, 9000 );
  assert.equal(room.lesson.replay.shocks[0].t, 7200);
  assert.deepEqual(room.lesson.replay.attacker.player.x, 288);
  room.command('t', { type: 'end' }, 20000);
  const out = room.command('t', { type: 'reveal' }, 21000);
  assert.equal(data(out, 'results', 't').results.replay.weight, undefined);
  assert.equal(data(out, 'results', 't').results.replay.defender.name, 'B');
  assert.equal(data(out, 'results', 'a').results.replay, undefined);
  assert.deepEqual(data(out, 'results', 't').results.highlight, { kind: 'raid', name: 'A', team: 'blue', line: '감전 1회 · 5점 탈취', other: 'B' });
  assert.equal(room.welcome('a', 22000).results.replay, undefined);
  assert.equal(room.teacherWelcome(22000).results.replay.kind, 'shock');
  room.command('t', { type: 'reset' }, 23000);
  assert.equal(room.lesson.replay, null);
});

test('a clean escape can be replayed but a raid cut off by the teacher cannot', () => {
  const room = lessonRoom();
  const raid = raidOn(room, 2000);
  room.tick(raid.endsAt);
  assert.equal(room.lesson.replay.kind, 'escape');
  const other = lessonRoom();
  raidOn(other, 2000);
  other.command('t', { type: 'pause' }, 3000);
  assert.equal(other.lesson.replay, null);
  assert.equal(other.raidTracks.size, 0);
});

test('the staged comeback route is walkable and ends beside every terminal', () => {
  for (const terminal of map.terminals) {
    const route = terminalRoute(terminal.era);
    for (let leg = 1; leg < route.length; leg++) for (let step = 0; step <= 40; step++) {
      const x = route[leg - 1].x + (route[leg].x - route[leg - 1].x) * step / 40, y = route[leg - 1].y + (route[leg].y - route[leg - 1].y) * step / 40;
      assert.equal(validPosition(x, y), true, `${terminal.era} ${x},${y}`);
    }
    assert.equal(isNearTerminal(route.at(-1), terminal), true);
  }
});
test('the TV volume is kept with the room, clamped, and never sent to students', () => {
  const room = setup();
  room.joinTeacher('t1', 'hash', 0); room.joinTeacher('t2', 'hash', 0);
  assert.equal(room.teacherWelcome(0).sound, null);
  const out = room.command('t1', { type: 'sound', music: 140, effects: 33.4, muted: true }, 0);
  assert.deepEqual(out.map(o => o.to), ['t1', 't2']);
  assert.deepEqual(data(out, 'sound').sound, { music: 100, effects: 33, muted: true });
  for (const bad of [{ music: 'x', effects: 50 }, { effects: 50 }, { music: NaN, effects: 50 }]) assert.deepEqual(room.command('t1', { type: 'sound', ...bad }, 0), []);
  room.command('t1', { type: 'reset' }, 0);
  assert.deepEqual(room.teacherWelcome(0).sound, { music: 100, effects: 33, muted: true }, 'a new game keeps the volume');
  assert.equal('sound' in room.lessonView(0), false);
  assert.equal(room.command('a', { type: 'sound', music: 0, effects: 0 }, 0).some(o => o.data.type === 'sound'), false, 'students cannot set it');
});
test('a new number code never lands in a room that was used before', () => {
  const room = new RoomEngine();
  room.joinTeacher('t', 'hash', 0, { fresh: true });
  assert.equal(room.open, true);
  assert.throws(() => room.joinTeacher('t2', 'hash', 0, { fresh: true }), error => error.taken === true);
  assert.equal(room.isTeacher('t2'), false);
  room.joinTeacher('t2', 'hash', 0);  // going back to the room still works
  assert.equal(room.isTeacher('t2'), true);
});
test('students type the short address for number codes, and codes are four digits', () => {
  assert.equal(joinHost('7392', '2030.gugeo.party'), 'gugeo.party');
  assert.equal(joinHost('7392', 'lit-war-multiplayer.gugeo.workers.dev'), 'gugeo.party');
  assert.equal(joinHost('CLASS301', '2030.gugeo.party'), '2030.gugeo.party');
  assert.equal(joinHost('0301', '2030.gugeo.party'), 'gugeo.party', 'the fixed code of a class');
  assert.equal(joinHost('03011', '2030.gugeo.party'), '2030.gugeo.party');
  assert.equal(joinHost('7392', '127.0.0.1:5173'), '127.0.0.1:5173');
  for (let i = 0; i < 200; i++) assert.match(newCode(), /^[1-9]\d{3}$/);
});
test('the winning blow is the winners\' last mission that took an era they kept', () => {
  const room = lessonRoom(), at = seconds => 1000 + seconds * 1000;
  const act = (id, era, seconds) => { room.tick(at(seconds)); return mission(room, id, era, at(seconds)); };
  act('a', '1920', 5);                         // blue takes 1920
  act('b', '1930', 8);                         // red takes 1930
  act('c', '1930', 10); act('c', '1930', 12);  // blue takes it over
  act('c', '1930', 15);                        // more of the same is no new blow
  act('b', '1950', 20);                        // red's last one, but red loses
  room.tick(at(60));
  assert.equal(room.lesson.phase, 'ended');
  const blow = data(room.command('t', { type: 'reveal' }, at(61)), 'results', 't').results.blow;
  assert.deepEqual(blow, { name: 'C', team: 'blue', era: '1930', from: 'tie', at: 12, left: 48 });
});
test('an era that was taken back leaves no winning blow behind', () => {
  const room = lessonRoom();
  mission(room, 'a', '1920', 6000);
  room.scores['1920'].red = 50; room.tick(7000);   // a raid turned it
  assert.deepEqual(room.lesson.takes, {});
  room.scores['1920'].red = 0; room.tick(8000);    // and turned it back
  room.command('t', { type: 'end' }, 9000);
  assert.equal(data(room.command('t', { type: 'reveal' }, 9500), 'results', 't').results.blow, null);
});
test('the course of the game is sampled, leaves out pauses, and goes to teachers only', () => {
  const room = lessonRoom(), at = seconds => 1000 + seconds * 1000;
  for (const seconds of [4, 6, 8, 12]) { mission(room, 'a', '1920', at(seconds)); room.tick(at(seconds) + 10); }
  room.command('t', { type: 'pause' }, at(20)); room.tick(at(50)); room.command('t', { type: 'resume' }, at(100));
  mission(room, 'b', '1930', at(105)); room.tick(at(105) + 10);  // 25 seconds of play
  room.tick(at(111)); room.tick(at(141));                        // hidden from 30 on, over at 60
  const out = room.command('t', { type: 'reveal' }, at(145)), { flow } = data(out, 'results', 't').results;
  assert.deepEqual(flow, { points: [[0, 0, 0], [6, 2 * FLAWLESS + FIRST, 0], [12, 4 * FLAWLESS + FIRST, 0], [25, 4 * FLAWLESS + FIRST, FLAWLESS + FIRST], [60, 4 * FLAWLESS + FIRST, FLAWLESS + FIRST]], marks: [['sealed', 31, 60]], played: 60 });
  assert.equal(data(out, 'results', 'a').results.flow, undefined);
});
