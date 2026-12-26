import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RoomEngine, RULES } from '../server/RoomEngine.js';
import { judge, pickEras } from '../server/quiz.js';
import { dealQuestion } from '../server/dealQuestion.js';
import { QUIZ_BANK } from '../server/quizBank.js';
import { GameState } from '../src/prototype/state/GameState.js';
import { ERAS, allRecords } from '../src/prototype/minigames/wiring.js';
import { createMissionRound } from '../src/prototype/minigames/missionTypes.js';
import { terminalFor, isNearTerminal, validPosition } from '../src/prototype/map.js';
import { QUIZ_ASK_MS, QUIZ_HOLD_MS, QUIZ_MS, QUIZ_NOTICE_MS, QUIZ_POINTS, QUIZ_RESULT_MS, SEAL_MS, quizMarks } from '../src/shared/rules.js';

const MIN = 60000;
const data = (out, type, to) => out.find(o => o.data.type === type && (to === undefined || o.to === to))?.data;
const last = (out, type) => out.filter(o => o.data.type === type).at(-1)?.data;
const near = era => { const t = terminalFor(era); return [-58, 50].map(dy => ({ x: t.x, y: t.y + dy })).find(p => validPosition(p.x, p.y) && isNearTerminal(p, t)); };
// A, C are Guardians and B, D Luddites.
function classroom(minutes = 15) {
  const room = new RoomEngine({ deal: dealQuestion });
  room.joinTeacher('t', 'hash', 0);
  for (const name of ['A', 'B', 'C', 'D']) room.join(name.toLowerCase(), name, `t${name}`, 0);
  room.command('t', { type: 'start', minutes }, 0);
  return room;
}
const quizOf = room => room.lesson.quiz;
// Runs the clock like the alarm does, and tells when each stage and alert began.
function run(room, from, to, each = () => {}) {
  const seen = [];
  let before = '';
  for (let now = from; now <= to; now += 1000) {
    each(now); room.tick(now);
    const state = [quizOf(room)?.stage ?? '', room.lesson.event ? 'alert' : ''].filter(Boolean).join('+');
    if (state !== before && state) seen.push([now, state]);
    before = state;
  }
  return seen;
}
// The stages of a quiz called at `at` when not everyone answers, and one of them by name.
const stagesFrom = at => [[at, 'notice'], [at + QUIZ_NOTICE_MS, 'ask'], [at + QUIZ_NOTICE_MS + QUIZ_ASK_MS, 'hold'], [at + QUIZ_NOTICE_MS + QUIZ_ASK_MS + QUIZ_HOLD_MS, 'result']];
const FIRST = 225000, ASK = FIRST + QUIZ_NOTICE_MS, HOLD = ASK + QUIZ_ASK_MS, RESULT = HOLD + QUIZ_HOLD_MS;  // in 15 minutes
const answerAll = (room, picks, now) => { const { id, answer } = quizOf(room); return Object.entries(picks).flatMap(([who, right]) => room.command(who, { type: 'quiz', id, choice: right ? answer : (answer + 1) % 4 }, now)); };

