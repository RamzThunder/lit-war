import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cutFor, facesFor, tvCut, tvFaces } from '../src/shared/cutRules.js';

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
  assert.equal(face(cutFor('raid', { role: 'attacker', counter: true, opponent }, { team: 'blue' })), 'blue trap');
  assert.equal(face(cutFor('raid', { role: 'defender', counter: true, opponent }, { team: 'red' })), 'red hit');
  assert.equal(face(cutFor('sabotage-done', { trapped: true, name: '가나', kind: 'broken' }, { team: 'red' })), 'red hit');
  assert.equal(face(cutFor('trap-penalty', { stolen: 5 }, { team: 'red' })), 'red hit');
  assert.equal(face(cutFor('trap-sprung', { by: '다라' }, { team: 'blue' })), 'blue trap');
});

test('the end of a raid shows each student their own face, and nothing if it was cut short', () => {
  const end = { shocks: 3, stolen: 15 };
  const lost = cutFor('raid-end', { ...end, role: 'defender' }, { team: 'blue' });
  const won = cutFor('raid-end', { ...end, role: 'attacker' }, { team: 'red' });
  assert.equal(face(lost), 'blue hit'); assert.equal(face(won), 'red win');
  assert.equal(lost.sub, '15점 감점'); assert.equal(won.sub, '15점 획득');
  assert.match(cutFor('raid-end', { shocks: 1, stolen: 0, role: 'defender' }, { team: 'blue' }).sub, /감전 1회/);
  assert.equal(cutFor('raid-end', { ...end, role: 'attacker', reason: '상대가 나갔다.' }, { team: 'red' }), null);
  assert.equal(cutFor('raid-end', { aborted: true }, { team: 'red' }), null);
});

test('whoever is never hit gets a cut-in for it, and the raider who missed gets none', () => {
  const missed = { shocks: 0, stolen: 0 };
  for (const team of ['blue', 'red']) {
    const cut = cutFor('raid-end', { ...missed, role: 'defender' }, { team });
    assert.equal(cut.team, team); assert.equal(cut.line, '회피 성공');
    assert.equal(cutFor('raid-end', { ...missed, role: 'attacker' }, { team }), null);
    assert.equal(cutFor('raid-end', { ...missed, role: 'defender', reason: '상대가 나갔다.' }, { team }), null);
    assert.equal(cutFor('raid-end', { aborted: true }, { team }), null);
  }
});

test('sabotage shows the side that did it, on both screens', () => {
  assert.equal(face(cutFor('sabotage-done', { kind: 'barricade', name: '다라', era: '1930' }, { team: 'blue' })), 'blue sabotage');
  assert.equal(face(cutFor('sabotaged', { kind: 'barricade', by: '가나', era: '1930' }, { team: 'red' })), 'blue sabotage');
  assert.equal(face(cutFor('sabotaged', { kind: 'broken', by: '다라', era: '1930' }, { team: 'blue' })), 'red sabotage');
});

test('without a side there is no cut-in, and other news has none', () => {
  assert.equal(cutFor('raid', { role: 'attacker', opponent }, {}), null);
  assert.equal(cutFor('notice', {}, { team: 'red' }), null);
});

test('the TV shows how a raid begins, and the face of whoever came out on top', () => {
  const raid = { attacker: { name: '가나', team: 'blue' }, defender: { name: '다라', team: 'red' } };
  assert.equal(face(tvCut('start', raid)), 'blue attack');
  assert.equal(face(tvCut('result', { ...raid, shocks: 2, stolen: 10 })), 'blue win');
  const dodged = tvCut('result', { ...raid, shocks: 0, stolen: 0 });
  assert.equal(dodged.team, 'red'); assert.match(dodged.sub, /다라/);
});

test('every face a lesson can bring up is drawn, and fetched ahead', () => {
  const kind = { blue: 'barricade', red: 'broken' }, other = { blue: 'red', red: 'blue' };
  const unique = cuts => [...new Set(cuts.map(face))].sort();
  for (const team of ['blue', 'red']) {
    // Only the Guardians set traps: they spring them, the Luddites step in.
    const trap = team === 'blue' ? [['raid', { role: 'attacker', counter: true, opponent }], ['trap-sprung', { by: '다라' }]]
      : [['raid', { role: 'defender', counter: true, opponent }], ['sabotage-done', { trapped: true, name: '다라' }], ['trap-penalty', { stolen: 5 }]];
    const cuts = [...trap, ['raid', { role: 'attacker', opponent }], ['raid', { role: 'defender', opponent }],
      ['raid-end', { role: 'attacker', shocks: 1, stolen: 5 }], ['raid-end', { role: 'defender', shocks: 1, stolen: 5 }], ['raid-end', { role: 'defender', shocks: 0, stolen: 0 }],
      ['sabotage-done', { kind: kind[team], name: '다라', era: '1930' }], ['sabotaged', { kind: kind[other[team]], by: '다라', era: '1930' }],
    ].map(([type, detail]) => cutFor(type, detail, { team }));
    assert.deepEqual(unique(cuts), unique(facesFor(team)));
  }
  const raids = [{ attacker: { name: '가나', team: 'blue' }, defender: { name: '다라', team: 'red' } }, { attacker: { name: '다라', team: 'red' }, defender: { name: '가나', team: 'blue' } }];
  assert.deepEqual(unique(raids.flatMap(raid => [tvCut('start', raid), tvCut('result', { ...raid, shocks: 1 }), tvCut('result', raid)])), unique(tvFaces));
  assert.deepEqual(facesFor(undefined), []);
  for (const { team, face: which } of [...facesFor('blue'), ...facesFor('red'), ...tvFaces]) {
    assert.ok(existsSync(new URL(`../src/shared/cutins/${team === 'blue' ? 'guardian' : 'luddite'}-${which}.webp`, import.meta.url)), `${team} ${which}`);
  }
});

test('the words are short labels: no sentences, and no final ㄹ in a title (its typeface draws it like ㅅ)', () => {
  const both = (type, detail) => ['blue', 'red'].map(team => cutFor(type, detail, { team }));
  const raid = { attacker: { name: '가나', team: 'blue' }, defender: { name: '다라', team: 'red' } };
  const cuts = [
    ...[true, false].flatMap(counter => ['attacker', 'defender'].flatMap(role => both('raid', { role, counter, opponent }))),
    ...both('raid-end', { role: 'defender', shocks: 0, stolen: 0 }), tvCut('result', { ...raid, shocks: 0 }),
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
