import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomEngine } from '../server/RoomEngine.js';
import { dealQuestion } from '../server/dealQuestion.js';
import { pickEras } from '../server/quiz.js';
import { ERAS, allRecords, recordById, samePeriod } from '../src/prototype/minigames/wiring.js';
import { frequencyRecords } from '../src/prototype/minigames/frequency.js';
import { MISSION_POOL, createMissionRound } from '../src/prototype/minigames/missionTypes.js';
import { createRepairRound } from '../src/prototype/minigames/repair.js';
import { doorFor, map, roomFor, terminalFor, isNearTerminal, validPosition } from '../src/prototype/map.js';
import { Recommender } from '../src/prototype/recommend.js';
import { MIN_OPEN_ERAS } from '../src/shared/rules.js';
// Eras a teacher has closed for a class: nobody gets in, and nothing of theirs is shown or asked.
const without = closed => ERAS.filter(era => !closed.includes(era));
const data = (out, type, to) => out.find(o => o.data.type === type && (to === undefined || o.to === to))?.data;
const near = era => { const t = terminalFor(era); return [-58, 50].map(dy => ({ x: t.x, y: t.y + dy })).find(p => validPosition(p.x, p.y) && isNearTerminal(p, t)); };
const TYPES = [...new Set(MISSION_POOL)].filter(type => !['wiring', 'frequency'].includes(type));   // Those two show their own era alone.
// A, C are Guardians and B, D Luddites.
function classroom({ closed = ['1980'], start = true } = {}) {
  const room = new RoomEngine({ deal: dealQuestion });
  room.joinTeacher('t', 'hash', 0);
  for (const name of ['A', 'B', 'C', 'D']) room.join(name.toLowerCase(), name, `t${name}`, 0);
  const out = room.command('t', { type: 'eras-set', closed }, 0);
  if (start) room.command('t', { type: 'start', minutes: 15 }, 0);
  return { room, out };
}

test('no mission and no repair shows anything of a closed era', () => {
  for (const closed of [['1980'], ['1960', '1980'], ['1910', '1920', '1930', '1980'], ['1910', '1930', '1940', '1980']]) {
    const open = without(closed), foreign = new Set(closed.flatMap(era => [...frequencyRecords[era].map(r => r.word), ...allRecords.filter(r => r.era === era).flatMap(r => [r.id, r.author, r.keyword.split(' · ')[0]])]));
    for (const era of open) for (const { word } of frequencyRecords[era]) foreign.delete(word);
    for (const r of allRecords) if (open.includes(r.era)) for (const value of [r.author, r.keyword.split(' · ')[0]]) foreign.delete(value);
    for (const era of open) {
      for (const type of TYPES) for (let n = 0; n < 12; n++) {
        const { drawers = [], ...round } = createMissionRound(era, type, Math.random, 0, open), shown = [];
        JSON.stringify(round, (key, value) => { if (typeof value === 'string') shown.push(value); return value; });
        assert.deepEqual(shown.filter(value => foreign.has(value)), [], `${type} in ${era}`);
        assert.ok(!drawers.some(id => closed.includes(id)));
        if (type === 'mail') assert.ok(round.order.every(id => drawers.includes(recordById(id).era)) && round.order.some(id => !samePeriod(recordById(id).era, era)));
        if (type === 'filter') assert.equal(round.order.length, round.works.length + 3);
      }
      for (const kind of ['barricade', 'broken']) {
        const eras = createRepairRound(kind, era, Math.random, open).order.map(id => recordById(id).era);
        assert.equal(new Set(eras).size, kind === 'broken' ? 4 : 3); assert.ok(eras.every(id => open.includes(id)));
      }
    }
  }
});

test('the emergency check neither asks about a closed era, nor offers its works, nor pays there', () => {
  for (const closed of [['1980'], ['1910', '1920', '1930', '1980']]) {
    const open = without(closed), scores = Object.fromEntries(ERAS.map(era => [era, { blue: 0, red: 0 }]));
    const hidden = new Set(allRecords.filter(r => closed.includes(r.era)).flatMap(r => [r.title, r.author]));
    for (const r of allRecords) if (open.includes(r.era)) { hidden.delete(r.title); hidden.delete(r.author); }
    for (let n = 0; n < 400; n++) {
      const deal = dealQuestion({ eras: open, shown: open });
      assert.ok(open.includes(recordById(deal.work).era)); assert.equal(new Set(deal.options).size, 4);
      assert.deepEqual(deal.options.filter(option => hidden.has(option)), []);
      assert.ok(pickEras(scores, Math.random, open).every(era => open.includes(era)));
    }
  }
});