test('questions: every work has one, with four different options, one right answer and a dated note', () => {
  assert.deepEqual(Object.keys(QUIZ_BANK).sort(), allRecords.map(r => r.id).sort());
  for (const { id, title } of allRecords) {
    const [clue, note] = QUIZ_BANK[id];
    assert.ok(clue.endsWith('작품은?') && !clue.includes(title) && note.endsWith('.'), title);
    for (let n = 0; n < 12; n++) {
      const asked = allRecords.filter(r => r.id !== id).map(r => r.id), deal = dealQuestion({ asked });
      const work = allRecords.find(r => r.id === id);
      assert.equal(deal.work, id);
      assert.equal(new Set(deal.options).size, 4, title);
      assert.ok([work.title, work.author].includes(deal.options[deal.answer]));
      if (deal.question.includes('작가는?')) assert.equal(deal.options[deal.answer], work.author);
      else assert.ok(!deal.question.includes(deal.options[deal.answer]) || title.length < 3, deal.question);
      assert.match(deal.note, work.year ? new RegExp(`${work.year}년`) : /년대/);
    }
  }
});
test('questions: only the chosen eras are asked about, no work twice until all have been used', () => {
  const asked = [];
  for (let n = 0; n < 9; n++) asked.push(dealQuestion({ eras: ['1910', '1920'], asked }).work);
  assert.equal(new Set(asked).size, 9);
  const era = id => allRecords.find(r => r.id === id).era;
  assert.deepEqual([...new Set(asked.map(era))].sort(), ['1910', '1920']);
  assert.ok(['1910', '1920'].includes(era(dealQuestion({ eras: ['1910', '1920'], asked }).work)));
});
test('eras: the three closest of the team that is ahead, topped up from the rest', () => {
  const scores = gaps => Object.fromEntries(ERAS.map((era, i) => [era, { blue: 100 + (gaps[i] ?? 0), red: 100 }]));
  assert.deepEqual(pickEras(scores([50, 20, 10, 30, 40, -1, -2, -3])), ['1920', '1930', '1940']);
  assert.deepEqual(pickEras(scores([50, 40, -1, -2, 0, 0, 0, -3])), ['1930', '1940', '1980'], 'the Luddites are ahead');
  assert.deepEqual(pickEras(scores([50, 40, 30, 20, -5, -6, -7, -80])), ['1950', '1960', '1970'], 'nobody is ahead: the closest of all');
  assert.equal(pickEras(scores([50, 40, -10, 0, 0, 0, 0, 0])).filter(era => ['1910', '1920'].includes(era)).length, 2, 'the leader holds only two');
  assert.equal(pickEras(scores([])).length, 3);
});
test('points: each team earns its share of right answers, whatever its size', () => {
  const votes = [...Array(5)].map((_, i) => ({ team: 'blue', choice: i < 4 ? 2 : 1 })).concat([{ team: 'red', choice: 2 }, { team: 'red' }]);
  assert.deepEqual(judge(votes, 2), { blue: { rate: 80, points: .8 * QUIZ_POINTS }, red: { rate: 50, points: .5 * QUIZ_POINTS } });
  assert.deepEqual(judge([], 0).blue, { rate: 0, points: 0 });
});

test('a 15-minute lesson has two quizzes with the alert between them, and both end before the scores are hidden', () => {
  assert.deepEqual(run(classroom(), 0, 15 * MIN), [
    ...stagesFrom(FIRST),
    [450000, 'alert'],
    ...stagesFrom(675000),
  ]);
  for (let minutes = 1; minutes <= 90; minutes++) for (const left of quizMarks(minutes * MIN)) assert.ok(left >= QUIZ_MS + SEAL_MS);
  assert.deepEqual([1, 2, 3, 4].map(minutes => quizMarks(minutes * MIN).length), [0, 1, 1, 2]);
});
test('a quiz and the alert that fall on the same moment take turns', () => {
  // With 40 minutes both are due when 10 are left.
  assert.deepEqual(run(classroom(40), 0, 32 * MIN).slice(4), [[30 * MIN, 'alert'], ...stagesFrom(31 * MIN)]);
  const room = classroom();
  run(room, 0, 440000);
  room.command('t', { type: 'quiz-now' }, 440000);
  assert.match(data(room.command('t', { type: 'event' }, 441000), 'error').message, /긴급 기록 검증 종료 후/);
  assert.deepEqual(run(room, 441000, 500000).at(-1), [440000 + QUIZ_MS, 'alert'], 'the alert waits until the quiz is over');
});
test('the next deadline is never in the past, so the alarm does not spin', () => {
  for (const minutes of [1, 2, 5, 15, 40]) {
    const room = classroom(minutes);
    for (let now = 0, turns = 0; now < minutes * MIN; turns++) {
      const next = room.nextDeadline();
      assert.ok(next > now && turns < 40, `${minutes} min at ${now}`);
      room.tick(now = next);
    }
    assert.equal(room.lesson.phase, 'ended');
  }
});

