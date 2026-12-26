// Real WebSocket integration against the local Wrangler runtime (no browser required).
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { repairAnswer } from '../src/prototype/minigames/repair.js';
import { FIRST_VISIT_POINTS, FLAWLESS_POINTS, MAX_PLAYERS, MISSION_POINTS, WRONG_PAUSE_MS } from '../src/shared/rules.js';
import { answer } from '../tests/answers.js';
import { map, terminalFor, doorFor, validPosition, isNearTerminal } from '../src/prototype/map.js';
const base = process.env.TEST_WS_URL ?? 'ws://127.0.0.1:8787';
const room = `T${Date.now().toString(36).toUpperCase()}`;
const clients = [];
const near = era => { const t = terminalFor(era); return [-58, 50].map(dy => ({ x: t.x, y: t.y + dy })).find(p => validPosition(p.x, p.y) && isNearTerminal(p, t)); };
async function connect(name, code = room, token = crypto.randomUUID()) {
  const socket = new WebSocket(`${base}/api/rooms/${code}?name=${encodeURIComponent(name)}&token=${token}`);
  const messages = []; socket.addEventListener('message', e => messages.push(JSON.parse(e.data)));
  const client = { socket, messages, token, name, code, send: data => socket.send(JSON.stringify(data)), async wait(type, predicate = () => true, ms = 8000) {
    const end = Date.now() + ms;
    while (Date.now() < end) { const index = messages.findIndex(m => m.type === type && predicate(m)); if (index >= 0) return messages.splice(index, 1)[0]; await delay(15); }
    throw new Error(`Timeout: ${name} ${type}; received ${JSON.stringify(messages)}`);
  }};
  clients.push(client); return client;
}
// Students may join only rooms a teacher opened, so each test room is opened and started first.
async function openRoom(code = room) {
  const socket = new WebSocket(`${base}/api/rooms/${code}?role=teacher&key=testkey`);
  const messages = []; socket.addEventListener('message', e => messages.push(JSON.parse(e.data)));
  const end = Date.now() + 8000;
  while (!messages.some(m => m.type === 'teacher-welcome')) { if (Date.now() > end) throw new Error(`Timeout: teacher welcome; received ${JSON.stringify(messages)}`); await delay(15); }
  socket.send(JSON.stringify({ type: 'start', minutes: 30 }));
  while (!messages.some(m => m.type === 'lesson' && m.lesson.phase === 'playing')) { if (Date.now() > end) throw new Error('Timeout: lesson start'); await delay(15); }
  clients.push({ socket });
  return { messages, send: data => socket.send(JSON.stringify(data)) };
}
// The class quiz in a room of its own: the server's alarm moves it on, answers end it early.
async function quizRoom(code) {
  const teacher = await openRoom(code), [one, two] = [await connect('퀴즈하나', code), await connect('퀴즈둘', code)];
  await one.wait('welcome'); await two.wait('welcome');
  const stage = (client, name) => client.wait('lesson', m => m.lesson.quiz?.stage === name).then(m => m.lesson.quiz);
  teacher.send({ type: 'quiz-now' });
  const notice = await stage(one, 'notice'), asked = Date.now();
  assert.equal(notice.question, undefined, 'the question is not sent early');
  const { id, options, question } = await stage(one, 'ask');
  assert.ok(Date.now() - asked < 7000, 'the alarm opens the question without anyone sending a message');
  assert.equal(options.length, 4); assert.equal((await stage(two, 'ask')).question, question, 'the same question for everyone');
  one.send({ type: 'quiz', id, choice: 0 }); assert.deepEqual((await one.wait('quiz-pick')).pick, { id, choice: 0 });
  one.socket.close(); await two.wait('left');
  const back = await connect('퀴즈하나', code, one.token), welcome = await back.wait('welcome');
  assert.deepEqual([welcome.quizPick, welcome.lesson.quiz.stage], [{ id, choice: 0 }, 'ask'], 'a reload keeps the answer');
  assert.equal(JSON.stringify(teacher.messages).includes('"answer":'), false, 'the TV does not know the answer yet');
  two.send({ type: 'quiz', id, choice: 1 });
  const { result } = await stage(two, 'result'), rates = ['blue', 'red'].map(team => result.teams[team].rate).sort();
  assert.ok(teacher.messages.some(m => m.type === 'lesson' && m.lesson.quiz?.stage === 'hold' && !m.lesson.quiz.result), 'a second of suspense before the answer');
  assert.deepEqual(rates, result.answer < 2 ? [0, 100] : [0, 0]);
  await two.wait('lesson', m => !m.lesson.quiz, 14000);
}
// A room with a class list: strangers leave and stay out, and the record waits for the name on any device.
async function namesRoom(code) {
  const teacher = await openRoom(code), stranger = await connect('장난', code), one = await connect('김 가나', code);
  await stranger.wait('welcome'); const { me } = await one.wait('welcome');
  teacher.send({ type: 'names', names: ['김가나', '박다라'] });
  assert.match((await stranger.wait('error')).message, /명단에 없는 이름/);
  assert.match((await (await connect('장난', code)).wait('error')).message, /명단에 없는 이름/);
  assert.match((await (await connect('김가나', code)).wait('error')).message, /이미 접속 중/);
  one.socket.close(); await delay(300);
  const phone = await connect('30101 김가나', code), welcome = await phone.wait('welcome');
  assert.equal(welcome.me.team, me.team, 'another device, the same student'); assert.equal(welcome.players.find(p => p.id === welcome.id).name, '김가나');
  assert.equal(JSON.stringify([one.messages, phone.messages, welcome, stranger.messages]).includes('박다라'), false, 'students never see the list');
}
async function open(client, era) {
  client.send({ type: 'open', era, ...near(era) });
  return (await client.wait('state', m => m.state.terminal === era)).state;
}
async function mission(client, era) {
  let { round, now } = await open(client, era);
  if (round.type === 'memory') await delay(round.revealUntil - now + 30);
  while (!round.complete) { client.send(answer(round)); round = (await client.wait('state')).state.round; }
  client.send({ type: 'close' }); await client.wait('state', m => !m.state.terminalOpen);
}
try {
  const early = await connect('먼저온학생');
  assert.match((await early.wait('error', m => m.fatal)).message, /아직 열리지 않은 방/, 'students cannot create rooms');
  await openRoom(); await openRoom(`${room}X`);
  const quiz = quizRoom(`${room}Q`); quiz.catch(() => {});  // runs beside the rest; awaited at the end
  const names = namesRoom(`${room}N`); names.catch(() => {});
  const a = await connect('학생A'); const wa = await a.wait('welcome');
  const b = await connect('학생B'); const wb = await b.wait('welcome');
  assert.notEqual(wa.me.team, wb.me.team, 'teams alternate');
  await a.wait('joined');
  const other = await connect('다른반', `${room}X`); assert.equal((await other.wait('welcome')).players.length, 1);
  // Solo roaming sends nothing to others.
  a.send({ type: 'move', x: 480, y: 360, direction: 'up', moving: true }); await delay(200);
  assert.equal(b.messages.some(m => m.type === 'peer'), false);
  for (let i = 1; i <= 10; i++) { await mission(a, i % 2 ? '1920' : '1930'); await delay(20); }
  const five = 5 * (MISSION_POINTS + FLAWLESS_POINTS) + FIRST_VISIT_POINTS;
  assert.equal((await b.wait('scores', m => m.scores['1930'][wa.me.team] === five)).scores['1920'][wa.me.team], five);
  assert.deepEqual((await a.wait('right')).rights, ['raid', 'sabotage'], 'the fifth mission gives both rights');
  assert.deepEqual((({ sabotageRights, raidRights }) => [sabotageRights, raidRights])((await a.wait('right')).me), [2, 1]);
  assert.equal(other.messages.some(m => m.type === 'scores'), false, 'rooms are isolated');
  // Sabotage B's room, B repairs it.
  a.send({ type: 'sabotage-start' }); const target = await a.wait('sabotage-target'); assert.equal(target.name, '학생B');
  const kind = target.kind;
  a.send({ type: 'sabotage', kind, era: '1940' }); await a.wait('sabotage-done');
  assert.equal((await b.wait('sabotaged')).state.sabotages[0].kind, kind);
  if (kind === 'broken') { b.send({ type: 'open', era: '1940', ...near('1940') }); await b.wait('error'); }
  const door = doorFor('1940');
  const atRepair = kind === 'broken' ? near('1940') : { x: door.x < map.width / 2 ? door.x + 40 : door.x - 16, y: door.y + 30 };
  b.send({ type: 'repair', kind, era: '1940', ...atRepair });
  const repair = (await b.wait('state', m => m.state.round?.type === 'repair')).state.round;
  for (const id of repairAnswer(repair)) b.send({ type: 'pick', id });
  assert.equal((await b.wait('state', m => m.result === 'repaired')).state.sabotages.length, 0);
  b.send({ type: 'close' }); await b.wait('state');
  // Live raid: A attacks B.
  a.send({ type: 'raid' });
  const raid = await a.wait('raid'); assert.equal(raid.opponent.name, '학생B');
  assert.equal((await b.wait('raid')).role, 'defender');
  b.send({ type: 'move', x: map.entry.x, y: map.entry.y - 44, direction: 'down', moving: false });
  await a.wait('peer'); await delay(400);
  a.send({ type: 'move', x: map.entry.x, y: map.entry.y - 24, direction: 'up', moving: true }); await b.wait('peer');
  a.send({ type: 'shock' });
  assert.equal((await b.wait('shock')).shocks, 1);
  assert.equal((await a.wait('shock')).shocks, 1);
  const raidEnd = b.wait('raid-end', () => true, 20000); raidEnd.catch(() => {});  // the room fills up meanwhile
  const duplicate = await connect('학생B'); assert.equal((await duplicate.wait('error')).fatal, true);
  for (let i = 2; i < MAX_PLAYERS; i++) { const client = await connect(`학생${i}`); const welcome = await client.wait('welcome'); assert.equal(welcome.players.length, i + 1); }
  const extra = await connect('초과인원'); assert.equal((await extra.wait('error')).fatal, true);
  const blues = clients.filter(c => c.name && c.code === room && c.socket.readyState === WebSocket.OPEN && c !== other && c !== duplicate && c !== extra).length;
  assert.equal(blues, MAX_PLAYERS);
  assert.equal((await raidEnd).shocks, 1);
  console.log('  raid ended by server alarm after ~15s');
  b.socket.close(); await a.wait('left', m => m.id === wb.id);
  const rejoined = await connect('학생B', room, b.token); const welcome = await rejoined.wait('welcome');
  assert.equal(welcome.me.team, wb.me.team, 'rejoin keeps team'); assert.equal(welcome.players.length, MAX_PLAYERS);
  // A wrong answer rests the buttons for a while; a reload brings back the same question.
  let state = await open(rejoined, '1910');
  while (state.round.type === 'frequency') { // the only mission nobody can fail
    while (!state.round.complete) { rejoined.send(answer(state.round)); state = (await rejoined.wait('state')).state; }
    rejoined.send({ type: 'next' }); state = (await rejoined.wait('state')).state;
  }
  if (state.round.type === 'memory') await delay(state.round.revealUntil - state.now + 30);
  rejoined.send(answer(state.round, false));
  const wrong = await rejoined.wait('state', m => m.result === 'incorrect');
  assert.equal(wrong.state.round.pausedUntil - wrong.state.now, WRONG_PAUSE_MS);
  rejoined.send(answer(state.round)); assert.equal((await rejoined.wait('state')).result, 'ignored', 'nothing is judged during the rest');
  rejoined.socket.close(); await a.wait('left', m => m.id === welcome.id);
  const reloaded = await connect('학생B', room, b.token); await reloaded.wait('welcome');
  const kept = (await open(reloaded, '1910')).round;
  assert.deepEqual([kept.type, kept.resumed, kept.mistakes, kept.works], [state.round.type, true, 1, state.round.works]);
  assert.ok(doorFor('1920'));
  await quiz; await names;
  console.log(`PASS: team split, solo roaming silence, era scores, rights at 5 and every 5/10, sabotage + repair, live raid relay/shock/auto-end, room isolation, duplicate prevention, ${MAX_PLAYERS} capacity, rejoin keeps team, rest after a mistake, unfinished mission kept over a reload, class quiz, class list`);
} finally { for (const client of clients) client.socket.close(); }
