// Practice alone: a list of the missions over the whole screen. Each opens in the window of the real game, on top of the
// list, and closing it leads back here.
import { ERAS, eraLabel } from '../minigames/wiring.js';
import { MISSION_LABEL } from '../minigames/missionTypes.js';
import { ART } from './missionFrame.js';

// On a card the thing that is played with says more than the machine behind it.
const CARD = { ...ART, shooter: 'radar', cooking: 'film', wiring: 'cables' };

export function bindPractice(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#practice'), eras = $('#practice-eras'), list = $('#practice-list');
  let era = ERAS[0];
  const button = (className, text, act) => {
    const item = Object.assign(document.createElement('button'), { type: 'button', className });
    item.append(Object.assign(document.createElement('span'), { textContent: text }));
    item.addEventListener('click', act);
    return item;
  };
  const mark = () => { for (const item of eras.children) item.setAttribute('aria-pressed', String(item.dataset.era === era)); };
  for (const value of ERAS) {
    const item = button('', value, () => { era = value; mark(); });
    item.dataset.era = value; item.setAttribute('aria-label', eraLabel(value));
    eras.append(item);
  }
  mark();
  for (const [type, label] of Object.entries(MISSION_LABEL)) list.append(button(`practice-card art-${CARD[type]}`, label, () => state.practise(type, era)));
  list.append(button('practice-card any', '무작위', () => state.practise(null, era)));

  const open = () => { if (!state.online && !dialog.open) { dialog.showModal(); dialog.focus(); } };
  $('#menu-minigames').addEventListener('click', open);
  $('#close-practice').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => $('#game').focus({ preventScroll: true }));
  if (new URLSearchParams(location.search).has('practice')) open();
}