test('students answer once, the TV hears only how many, and everyone answering ends the question at once', () => {
  const room = classroom();
  for (const era of ERAS) room.scores[era] = { blue: 60, red: 50 };
  const notice = room.tick(225000), view = data(notice, 'lesson', '*').lesson.quiz;
  assert.deepEqual([view.stage, view.left, view.eras.length, view.question], ['notice', QUIZ_NOTICE_MS, 3, undefined], 'the question is not sent early');
  const ask = data(room.tick(230000), 'lesson', '*').lesson.quiz;
  assert.deepEqual([ask.stage, ask.left, ask.options.length], ['ask', QUIZ_ASK_MS, 4]);
  const { id, answer } = quizOf(room), before = structuredClone(room.scores);
  assert.deepEqual(room.command('a', { type: 'quiz', id: id - 1, choice: 0 }, 231000), []);
  for (const choice of [4, -1, 1.5, '__proto__', undefined]) assert.deepEqual(room.command('a', { type: 'quiz', id, choice }, 231000), []);
  const first = answerAll(room, { a: false }, 231000);
  assert.deepEqual(data(first, 'quiz-pick', 'a').pick, { id, choice: (answer + 1) % 4 });
  assert.deepEqual(data(first, 'quiz-count', 't').count, { answered: 1, total: 4 });
  assert.equal(data(answerAll(room, { a: true }, 232000), 'quiz-pick').pick.choice, (answer + 1) % 4, 'the first answer stands');
  const secret = JSON.stringify([...first, { data: room.welcome('b', 232000) }, { data: room.teacherWelcome(232000) }]);
  assert.doesNotMatch(secret, /"answer"|"note"|"answers"|"rate"/);
  assert.deepEqual(room.scores, before);
  const out = answerAll(room, { b: true, c: true, d: true }, 233000), hold = last(out, 'lesson').lesson.quiz;
  assert.deepEqual([hold.stage, hold.left, hold.options.length, hold.result], ['hold', QUIZ_HOLD_MS, 4, undefined]);
  assert.doesNotMatch(JSON.stringify([out, room.welcome('b', 233500), room.teacherWelcome(233500)]), /"answer"|"note"|"answers"|"rate"/, 'a second of suspense, also for who reloads');
  assert.deepEqual([room.nextDeadline(), room.tick(233999), room.scores], [234000, [], before]);
  const shown = room.tick(234000), { stage, left, result } = last(shown, 'lesson').lesson.quiz;
  assert.deepEqual([stage, left, result.answer], ['result', QUIZ_RESULT_MS, answer]);
  assert.deepEqual(result.teams, { blue: { rate: 50, points: 50 }, red: { rate: 100, points: 100 } });
  for (const era of ERAS) assert.deepEqual(room.scores[era], view.eras.includes(era) ? { blue: 110, red: 150 } : before[era]);
  assert.deepEqual(result.taken, Object.fromEntries(view.eras.map(era => [era, 'red'])));
  assert.deepEqual(last(shown, 'scores').scores, room.scores);
  assert.equal(data(room.tick(234000 + QUIZ_RESULT_MS), 'lesson').lesson.quiz, undefined);
});
test('who is connected without an answer counts as wrong; who left does not, unless they had answered', () => {
  const room = classroom(); run(room, 0, 230000);
  room.join('e', 'E', 'tE', 231000);  // a third Guardian arrives during the question
  answerAll(room, { a: true, b: true }, 232000);
  room.remove('b', 233000);
  assert.equal(quizOf(room).stage, 'ask');
  room.remove('d', 234000);
  room.tick(HOLD); room.tick(RESULT);
  assert.deepEqual(quizOf(room).result.teams, { blue: { rate: 33, points: 33 }, red: { rate: 100, points: 100 } });
  const other = classroom(); run(other, 0, 230000);
  answerAll(other, { a: true, b: true, c: true }, 231000);
  assert.equal(last(other.remove('d', 232000), 'lesson').lesson.quiz.stage, 'hold', 'nobody is left to wait for');
});
test('an answer sent at the last moment still counts, and nothing makes the second of suspense longer', () => {
  const room = classroom(); run(room, 0, 230000);
  answerAll(room, { a: true }, 231000);
  room.tick(HOLD);
  const late = answerAll(room, { b: true, a: false }, HOLD + 200);
  assert.equal(data(late, 'quiz-pick', 'b').pick.choice, quizOf(room).answer);
  assert.deepEqual(last(late, 'quiz-count').count, { answered: 2, total: 4 });
  const all = [...answerAll(room, { c: false, d: false }, HOLD + 400), ...room.remove('d', HOLD + 600)];
  assert.equal(data(all, 'lesson'), undefined, 'everyone has answered now, but the clock goes on');
  assert.deepEqual([quizOf(room).stage, room.nextDeadline()], ['hold', RESULT]);
  room.tick(RESULT);
  assert.deepEqual(['blue', 'red'].map(team => quizOf(room).result.teams[team].rate), [50, 50]);
  assert.deepEqual(answerAll(room, { b: false }, RESULT + 1), [], 'too late');
});

