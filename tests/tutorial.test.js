import test from 'node:test';
import assert from 'node:assert/strict';
import { createClassCheck, eraCount, overtaken } from '../src/tutorial/classCheck.js';
import { linesFor, STEPS } from '../src/tutorial/lines.js';
import { ERAS, recordById } from '../src/prototype/minigames/wiring.js';
import { QUIZ_ASK_MS, QUIZ_HOLD_MS, QUIZ_NOTICE_MS, QUIZ_RESULT_MS } from '../src/shared/rules.js';

const facts = { who: '김하늘', era: '1950', gap: 5, mine: 3, theirs: 5, mates: 9 };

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

// The scores of the exercise after the alert: the student's side leads everywhere.
const board = team => Object.fromEntries(ERAS.map(era => [era, team === 'blue' ? { blue: 30, red: 10 } : { blue: 10, red: 30 }]));
const checkFor = (team, random) => { const scores = overtaken(board(team), team, '1950'); return { scores, check: createClassCheck({ team, record: recordById('hyujeon'), scores }, random) }; };
const ASK = QUIZ_NOTICE_MS, HOLD = ASK + QUIZ_ASK_MS;

test('the check of the exercise: the right answer turns three eras round, a wrong one just misses them', () => {
  for (const team of ['blue', 'red']) for (const right of [true, false]) {
    const { scores, check } = checkFor(team), at = 1000;
    assert.deepEqual(eraCount(scores, team), { mine: 3, theirs: 5 });
    const notice = check.start(at);
    assert.equal(notice.stage, 'notice');
    assert.ok(notice.lesson.quiz.eras.includes('1950'));
    const { quiz } = check.tick(at + ASK).lesson, answer = quiz.options.indexOf('박봉우');
    assert.deepEqual([quiz.question, quiz.options.length, answer >= 0], ['「휴전선」의 작가는?', 4, true]);
    const { pick, change } = check.answer({ type: 'quiz', id: quiz.id, choice: right ? answer : (answer + 1) % 4 }, at + ASK + 900);
    assert.equal(change.stage, 'hold', 'everyone else has answered already');
    assert.equal(pick.id, quiz.id);
    const result = check.tick(at + ASK + 900 + QUIZ_HOLD_MS);
    assert.deepEqual([result.stage, result.right, result.missed, result.rate, result.taken], ['result', right, false, right ? 80 : 70, right ? 3 : 0]);
    assert.deepEqual(eraCount(result.scores, team), right ? { mine: 6, theirs: 2 } : { mine: 3, theirs: 5 });
    const end = check.tick(at + ASK + 900 + QUIZ_HOLD_MS + QUIZ_RESULT_MS);
    assert.deepEqual([end.stage, end.choice != null], ['', true]);
  }
});

test('the check of the exercise can be started again when nobody answered', () => {
  const { scores, check } = checkFor('blue'), again = 60000;
  check.start(0); check.tick(ASK);
  assert.equal(check.tick(HOLD).stage, 'hold');
  const result = check.tick(HOLD + QUIZ_HOLD_MS);
  assert.deepEqual([result.missed, result.right], [true, false]);
  assert.equal(check.tick(HOLD + QUIZ_HOLD_MS + QUIZ_RESULT_MS).choice, null);
  assert.deepEqual(check.start(again).scores, scores, 'from the same scores');
  assert.equal(check.tick(again + ASK).lesson.quiz.question, '「휴전선」의 작가는?');
});

test('both voices have words for every moment of the check', () => {
  for (const team of ['blue', 'red']) {
    const { scenes, check } = linesFor(team, facts), end = { rate: 80, points: 80, taken: 3 };
    assert.match(scenes.quiz.say, /3\s대\s5/);
    for (const key of ['notice', 'ask', 'sent', 'unsent', 'missed']) assert.ok(check[key], key);
    assert.match(check.right(end), /80%.*80점.*3곳/); assert.match(check.wrong(end), /80%/);
  }
});
