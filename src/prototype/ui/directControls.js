import { recordById, roundRecords } from '../minigames/wiring.js';
import { showHint } from './hintLine.js';
import { node, plate, slots, wide } from './recordInstruments.js';

function control(name, text) {
  const key = node('button', name, text);
  key.type = 'button';
  return key;
}

function movingField(kind, words, removed, onPick) {
  const field = node('div', 'moving-field ' + kind);
  field.setAttribute('role', 'group');
  field.setAttribute('aria-label', kind === 'aquarium' ? '키워드 수조' : '추적 레이더');
  words.forEach((word, i) => {
    const lane = node('div', 'target-lane');
    field.append(lane);
    if (removed.includes(word)) return;
    const target = control('moving-target', word);
    target.style.setProperty('--period', (5 + i * .68) + 's');
    target.style.animationDelay = -(performance.now() / 1000 + i * 2.37) + 's';
    target.addEventListener('click', () => onPick(word, target));
    lane.append(target);
  });
  return field;
}

// Keep the impact visible even if submitting the answer replaces the entire round UI.
function impact(target, text, kind) {
  const host = target.closest('dialog[open]') ?? document.body;
  const box = target.getBoundingClientRect();
  const mark = node('span', 'field-impact ' + kind, text);
  mark.setAttribute('aria-hidden', 'true');
  mark.style.left = box.left + box.width / 2 + 'px';
  mark.style.top = box.top + box.height / 2 + 'px';
  host.append(mark);
  setTimeout(() => mark.remove(), 480);
}

export function fishingBoard(round, submit) {
  const field = movingField('aquarium', round.pond, round.caught, (word, target) => {
    const correct = round.concepts.some(record => record.word === word);
    impact(target, correct ? word : '놓아줌', correct ? 'reel-up' : 'miss');
    submit(word);
  });
  const basket = node('section', 'side', node('h4', '', '낚은 키워드'), slots('column', 3, round.caught));
  return node('div', 'stage field', field, basket);
}

export function shooterBoard(round, shoot) {
  const field = movingField('tracking-radar', round.targets, round.hit, (word, target) => {
    const wrong = round.wrong.includes(word);
    impact(target, wrong ? '✳' : '정상 신호', wrong ? 'burst' : 'miss');
    shoot(word);
  });
  const safe = node('section', 'side', node('h4', '', '정상 신호 · 사격 금지'), node('ul', 'safe', ...round.concepts.map(record => node('li', '', record.word))));
  return node('div', 'stage field', field, safe);
}

// A book standing upright. The same book is drawn on the desk and in its place on the shelf.
function tome(id, order, tag) {
  const record = recordById(id), book = node(tag, 'tome');
  book.dataset.tone = order.indexOf(id) % 3;
  // Titles run across the cover, so the longest word decides how large they can be.
  book.style.setProperty('--word', Math.max(3, ...record.title.split(' ').map(word => word.length)));
  book.append(node('strong', '', record.title), node('span', '', record.year + (record.yearNote ? ' ' + record.yearNote : '')));
  return book;
}

export function bookBoard(round, shelve) {
  const board = wide('shelf');
  board.classList.add('library');
  const part = (name, title, ...ends) => {
    const box = node('section', name), row = node('div', 'library-row'), foot = node('div', 'library-ends');
    foot.append(...ends.map(text => node('span', '', text)));
    box.append(node('h4', '', title), row, foot);
    board.append(box);
    return row;
  };
  const desk = part('library-desk', '책상 위의 책', '·');
  board.append(node('div', 'library-arrow', '➜'));
  const shelf = part('library-shelf', '책장', '← 먼저 나온 책', '나중에 나온 책 →');
  round.order.forEach((id, i) => {
    const book = tome(id, round.order, 'button'), record = recordById(id);
    book.type = 'button';
    book.setAttribute('aria-label', `「${record.title}」 ${record.year}년`);
    book.disabled = round.picked.includes(id);
    book.addEventListener('click', () => shelve(id));
    desk.append(book);
    const placed = round.picked[i], slot = node('div', 'library-slot', placed ? '' : String(i + 1));
    if (placed) { slot.classList.add('filled'); slot.append(tome(placed, round.order, 'div')); }
    if (i === round.picked.length - 1) slot.classList.add('just');
    if (i === round.picked.length) slot.classList.add('next');
    shelf.append(slot);
  });
  return board;
}

export function identityBoard(round, verify) {
  const author = recordById(round.order[round.stage]);
  const options = node('div', 'plates');
  const card = control('swipe-badge', ''), title = node('span', '', '작품 미확인');
  card.append(node('strong', '', author.author), title);
  const hint = node('p', 'mission-line badge-hint', '작품부터 고르자. 카드에 적힌다.');
  hint.setAttribute('role', 'status');
  const track = node('div', 'badge-track', node('span', 'badge-way', '➤ ➤ ➤'), node('span', 'badge-slot', '판독기'), card);
  const board = node('div', 'stage station art-identity', track, options);
  let selected, pointer, start, offset = 0;
  const setOffset = value => {
    offset = value;
    card.style.transform = 'translateX(' + offset + 'px)';
  };
  const travel = () => Math.max(1, track.clientWidth - card.offsetWidth);
  function read() {
    setOffset(0);
    if (!selected) { hint.textContent = '작품을 먼저 고르자.'; return; }
    verify(author.id, selected, true);
  }
  for (const record of roundRecords(round)) {
    const key = plate(`「${record.title}」`, () => {
      selected = record.id;
      title.textContent = `「${record.title}」`;
      board.classList.add('ready');
      for (const other of options.children) other.setAttribute('aria-pressed', String(key === other));
      showHint(hint, '카드를 끌어 판독기에 넣자. 키보드는 카드에서 Enter.');
    });
    key.setAttribute('aria-pressed', 'false');
    options.append(key);
  }
  card.setAttribute('aria-label', author.author + ' 신원카드. 오른쪽으로 밀거나 Enter로 판독');
  card.ondragstart = () => false;
  card.onpointerdown = e => {
    if (pointer != null || e.button !== 0) return;
    if (!selected) { hint.textContent = '작품을 먼저 고르자.'; return; }
    e.preventDefault();
    card.focus({ preventScroll: true });
    pointer = e.pointerId; start = e.clientX;
    card.setPointerCapture(pointer);
    card.classList.add('dragging');
  };
  card.onpointermove = e => {
    if (pointer === e.pointerId) setOffset(Math.max(0, Math.min(travel(), e.clientX - start)));
  };
  const reset = () => { pointer = null; card.classList.remove('dragging'); setOffset(0); };
  card.onpointerup = e => {
    if (pointer !== e.pointerId) return;
    const finished = Math.max(offset, e.clientX - start) >= travel() * .84;
    reset();
    if (finished) read();
  };
  card.onlostpointercapture = card.onpointercancel = reset;
  card.addEventListener('click', e => { if (e.detail === 0) read(); });
  return [board, hint];
}
