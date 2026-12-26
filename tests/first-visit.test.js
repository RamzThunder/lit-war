// The first mission a student finishes in an era pays more, so that everyone goes round all of them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomEngine } from '../server/RoomEngine.js';
import { GameState } from '../src/prototype/state/GameState.js';
import { SessionState } from '../src/prototype/network/SessionState.js';
import { ERAS } from '../src/prototype/minigames/wiring.js';
import { terminalFor } from '../src/prototype/map.js';
import { Recommender, pickEra, reasonFor } from '../src/prototype/recommend.js';
import { FIRST_VISIT_POINTS, FLAWLESS_POINTS, MISSION_POINTS, missionPoints } from '../src/shared/rules.js';
import { answer } from './answers.js';

const FULL = MISSION_POINTS + FLAWLESS_POINTS;
const near = era => { const t = terminalFor(era); return { x: t.x, y: t.y + 50 }; };
const data = (out, type, to) => out.find(o => o.data.type === type && (to === undefined || o.to === to))?.data;
const newRoom = () => { const room = new RoomEngine(); room.join('a', 'A', 'ta', 0); room.join('b', 'B', 'tb', 0); return room; };
const roundOf = (room, id = 'a') => room.sessions.get(id).game.snapshot.round;
const enter = (room, era, now, id = 'a') => { assert.ok(data(room.command(id, { type: 'open', era, ...near(era) }, now), 'state'), era); return roundOf(room, id); };
// Answers until the mission is done, and returns what it paid.
function finish(room, now, id = 'a') {
  for (let i = 0; i < 12 && !roundOf(room, id).complete; i++) room.command(id, answer(roundOf(room, id)), now + 10000);
  const { complete, points } = roundOf(room, id);
  assert.ok(complete);
  return points;
}
const visit = (room, era, now, id = 'a') => { enter(room, era, now, id); const points = finish(room, now, id); room.command(id, { type: 'close' }, now + 10000); return points; };

test('what a mission pays: finished, without a mistake, and the first in its era', () => {
  assert.equal(missionPoints({}), FULL);
  assert.equal(missionPoints({ mistakes: 1 }), MISSION_POINTS);
  assert.equal(missionPoints({ first: true }), FULL + FIRST_VISIT_POINTS);
  assert.equal(missionPoints({ mistakes: 3, first: true }), MISSION_POINTS + FIRST_VISIT_POINTS);
});

test('each student is paid once in each era, and the team gets exactly that', () => {
  const room = newRoom(), team = room.me('a').team, other = room.me('b').team;
  assert.deepEqual(room.me('a').visited, []);
  assert.equal(enter(room, '1930', 0).first, true);
  assert.equal(finish(room, 0), FULL + FIRST_VISIT_POINTS);
  assert.deepEqual(room.me('a').visited, ['1930']);
  const again = data(room.command('a', { type: 'next' }, 20000), 'state').state;
  assert.equal(again.round.first, undefined, 'one more at the same terminal');
  assert.equal('visited' in again, false, 'told once, with the student');
  assert.equal(finish(room, 20000), FULL);
  room.command('a', { type: 'close' }, 40000);
  assert.equal(visit(room, '1930', 50000), FULL, 'and after coming back');
  assert.equal(visit(room, '1950', 70000), FULL + FIRST_VISIT_POINTS);
  assert.equal(visit(room, '1930', 90000, 'b'), FULL + FIRST_VISIT_POINTS, 'a classmate has not been there');
  assert.equal(room.scores[1930][team], 3 * FULL + FIRST_VISIT_POINTS);
  assert.equal(room.scores[1930][other], FULL + FIRST_VISIT_POINTS);
  assert.equal(room.me('a').missions, 4);
});

test('opening a terminal is not yet a visit, and leaving does not lose it', () => {
  const room = newRoom();
  enter(room, '1930', 0); room.command('a', { type: 'close' }, 100);
  assert.deepEqual(room.me('a').visited, []);
  const back = enter(room, '1930', 200);
  assert.deepEqual([back.resumed, back.first], [true, true]);
  assert.equal(finish(room, 200), FULL + FIRST_VISIT_POINTS);
});

