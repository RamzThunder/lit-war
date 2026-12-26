// After a mistake the right answer is shown while the buttons rest: it has to be the one the game then accepts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameState } from '../src/prototype/state/GameState.js';
import { answerOf } from '../src/prototype/minigames/review.js';
import { COOKING } from '../src/prototype/minigames/extraMissions.js';
import { frequencyRecords } from '../src/prototype/minigames/frequency.js';
import { createMissionRound } from '../src/prototype/minigames/missionTypes.js';
import { ERAS, allRecords, eraLabel, recordById } from '../src/prototype/minigames/wiring.js';
import { TYPES, answer, deal } from './answers.js';

const canFail = TYPES.filter(type => type !== 'frequency'), NOW = 1e6;
const send = (game, m, now) => ({
  connect: () => game.connect(m.author, m.work, now), recall: () => game.recall(m.word, now), shoot: () => game.shoot(m.word, now),
  identify: () => game.verifyIdentity(m.author, m.work, m.swiped, now), classify: () => game.classify(m.id, m.era, now),
  shelve: () => game.shelve(m.id, now), extra: () => game.submitExtra(m.value, { stage: m.stage, now }),
})[m.type]();
const open = round => new GameState({ terminalOpen: true, terminal: round.era, round });
const title = id => `「${recordById(id).title}」`, author = id => recordById(id).author, era = id => eraLabel(recordById(id).era);

// What has to be said for this wrong press, from the question itself.
function expected(round, right, wrong) {
  switch (round.type) {
    case 'wiring': return [`${title(wrong.work)}의 작가`, author(wrong.work)];
    case 'memory': return [undefined, right.word];
    case 'shooter': return [wrong.word, eraLabel(round.era)];
    case 'identity': return [`${author(right.author)}의 작품`, title(right.work)];
    case 'filter': return [title(right.id), era(right.id)];
    case 'chronology': return [undefined, title(right.id)];
    case 'engine': return [title(round.order[round.stage]), `${right.value}년`];
    case 'upload': return [`${title(round.order[round.stage])}의 키워드`, right.value];
    case 'truth': return [`${title(round.claims[round.stage].id)}의 작가`, author(round.claims[round.stage].id)];
    case 'mail': return [title(round.order[round.stage]), eraLabel(right.value)];
    case 'cooking': return [undefined, COOKING[round.era].steps[right.value]];
    case 'puzzle': return [`${author(round.work)}의 작품`, title(round.work)];
    case 'fishing': return [wrong.value, eraLabel(ERAS.find(e => frequencyRecords[e].some(r => r.word === wrong.value)))];
  }
}

test('the answer shown is the one the question asked for, at every step of every mission', () => {
  const places = ['첫 번째', '두 번째', '세 번째'];
  for (const type of canFail) for (const home of ERAS) for (let step = 0; step < 2; step++) for (let i = 0; i < 6; i++) {
    const game = open(deal(type, home, 0));
    for (let done = 0; done < step; done++) assert.equal(send(game, answer(game.snapshot.round), NOW), 'correct');
    const before = game.snapshot.round, right = answer(before), wrong = answer(before, false), how = `${type} ${home} step ${step}`;
    assert.equal(send(game, wrong, NOW), 'incorrect', how);
    const told = answerOf(game.snapshot.round), [asked, said] = expected(before, right, wrong);
    assert.equal(told.answer, said, how);
    assert.match(told.asked.replace(asked ?? places[step], ''), /^[은는]$/, how);
    assert.ok(told.note && !told.note.includes('undefined') && !told.note.includes('null'), `${how}: ${told.note}`);
    assert.ok(!told.note.split(' · ').includes(said), `${how}: nothing twice`);
  }
});

test('what was asked and the answer read as one sentence', () => {
  const said = (type, about) => { const { asked, answer } = answerOf({ type, about, order: [about] }); return `${asked} ${answer}`; };
  const id = name => allRecords.find(r => r.title === name).id;
  assert.equal(said('truth', id('무정')), '「무정」의 작가는 이광수');
  assert.equal(said('puzzle', id('무정')), '이광수의 작품은 「무정」');
  assert.equal(said('upload', id('무정')), '「무정」의 키워드는 삼랑진 수해');
  assert.match(said('mail', id('무정')), /^「무정」은 /);
  assert.match(said('mail', id('불놀이')), /^「불놀이」는 /);
  assert.match(said('mail', id('유리창 1')), /^「유리창 1」은 /);
  assert.match(said('mail', id('엄마의 말뚝 2')), /^「엄마의 말뚝 2」는 /);
});

test('nothing is told before a mistake, or about a round kept from before there were answers', () => {
  for (const type of canFail) assert.equal(answerOf(deal(type)), null);
  assert.equal(answerOf({ ...deal('truth'), mistakes: 1, pausedUntil: NOW }), null);
});

test('no answer names an era the class has closed', () => {
  const closed = ['1960', '1980'], left = ERAS.filter(e => !closed.includes(e));
  for (const type of ['shooter', 'filter', 'mail', 'fishing']) for (let i = 0; i < 60; i++) {
    const game = open(createMissionRound('1930', type, Math.random, 0, left));
    while (game.snapshot.round.stage < i % 5 && send(game, answer(game.snapshot.round), NOW) === 'correct');
    if (game.snapshot.round.complete) continue;
    let wrong = answer(game.snapshot.round, false);
    if (type === 'mail') wrong = { ...wrong, value: left.find(e => e !== answer(game.snapshot.round).value) };
    assert.equal(send(game, wrong, NOW), 'incorrect');
    assert.ok(left.map(eraLabel).includes(answerOf(game.snapshot.round).answer), type);
  }
});
