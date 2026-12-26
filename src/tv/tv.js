import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '../shared/system.css';
import '../shared/plain.css';
import './tv.css';
import './results.css';
import { joinQr } from '../teacher/joinQr.js';
import { ERAS } from '../prototype/minigames/wiring.js';
import { teamName, teamShort } from '../prototype/teams.js';
import { eraOwner, isClose, teamTotal, heldCount } from '../shared/eras.js';
import { BAIT_POINTS, CLEANSE_POINTS } from '../shared/rules.js';
import { BOARD_MS, createRoom, savedLogin, tvChannel, clock, timeLeft, joinHost, awayList } from '../teacher/room.js';
import { createQuizView } from '../shared/quizView.js';
import { createResults } from './results.js';
import { createSound } from './sound.js';
import { createSoundtrack } from './soundtrack.js';
import { createCutIn } from '../shared/cutin.js';
import { tvCut, tvFaces } from '../shared/cutRules.js';
import { titleBoard } from '../shared/title/titleBoard.js';
import { iconNode } from '../shared/icons.js';
import { newsLook } from './newsLook.js';
// View-only classroom TV. Same teacher socket as the console, but no controls.
// Screens: lobby (waiting / opening), board (playing, paused, ended), raid (live spectate).
// The only page of a lesson that plays music and sound effects.
const $ = selector => document.querySelector(selector);
const FLASH_MS = 2400;
const room = createRoom({ boardMs: BOARD_MS });
const { view } = room;
let spectator = null, spectatorLoading = null, screenUp = null, lastOwners = {}, flashedAt = {}, knownNames = null;
const sound = createSound({ onState: () => renderSoundOff() });
const soundtrack = createSoundtrack(room, sound);
const quizView = createQuizView($('#quiz'), { tv: true });
// Read from the back of the room, so it stays a little longer than on the students' screens.
const cutIn = createCutIn($('#raid'), { ms: 1700, allowed: () => screenUp === 'raid' });
const resultShow = createResults($('#results'), soundtrack.show);

for (const el of document.querySelectorAll('.team-name')) el.textContent = teamName(el.dataset.team);
$('#alert-points').textContent = `미끼 +${BAIT_POINTS} · 정화 +${CLEANSE_POINTS}`;

// ---- fit the 1920×1080 stage to any screen ------------------------------------------
let scale = 1;
const fit = () => { scale = Math.min(innerWidth / 1920, innerHeight / 1080); $('#stage').style.transform = `scale(${scale})`; $('#results').style.setProperty('--rs-scale', scale); };
addEventListener('resize', fit); fit();

// ---- the title on the waiting screen; it runs only while that is up ---------------------
const logo = titleBoard($('#lobby-logo'), { showing: () => screenUp === 'lobby', room: () => 80, scale: () => scale, calm: 1.8 });

// ---- login (only when opened directly; the console passes the login via sessionStorage)
const params = new URLSearchParams(location.search);
const login = savedLogin();
const roomParam = params.get('room')?.toUpperCase();
function start(code, key) { $('#login').hidden = true; $('#frame').hidden = false; $('#conn').hidden = false; room.connect(code, key); }
$('#login-form').addEventListener('submit', event => { event.preventDefault(); $('#login-error').textContent = ''; start($('#room').value.trim().toUpperCase(), $('#key').value); });
if (login.key && (!roomParam || roomParam === login.room)) start(login.room, login.key);
else { $('#login').hidden = false; $('#room').value = roomParam ?? login.room; }

// The console on this computer has opened another room.
tvChannel()?.addEventListener('message', ({ data }) => {
  if (!data?.room || !data.key || data.room === view.room) return;
  sessionStorage.setItem('teacher-room', data.room); sessionStorage.setItem('teacher-key', data.key);
  location.replace(`/tv.html?room=${data.room}`);
});

