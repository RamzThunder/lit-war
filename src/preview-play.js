import { RoomEngine } from '../server/RoomEngine.js';
import { ERAS, doorFor, map, validPosition } from './prototype/map.js';
import { KINDS } from './prototype/radio.js';
// Dev only: /?play is a room of one's own with an opponent who runs, hunts and sabotages (not in production builds).
// The rules are the server's, run in the page as in the tutorial. There is no clock, and rights are filled up again.
const STEP = 12, TICK = 100;                  // World units between the points the opponent thinks in; milliseconds.
const SPEED = { hunt: 11.5, flee: 10 };       // World units a tick. A student walks 13.
const REACH = 34, RIGHTS = 3;
const columns = Math.floor(map.width / STEP), rows = Math.floor(map.height / STEP);
const cellOf = ({ x, y }) => Math.round(y / STEP) * columns + Math.round(x / STEP);
const pointOf = cell => ({ x: cell % columns * STEP, y: Math.floor(cell / columns) * STEP });

// Steps from a point to everywhere it can walk to, and the way back.
function spread(from, blocked) {
  const free = cell => { const { x, y } = pointOf(cell); return validPosition(x, y, blocked); };
  let start = cellOf(from);
  if (!free(start)) start = [1, -1, columns, -columns, columns + 1, columns - 1, 1 - columns, -1 - columns].map(d => start + d).find(free) ?? start;
  const steps = new Map([[start, 0]]), back = new Map(), queue = [start];
  for (const cell of queue) for (const d of [1, -1, columns, -columns]) {
    const next = cell + d;
    if (next < 0 || next >= columns * rows || steps.has(next) || !free(next)) continue;
    steps.set(next, steps.get(cell) + 1); back.set(next, cell); queue.push(next);
  }
  return { steps, back };
}
const clear = (a, b, blocked) => {
  const count = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4));
  for (let i = 1; i <= count; i++) if (!validPosition(a.x + (b.x - a.x) * i / count, a.y + (b.y - a.y) * i / count, blocked)) return false;
  return true;
};
// One stride towards `to`: straight at the furthest point of the way that is in sight.
function stride(from, to, length, blocked) {
  const { steps, back } = spread(from, blocked), way = [];
  let cell = cellOf(to);
  if (!steps.has(cell)) cell = [...steps.keys()].reduce((best, c) => { const p = pointOf(c), q = pointOf(best); return Math.hypot(p.x - to.x, p.y - to.y) < Math.hypot(q.x - to.x, q.y - to.y) ? c : best; });
  for (; cell != null; cell = back.get(cell)) way.push(pointOf(cell));
  const aim = clear(from, to, blocked) ? to : way.find(point => clear(from, point, blocked)) ?? way.at(-1);
  const dx = aim.x - from.x, dy = aim.y - from.y, far = Math.hypot(dx, dy);
  if (far < 1) return { ...from, moving: false };
  const part = Math.min(1, length / far);
  return { x: from.x + dx * part, y: from.y + dy * part, moving: true, direction: Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down') };
}

const VOICES = { lead: '역전함', lost: '역전당함', behind: '큰 점수 차 · 뒤짐', ahead: '큰 점수 차 · 앞섬', sealed: '점수 비공개', dodge: '완벽 회피', perfect: '완벽 공격', miss: '빈손 공격', beaten: '감전 5회 당함', streak: '연속 무결점', alert: '정화·미끼 성공', sabotage: '1번 권한 방치', raid: '2번 권한 방치', trap: '함정 방치' };

export function previewPlay(state, preview, radio) {
  const team = preview.get('play') === 'red' ? 'red' : 'blue';
  const room = new RoomEngine(), names = { student: '기록원', bot: '연습 상대' };
  for (const id of team === 'blue' ? ['student', 'bot'] : ['bot', 'student']) room.join(id, names[id], id);   // The first to come is blue.
  room.lesson.closed = (preview.get('closed') ?? '').split(',').filter(era => ERAS.includes(era));   // &closed=1980: as in a class that does not play it.
  const student = room.sessions.get('student'), bot = room.sessions.get('bot');
  room.openEras.forEach((era, i) => Object.assign(room.scores[era], i % 2 ? { blue: 30, red: 20 } : { blue: 20, red: 30 }));
  const fill = () => { student.profile.raidRights = student.profile.sabotageRights = RIGHTS; };
  fill();
  Object.assign(state, { online: true, connected: true, id: 'student', name: names.student, room: '연습', status: '연습 방', me: room.me('student'), scores: room.scores, players: new Map(room.players().map(player => [player.id, player])) });
  state.setRemote(room.state('student'));
  if (room.lesson.closed.length) state.setLesson(room.lessonView(), false);

  const deliver = messages => {
    for (const { to, data } of messages) {
      if (to !== 'student' && to !== '*') continue;
      if (data.type === 'error') state.notice(data.message, 'warn'); else state.applyGameEvent(data);
    }
    state.sessionChanged();
  };
  const refill = () => {
    if (student.profile.raidRights && student.profile.sabotageRights) return;
    fill(); state.me = room.me('student'); state.sessionChanged();
  };
  state.send = message => deliver(room.command('student', message));

  let hiding = null, chosenAt = 0, wakesAt = 0, seen = null;
  const play = now => {
    const raid = room.raids.get(bot.raid);
    if (!raid) return;
    if (raid.id !== seen) { seen = raid.id; hiding = null; wakesAt = now + 1300; }   // The cut-in first.
    const hunts = raid.attacker === 'bot', blocked = room.sessions.get(raid.defender).game.activeSabotages(now).filter(x => x.kind === 'barricade').map(x => x.era).concat(room.lesson.closed).map(doorFor);
    if (!bot.player) return deliver(room.command('bot', { type: 'move', ...map.spawn, direction: 'down', moving: false }));
    if (!student.player || now < wakesAt || now < (hunts ? raid.recoveryUntil ?? 0 : raid.stunUntil)) return;
    const me = bot.player, other = student.player, gap = Math.hypot(me.x - other.x, me.y - other.y);
    if (hunts && gap < REACH && now >= raid.invulnUntil && now >= raid.cooldownUntil && raid.shocks < 5) return deliver(room.command('bot', { type: 'shock' }));
    if (!hunts && (!hiding || now - chosenAt > 700)) {
      // Off to wherever the hunter needs longest to get to, as long as the way there is not past them.
      const mine = spread(me, blocked).steps, theirs = spread(other, blocked).steps;
      const worth = cell => (theirs.get(cell) ?? 0) - mine.get(cell) * .55 + ((theirs.get(cell) ?? 0) <= mine.get(cell) ? -99 : 0);
      hiding = pointOf([...mine.keys()].reduce((best, cell) => (worth(cell) > worth(best) ? cell : best))); chosenAt = now;
    }
    const step = hunts && gap < 20 ? { ...me, moving: false } : stride(me, hunts ? other : hiding, hunts ? SPEED.hunt : SPEED.flee, blocked);
    deliver(room.command('bot', { type: 'move', x: step.x, y: step.y, moving: step.moving, direction: step.direction ?? me.direction }));
  };
  setInterval(() => { const now = Date.now(); deliver(room.tick(now)); play(now); if (!state.raid) refill(); }, TICK);

  const raid = () => { if (state.raid) return; bot.profile.raidRights = 1; deliver(room.command('bot', { type: 'raid' })); };
  const sabotage = () => {
    const kind = team === 'red' ? 'barricade' : 'broken', open = room.openEras.filter(era => !student.game.hasSabotage(kind, era, Date.now()));
    // A trap of one's own is there to be walked into.
    const era = student.profile.trap ?? open[Math.floor(Math.random() * open.length)];
    bot.profile.sabotageRights = 1;
    const asked = room.command('bot', { type: 'sabotage-start' }), done = room.command('bot', { type: 'sabotage', era, kind });
    if (!done.some(m => m.data.type === 'sabotage-done')) return state.notice([...asked, ...done].find(m => m.data.type === 'error')?.data.message ?? '지금은 할 수 없다.', 'warn');
    deliver(done);
  };
  const trap = () => {
    const era = room.openEras[Math.floor(Math.random() * room.openEras.length)];
    deliver(room.command('bot', { type: 'trap', era })); state.notice(`연습 상대의 함정: ${era}년대`, 'info');
  };
  const panel = document.createElement('div');
  panel.style.cssText = 'position:absolute;z-index:6;left:12px;top:118px;display:grid;gap:6px;padding:10px;border-radius:10px;background:#0c1016e0;color:#fff;font-size:13px';
  const button = (label, act) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
    b.style.cssText = 'padding:7px 11px;border:0;border-radius:6px;background:#22303c;color:#fff;cursor:pointer;text-align:left';
    b.addEventListener('click', () => { act(); document.querySelector('#game').focus({ preventScroll: true }); });
    panel.append(b);
  };
  button('상대의 침입', raid); button(team === 'red' ? '상대의 통로 봉쇄' : '상대의 장비 파괴', sabotage);
  if (team === 'red') button('상대의 함정 설치', trap);
  button(team === 'red' ? '보존관으로 바꾸기' : '러다이트로 바꾸기', () => location.replace(`?play=${team === 'red' ? 'blue' : 'red'}${preview.has('voices') ? '&voices' : ''}`));
  document.querySelector('#game').append(panel);
  // &voices: every line of the broadcasts at a click.
  if (preview.has('voices')) {
    const title = Object.assign(document.createElement('b'), { textContent: team === 'red' ? '지휘관 통신' : 'HUMAN 방송' }); title.style.cssText = 'padding:10px 2px 2px'; panel.append(title);
    for (const kind of KINDS[team]) button(VOICES[kind], () => radio.say(kind, { sabotage: { n: 2 }, raid: { n: 1 }, streak: { n: 3 }, behind: { gap: 120 }, ahead: { gap: 120 }, lead: { mine: 5, theirs: 3 }, lost: { mine: 3, theirs: 5 }, sealed: { left: 30 } }[kind]));
  }

  // No lesson is on, so nothing asks for the full screen; the pictures of the cut-ins wait for one, though.
  state.emit('lesson', { phase: 'playing' });
  state.publish(); state.sessionChanged();
}