test('a teacher closes eras before the game only, and leaves enough of them open', () => {
  const { room, out } = classroom({ start: false });
  assert.deepEqual(data(out, 'lesson', '*').lesson.closed, ['1980']);
  assert.match(data(room.command('t', { type: 'eras-set', closed: ERAS.slice(0, ERAS.length - MIN_OPEN_ERAS + 1) }, 0), 'error').message, /최소/);
  assert.equal(room.command('a', { type: 'eras-set', closed: [] }, 0).some(o => o.data.type === 'lesson'), false, 'students cannot');
  assert.deepEqual(room.lesson.closed, ['1980']);
  // The eras to ask about follow: one that is closed drops out, and nothing left means all of them.
  room.command('t', { type: 'quiz-set', auto: true, eras: ['1970', '1980'] }, 0); assert.deepEqual(room.lesson.quizSet.eras, ['1970']);
  room.command('t', { type: 'eras-set', closed: ['1970'] }, 0); assert.equal(room.lesson.quizSet.eras, null);
  room.command('t', { type: 'eras-set', closed: ['1980', 'x'] }, 0); assert.deepEqual(room.lesson.closed, ['1980']);
  room.command('t', { type: 'start', minutes: 15 }, 0);
  assert.match(data(room.command('t', { type: 'eras-set', closed: [] }, 1000), 'error').message, /시작 전/);
  // It stays with the room: over a reset, and over a restart of the server.
  room.command('t', { type: 'end' }, 2000); room.command('t', { type: 'reset' }, 3000);
  assert.deepEqual(room.lessonView(3000).closed, ['1980']);
  assert.deepEqual(new RoomEngine({ lesson: structuredClone(room.lesson) }).openEras, without(['1980']));
  room.command('t', { type: 'eras-set', closed: [] }, 4000); assert.equal('closed' in room.lessonView(4000), false);
  assert.deepEqual(new RoomEngine({ lesson: { phase: 'lobby' } }).openEras, ERAS, 'rooms from before have every era');
});

test('what an unreset game left in an era goes when it is closed', () => {
  const { room } = classroom({ closed: [] });
  room.command('a', { type: 'open', era: '1980', ...near('1980') }, 1000); room.command('a', { type: 'close' }, 1000);
  room.sessions.get('a').game.addSabotage({ kind: 'broken', era: '1980', until: null }); room.sessions.get('a').game.addSabotage({ kind: 'broken', era: '1950', until: null });
  room.command('a', { type: 'trap', era: '1980' }, 1000);
  Object.assign(room.scores['1980'], { blue: 30, red: 10 }); Object.assign(room.scores['1950'], { blue: 0, red: 10 });
  room.command('t', { type: 'end' }, 2000); room.command('t', { type: 'opening' }, 3000);
  const out = room.command('t', { type: 'eras-set', closed: ['1980'] }, 4000);
  assert.deepEqual(room.scores['1980'], { blue: 0, red: 0 }); assert.deepEqual(room.scores['1950'], { blue: 0, red: 10 });
  assert.equal(room.me('a').trap, null);
  assert.deepEqual(data(out, 'state', 'a').state.sabotages.map(s => s.era), ['1950']);
  assert.deepEqual(room.profiles.get('tA').game.parked, {});
});

test('nobody gets into a closed era, and nothing can be done to it', () => {
  const { room } = classroom();
  assert.match(data(room.command('a', { type: 'open', era: '1980', ...near('1980') }, 1000), 'error').message, /폐쇄/);
  assert.equal(room.sessions.get('a').game.snapshot.terminalOpen, false);
  room.command('a', { type: 'open', era: '1970', ...near('1970') }, 1000); assert.equal(room.sessions.get('a').game.snapshot.terminal, '1970');
  assert.deepEqual(room.command('a', { type: 'trap', era: '1980' }, 1000), []);
  room.sessions.get('b').profile.sabotageRights = 1; room.command('b', { type: 'sabotage-start' }, 1000);
  assert.ok(data(room.command('b', { type: 'sabotage', kind: 'broken', era: '1980' }, 1000), 'error'));
  assert.equal(room.me('b').sabotageRights, 1);
});

