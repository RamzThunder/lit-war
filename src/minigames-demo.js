import { bookBoard, identityBoard, shooterBoard } from './prototype/ui/directControls.js';
import { filterBoard, memoryBoard, node, plate, showSignal, station, wide } from './prototype/ui/recordInstruments.js';
import { missionProgress, plainTask } from './prototype/ui/missionFrame.js';
import { GameState } from './prototype/state/GameState.js';
import { createMissionRound, MISSION_LABEL } from './prototype/minigames/missionTypes.js';
import { ERAS, createWiringRound, eraLabel, recordById, roundRecords } from './prototype/minigames/wiring.js';
import { createFrequencyRound, wavePath, TOLERANCE } from './prototype/minigames/frequency.js';
import { EXTRA_TYPES } from './prototype/minigames/extraMissions.js';
import { WRONG_PAUSE_MS } from './shared/rules.js';
import { renderExtraMission, showExtraWrong } from './prototype/ui/renderExtraMission.js';

const $ = selector => document.querySelector(selector);
const content = $('#mission-content');
const types = ['memory', 'shooter', 'identity', 'filter', 'chronology', 'engine', 'upload', 'truth', 'mail', 'cooking', 'fishing', 'puzzle', 'wiring', 'frequency'];
const requestedMission = new URLSearchParams(location.search).get('mission');
let era = '1930', type = types.includes(requestedMission) ? requestedMission : 'memory', game, selected = null, memoryTimer, restTimer;
const feedback = message => { $('#feedback').textContent = message; };
const tryAction = result => feedback(result === 'incorrect' ? `흠... 아니다. ${WRONG_PAUSE_MS / 1000}초 뒤에 다시 고르자.` : result === 'complete' ? '완료' : '정답');
const svg = (name, attributes) => { const element = document.createElementNS('http://www.w3.org/2000/svg', name); for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value); return element; };

function createRound() {
  if (type === 'wiring') return createWiringRound(era);
  if (type === 'frequency') return createFrequencyRound(era);
  return createMissionRound(era, type);
}
function start() {
  clearTimeout(memoryTimer); clearTimeout(restTimer); selected = null; feedback('');
  game = new GameState({ terminalOpen: true, terminal: era, round: createRound() });
  game.subscribe(render);
  document.querySelectorAll('#mission-list button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === type)));
}
function render({ round }) {
  if (!round) return;
  $('#mission-title').textContent = MISSION_LABEL[type];
  $('#mission-code').textContent = `${era} / ${type.toUpperCase()}`;
  $('#mission-instruction').textContent = plainTask(round);
  const [progress, total] = missionProgress(round);
  $('#mission-progress').textContent = `${progress} / ${total}`;
  $('#completed').hidden = !round.complete;
  content.dataset.mission = type;
  const rest = round.complete ? 0 : (round.pausedUntil ?? 0) - Date.now();
  content.classList.toggle('resting', rest > 0);
  if (rest > 0) { clearTimeout(restTimer); restTimer = setTimeout(() => content.classList.remove('resting'), rest); }
  content.replaceChildren();
  if (round.complete) return;

  if (EXTRA_TYPES.includes(type)) {
    renderExtraMission(content, round, (value, stage) => { if (game.submitExtra(value, { stage }) === 'incorrect') showExtraWrong(content, game.snapshot.round); });
    return;
  }

  if (type === 'memory') {
    const showing = Date.now() < round.revealUntil;
    content.append(memoryBoard(round, showing, word => tryAction(game.recall(word))));
    if (showing) { clearTimeout(memoryTimer); memoryTimer = setTimeout(() => render(game.snapshot), round.revealUntil - Date.now() + 20); }
  } else if (type === 'shooter') content.append(shooterBoard(round, word => tryAction(game.shoot(word))));
  else if (type === 'identity') content.append(...identityBoard(round, (...args) => tryAction(game.verifyIdentity(...args))));
  else if (type === 'filter') content.append(filterBoard(round, eraLabel(era), (id, bucket) => tryAction(game.classify(id, bucket))));
  else if (type === 'chronology') content.append(bookBoard(round, id => tryAction(game.shelve(id))));
  else if (type === 'wiring') content.append(wiringBoard(round));
  else content.append(frequencyBoard(round));
}
function wiringBoard(round) {
  const authors = node('div', 'ports'), works = node('div', 'ports'), cables = svg('svg', { viewBox: '0 0 100 220', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  const port = (side, id, text, onClick) => {
    const key = plate(text, onClick);
    key.className = round.matched.includes(id) ? 'port matched' : 'port';
    key.dataset[side] = id; key.disabled = round.matched.includes(id);
    return key;
  };
  for (const r of roundRecords(round)) authors.append(port('author', r.id, r.author, ({ target }) => { selected = r.id; for (const other of authors.children) other.setAttribute('aria-pressed', String(other === target)); }));
  for (const id of round.order) works.append(port('work', id, recordById(id).title, () => { if (!selected) { feedback('왼쪽에서 작가를 먼저 고르자.'); return; } const answer = selected; selected = null; tryAction(game.connect(answer, id)); }));
  for (const id of round.matched) {
    const from = round.works.indexOf(id) * 78 + 32, to = round.order.indexOf(id) * 78 + 32;
    cables.append(svg('path', { d: `M0 ${from} C45 ${from} 55 ${to} 100 ${to}` }));
  }
  return wide('bay', node('div', 'patchbay', authors, cables, works));
}
function frequencyBoard(round) {
  const target = round.targets[round.stage], live = svg('path', { id: 'live-wave' }), wave = svg('svg', { id: 'frequency-wave', viewBox: '0 0 360 120', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  wave.append(svg('path', { id: 'target-wave', d: wavePath(target) }), live);
  const meter = node('meter'), slider = node('input'), lock = plate('', () => { game.tune(Number(slider.value)); tryAction(game.lockFrequency()); });
  Object.assign(slider, { type: 'range', min: 0, max: 100, value: round.value });
  slider.setAttribute('aria-label', '수신 주파수');
  const read = () => {
    const value = Number(slider.value), tuned = Math.abs(value - target) <= TOLERANCE;
    live.setAttribute('d', wavePath(value)); showSignal(meter, value, target);
    wave.classList.toggle('tuned', tuned); lock.disabled = !tuned; lock.textContent = tuned ? '일치 · 신호 복구' : '파형 불일치';
  };
  slider.addEventListener('input', read); read();
  return station('receiver', node('div', 'wave-legend', node('span', '', '목표 파형'), node('span', '', '내 신호')), wave, meter, node('div', 'rail', slider), node('div', 'plates', lock));
}
for (const value of ERAS) { const option = node('option', '', eraLabel(value)); option.value = value; $('#era').append(option); }
$('#era').value = era;
$('#era').addEventListener('change', event => { era = event.target.value; start(); });
for (const value of types) { const b = plate(MISSION_LABEL[value], () => { type = value; start(); }); b.dataset.type = value; $('#mission-list').append(b); }
$('#new-round').addEventListener('click', start);
$('#replay').addEventListener('click', start);
start();
