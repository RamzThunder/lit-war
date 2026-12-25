import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_NAMES, checkNames, findName, readNames, twinsOf } from '../src/shared/names.js';
import { RoomEngine } from '../server/RoomEngine.js';
// Every name here is made up.
const LIST = ['김가나', '박다라', '이훈', '최사아A', '최사아B'];
const opened = (names = LIST) => { const room = new RoomEngine(); room.joinTeacher('t', 'key', 0); if (names) room.command('t', { type: 'names', names }, 1); return room; };
const to = (out, id, type) => out.filter(o => o.to === id && (!type || o.data.type === type));

test('a pasted class list: numbers, headings and 남/여 are left out', () => {
  const read = text => readNames(text).names;
  assert.deepEqual(read('번호\t이름\t성별\n1\t김가나\t남\n2\t이 훈\t여\n3\t남궁 훈\t여'), ['김가나', '이훈', '남궁훈']);
  assert.deepEqual(read('30101 김가나\r\n30102 박다라 여\r\n'), ['김가나', '박다라']);
  assert.deepEqual(read('3학년 1반\n1. 여 운형\n2) Anna Kim (전입)'), ['여운형', 'Anna Kim']);
  assert.deepEqual(read('김가나 이다라 박마바, 최 사아'), ['김가나', '이다라', '박마바', '최사아']);
  assert.deepEqual(read('김가나'.normalize('NFD')), ['김가나']);
  assert.deepEqual(readNames('김가나\n1 김가나\nNguyen Thi Mai Anh'), { names: ['김가나', '김가나', 'Nguyen Thi Mai Anh'], same: ['김가나'], long: ['Nguyen Thi Mai Anh'] });
});
test('names match without spaces, capitals or a number in front', () => {
  for (const typed of ['김가나', ' 김 가나 ', '30101 김가나', '30101김가나', '김가나'.normalize('NFD')]) assert.equal(findName(LIST, typed), '김가나', typed);
  assert.equal(findName(LIST, '최사아a'), '최사아A');
  for (const typed of ['김가', '김가나다', '123', '', '---']) assert.equal(findName(LIST, typed), null, typed);
  assert.deepEqual(twinsOf(LIST, '최사아'), ['최사아A', '최사아B']); assert.deepEqual(twinsOf(LIST, '김가'), [], 'no other name is given away');
  assert.equal(checkNames(['김가나', '김 가나']), null); assert.equal(checkNames(['ㅋ'.repeat(13)]), null); assert.equal(checkNames(['123']), null); assert.equal(checkNames('김가나'), null);
  assert.equal(checkNames(Array.from({ length: MAX_NAMES + 1 }, (_, i) => `학생${i}`)), null); assert.deepEqual(checkNames([]), []);
});
test('with a class list only its names get in, spelled as on the list', () => {
  const room = opened();
  assert.throws(() => room.join('x', '장난', 'tx', 2), /명단에 없는 이름/);
  assert.throws(() => room.join('x', '최사아', 'tx', 2), /최사아A \/ 최사아B/);
  room.join('a', '30101 김 가나', 'ta', 2);
  assert.equal(room.player('a').name, '김가나'); assert.equal(room.roster()[0].name, '김가나');
  assert.throws(() => room.join('b', '김가나', 'other', 3), /이미 접속 중인 이름/);
  assert.equal(room.profiles.size, 1, 'nobody who was refused leaves a record');
  const free = opened(null); free.join('x', '장난', 'tx', 2); assert.equal(free.player('x').name, '장난', 'a room without a list stays open to any name');
});
test('students never receive the class list; teachers do', () => {
  const room = opened(['김가나', '박다라']);
  const session = room.join('a', '김가나', 'ta', 2);
  assert.ok(session); assert.doesNotMatch(JSON.stringify(room.welcome('a', 3)), /박다라/);
  const out = room.command('t', { type: 'names', names: ['김가나', '박다라', '이훈'] }, 4);
  assert.deepEqual(to(out, 't', 'names')[0].data.names, ['김가나', '박다라', '이훈']);
  assert.doesNotMatch(JSON.stringify(out.filter(o => o.to !== 't')), /박다라/);
  assert.deepEqual(room.teacherWelcome(5).names, ['김가나', '박다라', '이훈']);
  assert.deepEqual(room.command('a', { type: 'names', names: [] }, 6).filter(o => o.data.type === 'names'), [], 'a student cannot change it'); assert.equal(room.lesson.names.length, 3);
});
test('the record follows the name to another device', () => {
  const room = opened();
  room.join('a', '김가나', 'chromebook', 2); room.join('b', '박다라', 'tb', 2);
  const { team } = room.me('a'); room.profiles.get('chromebook').raidRights = 2;
  room.remove('a', 3); room.join('a2', '김가나', 'phone', 4);
  assert.deepEqual([room.me('a2').team, room.me('a2').raidRights, room.profiles.size], [team, 2, 2]);
  assert.equal(room.sessions.get('a2').device, 'phone');
  assert.throws(() => room.join('a3', '김가나', 'chromebook', 5), /이미 접속 중인 이름/, 'the old device does not push the new one out');
  const woken = new RoomEngine({ profiles: [...room.profiles], lesson: room.lesson });
  assert.ok(woken.restore(room.serialize('a2'))); assert.equal(woken.sessions.get('a2').device, 'phone');
});
test('saving a list before the game sends strangers out and forgets them; during a game their record stays', () => {
  const room = opened(null);
  room.join('a', '김 가나', 'ta', 2); room.join('x', '장난', 'tx', 2); room.takeDirty();
  const out = room.command('t', { type: 'names', names: LIST }, 3);
  assert.deepEqual(out.filter(o => o.close).map(o => o.to), ['x']);
  assert.equal(room.player('a').name, '김가나'); assert.deepEqual([...room.profiles.keys()], ['ta']); assert.deepEqual(room.takeGone(), ['p:tx']); assert.deepEqual(room.takeGone(), []);
  room.remove('x', 4); assert.equal(Object.keys(room.takeDirty()).includes('p:tx'), false);
  room.command('t', { type: 'names', names: [] }, 5); assert.equal(room.lesson.names, null);
  room.join('y', '새이름', 'ty', 6); room.command('t', { type: 'start', minutes: 5 }, 7);
  assert.deepEqual(room.command('t', { type: 'names', names: LIST }, 8).filter(o => o.close).map(o => o.to), ['y']); assert.ok(room.profiles.has('ty'));
  assert.equal(to(room.command('t', { type: 'names', names: ['김가나', '김 가나'] }, 9), 't', 'error').length, 1); assert.deepEqual(room.lesson.names, LIST, 'a wrong list changes nothing');
});
test('a new game in a room with a list keeps the list and gives sides anew to those who are not here', () => {
  const room = opened();
  room.join('a', '김가나', 'ta', 2); room.join('b', '박다라', 'tb', 2); const { team } = room.me('a'); room.remove('b', 3);
  room.command('t', { type: 'reset' }, 4);
  assert.deepEqual([...room.profiles.keys()], ['ta']); assert.deepEqual(room.takeGone(), ['p:tb']); assert.equal(room.me('a').team, team); assert.deepEqual(room.lesson.names, LIST);
  const free = opened(null); free.join('b', '박다라', 'tb', 2); free.remove('b', 3); free.command('t', { type: 'reset' }, 4); assert.ok(free.profiles.has('tb'), 'without a list sides are kept');
});
test('the teacher starts whenever they like, however many of the list are here; whoever is late still gets in', () => {
  const room = opened();
  room.join('a', '김가나', 'ta', 2); room.command('t', { type: 'opening' }, 3); room.command('a', { type: 'opening-done' }, 4);
  assert.deepEqual([room.openingProgress().total, room.openingProgress().ready], [1, true], 'only those who are here count');
  room.command('t', { type: 'start', minutes: 5 }, 5); assert.equal(room.lesson.phase, 'playing');
  room.join('b', '박다라', 'tb', 6); assert.equal(room.sessions.size, 2);
});
