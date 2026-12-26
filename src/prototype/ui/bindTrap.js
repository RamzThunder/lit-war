import { eraLabel } from '../minigames/wiring.js';
import { MAX_TRAP_ERAS } from '../../shared/rules.js';
import { tile } from '../../shared/tiles.js';
import { pictureOf } from '../../shared/cutin.js';
import { createRoomView, eraCall } from './roomView.js';
// The Guardians' trap, set at one era's terminal in every room of the team. The server decides (another Guardian may
// take the era or the last place first), so the message follows its answer instead of the click.
export function bindTrap(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#trap'), say = text => { $('#trap-feedback').textContent = text; };
  let asked;
  const ask = era => { asked = era; say(''); state.setTrap(era); };
  const room = createRoomView($('#trap-map'), { kinds: ['trap'], call: eraCall({ trap: '함정' }), pick: (kind, era) => ask(era) });
  const actor = Object.assign(new Image(), { className: 'aim-actor', alt: '' });
  dialog.append(actor);
  $('#trap-clear').addEventListener('click', () => ask(null));
  $('#close-trap').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => $('#game').focus({ preventScroll: true }));
  const render = () => {
    const trap = state.me?.trap ?? null, traps = state.me?.traps ?? [], full = !trap && traps.length >= MAX_TRAP_ERAS;
    $('#trap-stock').innerHTML = Array.from({ length: MAX_TRAP_ERAS }, (_, i) => `<i${i < traps.length ? ' class="on"' : ''}>${tile('trap', 'blue', 46)}</i>`).join('');
    $('#trap-count').textContent = `${traps.length} / ${MAX_TRAP_ERAS}`;
    $('#trap-clear').disabled = !trap;
    room.render('trap', era => {
      const mine = era === trap, set = traps.find(t => t.era === era);
      return { taken: mine || Boolean(set), locked: mine || Boolean(set) || full, tag: mine ? '내 함정' : set ? set.by : '' };
    }, state.board);
    if (asked !== undefined && asked === trap) { say(trap ? `${eraLabel(trap)}에 함정 설치 완료` : '함정 회수 완료'); asked = undefined; }
    else if (full && asked === undefined) say('자리 없음 · 하나가 터지면 다시 설치 가능');
  };
  $('#use-trap').addEventListener('click', () => {
    asked = undefined; say('');
    const picture = pictureOf('blue', 'trap');
    if (actor.src !== picture) actor.src = picture;
    render(); dialog.showModal();
  });
  state.events.addEventListener('notice', ({ detail }) => { if (dialog.open && asked !== undefined && detail.tone === 'warn') { asked = undefined; room.release(); say(detail.message); } });
  state.events.addEventListener('raid', () => { if (dialog.open) dialog.close(); });
  state.subscribeSession(() => { if (dialog.open) render(); });
}