// ---- which screen ---------------------------------------------------------------------
function screen() {
  const phase = view.lesson?.phase;
  const raiding = Boolean(view.watching || view.result) && (phase === 'playing' || phase === 'paused');
  const which = !phase ? null : phase === 'ended' && view.lesson.sealed ? 'end' : view.quiz ? 'quiz' : raiding ? 'raid' : phase === 'lobby' || phase === 'free' || phase === 'opening' ? 'lobby' : 'board';
  for (const id of ['lobby', 'board', 'end', 'quiz']) $(`#${id}`).hidden = id !== which;
  // The raid screen hosts the Phaser spectator: hide it without collapsing it (0×0 breaks WebGL).
  $('#raid').classList.toggle('off', which !== 'raid');
  // The quiz names the eras that changed hands itself, so their tiles do not flash afterwards.
  if (which !== 'board' && which !== 'raid') lastOwners = {};
  if ((which === 'lobby') !== (screenUp === 'lobby')) logo.then(lamps => (screenUp === 'lobby' ? lamps.start() : lamps.stop()));
  screenUp = which;
  renderQuiz();
}
function renderAll() { screen(); renderJoin(); renderLobby(); renderBoard(); renderRaidSide(); }

const renderQuiz = () => quizView.draw(view.quiz, { scores: view.scores, answered: view.quizCount });

// Text that must stay on one line gets smaller until it is no wider than `room`.
function shrink(el, size, room) {
  el.style.fontSize = `${size}px`;
  if (el.scrollWidth > room) el.style.fontSize = `${Math.floor(size * room / el.scrollWidth)}px`;
}
// The faces come late from the font server: what was measured with others is measured again.
document.fonts.addEventListener('loadingdone', () => { if (screenUp === 'lobby') { renderJoin(); renderLobby(); } });
// ---- join code + QR --------------------------------------------------------------------
function renderJoin() {
  const svg = joinQr(view.room), host = `${joinHost(view.room)}/`;
  $('#lobby-qr').innerHTML = svg; $('#board-qr').innerHTML = svg;
  $('#lobby-code').textContent = view.room; $('#board-code').textContent = view.room;
  $('#lobby-host').textContent = host; $('#board-host').textContent = host;
  shrink($('#lobby-address'), $('#lobby').classList.contains('reveal') ? 62 : 112, $('#lobby').classList.contains('reveal') ? 700 : 980);
  for (const el of document.querySelectorAll('.sector')) el.textContent = view.room;
}

// ---- lobby / opening ---------------------------------------------------------------------
let wide = false, wasSecret = null;
function renderLobby() {
  const opening = view.lesson?.phase === 'opening' ? view.lesson.opening : null;
  // Before the students' own films nobody knows a side: one list, in the order of the names, over both places. (The order
  // of arrival would give it away: the server fills the sides in turn.)
  const secret = view.lesson?.phase === 'lobby', reveal = Boolean(opening || view.lesson?.prologue);
  const here = view.roster.filter(p => p.online).length, all = view.names?.length, ready = Boolean(opening?.ready), came = `${here}${all ? ` / ${all}` : ''}명 입장`;
  $('#lobby-title').textContent = opening ? (ready ? '전원 준비 완료' : '영상 · 튜토리얼') : reveal ? '학생 화면 주목' : '입장 대기';
  $('#lobby-foot').textContent = opening ? (ready ? '곧 게임 시작' : `준비 완료 ${opening.done} / ${opening.total}명`) : reveal ? `${came} · 곧 공개` : all && here >= all ? `${came} · 곧 오프닝 시작` : `${came} · 입장 마감 후 오프닝 시작`;
  $('#lobby').classList.toggle('secret', secret); $('#lobby').classList.toggle('reveal', reveal); $('#lobby-reveal').hidden = !reveal;
  if (reveal !== wide) { wide = reveal; renderJoin(); }
  $('#lobby-state').classList.toggle('ready', ready);
  $('#lobby-state').style.setProperty('--done', opening?.total && !ready ? `${opening.done / opening.total * 100}%` : '0%');
  if (secret !== wasSecret) { wasSecret = secret; if (!secret && knownNames) knownNames = new Set(); } // Everybody arrives at the own side.
  const names = new Set(), sorted = [...view.roster].sort((a, b) => a.name.localeCompare(b.name, 'ko')), half = Math.ceil(sorted.length / 2);
  for (const team of ['blue', 'red']) {
    const list = secret ? (team === 'blue' ? sorted.slice(0, half) : sorted.slice(half)) : sorted.filter(p => p.team === team);
    $(`#count-${team}`).textContent = secret ? here : list.filter(p => p.online).length;
    const place = $(`#names-${team}`);
    place.replaceChildren(...list.map(p => {
      names.add(p.name);
      const chip = document.createElement('span'); chip.textContent = p.name;
      if (!p.online) chip.className = 'off';
      else if (p.away) { chip.className = 'away'; chip.textContent = p.name; }
      else if (opening && p.opening?.status === 'done') chip.className = 'done';
      else if (knownNames && !knownNames.has(p.name)) chip.className = 'new';
      return chip;
    }));
    for (let size = 31; size >= 15; size -= 2) { place.style.setProperty('--size', `${size}px`); if (place.scrollHeight <= place.clientHeight) break; }
  }
  knownNames = names;
}

