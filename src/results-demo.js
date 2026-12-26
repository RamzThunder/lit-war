import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './shared/system.css';
import './shared/plain.css';
import './shared/cutin.css';
import './tv/tv.css';
import './tv/results.css';
import './results-demo.css';
import { RoomEngine } from '../server/RoomEngine.js';
import { newStats } from '../server/results.js';
import { ERAS } from './prototype/minigames/wiring.js';
import { createResults } from './tv/results.js';
import { createSound } from './tv/sound.js';
import { createSoundtrack } from './tv/soundtrack.js';
// Preview of what the classroom TV shows after a game: ending film, then the results show.
// A made-up class plays through the real room engine here in the browser, so the results, the
// raid replay and the film are chosen by the same code as in a lesson.
const $ = selector => document.querySelector(selector);
const STEP_MS = 100;

const ENDINGS = [
  { team: 'blue', title: '보존관 승리', text: '점령 5 : 3. 결정타에 이어, 15초 추격을 따돌린 회피 다시보기.', held: [40, 30, 55, 20, 45, 30, 50, 25], other: [20, 45, 30, 40, 25, 10, 20, 50], raid: { attacker: '깃발', defender: '별헤는밤', caught: false }, blow: { name: '진달래꽃', team: 'blue', era: '1950', from: 'red', left: 192 }, leads: [0, -15, 20, 35, -10, -45, -30, 15, 50, 25, -20, 10, 30, 65] },
  { team: 'red', title: '러다이트 승리', text: '점령 2 : 6. 결정타에 이어, 감전으로 점수를 빼앗은 공격 다시보기.', held: [20, 25, 80, 15, 30, 20, 45, 10], other: [45, 40, 30, 35, 50, 45, 20, 40], raid: { attacker: '깃발', defender: '별헤는밤', caught: true }, blow: { name: '광야', team: 'red', era: '1940', from: 'blue', left: 41 }, leads: [0, 25, 40, 10, -30, -15, 30, 55, 15, -25, -60, -35, -70, -85] },
  { team: null, title: '접전', text: '점령 4 : 4. 종료 7초 전 결정타에 이어, 감전 공격 다시보기.', held: [40, 20, 55, 25, 45, 20, 50, 30], other: [20, 90, 30, 40, 25, 35, 20, 40], raid: { attacker: '동백꽃', defender: '유리창', caught: true }, blow: { name: '소나기', team: 'red', era: '1980', from: 'blue', left: 7 }, leads: [0, -20, -40, 5, 30, 10, -25, -5, 35, 60, 40, 15, 45, 35] },
];
// name, team, missions, then what each student did
const STUDENTS = [
  ['별헤는밤', 'blue', 14, { flawless: 9, cleansed: 2, repairs: 1 }], ['진달래꽃', 'blue', 11, { flawless: 5, clutch: 2, repairs: 4 }],
  ['서시', 'blue', 9, { flawless: 4, traps: 2, sabotages: 1 }], ['동백꽃', 'blue', 8, { stolen: 15, shocks: 3, cleansed: 3 }],
  ['메밀꽃', 'blue', 7, { escapes: 2, repairs: 2 }], ['운수좋은날', 'blue', 6, { sabotages: 2, cleansed: 1 }],
  ['깃발', 'red', 13, { flawless: 6, stolen: 10, shocks: 2, baits: 1 }], ['소나기', 'red', 12, { flawless: 7, clutch: 3, sabotages: 2 }],
  ['광야', 'red', 10, { stolen: 20, shocks: 4, baits: 2 }], ['날개', 'red', 8, { sabotages: 4, repairs: 1 }],
  ['유리창', 'red', 7, { baits: 3, escapes: 1 }], ['봄봄', 'red', 5, { escapes: 1, repairs: 2 }],
];
const MINUTES = 15;
// The score of a 15-minute game that swings through these leads and ends at the final totals.
function makeFlow(leads, totals) {
  const seconds = MINUTES * 60, points = [];
  for (let t = 0; t < seconds; t += 15) {
    const place = t / seconds * (leads.length - 1), i = Math.floor(place), lead = leads[i] + (leads[i + 1] - leads[i]) * (place - i) + (t % 45 ? 8 : -8);
    const sum = (totals.blue + totals.red) * t / seconds, five = value => Math.max(0, Math.round(value / 5) * 5);
    points.push([t, t ? five((sum + lead) / 2) : 0, t ? five((sum - lead) / 2) : 0]);
  }
  return { points, marks: [['quiz', 225, 248], ['alert', 450, 510], ['quiz', 675, 698], ['sealed', seconds - 30, null]] };
}

