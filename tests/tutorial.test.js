import test from 'node:test';
import assert from 'node:assert/strict';
import { linesFor, STEPS } from '../src/tutorial/lines.js';

const facts = { who: '김하늘', era: '1950', gap: 5 };

test('both voices have words for every step, and an order wherever there is something to do', () => {
  const blue = linesFor('blue', facts).scenes, red = linesFor('red', facts).scenes;
  assert.deepEqual(Object.keys(blue), Object.keys(red));
  for (const scenes of [blue, red]) for (const [id, scene] of Object.entries(scenes)) {
    assert.ok(scene.say, id);
    assert.equal(Boolean(scene.keys && scene.touch), id !== 'done', id);
    assert.doesNotMatch(scene.touch ?? '', /\[/, `${id}: no keys on a phone`);
    assert.ok(scene.step >= 1 && scene.step <= STEPS + 1, id);
  }
});

test('HUMAN calls the student by name, the commander never does', () => {
  assert.match(linesFor('blue', facts).scenes.move.say, /^김하늘 보존관,/);
  assert.match(linesFor('blue', { ...facts, who: '' }).scenes.move.say, /^신규 보존관,/);
  assert.doesNotMatch(JSON.stringify(linesFor('red', facts)), /김하늘/);
});

test('a finished mission speaks of the era only when it was turned over', () => {
  for (const team of ['blue', 'red']) {
    const { won } = linesFor(team, facts).mission;
    assert.match(won(5), /1950년대를 5점 차로/);
    assert.doesNotMatch(won(0), /1950년대/);
  }
});
