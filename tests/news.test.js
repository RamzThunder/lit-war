import test from 'node:test';
import assert from 'node:assert/strict';
import { ERAS } from '../src/prototype/minigames/wiring.js';
import { SessionState } from '../src/prototype/network/SessionState.js';
import { addGain, takenEras, takenText } from '../src/prototype/ui/bindNews.js';
import { raidDials } from '../src/shared/raidDials.js';
import { josa } from '../src/shared/josa.js';
import { icon } from '../src/shared/icons.js';
import { TEAM_INFO } from '../src/prototype/teams.js';

test('a particle follows the last letter of the name', () => {
  const said = pair => name => josa(name, pair);
  assert.deepEqual(['바다', '구름', '03번 기록원', '7', '2', '학생 3', '학생 5', 'Tom', 'Kim', 'Leo', 'ㅋㅋ', '별_'].map(said('이/가')),
    ['바다가', '구름이', '03번 기록원이', '7이', '2가', '학생 3이', '학생 5가', 'Tom이', 'Kim이', 'Leo가', 'ㅋㅋ가', '별_이']);
  assert.deepEqual(['「광장」', '「무녀도」'].map(said('을/를')), ['「광장」을', '「무녀도」를']);
});

test('an era is news when the other team holds it, not when it is level', () => {
  const scores = Object.fromEntries(ERAS.map(era => [era, { blue: 0, red: 0 }])), told = Object.fromEntries(ERAS.map(era => [era, 'empty']));
  Object.assign(scores, { 1920: { blue: 10, red: 0 }, 1930: { blue: 0, red: 15 }, 1940: { blue: 10, red: 10 }, 1950: { blue: 20, red: 10 } });
  Object.assign(told, { 1940: 'red', 1950: 'blue' });
  assert.deepEqual(takenEras(scores, told), { blue: ['1920'], red: ['1930'] });
  scores[1940] = { blue: 10, red: 15 };
  assert.deepEqual(takenEras(scores, told).red, ['1930'], 'level and back again is nothing new');
  scores[1940] = { blue: 20, red: 15 };
  assert.deepEqual(takenEras(scores, told).blue, ['1920', '1940']);
  assert.equal(takenText(['1920']), '1920년대 점령');
  assert.equal(takenText(['1920', '1930', '1940', '1950', '1960']), '1920·1930·1940년대 외 2곳 점령');
});

test('the same points earned twice before they are shown share a line', () => {
  const gains = [];
  for (const points of [10, 10]) addGain(gains, { icon: 'record', label: '1920년대 복원', points });
  addGain(gains, { icon: 'flawless', label: '실수 없음', points: 5 });
  assert.deepEqual(gains.map(({ label, points, times }) => [label, points, times]), [['1920년대 복원', 20, 2], ['실수 없음', 5, 1]]);
});

test('what a cut-in or a voice tells is marked, and what they leave out is not', () => {
  const state = new SessionState(), seen = [];
  Object.assign(state, { online: true, connected: true, me: { team: 'blue', missions: 5 } });
  state.events.addEventListener('notice', ({ detail }) => seen.push([detail.message, detail.cut]));
  const room = { terminalOpen: false, terminal: null, round: null, sabotages: [] };
  const end = { type: 'raid-end', role: 'attacker', shocks: 2, stolen: 10 };
  for (const event of [end, { ...end, shocks: 0, stolen: 0 }, { ...end, role: 'defender' }, { ...end, reason: '상대의 연결이 끊어졌다.' },
    { type: 'sabotaged', by: '바다', kind: 'broken', era: '1970', state: room }, { type: 'sabotage-done', name: '바다', kind: 'barricade', era: '1970' },
    { type: 'contaminated', by: '바다', era: '1930', state: room }]) state.applyGameEvent(event);
  assert.deepEqual(seen, [['감전 2회 · 10점 획득', true], ['감전 0회', true], ['감전 2회 · 10점 감점', true], ['상대의 연결이 끊어졌다.', false],
    ['내 1970년대 단말기 고장 · 범인 바다', true], ['통로 봉쇄 · 바다의 1970년대', true], ['내 1930년대 단말기 오염 · 범인 바다', false]]);
  // None of it may show both forms of a particle, or a picture that differs from device to device.
  assert.doesNotMatch(JSON.stringify(seen), /\([가를]\)|\p{Extended_Pictographic}/u);
});

test('points from the alert go to the list of gains instead of a notice', () => {
  const state = new SessionState(), seen = [];
  Object.assign(state, { online: true, me: { team: 'red', missions: 5 } });
  for (const type of ['notice', 'gain']) state.events.addEventListener(type, ({ detail }) => seen.push([type, detail.points ?? detail.message]));
  const room = { terminalOpen: false, terminal: null, round: null, sabotages: [] };
  state.applyGameEvent({ type: 'bait-result', ok: true, message: '미끼 성공!' });
  state.applyGameEvent({ type: 'bait-result', ok: false, message: '미끼 실패' });
  state.applyGameEvent({ type: 'cleanse-result', correct: true, points: 30, state: room });
  assert.deepEqual(seen, [['gain', 20], ['notice', '미끼 실패'], ['gain', 30]]);
});

test('beside the figures of a raid: who cannot be struck, and who has to recharge', () => {
  const raid = { role: 'defender', stunMs: 500, invulnMs: 2000, recoveryMs: 1400, protectedUntil: 2500, recoveryUntil: 1400 };
  assert.deepEqual(raidDials(raid, 0), { me: { kind: 'safe', left: 1 }, peer: { kind: 'recharging', left: 1 } });
  assert.deepEqual(raidDials({ ...raid, role: 'attacker' }, 1250), { me: { kind: 'recharging', left: 150 / 1400 }, peer: { kind: 'safe', left: .5 } });
  assert.deepEqual(raidDials(raid, 2500), { me: null, peer: null });
  assert.deepEqual(raidDials({ role: 'defender', protectedUntil: 0, recoveryUntil: 0 }, 5), { me: null, peer: null });
});

test('every team has a tool with a picture', () => {
  for (const { tool, icon: name } of Object.values(TEAM_INFO)) { assert.ok(tool); assert.match(icon(name), /<path/); }
});