// An era this class does not play: shut on the board too.
function shutTile(era) {
  const tile = document.createElement('div'); tile.className = 'era-tile shut';
  tile.innerHTML = `<b class="yr">${era}</b><span class="owner">폐쇄</span>`;
  return tile;
}
const isShut = era => Boolean(view.lesson.closed?.includes(era));
// ---- board -------------------------------------------------------------------------------
const PHASE_LABEL = { playing: '남은 시간', paused: '일시 정지', ended: '게임 종료' };
// The TV shares the teacher socket, so it receives live scores and must mask them here.
function renderSealed() {
  for (const id of ['total-blue', 'total-red', 'held-blue', 'held-red', 'raid-blue', 'raid-red']) $(`#${id}`).textContent = '?';
  const online = team => view.roster.filter(p => p.team === team && p.online).length;
  $('#sub-blue').textContent = `${online('blue')}명 접속`; $('#sub-red').textContent = `${online('red')}명 접속`;
  for (const bar of [$('#tug'), $('#raid-tug')]) { bar.classList.add('empty'); bar.firstElementChild.style.width = '50%'; }
  $('#lead').className = 'lead'; $('#lead').replaceChildren(iconNode('lock', 38), '점수 비공개');
  $('#eras').replaceChildren(...ERAS.map(era => {
    if (isShut(era)) return shutTile(era);
    const tile = document.createElement('div'); tile.className = 'era-tile sealed';
    tile.innerHTML = `<b class="yr">${era}</b><span class="owner">집계 중</span>`; tile.append(iconNode('lock', 168));
    return tile;
  }));
  $('#paused').hidden = view.lesson.phase !== 'paused';
  renderFeed(); renderClock();
}
function renderBoard() {
  const scores = view.scores; if (!scores || !view.lesson) return;
  if (view.lesson.sealed) { renderSealed(); return; }
  const total = { blue: teamTotal(scores, ERAS, 'blue'), red: teamTotal(scores, ERAS, 'red') };
  const held = { blue: heldCount(scores, ERAS, 'blue'), red: heldCount(scores, ERAS, 'red') };
  const online = team => view.roster.filter(p => p.team === team && p.online).length;
  $('#total-blue').textContent = total.blue; $('#total-red').textContent = total.red;
  for (const team of ['blue', 'red']) { $(`#sub-${team}`).textContent = `${online(team)}명 접속`; $(`#held-${team}`).textContent = held[team]; }
  const sum = total.blue + total.red;
  for (const bar of [$('#tug'), $('#raid-tug')]) { bar.classList.toggle('empty', !sum); bar.firstElementChild.style.width = `${sum ? (total.blue / sum) * 100 : 50}%`; }
  $('#raid-blue').textContent = total.blue; $('#raid-red').textContent = total.red;
  const gap = total.blue - total.red, leader = gap > 0 ? 'blue' : gap < 0 ? 'red' : null;
  const ended = view.lesson.phase === 'ended';
  // The final result follows the ending rule: more eras held wins, an equal count is a draw.
  const winner = held.blue > held.red ? 'blue' : held.red > held.blue ? 'red' : null;
  const shown = ended ? winner : leader;
  $('#lead').className = `lead ${shown ?? ''}`;
  $('#lead').textContent = !shown ? (ended ? '접전' : '동점') : ended ? `${teamShort(shown)} 승리` : `${teamShort(shown)} 우세 +${Math.abs(gap)}`;
  // A tile flashes once when its era has changed hands since the scoreboard was last on screen.
  if (screenUp === 'board') {
    const owners = Object.fromEntries(ERAS.map(era => [era, eraOwner(scores[era])]));
    const changed = ERAS.filter(era => lastOwners[era] && lastOwners[era] !== owners[era]);
    for (const era of changed) flashedAt[era] = performance.now();
    soundtrack.flips(['blue', 'red'].filter(team => changed.some(era => owners[era] === team)));
    lastOwners = owners;
  }
  $('#eras').replaceChildren(...ERAS.map(era => {
    if (isShut(era)) return shutTile(era);
    const s = scores[era], owner = eraOwner(s), sum = s.blue + s.red;
    const tile = document.createElement('div');
    tile.className = `era-tile ${owner}`;
    const since = performance.now() - (flashedAt[era] ?? -FLASH_MS);
    if (since < FLASH_MS) { tile.classList.add('flip'); tile.style.animationDelay = `${-since}ms`; }  // tiles are redrawn on every score
    const contam = view.contam.some(c => c.era === era && c.status === 'planted');
    const flags = (contam ? '<span class="flag contam">오염</span>' : '') + (isClose(s) ? '<span class="flag close">접전</span>' : '');
    // Both numbers stand in the bar, so neither side of it gets narrower than its number.
    const digits = `${s.blue}${s.red}`.length > 6 ? 30 : 40, need = value => (String(value).length * digits * .62 + 30) / 2.29;
    const share = sum ? Math.max(need(s.blue), Math.min(100 - need(s.red), s.blue / sum * 100)) : 50;
    tile.innerHTML = `${flags ? `<span class="flags">${flags}</span>` : ''}<b class="yr">${era}</b><span class="owner"></span><span class="split${sum ? '' : ' none'}" style="--digits:${digits}px"><b style="width:${share}%">${s.blue}</b><b>${s.red}</b></span>`;
    tile.querySelector('.owner').textContent = { empty: '미점령', tie: '동점', blue: `${teamShort('blue')} 점령`, red: `${teamShort('red')} 점령` }[owner];
    return tile;
  }));
  $('#paused').hidden = view.lesson.phase !== 'paused';
  renderFeed(); renderClock();
}
function renderFeed() {
  $('#feed').replaceChildren(...[...view.feed].reverse().slice(0, 8).map(item => {
    const { icon, text } = newsLook(item.text), li = document.createElement('li'), line = document.createElement('span');
    li.className = item.tone; line.textContent = text;
    if (icon) li.append(iconNode(icon, 34));
    li.append(line); return li;
  }));
}
function renderClock() {
  if (!view.lesson) return;
  const left = timeLeft(view), phase = view.lesson.phase;
  const text = left == null ? (phase === 'ended' ? '00:00' : '--:--') : clock(left);
  $('#timer').textContent = text; $('#raid-clock').textContent = text;
  $('#phase-label').textContent = PHASE_LABEL[phase] ?? '';
  $('.score-clock').classList.toggle('last', phase === 'playing' && left != null && left < 60000);
  const alert = view.eventEndsAt != null;
  $('#alert').hidden = !alert; $('#raid-alert').hidden = !alert;
  if (alert) for (const id of ['alert-left', 'raid-alert-left']) $(`#${id}`).textContent = clock(view.eventEndsAt - performance.now()).replace(/^0/, '');
  const next = screenUp === 'board' && phase === 'playing' ? room.upNext() : null;
  $('#upnext').hidden = !next;
  if (next) $('#upnext').textContent = `곧 중계 · ${next.attacker.name} → ${next.defender.name}`;
  const now = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  for (const el of document.querySelectorAll('.clock-now')) el.textContent = now;
  const raid = view.raids.get(view.watching);
  if (raid) $('#raid-seconds').textContent = String(Math.max(0, Math.ceil((raid.endsAt - performance.now()) / 1000))).padStart(2, '0');
}
setInterval(() => { renderClock(); if (view.quiz) renderQuiz(); soundtrack.tick(); }, 250);
// The browser allows sound only after a click on this page.
function renderSoundOff() { $('#sound-off').hidden = sound.running || Boolean(view.sound?.muted); }
setTimeout(renderSoundOff, 1000);
// Warning on every screen while someone is off the game tab (opening or game only).
function renderAway() {
  const away = awayList(view);
  $('#away-bar').hidden = !away.length;
  if (away.length) $('#away-names').textContent = `${away.length}명 · ${away.map(p => `${p.name} ${clock(performance.now() - p.awaySince).replace(/^0/, '')}`).join(' · ')}`;
}
setInterval(renderAway, 1000);

