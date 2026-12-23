import { recordById } from '../minigames/wiring.js';

export function node(tag, className = '', ...children) {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children);
  return element;
}

export function plate(text, onClick) {
  const key = node('button', '', text);
  key.type = 'button';
  key.addEventListener('click', onClick);
  return key;
}

// The play area of every mission. `art` names the painting in missionStage.css. A `station` keeps
// its machine whole on the left and works on the empty desk beside it; a `wide` stage only has the
// painting far behind.
export const station = (art, ...controls) => node('div', `stage station art-${art}`, node('div', 'console', ...controls));
export const wide = (art, ...parts) => node('div', `stage wide art-${art}`, ...parts);

// A title stays on one line: missionStage.css divides the width it has by `--em`, the width of the
// title in letters. Only a title too long to read that way is cut in two, at the space nearest the middle.
const letters = text => [...text].reduce((sum, letter) => sum + (letter === ' ' ? .35 : /[\d.,-]/.test(letter) ? .65 : 1), 0);
export function titleLine(title) {
  const text = `「${title}」`, words = text.split(' ');
  let lines = [text];
  if (letters(text) > 13.5 && words.length > 1) {
    lines = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' ') + ' ', words.slice(i + 1).join(' ')])
      .reduce((best, pair) => Math.max(...pair.map(letters)) < Math.max(...best.map(letters)) ? pair : best);
  }
  const line = node('strong', lines.length > 1 ? 'long' : '', ...lines.flatMap((part, i) => i ? [node('br'), part] : [part]));
  line.style.setProperty('--em', Math.max(...lines.map(letters)).toFixed(2));
  return line;
}
export const workName = record => node('div', 'work', titleLine(record.title), node('span', '', record.author));

// A numbered row of places that fill up one by one.
export const slots = (className, total, filled) => node('ol', `slots ${className}`, ...Array.from({ length: total }, (_, i) =>
  node('li', i < filled.length ? 'filled' : i === filled.length ? 'next' : '', node('b', '', String(i + 1)), filled[i] ?? '')));

export function memoryBoard(round, showing, recall) {
  const placed = round.order.slice(0, round.stage);
  const keys = node('div', 'plates two', ...round.options.map(word => {
    const key = plate(word, () => recall(word));
    // A word already in its place cannot be pressed twice.
    key.disabled = showing || placed.includes(word);
    return key;
  }));
  const recalled = slots('recall', round.order.length, showing ? round.order : placed);
  recalled.classList.toggle('showing', showing);
  return station('memory', recalled, keys);
}

export function filterBoard(round, label, classify) {
  const record = recordById(round.order[round.stage]);
  const here = plate(label, () => classify(record.id, 'current')), away = plate('다른 시대', () => classify(record.id, 'other'));
  here.className = 'tray-green'; away.className = 'tray-red';
  return station('sort-chutes', node('div', 'paper', workName(record)), node('div', 'plates two', here, away));
}

export function showSignal(meter, value, target) {
  meter.min = 0;
  meter.max = 100;
  meter.value = 100 - Math.abs(target - value);
  meter.setAttribute('aria-label', '목표 파형과의 일치도');
  meter.className = 'signal-meter';
}