test('missions wait under the quiz and go on where they were; memory words are shown again', () => {
  const room = classroom(); room.tick(224000);
  const s = room.sessions.get('a');
  s.game = new GameState({ terminalOpen: true, terminal: '1930', round: { ...createMissionRound('1930', 'memory', () => .4, 224000), stage: 1 } });
  const { order } = s.game.snapshot.round;
  room.tick(225000);
  assert.match(data(room.command('a', { type: 'recall', word: order[1] }, 229000), 'error').message, /검증 종료 후 계속/);
  for (const message of [{ type: 'open', era: '1920', ...near('1920') }, { type: 'raid' }, { type: 'sabotage-start' }, { type: 'trap', era: '1920' }]) assert.ok(data(room.command('c', message, 229000), 'error'), message.type);
  room.tick(ASK); room.tick(HOLD); room.tick(RESULT);
  const over = RESULT + QUIZ_RESULT_MS, { round } = data(room.tick(over), 'state', 'a').state;
  assert.deepEqual([round.stage, round.order, round.mistakes ?? 0], [1, order, 0]);
  assert.ok(round.revealUntil > over);
  assert.equal(data(room.command('a', { type: 'recall', word: order[1] }, round.revealUntil), 'state').result, 'correct');
});
test('a quiz waits for the raid going on and holds back new ones', () => {
  const room = classroom(); room.tick(220000);
  for (const id of ['a', 'c']) room.sessions.get(id).profile.raidRights = 1;
  assert.ok(data(room.command('a', { type: 'raid' }, 220000), 'raid'));
  assert.match(last(room.tick(225000), 'feed').item.text, /공격이 끝나면/);
  assert.equal(room.quizPlan().due, true);
  assert.match(data(room.command('c', { type: 'raid' }, 226000), 'error').message, /긴급 기록 검증 임박/);
  assert.equal(room.me('c').raidRights, 1);
  // Breaking a trapped terminal would start a counter raid; now it takes the points instead.
  const free = ['b', 'd'].find(id => !room.sessions.get(id).raid);
  room.profiles.get('tC').trap = '1950';
  Object.assign(room.sessions.get(free), { pending: 'tC' }); room.sessions.get(free).profile.sabotageRights = 1;
  assert.ok(data(room.command(free, { type: 'sabotage', kind: 'broken', era: '1950' }, 227000), 'trap-penalty'));
  assert.equal(room.raids.size, 1);
  const end = room.tick(220000 + RULES.raidMs);
  assert.ok(data(end, 'raid-end')); assert.equal(last(end, 'lesson').lesson.quiz.stage, 'notice');
});

test('a pause freezes the quiz, hides it, and nobody is judged meanwhile', () => {
  const room = classroom(); run(room, 0, 230000);
  answerAll(room, { a: true, b: true, c: true }, 232000);
  assert.equal(data(room.command('t', { type: 'pause' }, 233000), 'lesson', '*').lesson.quiz, undefined);
  assert.equal(room.nextDeadline(), Infinity);
  room.remove('d', 300000);
  assert.equal(quizOf(room).stage, 'ask');
  const back = data(room.command('t', { type: 'resume' }, 400000), 'lesson', '*').lesson.quiz;
  assert.deepEqual([back.stage, back.left], ['ask', QUIZ_ASK_MS - 3000]);
  assert.deepEqual(room.welcome('a', 400000).quizPick, { id: back.id, choice: quizOf(room).answer });
  room.tick(400000 + back.left);
  assert.equal(room.command('t', { type: 'pause' }, 400000 + back.left + 400).find(o => o.data.type === 'lesson').data.lesson.quiz, undefined);
  room.command('t', { type: 'resume' }, 500000);
  assert.deepEqual([quizOf(room).stage, room.nextDeadline()], ['hold', 500000 + QUIZ_HOLD_MS - 400]);
  room.tick(500000 + QUIZ_HOLD_MS - 400);
  assert.equal(quizOf(room).result.teams.blue.rate, 100);
});
test('a quiz survives hibernation with its answers', () => {
  const room = classroom(); run(room, 0, 230000); answerAll(room, { a: true, b: false }, 231000);
  const { lesson } = structuredClone(room.takeDirty());
  const woken = new RoomEngine({ deal: dealQuestion, scores: room.scores, lesson, profiles: [...room.profiles] });
  for (const id of ['a', 'b', 'c', 'd']) woken.restore(room.serialize(id), 232000);
  woken.restore({ id: 't', teacher: true }, 232000);
  assert.equal(woken.nextDeadline(), 230000 + QUIZ_ASK_MS);
  assert.deepEqual(woken.teacherWelcome(232000).quizCount, { answered: 2, total: 4 });
  answerAll(woken, { c: true, d: true }, 233000);
  assert.deepEqual(last(woken.tick(233000 + QUIZ_HOLD_MS), 'lesson').lesson.quiz.result.teams, { blue: { rate: 100, points: 100 }, red: { rate: 50, points: 50 } });
});
test('ending, resetting or starting again leaves no quiz behind', () => {
  for (const type of ['end', 'reset']) {
    const room = classroom(); run(room, 0, 230000); answerAll(room, { a: true }, 231000);
    const before = structuredClone(room.scores);
    if (type === 'reset') room.command('t', { type: 'end' }, 231000);
    room.command('t', { type }, 232000);
    assert.deepEqual([quizOf(room), room.lesson.quizMarks, room.lesson.quizAsked], [null, [], []]);
    assert.deepEqual(room.scores, before);
    room.command('t', { type: 'start', minutes: 15 }, 300000);
    assert.deepEqual(room.lesson.quizMarks, quizMarks(15 * MIN));
  }
});