// ---- raid ----------------------------------------------------------------------------
async function ensureSpectator() {
  if (spectator) return spectator;
  spectatorLoading ??= import('../teacher/spectator.js').then(({ createSpectator }) => (spectator = createSpectator($('#arena'))));
  return spectatorLoading;
}
const nameTag = (el, { name, team }) => { el.className = `rs-name ${team}`; el.lastElementChild.textContent = name; el.lastElementChild.style.fontSize = `${Math.min(66, 440 / Math.max(1, name.length))}px`; };
function renderRaidSide() {
  const raid = view.raids.get(view.watching) ?? view.result?.raid;
  if (!raid) return;
  nameTag($('#raid-att'), raid.attacker); nameTag($('#raid-def'), raid.defender);
  const shocks = view.result ? view.result.shocks : raid.shocks;
  $('#shocks').replaceChildren(...Array.from({ length: raid.maxShocks }, (_, i) => { const pip = document.createElement('span'); if (i < shocks) pip.className = 'on'; return pip; }));
  $('#shock-label').textContent = `감전 ${shocks} / ${raid.maxShocks}`;
  $('#raid-stolen').textContent = `${view.result ? view.result.stolen : raid.stolen ?? 0}점 탈취`;
  const result = $('#raid-result');
  result.hidden = !view.result;
  if (view.result) {
    const win = shocks ? raid.attacker : view.result.cut ? null : raid.defender;
    result.className = `relay-result ${win?.team ?? ''}`;
    result.textContent = shocks ? '공격 성공!' : win ? '완벽 회피!' : '공격 중단';
    $('#raid-seconds').textContent = '00';
  }
  // These end before their turn comes, so the log shows how they went.
  const others = [...view.raids.values()].filter(r => r.id !== view.watching);
  $('#raid-queue').textContent = others.length ? `다른 공격 ${others.length}건 진행 중 · ${others.map(r => `${r.attacker.name} → ${r.defender.name}`).join(', ')}` : '';
}

