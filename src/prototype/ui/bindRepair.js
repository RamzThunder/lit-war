import doorway from '../assets/repair/doorway.webp';
import terminalBroken from '../assets/repair/terminal-broken.webp';
import terminalFixed from '../assets/repair/terminal-fixed.webp';
import barShut from '../assets/repair/bar-shut.webp';
import barOpen from '../assets/repair/bar-open.webp';
import fuseDead from '../assets/repair/fuse-dead.webp';
import fuseLive from '../assets/repair/fuse-live.webp';
import { recordById } from '../minigames/wiring.js';
import { SETTLE_MS } from './bindMistakes.js';
import { showHint, showWrong } from './hintLine.js';
import { showTask } from './missionFrame.js';
import { node, plate } from './recordInstruments.js';
// The repair window: click work cards oldest → newest. The server judges each pick. Every right one opens a bar of the
// blocked passage or lights a fuse of the broken terminal; a wrong one shuts them all again.
const PLACES = {
  barricade: { type: '바리케이드 해체', won: '통로 개방', pictures: [doorway], parts: [barShut, barOpen] },
  broken: { type: '단말기 수리', won: '단말기 복구', pictures: [terminalBroken, terminalFixed], parts: [fuseDead, fuseLive] },
};
const LONG_TITLE = 9;
const yearOf = record => record.year + (record.yearNote ? ` ${record.yearNote}` : '');
const titleOf = record => node('span', record.title.length > LONG_TITLE ? 'long' : '', `「${record.title}」`);

export function bindRepair(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#repair'), done = $('#repair-done'), end = $('#repair-end'), say = $('#repair-feedback');
  const close = () => state.closeTerminal();
  $('#close-repair').addEventListener('click', close);
  done.addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  // The paintings are large: they are fetched as soon as something in the room needs repair.
  const fetched = new Set();
  const fetchFor = kind => { for (const url of [...PLACES[kind].pictures, ...PLACES[kind].parts]) if (!fetched.has(url)) { fetched.add(url); new Image().src = url; } };
  let signature = null, lastPicked = 0, settling = 0;
  state.events.addEventListener('wrong', () => {
    if (signature !== null) showWrong(say, '흠... 순서가 아니다. 처음부터 다시 누르자.');
  });
  state.subscribe(({ terminalOpen, round, sabotages = [] }) => {
    for (const { kind } of sabotages) if (kind in PLACES) fetchFor(kind);
    const repair = terminalOpen && round?.type === 'repair' ? round : null;
    if (!repair) {
      signature = null; clearTimeout(settling);
      if (dialog.open) { dialog.close(); $('#game').focus({ preventScroll: true }); }
      return;
    }
    const place = PLACES[repair.kind], { complete, picked, order } = repair;
    showTask(dialog, repair);
    const next = `${repair.kind}:${repair.era}:${order.join(',')}`;
    if (next !== signature) {
      signature = next; lastPicked = 0;
      dialog.dataset.kind = repair.kind;
      $('#repair-type').textContent = place.type;
      $('#repair-picture').replaceChildren(...place.pictures.map(url => Object.assign(new Image(), { src: url, alt: '' })));
      $('#repair-cards').replaceChildren(...order.map(id => {
        const record = recordById(id), card = plate('', () => state.pickRepair(id));
        card.dataset.id = id;
        card.append(node('small', '', record.author), titleOf(record));
        return card;
      }));
      showHint(say);
    }
    if (picked.length > lastPicked && !complete) showHint(say, '정답! 다음으로 먼저 나온 작품을 고르자.');
    const opened = picked.length > lastPicked ? picked.length - 1 : -1;
    lastPicked = picked.length;
    for (const card of $('#repair-cards').children) card.disabled = picked.includes(card.dataset.id) || complete;
    const last = order.length - 1;
    $('#repair-track').replaceChildren(...order.map((_, i) => {
      const record = i < picked.length ? recordById(picked[i]) : null;
      return node('li', record ? `on${i === opened ? ' just' : ''}` : i === picked.length ? 'next' : '',
        ...(record ? [node('strong', '', yearOf(record)), titleOf(record)]
          : [node('b', '', String(i + 1)), ...(i === 0 ? ['가장 먼저'] : i === last ? ['가장 나중'] : [])]));
    }));
    if (complete && !dialog.classList.contains('done')) {
      showHint(say);
      $('#repair-verdict').textContent = place.won;
      // A double press on the last card must not close the window unread.
      done.disabled = true; settling = setTimeout(() => { done.disabled = false; done.focus({ preventScroll: true }); }, SETTLE_MS);
    }
    dialog.classList.toggle('done', complete);
    $('#repair-cards').hidden = say.hidden = complete; end.hidden = !complete;
    if (!dialog.open) dialog.showModal();
  });
}
