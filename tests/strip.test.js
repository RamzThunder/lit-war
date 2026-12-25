import test from 'node:test';
import assert from 'node:assert/strict';
import { stripView } from '../src/prototype/ui/bindStrip.js';
import { reviewLines } from '../src/prototype/minigames/review.js';
import { createMissionRound } from '../src/prototype/minigames/missionTypes.js';
import { createFrequencyRound } from '../src/prototype/minigames/frequency.js';
import { COOKING } from '../src/prototype/minigames/extraMissions.js';
import { ERAS } from '../src/prototype/minigames/wiring.js';
import { Recommender } from '../src/prototype/recommend.js';
import { SessionState } from '../src/prototype/network/SessionState.js';
import { BAIT_POINTS, CLEANSE_POINTS, nextRights, rightsAt } from '../src/shared/rules.js';

const NOW = 1000;
const scores = () => Object.fromEntries(ERAS.map(era => [era, { blue: 0, red: 0 }]));
// The strip reads the real client state, so a renamed field breaks these tests too.
function online(team, { missions = 3, left = 522000, event = null, sealed = false, sabotages = [], ...me } = {}) {
  const state = new SessionState();
  Object.assign(state, { online: true, connected: true, me: { team, missions, ...me }, scores: { ...scores(), 1930: { blue: 40, red: 45 } } });
  state.remote = { ...state.remote, sabotages };
  state.lesson = { phase: 'playing', endsAt: NOW + left, event: event ? { endsAt: NOW + event } : null, ...(sealed ? { sealed } : {}) };
  return state;
}
const mission = { era: '1930', repair: false, complete: false };

test('strip shows the time, my team first, and the next right', () => {
  const blue = stripView(online('blue'), mission, null, NOW), red = stripView(online('red'), mission, null, NOW);
  assert.deepEqual([blue.label, blue.time, blue.era, blue.score, blue.say], ['남은 시간', '08:42', '1930년대', [40, 45], '']);
  assert.deepEqual(red.score, [45, 40]);
  assert.deepEqual([blue.next, blue.nextIcons, red.nextIcons], ['다음 권한까지 미션 2개', ['bolt', 'barricade'], ['bolt', 'broken']]);
  const later = stripView(online('blue', { missions: 7 }), mission, null, NOW);
  assert.deepEqual([later.next, later.nextIcons], ['다음 권한까지 미션 3개', ['barricade']]);
});

test('strip turns into a countdown with a task for each team during the alert', () => {
  const red = online('red', { event: 47000 });
  const now = stripView(red, mission, null, NOW);
  assert.deepEqual([now.alert, now.time], [true, '47초']);
  assert.match(now.say, new RegExp(`^이 미션을 깨면 미끼를.*\\+${BAIT_POINTS}$`));
  assert.match(stripView(red, { ...mission, complete: true }, null, NOW).say, /^다음 미션을/);
  assert.match(stripView(red, { ...mission, repair: true }, null, NOW).say, /^수리를 끝내고/);
  assert.match(stripView(online('blue', { event: 47000 }), mission, null, NOW).say, /^미션을 계속하라/);
  const hit = online('blue', { event: 47000, sabotages: [{ kind: 'contam', era: '1980' }, { kind: 'contam', era: '1950' }, { kind: 'broken', era: '1910' }] });
  assert.equal(stripView(hit, mission, null, NOW).say, `내 1950·1980년대 단말기가 오염됐다 · 나가서 정화하면 +${CLEANSE_POINTS}`);
});

test('strip shows news in place of the score, but the clock stays', () => {
  const view = stripView(online('blue', { event: 9000 }), mission, { message: '고장', tone: 'bad' }, NOW);
  assert.deepEqual([view.say, view.tone, view.time], ['고장', 'bad', '9초']);
});

