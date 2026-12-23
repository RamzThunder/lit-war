import { recordById, eraLabel } from '../minigames/wiring.js';
import { showHint, showWrong } from './hintLine.js';
import { showTask } from './missionFrame.js';
import { node, plate } from './recordInstruments.js';
// Repair dialog: click work cards oldest → newest. The server judges each pick.
export function bindRepair(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#repair');
  const close = () => state.closeTerminal();
  $('#close-repair').addEventListener('click', close);
  $('#repair-done').addEventListener('click', close);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  let signature = null, lastPicked = 0;
  state.events.addEventListener('wrong', () => {
    if (signature !== null) showWrong($('#repair-feedback'), '순서가 다르다. 처음부터 다시 맞춰라.');
  });
  state.subscribe(({ terminalOpen, round }) => {
    const repair = terminalOpen && round?.type === 'repair' ? round : null;
    if (!repair) {
      signature = null;
      if (dialog.open) { dialog.close(); $('#game').focus({ preventScroll: true }); }
      return;
    }
    $('#repair-title').textContent = eraLabel(repair.era);
    $('#repair-type').textContent = repair.kind === 'broken' ? '단말기 수리' : '바리케이드 해체';
    showTask(dialog, repair);
    const next = `${repair.kind}:${repair.era}:${repair.order.join(',')}`;
    if (next !== signature) {
      signature = next; lastPicked = 0;
      $('#repair-cards').replaceChildren(...repair.order.map(id => {
        const record = recordById(id), card = plate('', () => state.pickRepair(id));
        card.dataset.id = id;
        card.append(node('span', '', record.author), node('strong', '', `「${record.title}」`));
        return card;
      }));
      showHint($('#repair-feedback'));
    }
    if (repair.picked.length > lastPicked && !repair.complete) showHint($('#repair-feedback'), '정답 · 다음으로 먼저 나온 작품을 골라라.');
    lastPicked = repair.picked.length;
    for (const card of $('#repair-cards').children) card.disabled = repair.picked.includes(card.dataset.id) || repair.complete;
    const last = repair.order.length - 1;
    $('#repair-track').replaceChildren(...repair.order.map((_, i) => {
      const record = i < repair.picked.length ? recordById(repair.picked[i]) : null;
      return node('li', record ? 'filled' : i === repair.picked.length ? 'next' : '', node('b', '', String(i + 1)),
        ...(record ? [node('strong', '', record.year + (record.yearNote ? ` ${record.yearNote}` : '')), node('span', '', `「${record.title}」`)] : [i === 0 ? '가장 먼저' : i === last ? '가장 나중' : '']));
    }));
    $('#repair-cards').hidden = repair.complete;
    $('#repair-done').hidden = !repair.complete;
    if (repair.complete) showHint($('#repair-feedback'), repair.kind === 'broken' ? '단말기 복구 완료' : '바리케이드 해체 완료');
    if (!dialog.open) dialog.showModal();
  });
}
