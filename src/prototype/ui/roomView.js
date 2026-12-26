import { map, roomFor } from '../map.js';
import { ERAS, eraLabel } from '../minigames/wiring.js';
import { teamShort } from '../teams.js';
import { eraOwner } from '../../shared/eras.js';
import barricadeUrl from '../assets/barricade.webp';
import trapUrl from '../assets/trap.webp';
import roomUrl from '../assets/room-view.webp';
// A record room seen from above, to aim at one place in it: a doorway or a terminal. The picture is the game's own
// room (assets/room-view.webp: the whole map without its labels and its figure), so whoever knows the room knows this.
const pct = (value, total) => `${value / total * 100}%`;
const place = (element, x, y, width, height) => Object.assign(element.style, { left: pct(x, map.width), top: pct(y, map.height), ...(width && { width: pct(width, map.width), height: pct(height, map.height) }) });
const node = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const RETICLE = '<svg class="spot-aim" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><circle cx="30" cy="30" r="17"/><path d="M30 3v17M30 40v17M3 30h17M40 30h17"/></svg>';
// What lies over the place: faint while it is only possible, solid under the pointer and once it is there.
const LOOKS = {
  barricade: { at: era => { const d = map.doors.find(d => d.era === era); return [d.x - 14, d.y - 6, d.width + 28, d.height + 12]; }, look: `<img src="${barricadeUrl}" alt="">` },
  broken: { at: era => { const t = map.terminals.find(t => t.era === era); return [t.x - 39, t.y - 25, 78, 50]; }, look: `${RETICLE}<svg class="spot-crack" viewBox="0 0 78 50" fill="none" aria-hidden="true"><path d="M39 17 24 9M39 17l-9 12M39 17l15-8M39 17l19 4M39 17l8 12M39 17 34 8" stroke="#05080c" stroke-width="2.6"/><path d="M39 17 24 9M39 17l-9 12M39 17l15-8M39 17l19 4M39 17l8 12M39 17 34 8" stroke="#ffd9cf" stroke-width="1"/></svg>` },
  trap: { at: era => { const t = map.terminals.find(t => t.era === era); return [t.x - 39, t.y - 25, 78, 50]; }, look: `<img src="${trapUrl}" alt="">` },
};

// `call`: the words on the flag beside the place aimed at. `pick`: called with the era that was chosen.
export function createRoomView(host, { kinds, call, pick }) {
  const inner = node('div', 'aim-map'), spots = {}, tags = {}, shut = {};
  host.append(inner);
  // The lights of an era nobody plays are out.
  for (const era of ERAS) { const { x, y, width, height } = roomFor(era); shut[era] = node('div', 'aim-shut'); place(shut[era], x, y, width, height); inner.append(shut[era]); }
  for (const t of map.terminals) {
    const tag = tags[t.era] = node('div', 'aim-era'), left = t.x < map.width / 2;
    tag.append(node('b', '', t.era), node('span', ''));
    place(tag, left ? 102 : map.width - 102, t.y + 41); inner.append(tag);
  }
  for (const kind of kinds) {
    spots[kind] = {};
    for (const era of ERAS) {
      const button = node('button', `spot ${kind}`); button.type = 'button';
      button.innerHTML = LOOKS[kind].look;
      button.append(node('span', 'spot-call', call(kind, era)), node('span', 'spot-tag'));
      place(button, ...LOOKS[kind].at(era));
      button.addEventListener('click', () => { button.classList.add('placing'); pick(kind, era); });
      inner.append(button); spots[kind][era] = button;
    }
  }
  return {
    // `kind`: what is being placed. `state(era)`: { taken, locked, tag } for each place. `board`: whose era it is.
    render(kind, state, board) {
      for (const [other, buttons] of Object.entries(spots)) for (const [era, button] of Object.entries(buttons)) {
        button.hidden = other !== kind || board.closed.includes(era);
        if (button.hidden) continue;
        const { taken = false, locked = false, tag = '' } = state(era);
        button.disabled = locked; button.classList.toggle('taken', taken); button.classList.remove('placing');
        button.querySelector('.spot-tag').textContent = tag;
        button.setAttribute('aria-label', `${call(kind, era)}${tag ? ` (${tag})` : ''}`);
      }
      for (const era of ERAS) {
        const score = board.scores[era], owner = board.sealed ? 'empty' : eraOwner(score), word = tags[era].querySelector('span'), closed = board.closed.includes(era);
        shut[era].hidden = !closed; tags[era].classList.toggle('shut', closed);
        word.className = owner;
        if (closed) { word.textContent = '폐쇄'; continue; }
        word.replaceChildren(...(owner === 'empty' ? [] : [node('i', '', owner === 'tie' ? '동점 ' : `${teamShort(owner)} `), `${score.blue} : ${score.red}`]));
      }
      inner.dataset.kind = kind;
    },
    release() { for (const button of inner.querySelectorAll('.placing')) button.classList.remove('placing'); },
  };
}
// The picture is only in the style sheet (aim.css), which fetches it when a window opens: that is too late.
export const loadRoomView = () => { new Image().src = roomUrl; };
export const eraCall = word => (kind, era) => `${eraLabel(era)} ${word[kind]}`;