// A chase around the central hall: the attacker follows the defender's own trail.
const LAPS = [[288, 560], [230, 560], [230, 160], [346, 160], [346, 600], [230, 600], [230, 200], [346, 200], [346, 500]];
function* walk(points, stride) {
  let [x, y] = points[0];
  for (const [toX, toY] of points.slice(1)) {
    const direction = Math.abs(toX - x) > Math.abs(toY - y) ? (toX > x ? 'right' : 'left') : toY > y ? 'down' : 'up';
    while (x !== toX || y !== toY) {
      const left = Math.hypot(toX - x, toY - y), part = Math.min(1, stride / left);
      x = part === 1 ? toX : x + (toX - x) * part; y = part === 1 ? toY : y + (toY - y) * part;
      yield { x, y, direction, moving: true };
    }
  }
}
function playRaid(room, { attacker, defender, caught }, from) {
  room.sessions.get(attacker).profile.raidRights = 1;
  room.command(attacker, { type: 'raid' }, from);
  const raid = [...room.raids.values()][0];
  const flight = walk(LAPS, caught ? 9 : 13), chase = walk([[288, 670], ...LAPS], 13);
  let now = from;
  for (; room.raids.size; now += STEP_MS) {
    if (now >= raid.stunUntil) { const step = flight.next().value; if (step) room.command(defender, { type: 'move', ...step }, now); }
    if (now >= (raid.recoveryUntil ?? 0)) { const step = chase.next().value; if (step) room.command(attacker, { type: 'move', ...step }, now); }
    if (caught && now > from + 1000) room.command(attacker, { type: 'shock' }, now);
    room.tick(now + STEP_MS);
  }
  return now;
}
function playMatch({ held, other, raid, blow, leads }) {
  const scores = Object.fromEntries(ERAS.map((era, i) => [era, { blue: held[i], red: other[i] }]));
  const profiles = STUDENTS.map(([name, team, missions, stats]) => [name, { name, team, sabotageRights: 0, raidRights: 0, trap: null, stats: { ...newStats(), ...stats }, game: { missions, sabotages: [], parked: {} } }]);
  const room = new RoomEngine({ scores, profiles });
  let now = Date.now() - MINUTES * 60000 - 30000;
  for (const name of [raid.attacker, raid.defender]) room.join(name, name, name, now);
  now = playRaid(room, raid, now);
  room.joinTeacher('tv', 'preview', now);
  room.command('tv', { type: 'start', minutes: MINUTES }, now);
  // What fifteen minutes of missions would have left behind.
  const { left, era, ...take } = blow, total = team => ERAS.reduce((sum, item) => sum + room.scores[item][team], 0);
  Object.assign(room.lesson, { takes: { [era]: { ...take, at: (MINUTES * 60 - left) * 1000 } }, flow: makeFlow(leads, { blue: total('blue'), red: total('red') }) });
  room.command('tv', { type: 'end' }, now + MINUTES * 60000);
  return room;
}

// ---- the TV's side ------------------------------------------------------------------------
const view = { lesson: null, endsAt: null, scores: null, ending: null, results: null, roster: [], contam: [], raids: new Map(), watching: null, result: null, sound: null, quiz: null };
const sound = createSound();
const soundtrack = createSoundtrack({ view }, sound);
const show = createResults($('#results'), soundtrack.show);
const film = $('#ending-video');
let room = null;

const fit = () => $('#results').style.setProperty('--rs-scale', Math.min(innerWidth / 1920, innerHeight / 1080));
addEventListener('resize', fit); fit();
setInterval(soundtrack.tick, 250);

function deliver(messages) {
  for (const { to, data } of messages) {
    if (to !== 'tv' && to !== '*') continue;
    if (data.type === 'lesson') { view.lesson = data.lesson; soundtrack.on('lesson'); }
    if (data.type === 'ending') { view.ending = data.ending; soundtrack.on('ending'); renderFilm(); }
    if (data.type === 'results') { view.results = data.results; soundtrack.on('results'); show.render(view.results); }
  }
}
function renderFilm() {
  $('#ending-film').hidden = $('#skip').hidden = !view.ending;
  $('#ending-error').hidden = true;
  if (!view.ending) { film.pause(); film.removeAttribute('src'); film.load(); return; }
  film.src = `/endings/${view.ending.film}.mp4`;
  film.play().catch(error => { if (error.name !== 'AbortError') $('#ending-error').hidden = false; });
}
const reveal = () => deliver(room.command('tv', { type: 'reveal' }));
function start(ending, withFilm) {
  room = playMatch(ending);
  Object.assign(view, { lesson: room.lessonView(), scores: room.scores, ending: null, results: null });
  soundtrack.on('welcome');
  $('#menu').hidden = true; $('#controls').hidden = false; $('#skip').hidden = true;
  document.activeElement?.blur();  // → and space belong to the show now
  if (withFilm) deliver(room.command('tv', { type: 'ending' })); else reveal();
}
function back() {
  if (!room) return;
  room = null;
  Object.assign(view, { ending: null, results: null });
  renderFilm(); show.render(null); soundtrack.on('results');
  $('#controls').hidden = true; $('#menu').hidden = false;
}
film.addEventListener('ended', reveal);
film.addEventListener('error', () => { if (view.ending) $('#ending-error').hidden = false; });
$('#skip').addEventListener('click', reveal);
$('#back').addEventListener('click', back);
addEventListener('keydown', event => { if (event.key === 'Escape') back(); });

$('#endings').append(...ENDINGS.map(ending => {
  const card = document.createElement('article'); card.className = ending.team ?? 'draw';
  const title = document.createElement('h2'); title.textContent = ending.title;
  const text = document.createElement('p'); text.textContent = ending.text;
  const button = (label, withFilm) => { const el = document.createElement('button'); el.type = 'button'; el.textContent = label; el.className = withFilm ? 'main' : ''; el.onclick = () => start(ending, withFilm); return el; };
  card.append(title, text, button('🎬 엔딩 영상부터', true), button('📊 결과 화면만', false));
  return card;
}));