test('a sealed score is hidden on the strip and in the recommendation', () => {
  const state = online('blue', { sealed: true, left: 24000 }), view = stripView(state, mission, null, NOW);
  assert.equal(view.score, '점수 비공개');
  assert.doesNotMatch(JSON.stringify(view), /40|45/);
  Object.assign(state, { room: 'R', name: 'n' });
  assert.equal(new Recommender(() => 0).update(state).reason, '점수 비공개 · 마지막까지 한 판 더');
});

test('strip never mentions traps on its own, and a Luddite state has none to show', () => {
  for (const event of [null, 47000]) {
    const guardian = online('blue', { event, trap: '1960', traps: [{ era: '1960', by: '구름' }] });
    assert.doesNotMatch(JSON.stringify(stripView(guardian, mission, null, NOW)), /1960|함정/);
    assert.doesNotMatch(JSON.stringify(stripView(online('red', { event }), mission, null, NOW)), /함정/);
  }
});

test('strip in solo practice shows only my own score', () => {
  const view = stripView(new SessionState(), mission, null, NOW);
  assert.deepEqual([view.label, view.time, view.score, view.next], ['', '', '내 점수 0점', '']);
});

test('news the open window already shows is kept off the strip', () => {
  const state = online('blue'), seen = [];
  state.events.addEventListener('notice', ({ detail }) => seen.push(detail.strip));
  const room = { terminalOpen: true, terminal: '1930', round: null, sabotages: [] };
  state.applyGameEvent({ type: 'sabotaged', by: '바다', kind: 'broken', era: '1970', state: room });
  // The completion screen lists the rights; there is no notice of them at all.
  state.applyGameEvent({ type: 'right', rights: ['raid', 'sabotage'] });
  state.applyGameEvent({ type: 'state', result: 'repaired', state: room });
  assert.deepEqual(seen, ['내 1970년대 단말기 고장 · 범인 바다', false]);
});

test('a wrong answer judged by the server is announced after the window is redrawn', () => {
  const state = online('blue'), seen = [];
  state.subscribe(() => seen.push('draw')); seen.length = 0;
  state.events.addEventListener('wrong', () => seen.push('wrong'));
  const room = { terminalOpen: true, terminal: '1930', round: null, sabotages: [] };
  for (const result of ['incorrect', 'incorrect', 'correct', 'complete', 'ignored', undefined]) state.applyGameEvent({ type: 'state', result, state: room });
  assert.deepEqual(seen, ['draw', 'wrong', 'draw', 'wrong', 'draw', 'draw', 'draw', 'draw']);
});

test('rights: the fifth mission gives both, then every ten a raid and every five a sabotage', () => {
  assert.deepEqual([4, 5, 10, 15].map(rightsAt), [{ sabotage: false, raid: false }, { sabotage: true, raid: true }, { sabotage: true, raid: false }, { sabotage: true, raid: true }]);
  assert.deepEqual(rightsAt(0), { sabotage: false, raid: false });
  assert.deepEqual([0, 4, 5, 10].map(nextRights), [{ left: 5, sabotage: true, raid: true }, { left: 1, sabotage: true, raid: true }, { left: 5, sabotage: true, raid: false }, { left: 5, sabotage: true, raid: true }]);
});

test('completion review covers what the mission asked', () => {
  for (const era of ERAS) {
    for (const round of [...['memory', 'shooter', 'fishing'].map(type => createMissionRound(era, type)), createFrequencyRound(era)]) {
      assert.deepEqual(reviewLines(round), round.concepts.map(c => `${c.word} — ${c.description}`), `${round.type} ${era}`);
    }
    // Keywords a student had to remember or catch must all come back in the review.
    const memory = createMissionRound(era, 'memory');
    for (const word of memory.order) assert.ok(reviewLines(memory).some(line => line.startsWith(`${word} — `)), word);
    const story = reviewLines(createMissionRound(era, 'cooking'));
    assert.equal(story.length, 1);
    assert.ok(story[0].includes(COOKING[era].title), era);
    assert.equal(reviewLines(createMissionRound(era, 'mail')).length, 3);
  }
});
