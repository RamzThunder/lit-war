import { fishingBoard } from './directControls.js';
import { showHint, showWrong } from './hintLine.js';
import { motorDrive } from './motorDrive.js';
import { node, plate, slots, station, titleLine, wide, workName } from './recordInstruments.js';
import { ERAS, eraLabel, recordById } from '../minigames/wiring.js';
import { COOKING, decadeOf, uploadOptions } from '../minigames/extraMissions.js';

export function extraProgress(round) {
  if (round.type === 'truth') return [round.stage, round.claims.length];
  if (round.type === 'fishing') return [round.caught.length, 3];
  if (round.type === 'cooking') return [round.picked.length, COOKING[round.era].steps.length];
  if (round.type === 'puzzle') return [round.picked.length, round.pieces.length];
  return [round.stage, round.order.length];
}

// A cartridge has to stand in the slot of the reader before it can be sent.
const PLUG_IN = 560, OVER_SLOT = .62;
function cartridgeReader(options, send) {
  const seated = node('span', 'seated', node('span', 'on-label')), slot = node('span', 'reader-slot', seated), row = node('div', 'cartridges');
  slot.setAttribute('aria-hidden', 'true');
  let reader, selected, mountTimer;
  const phase = (name, label) => { reader.dataset.phase = name; commit.textContent = label; commit.disabled = name !== 'mounted'; };
  const mounted = () => phase('mounted', '전송');
  const commit = plate('기억 장치를 먼저 꽂자', () => {
    if (reader.dataset.phase !== 'mounted') return;
    phase('sending', '전송 중');
    for (const key of row.children) key.disabled = true;
    setTimeout(() => {
      // Leaving the terminal or switching missions cancels the pending transfer.
      if (reader.isConnected && reader.getClientRects().length) send(selected);
      if (!reader.isConnected) return;
      for (const key of row.children) key.disabled = false;
      mounted();
    }, 520);
  });
  commit.disabled = true;
  // It flies from its place in the row to above the slot, then goes straight down into it. The slot hides what is below its edge,
  // but only once the cartridge is over it: on the way there it may pass lower than the slot.
  const flyFrom = key => {
    for (const part of [slot, seated]) part.getAnimations().forEach(animation => animation.cancel());
    const from = key.getBoundingClientRect(), to = seated.getBoundingClientRect();
    if (!to.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2;
    seated.animate([
      { translate: `${x}px ${y}px`, scale: from.width / to.width, easing: 'cubic-bezier(.3,.1,.3,1)' },
      { translate: '0 -46%', scale: 1, offset: OVER_SLOT, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { translate: '0 0', scale: 1 },
    ], { duration: PLUG_IN - 20 });
    slot.animate([{ clipPath: 'none' }, { clipPath: 'none' }], { duration: (PLUG_IN - 20) * OVER_SLOT });
  };
  for (const value of options) {
    const key = node('button', '', node('span', 'on-label', value));
    key.type = 'button';
    key.addEventListener('click', () => {
      clearTimeout(mountTimer);
      selected = value;
      seated.firstChild.textContent = value;
      if (!slot.isConnected) reader.append(slot);
      phase('mounting', '꽂는 중');
      flyFrom(key);
      for (const other of row.children) other.setAttribute('aria-pressed', String(other === key));
      mountTimer = setTimeout(mounted, PLUG_IN);
    });
    key.setAttribute('aria-pressed', 'false');
    row.append(key);
  }
  return { row, commit: node('div', 'plates', commit), into: scene => { reader = scene; return scene; } };
}

const yearOf = record => `「${record.title}」 ${record.year}년${record.yearNote ? ` ${record.yearNote}` : ''}`;
const WRONG = {
  upload: '흠... 이 키워드가 아니다. 다른 것을 꽂자.',
  truth: '흠... 아니다. 작품과 지은이를 다시 보자.',
  mail: '흠... 이 시대가 아니다. 다른 우편함에 넣자.',
  cooking: '흠... 순서가 아니다. 맨 처음 사건부터 다시 고르자.',
  fishing: '흠... 다른 시대다. 놓아주고 다시 낚자.',
  puzzle: '흠... 순서가 아니다. 첫 조각부터 다시 맞추자.',
};
// The dial says which way to turn from the year that was judged.
const engineWrong = round => `흠... ${round.miss}년보다 ${round.miss < recordById(round.order[round.stage]).year ? '뒤다' : '앞이다'}. 눈금을 다시 맞추자.`;
export function showExtraWrong(root, round) {
  const line = root.querySelector('.mission-line');
  if (line) showWrong(line, round.type === 'engine' ? engineWrong(round) : WRONG[round.type]);
}

function engineBoard(work, send) {
  const decade = decadeOf(work.year), output = node('output', 'year');
  const slider = node('input');
  Object.assign(slider, { type: 'range', min: decade, max: decade + 9, value: decade });
  slider.setAttribute('aria-label', '작품의 ' + (work.yearNote ?? '발표') + ' 연도');
  const ticks = node('div', 'ticks', ...Array.from({ length: 10 }, (_, i) => node('span', '', String(decade + i))));
  ticks.setAttribute('aria-hidden', 'true');
  const board = station('motor', workName(work), output, node('div', 'rail', slider, ticks), node('div', 'plates', plate('이 연도로 고정', () => send(Number(slider.value)))));
  const turn = motorDrive(board);
  const read = () => {
    turn(Number(slider.value) - decade);
    output.textContent = slider.value + '년';
    slider.setAttribute('aria-valuetext', output.textContent);
    [...ticks.children].forEach((tick, i) => tick.classList.toggle('now', decade + i === Number(slider.value)));
  };
  slider.addEventListener('input', read);
  read();
  return board;
}

function truthBoard(claim, send) {
  const { title } = recordById(claim.id);
  const key = (name, text, value) => { const button = plate('', () => send(value)); button.className = name; button.append(node('span', 'mark'), text); return button; };
  return station('inspection',
    node('div', 'paper', node('div', 'work', titleLine(title), node('small', '', '지은이'), node('strong', 'by', claim.author))),
    node('div', 'plates two', key('yes', '일치', true), key('no', '불일치', false)));
}

function storyBoard(round, send) {
  const { steps } = COOKING[round.era], last = steps.length - 1;
  const film = node('ol', 'film', ...steps.map((_, i) => {
    const placed = i < round.picked.length;
    const frame = node('li', placed ? 'filled' : i === round.picked.length ? 'next' : '', node('b', '', String(i + 1)), placed ? steps[round.picked[i]] : i === 0 ? '맨 처음' : i === last ? '맨 마지막' : '');
    if (i === round.picked.length - 1) frame.classList.add('just');
    return frame;
  }));
  const cards = node('div', 'sheets', ...round.order.map(index => {
    const card = plate(steps[index], () => send(index));
    card.disabled = round.picked.includes(index);
    return card;
  }));
  return wide('film-bench', film, cards);
}

function puzzleBoard(round, send) {
  const pieces = node('div', 'scraps', ...round.pieces.map(piece => {
    const key = plate(piece.text, () => send(piece.id));
    key.disabled = round.picked.includes(piece.id);
    return key;
  }));
  const size = round.pieces.some(piece => piece.text.length > 4) ? 'title long' : 'title';
  return station('tools', slots(size, round.pieces.length, round.picked.map(id => round.pieces.find(piece => piece.id === id).text)), pieces);
}

export function renderExtraMission(root, round, submit) {
  const status = node('p', 'mission-line'), send = value => submit(value, round.stage);
  status.setAttribute('role', 'status');
  const work = round.order && round.type !== 'cooking' ? recordById(round.order[round.stage]) : null;
  let board;
  if (round.type === 'engine') {
    // A year off counts as right, so say the real one.
    if (round.stage) showHint(status, `정답 · ${yearOf(recordById(round.order[round.stage - 1]))}`);
    board = engineBoard(work, send);
  } else if (round.type === 'upload') {
    const { row, commit, into } = cartridgeReader(uploadOptions(round), send);
    board = into(station('reader', workName(work), row, commit));
  } else if (round.type === 'truth') {
    // Say what the last answer was, so a lucky guess still teaches the right pair.
    const before = round.stage && recordById(round.claims[round.stage - 1].id);
    if (before) showHint(status, `정답 · 「${before.title}」의 지은이는 ${before.author}`);
    board = truthBoard(round.claims[round.stage], send);
  } else if (round.type === 'mail') {
    const boxes = node('div', 'drawers', ...(round.drawers ?? ERAS).map(era => plate(eraLabel(era), () => send(era))));
    boxes.setAttribute('aria-label', '시대별 우편함');
    board = wide('sorter', node('div', 'letter', workName(work)), boxes);
  } else if (round.type === 'cooking') board = storyBoard(round, send);
  else if (round.type === 'fishing') board = fishingBoard(round, send);
  else board = puzzleBoard(round, send);
  root.replaceChildren(board, status);
}
