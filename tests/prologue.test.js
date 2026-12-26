import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomEngine } from '../server/RoomEngine.js';
import { sceneOf } from '../src/tv/music.js';
// The opening for everybody: the classroom TV plays it before the game, the students only look up.
function lobby() {
  const room = new RoomEngine({}, () => 0);
  room.joinTeacher('desk', 'key', 0); room.joinTeacher('tv', 'key', 0);
  room.join('a', '김하늘', 'ta', 0); room.join('b', '박바다', 'tb', 0);
  return room;
}
const lessons = out => out.filter(o => o.data.type === 'lesson');
const errorOf = out => out.find(o => o.data.type === 'error')?.data.message;

test('the common opening runs in the lobby and leaves the students\' own films alone', () => {
  const room = lobby(), [{ to, data }] = lessons(room.command('desk', { type: 'prologue' }, 10));
  assert.equal(to, '*', 'the students are told to look at the TV');
  assert.deepEqual([data.lesson.phase, data.lesson.opening, data.lesson.prologue], ['lobby', null, { at: 10, on: true, playing: false }]);
  assert.equal(sceneOf({ lesson: data.lesson, left: null }), 'silent', 'no lobby music over the film');
  for (const type of ['prologue-end', 'prologue']) room.command('a', { type }, 11);
  assert.deepEqual(room.lesson.prologue, { at: 10, on: true, playing: false }, 'a student can neither end it nor start it');
  assert.deepEqual(room.command('tv', { type: 'prologue-playing', at: 9 }, 12), [], 'an older film does not count');
  assert.deepEqual(lessons(room.command('tv', { type: 'prologue-playing', at: 10 }, 13)).map(o => [o.to, o.data.lesson.prologue.playing]), [['desk', true], ['tv', true]]);
  assert.deepEqual(room.command('tv', { type: 'prologue-end', at: 9 }, 14), []);
  const over = lessons(room.command('tv', { type: 'prologue-end', at: 10 }, 15))[0].data.lesson;
  assert.deepEqual([over.phase, over.prologue], ['lobby', { at: 10, on: false }]);
  assert.equal(sceneOf({ lesson: over, left: null }), 'lobby');
});

test('the teacher can skip it, and it calls students back whose own films were started too early', () => {
  const room = lobby();
  room.command('desk', { type: 'opening' }, 10); room.command('a', { type: 'opening-done' }, 20);
  const called = lessons(room.command('desk', { type: 'prologue' }, 30))[0].data.lesson;
  assert.deepEqual([called.phase, called.opening, called.prologue.on], ['lobby', null, true]);
  assert.equal(lessons(room.command('desk', { type: 'prologue-end' }, 40))[0].data.lesson.prologue.on, false);
  const own = lessons(room.command('desk', { type: 'opening' }, 50))[0].data.lesson;
  assert.deepEqual([own.phase, own.prologue, own.opening.done], ['opening', undefined, 0], 'everybody sees their own film from the start');
});

test('it never cuts into a game', () => {
  const room = lobby();
  room.command('desk', { type: 'prologue' }, 10);
  assert.equal(lessons(room.command('desk', { type: 'start', minutes: 5 }, 20))[0].data.lesson.prologue, undefined);
  for (const type of ['pause', 'end']) { assert.match(errorOf(room.command('desk', { type: 'prologue' }, 30)), /시작 전에만/); room.command('desk', { type }, 40); }
  assert.match(errorOf(room.command('desk', { type: 'prologue' }, 50)), /시작 전에만/);
});

test('students in the lobby learn how long the class list is, and nothing else of it', () => {
  const room = lobby();
  assert.equal(room.lessonView(1).seats, undefined, 'without a list nobody knows how many are to come');
  const out = room.command('desk', { type: 'names', names: ['김하늘', '박바다', '최하나'] }, 10);
  assert.equal(lessons(out)[0].data.lesson.seats, 3);
  assert.equal(JSON.stringify(out.filter(o => o.to === '*' || o.to === 'a')).includes('최하나'), false);
  assert.equal(lessons(room.command('desk', { type: 'start', minutes: 5 }, 20))[0].data.lesson.seats, undefined);
});

test('the next lesson under the same code does not begin in the middle of a film', () => {
  const room = lobby();
  room.command('desk', { type: 'prologue' }, 10);
  assert.deepEqual(room.remove('tv', 20), [], 'the TV page may be loaded again');
  assert.equal(room.lessonView(20).prologue.on, true);
  assert.equal(lessons(room.remove('desk', 30))[0].data.lesson.prologue, undefined);
  assert.equal(room.joinTeacher('desk2', 'key', 40).lesson.prologue, undefined);
});