test('it is remembered over a reload and forgotten by a reset; a profile from before the rule starts afresh', () => {
  const room = newRoom(); room.joinTeacher('t', 'hash', 0); room.command('t', { type: 'start', minutes: 10 }, 0);
  visit(room, '1930', 0);
  const stored = structuredClone(room.takeDirty()['p:ta']);
  assert.deepEqual(stored.game.visited, ['1930']);
  const woken = new RoomEngine({ profiles: [['ta', stored]] });
  assert.equal(woken.restore(room.serialize('a')), true);
  assert.equal(visit(woken, '1930', 20000), FULL);
  room.command('t', { type: 'reset' }, 30000);
  assert.deepEqual(room.me('a').visited, []);
  const old = new RoomEngine({ profiles: [['ta', { ...stored, game: { missions: 7, sabotages: [], parked: {} } }]] });
  old.join('a', 'A', 'ta', 0);
  assert.equal(visit(old, '1930', 0), FULL + FIRST_VISIT_POINTS);
});

test('the exercise swaps the mission for the wiring, and keeps the bonus it has announced', () => {
  const state = new GameState(undefined, () => 0);   // Deals 키워드 기억 first.
  state.openTerminal('1950', 0); state.chooseGame('wiring');
  assert.deepEqual([state.snapshot.round.type, state.snapshot.round.first], ['wiring', true]);
});

test('a mission from the practice list is no visit', () => {
  const state = new GameState();
  state.practise('truth', '1930', 0);
  assert.equal(state.snapshot.round.first, undefined);
  for (let i = 0; i < 3; i++) state.submitExtra(answer(state.snapshot.round).value, { now: 1000 });
  assert.equal(state.snapshot.round.complete, true);
  assert.deepEqual(state.snapshot.visited, []);
});

test('the screen knows which eras are left, without those the class has closed', () => {
  const state = new SessionState();
  assert.deepEqual(state.unvisited, ERAS, 'alone in the room');
  Object.assign(state, { online: true, me: null });
  assert.deepEqual(state.unvisited, [], 'nothing is promised before the server has spoken');
  Object.assign(state, { me: { team: 'blue', visited: ['1910', '1950'] }, lesson: { closed: ['1980'] } });
  assert.deepEqual(state.unvisited, ['1920', '1930', '1940', '1960', '1970']);
});

test('an era not visited yet is recommended first, unless the team is ahead there and is needed elsewhere', () => {
  const board = scores => Object.fromEntries(ERAS.map(era => [era, scores[era] ?? { blue: 60, red: 0 }]));
  const pick = (scores, unvisited) => pickEra(board(scores), 'blue', new Set(), () => 0, unvisited);
  const losing = { 1920: { blue: 20, red: 25 }, 1950: { blue: 0, red: 50 }, 1970: { blue: 0, red: 0 } };
  assert.equal(pick(losing, []), '1920');
  assert.equal(pick(losing, ['1950', '1970']), '1950', 'far behind and new comes before close and known');
  assert.equal(pick(losing, ['1970', '1980']), '1970');
  assert.equal(pick(losing, ['1980']), '1920', 'safely ahead there: a losing era comes first');
  assert.equal(pick({ 1920: { blue: 25, red: 20 } }, ['1980']), '1920', 'a narrow lead is defended first');
  assert.equal(pick({}, ['1980']), '1980');
});

test('the reason names the bonus, and no more than that while the score is hidden', () => {
  const first = `첫 방문 +${FIRST_VISIT_POINTS}`;
  assert.equal(reasonFor({ blue: 20, red: 30 }, 'blue', true), `${first} · 한 판이면 역전`);
  assert.equal(reasonFor({ blue: 0, red: 40 }, 'blue', true), `${first} · 40점 차 열세`);
  assert.equal(reasonFor({ blue: 0, red: 0 }, 'blue', true), `${first} · 한 판이면 점령`);
  assert.equal(reasonFor({ blue: 90, red: 0 }, 'blue', true), first);
  // Ten behind, one mission with a mistake: still enough.
  assert.ok(missionPoints({ mistakes: 1, first: true }) > 10);
  const scores = Object.fromEntries(ERAS.map(era => [era, { blue: 10, red: 40 }])), me = { team: 'blue' };
  const view = unvisited => new Recommender().view('1930', { scores, me, lesson: { sealed: true }, unvisited }).reason;
  assert.equal(view(['1930']), `${first} · 점수 비공개`);
  assert.equal(view([]), '점수 비공개 · 마지막까지 한 판 더');
});