test('one era always stays usable: the last of four open ones cannot be shut as well', () => {
  const { room } = classroom({ closed: ['1910', '1920', '1930', '1980'] }), game = room.sessions.get('b').game;
  for (const era of ['1940', '1950', '1960']) game.addSabotage({ kind: 'barricade', era, until: 1e9 });
  room.sessions.get('a').profile.sabotageRights = 1; room.sessions.get('a').pending = 'tB';
  game.removeSabotage(s => s.era === '1960'); game.addSabotage({ kind: 'broken', era: '1960', until: null });
  assert.match(data(room.command('a', { type: 'sabotage', kind: 'barricade', era: '1970' }, 1000), 'error').message, /전체/);
});

test('in a raid the door of a closed era is a wall, and the TV gets to know which ones are shut', () => {
  const { room } = classroom(); room.sessions.get('a').profile.raidRights = 1;
  const out = room.command('a', { type: 'raid' }, 1000), door = doorFor('1980'), at = { x: door.x - 12, y: door.y + 20 };
  assert.deepEqual(data(out, 'watch-start', 't').raid.room, [{ kind: 'closed', era: '1980' }]);
  assert.deepEqual(data(out, 'raid', 'a').room, [], 'students know it from the lesson');
  const s = room.sessions.get('a'); s.player = { ...at, direction: 'right', moving: true };
  assert.ok(data(room.command('a', { type: 'move', x: door.x + 9, y: at.y, direction: 'right', moving: true }, 1500), 'correction'));
  const other = doorFor('1970'); s.player = { x: other.x + other.width + 12, y: at.y, direction: 'left', moving: true };
  assert.equal(data(room.command('a', { type: 'move', x: other.x + 9, y: at.y, direction: 'left', moving: true }, 2000), 'correction'), undefined);
});

test('the bait and what it is offered with stay within the open eras', () => {
  for (let n = 0; n < 60; n++) {
    const { room } = classroom({ closed: ['1970', '1980'] }), authors = new Set(allRecords.filter(r => ['1970', '1980'].includes(r.era)).map(r => r.author));
    for (const r of allRecords) if (!['1970', '1980'].includes(r.era)) authors.delete(r.author);
    room.command('t', { type: 'event' }, 1000);
    const s = room.sessions.get('b');
    s.game.practise('puzzle', '1950', 1000);
    // Finish whatever is open: the offer follows a completed mission.
    const { round } = s.game.snapshot; let out = [];
    for (const { id } of [...round.pieces].sort((a, b) => a.id - b.id)) out = room.command('b', { type: 'extra', value: id }, 1000);
    const { offer } = data(out, 'bait-offer', 'b'), wrong = offer.options.find(option => option !== s.bait.truth);
    assert.ok(offer.options.every(option => !['1970', '1980'].includes(option) && !authors.has(option)));
    const planted = data(room.command('b', { type: 'bait', value: wrong }, 1000), 'contaminated');
    assert.ok(planted.state.sabotages.every(x => !['1970', '1980'].includes(x.era) && x.options.every(option => !['1970', '1980'].includes(option) && !authors.has(option))));
  }
});

test('results name a closed era without points, and nobody is sent there', () => {
  const { room } = classroom();
  Object.assign(room.scores['1910'], { blue: 20, red: 0 });
  room.command('t', { type: 'end' }, 1000); room.command('t', { type: 'reveal' }, 2000);
  const { eras, teams, winner } = room.lesson.results;
  assert.deepEqual(eras.at(-1), { era: '1980', blue: 0, red: 0, owner: 'closed' }); assert.equal(eras[1].owner, 'empty');
  assert.deepEqual([teams.blue.held, teams.red.held, winner], [1, 0, 'blue']);
  const scores = Object.fromEntries(ERAS.map(era => [era, era === '1980' ? { blue: 0, red: 0 } : { blue: 30, red: 0 }]));
  const state = { online: true, connected: true, room: 'R', name: 'A', me: { team: 'blue', missions: 0 }, scores, lesson: { phase: 'playing' }, closed: ['1980'], roomSabotages: () => [] };
  assert.notEqual(new Recommender().update(state).era, '1980'); assert.equal(new Recommender().update({ ...state, closed: [] }).era, '1980');
});

test('a closed room is dark from its back wall to the next, and no hall', () => {
  for (const era of ERAS) {
    const r = roomFor(era), t = terminalFor(era), d = doorFor(era);
    assert.ok(t.x > r.x && t.x < r.x + r.width && t.y > r.y && t.y < r.y + r.height, era);
    assert.ok(r.x + r.width <= d.x || r.x >= d.x + d.width, era);
    assert.ok(Math.abs(map.spawn.x - (r.x + r.width / 2)) > 90, era);
  }
});