// ---- films: the opening for everybody and the ending ---------------------------------------
// One film per teacher press (`at`). The server is told when it is over (`done`): the lobby comes back, or the results.
const film = $('#film-video');
let filmAt = null, finishedAt = null;
function wanted() {
  const { ending, lesson } = view;
  if (ending) return { at: ending.at, src: `/endings/${ending.film}.mp4`, done: 'reveal', play: '엔딩 재생', error: '엔딩 영상 재생 불가 · 교사 화면의 「결과 바로 공개」로 진행' };
  if (lesson?.prologue?.on) return { at: lesson.prologue.at, src: '/openings/common.mp4', done: 'prologue-end', play: '오프닝 재생', error: '오프닝 영상 재생 불가 · 교사 화면의 「영상 건너뛰기」로 진행' };
  return null;
}
function tryPlayFilm() {
  $('#film-play').hidden = true;
  film.play().catch(error => { if (error.name === 'NotAllowedError') $('#film-play').hidden = false; });
}
function renderFilm() {
  const next = wanted();
  if (!next) {
    if (filmAt == null) return;
    filmAt = null; finishedAt = null; film.pause(); film.removeAttribute('src'); film.load(); $('#film').hidden = true; return;
  }
  if (finishedAt === next.at) { room.send({ type: next.done, at: next.at }); return; }
  if (filmAt === next.at) return;
  filmAt = next.at;
  $('#film-play').textContent = next.play; $('#film-error').textContent = next.error;
  $('#film-error').hidden = true; $('#film').hidden = false;
  film.src = next.src; film.currentTime = 0;
  tryPlayFilm();
}
film.addEventListener('playing', () => { const { prologue } = view.lesson; if (prologue?.on && filmAt === prologue.at) room.send({ type: 'prologue-playing', at: filmAt }); });
film.addEventListener('ended', () => { finishedAt = filmAt; renderFilm(); });
film.addEventListener('error', () => { if (filmAt != null) { $('#film-play').hidden = true; $('#film-error').hidden = false; } });
$('#film-play').addEventListener('click', tryPlayFilm);

