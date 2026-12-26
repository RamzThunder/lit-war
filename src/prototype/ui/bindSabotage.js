import { tile } from '../../shared/tiles.js';
import { pictureOf } from '../../shared/cutin.js';
import { createRoomView, eraCall, loadRoomView } from './roomView.js';
// The target of a sabotage: the opponent's room from above. One click places it; the server judges, and its answer
// closes the window (the cut-in follows).
const TEXT = {
  barricade: { title: '통로 봉쇄', rules: ['120초 뒤 자동 해제', '상대가 먼저 치우면 해제'] },
  broken: { title: '장비 파괴', rules: ['상대가 수리할 때까지 사용 불가'] },
};
export function bindSabotage(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#sabotage'), close = () => { if (dialog.open) dialog.close(); }, say = text => { $('#sabotage-feedback').textContent = text; };
  const room = createRoomView($('#sabotage-map'), { kinds: ['barricade', 'broken'], call: eraCall({ barricade: '봉쇄', broken: '파괴' }), pick: (kind, era) => { say(''); state.placeSabotage(kind, era); } });
  const actor = Object.assign(new Image(), { className: 'aim-actor', alt: '' });
  dialog.append(actor);
  let loaded = false;
  state.subscribeSession(() => { if (state.online && !loaded) { loaded = true; loadRoomView(); } });
  $('#close-sabotage').addEventListener('click', close);
  dialog.addEventListener('close', () => $('#game').focus({ preventScroll: true }));
  const render = ({ kind, name, max, sabotages }) => {
    const here = sabotages.filter(s => s.kind === kind), full = here.length >= max;
    $('#sabotage-title').textContent = TEXT[kind].title;
    $('#sabotage-target').textContent = `${name}의 기록실`;
    $('#sabotage-stock').innerHTML = Array.from({ length: max }, (_, i) => `<i${i < here.length ? ' class="on"' : ''}>${tile(kind, state.me?.team, 46)}</i>`).join('');
    $('#sabotage-count').textContent = `${here.length} / ${max}`;
    $('#sabotage-rules').replaceChildren(...TEXT[kind].rules.map(rule => Object.assign(document.createElement('li'), { textContent: rule })));
    say(full ? '이 방에는 더 걸 수 없음' : '');
    room.render(kind, era => { const taken = here.some(s => s.era === era); return { taken, locked: taken || full, tag: taken ? (kind === 'barricade' ? '봉쇄 중' : '고장') : '' }; }, state.board);
    const picture = pictureOf(state.me?.team, 'sabotage');
    if (picture && actor.src !== picture) actor.src = picture;
  };
  state.events.addEventListener('sabotage-target', ({ detail }) => { render(detail); if (!dialog.open) dialog.showModal(); });
  state.events.addEventListener('sabotage-done', close);
  state.events.addEventListener('raid', close);
  state.events.addEventListener('notice', ({ detail }) => { if (dialog.open && detail.tone === 'warn') { room.release(); say(detail.message); } });
}