test('teacher: the switch, the eras and the start button', () => {
  const room = classroom(), send = (message, now) => room.command('t', message, now);
  assert.deepEqual(room.teacherWelcome(0).quizPlan, { auto: true, eras: null, next: 675000, due: false });
  assert.deepEqual(data(send({ type: 'quiz-set', auto: true, eras: ['1950', '1910', 'x'] }, 1000), 'quiz-plan', 't').plan.eras, ['1910', '1950']);
  assert.equal(room.command('a', { type: 'quiz-set', auto: false }, 1000).length, 0);
  // The button brings the next one forward: the lesson still has two.
  const now = send({ type: 'quiz-now' }, 100000);
  assert.equal(last(now, 'lesson').lesson.quiz.stage, 'notice');
  assert.equal(last(now, 'quiz-plan').plan.next, 225000);
  assert.ok(['1910', '1950'].includes(allRecords.find(r => r.id === room.lesson.quizAsked[0]).era));
  assert.match(data(send({ type: 'quiz-now' }, 101000), 'error').message, /이미/);
  assert.deepEqual(run(room, 101000, 400000).filter(([, stage]) => stage === 'notice'), [[101000, 'notice']]);
  assert.equal(last(send({ type: 'quiz-set', auto: false, eras: [] }, 401000), 'quiz-plan').plan.next, null);
  assert.equal(room.lesson.quizSet.eras, null, 'no era chosen means all of them');
  assert.deepEqual(run(room, 402000, 700000).filter(([, stage]) => stage !== 'alert'), [], 'switched off');
  assert.equal(last(send({ type: 'quiz-now' }, 700000), 'lesson').lesson.quiz.stage, 'notice', 'the button still works');
  run(room, 701000, 860000);
  assert.match(data(send({ type: 'quiz-now' }, 860000), 'error').message, /남은 시간 부족/);
  send({ type: 'reset' }, 861000);
  assert.equal(room.lesson.quizSet.auto, false, 'the setting stays with the room');
});

// The practice run has the RoomEngine in the browser, so one import too many would hand out the bank.
test('the question bank stays on the server: no student, teacher or TV page can reach it', () => {
  const seen = new Set(), visit = url => {
    if (seen.has(url.href)) return;
    seen.add(url.href);
    for (const [, path] of readFileSync(url, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+\.js)['"]/g)) visit(new URL(path, url));
  };
  for (const page of ['prototype/main.js', 'teacher/teacher.js', 'tv/tv.js']) visit(new URL(`../src/${page}`, import.meta.url));
  const reached = [...seen].map(href => href.split('/').at(-1));
  assert.ok(reached.includes('RoomEngine.js'), 'the walk follows the practice run');
  assert.deepEqual(reached.filter(name => ['quizBank.js', 'dealQuestion.js'].includes(name)), []);
});