// The large figures of the end are fetched while the scores are hidden, so nobody waits for them on the big screen.
const endFigures = Object.values(import.meta.glob(['../shared/endings/*-{wait,win,draw,tv}.webp', '!../shared/endings/luddite-draw.webp'], { eager: true, query: '?url', import: 'default' }));
const fetched = [];
function fetchEndFigures() { if (view.lesson?.sealed && !fetched.length) for (const src of endFigures) fetched.push(Object.assign(new Image(), { src })); }

// ---- events --------------------------------------------------------------------------
room.subscribe(async (type, detail) => {
  soundtrack.on(type, detail);
  switch (type) {
    case 'status': $('#conn').textContent = detail.ok ? '' : detail.text; break;
    case 'welcome': fetchEndFigures(); lastOwners = {}; flashedAt = {}; knownNames = null; renderAll(); renderAway(); renderFilm(); renderSoundOff(); resultShow.render(view.results, { animate: false }); if (view.lesson?.phase === 'playing') cutIn.load(tvFaces); break;
    case 'results': resultShow.render(view.results); break;
    case 'ending': renderFilm(); break;
    case 'lesson': fetchEndFigures(); renderFilm(); screen(); renderLobby(); renderBoard(); if (view.lesson?.phase === 'playing') cutIn.load(tvFaces); break;
    case 'sound': renderSoundOff(); break;
    case 'scores': case 'contam': renderBoard(); break;
    case 'roster': renderLobby(); renderBoard(); renderAway(); break;
    case 'names': renderLobby(); break;
    case 'quiz-count': renderQuiz(); break;
    case 'feed': renderFeed(); break;
    case 'raids': renderRaidSide(); renderClock(); break;
    case 'watch':
      screen(); renderRaidSide(); renderBoard();
      if (detail.raid) cutIn.show(tvCut('start', detail.raid));
      if (detail.raid) (await ensureSpectator()).show(detail.raid); else spectator?.clear();
      break;
    case 'watch-move': spectator?.move(detail.role, detail.player); break;
    case 'watch-shock': spectator?.shock(detail); renderRaidSide(); break;
    case 'raid-result': renderRaidSide(); screen(); if (!detail.cut) cutIn.show(tvCut('result', { ...detail.raid, ...detail })); break;
    case 'error':
      if (detail.fatal) { $('#frame').hidden = true; $('#conn').hidden = true; $('#login').hidden = false; $('#login-error').textContent = detail.message; }
      break;
  }
});
