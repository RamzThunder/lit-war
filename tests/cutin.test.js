import test from 'node:test';
import assert from 'node:assert/strict';
import { cutFor, tvCut } from '../src/shared/cutRules.js';

const face = cut => cut && `${cut.team} ${cut.face}`;
const opponent = { name: '다라' };

test('both students of a raid see the attacker come in, each in words of their own', () => {
  const attacker = cutFor('raid', { role: 'attacker', opponent }, { team: 'red' });
  const defender = cutFor('raid', { role: 'defender', opponent: { name: '가나' } }, { team: 'blue' });
  assert.equal(face(attacker), 'red attack');
  assert.equal(face(defender), 'red attack');
  assert.notEqual(attacker.line, defender.line);
  assert.match(defender.sub, /가나/);
});

test('a trap strikes back: its owner attacks, the one who stepped in is hit', () => {
  assert.equal(face(cutFor('raid', { role: 'attacker', counter: true, opponent }, { team: 'blue' })), 'blue attack');
  assert.equal(face(cutFor('raid', { role: 'defender', counter: true, opponent }, { team: 'red' })), 'red hit');
  assert.equal(face(cutFor('sabotage-done', { trapped: true, name: '가나', kind: 'broken' }, { team: 'red' })), 'red hit');
  assert.equal(face(cutFor('trap-penalty', { stolen: 5 }, { team: 'red' })), 'red hit');
  assert.equal(face(cutFor('trap-sprung', { by: '다라' }, { team: 'blue' })), 'blue attack');
});

test('the end of a raid shows the face of the one who lost points, and nothing if nobody was hit', () => {
  const end = { shocks: 3, stolen: 15 };
  const lost = cutFor('raid-end', { ...end, role: 'defender' }, { team: 'blue' });
  const won = cutFor('raid-end', { ...end, role: 'attacker' }, { team: 'red' });
  assert.equal(face(lost), 'blue hit'); assert.equal(face(won), 'blue hit');
  assert.equal(lost.sub, '15점 감점'); assert.equal(won.sub, '15점 획득');
  assert.match(cutFor('raid-end', { shocks: 1, stolen: 0, role: 'defender' }, { team: 'blue' }).sub, /감전 1회/);
  assert.equal(cutFor('raid-end', { shocks: 0, stolen: 0, role: 'defender' }, { team: 'blue' }), null);
  assert.equal(cutFor('raid-end', { ...end, role: 'attacker', reason: '상대가 나갔다.' }, { team: 'red' }), null);
  assert.equal(cutFor('raid-end', { aborted: true }, { team: 'red' }), null);
});

test('sabotage shows the side that did it, on both screens', () => {
  assert.equal(face(cutFor('sabotage-done', { kind: 'barricade', name: '다라', era: '1930' }, { team: 'blue' })), 'blue attack');
  assert.equal(face(cutFor('sabotaged', { kind: 'barricade', by: '가나', era: '1930' }, { team: 'red' })), 'blue attack');
  assert.equal(face(cutFor('sabotaged', { kind: 'broken', by: '다라', era: '1930' }, { team: 'blue' })), 'red attack');
});

test('without a side there is no cut-in, and other news has none', () => {
  assert.equal(cutFor('raid', { role: 'attacker', opponent }, {}), null);
  assert.equal(cutFor('notice', {}, { team: 'red' }), null);
});

test('the TV shows how a raid begins and, if anyone was hit, what it came to', () => {
  const raid = { attacker: { name: '가나', team: 'blue' }, defender: { name: '다라', team: 'red' } };
  assert.equal(face(tvCut('start', raid)), 'blue attack');
  assert.equal(face(tvCut('result', { ...raid, shocks: 2, stolen: 10 })), 'red hit');
  assert.equal(tvCut('result', { ...raid, shocks: 0, stolen: 0 }), null);
});

test('the words are short labels: no sentences, and no final ㄹ in a title (its typeface draws it like ㅅ)', () => {
  const both = (type, detail) => ['blue', 'red'].map(team => cutFor(type, detail, { team }));
  const raid = { attacker: { name: '가나', team: 'blue' }, defender: { name: '다라', team: 'red' } };
  const cuts = [
    ...[true, false].flatMap(counter => ['attacker', 'defender'].flatMap(role => both('raid', { role, counter, opponent }))),
    ...[0, 5].flatMap(stolen => ['attacker', 'defender'].flatMap(role => both('raid-end', { role, shocks: 1, stolen }))),
    ...['broken', 'barricade'].flatMap(kind => [...both('sabotage-done', { kind, name: '다라', era: '1930' }), ...both('sabotaged', { kind, by: '다라', era: '1930' })]),
    ...both('sabotage-done', { trapped: true, name: '다라' }), ...both('trap-sprung', { by: '다라' }), ...both('trap-penalty', { stolen: 5 }),
    tvCut('start', raid), tvCut('result', { ...raid, shocks: 1 }), tvCut('result', { ...raid, shocks: 1, stolen: 5 }),
  ];
  const finals = text => [...text].filter(c => c >= '가' && c <= '힣').map(c => (c.charCodeAt(0) - 0xac00) % 28);
  for (const { line, tag, sub } of cuts) {
    for (const text of [line, tag, sub]) { assert.ok(text); assert.doesNotMatch(text, /[다요][.!]?$|undefined/); }
    assert.ok(!finals(line).includes(8), line);
  }
});
