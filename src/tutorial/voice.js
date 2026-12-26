import './voice.css';
import { SPEAKERS, STEPS } from './lines.js';
// The box somebody talks from: a face, who it is, what is said and, under it, what has to be done. The words come one
// after the other, as they are spoken, but the box has its full size from the start and a reader gets them at once.
// `small`: only the words, for the mission window. `radio`: during a lesson (prototype/ui/bindRadio.js), with no steps.
const LETTER_MS = 26, LINE_MS = 1500;   // A long line is spoken faster rather than longer.
// How long the words stay where the box hides too much: in a chase, and on a small phone. The order stays.
const CHASE_MS = 4500, SHORT_MS = 9000;
const el = (tag, cls, ...inside) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside); return e; };
const many = (count, make) => Array.from({ length: count }, (_, i) => make(i));
// "[E]" becomes a key and "「정화」" a button.
const withKeys = text => text.split(/(\[[^\]]+\]|「[^」]+」)/).filter(Boolean)
  .map(part => part[0] === '[' ? el('kbd', '', part.slice(1, -1)) : part[0] === '「' ? el('b', '', part.slice(1, -1)) : part);
const plainKeys = text => text.replace(/[[\]]/g, ' ').replace(/[「」]/g, "'").replace(/\s+/g, ' ').trim();

export function createVoice(team, { small = false, radio = false } = {}) {
  const { name, line, order } = SPEAKERS[team], still = matchMedia('(prefers-reduced-motion: reduce)'), short = matchMedia('(max-height: 480px), (max-width: 600px) and (max-height: 700px)');
  const said = el('span'), rest = el('span', 'voice-rest'), words = el('p', 'voice-words', said, rest);
  const wave = el('span', 'voice-wave', ...many(team === 'red' ? 22 : 5, i => { const bar = el('span'); bar.style.setProperty('--i', i); bar.style.setProperty('--h', .35 + i * 7 % 10 * .065); return bar; }));
  const face = el('span', 'voice-face', el('span', 'voice-mark'));
  const pips = el('span', 'voice-steps', ...many(STEPS, () => el('span')));
  const who = el('p', 'voice-who', el('b', '', name), el('span', '', line), wave, ...(small || radio ? [] : [pips]));
  const card = el('div', 'voice-card', face, el('div', 'voice-body', who, words));
  const root = el(small ? 'div' : 'aside', `voice ${team}${small ? ' small' : ''}`, card);
  const task = el('p', 'voice-task'), read = el('p', 'voice-read');
  for (const part of small ? [who, face] : [who, face, words, task]) part.setAttribute('aria-hidden', 'true');
  if (!small) { root.setAttribute('aria-label', radio ? line : '훈련 안내'); read.setAttribute('role', 'status'); root.append(task, read); }

  let text = '', from = 0, frame = 0, quiet = 0;
  const show = count => { said.textContent = text.slice(0, count); rest.textContent = text.slice(count); };
  const finish = () => { cancelAnimationFrame(frame); frame = 0; show(text.length); root.classList.remove('speaking'); };
  const run = now => {
    from ||= now;
    const count = Math.floor((now - from) / Math.min(LETTER_MS, LINE_MS / text.length));
    if (count >= text.length) { finish(); return; }
    show(count); frame = requestAnimationFrame(run);
  };
  function speak(next) {
    if (next === text) return;
    cancelAnimationFrame(frame); text = next; from = 0;
    if (still.matches || !text) { finish(); return; }
    show(0); root.classList.add('speaking'); frame = requestAnimationFrame(run);
  }
  return {
    root, speak,
    // One step of the exercise: { step, say, keys, touch, chase }.
    scene(next) {
      clearTimeout(quiet); card.hidden = false; root.classList.toggle('flat', next.chase);
      if (next.chase || short.matches && next.keys) quiet = setTimeout(() => { card.hidden = true; }, next.chase ? CHASE_MS : SHORT_MS);
      [...pips.children].forEach((pip, i) => { pip.className = i + 1 < next.step ? 'done' : i + 1 === next.step ? 'now' : ''; });
      task.hidden = !next.keys;
      if (next.keys) task.replaceChildren(el('b', 'voice-order', order), el('span', 'for-keys', ...withKeys(next.keys)), el('span', 'for-touch', ...withKeys(next.touch)));
      const doing = document.body.classList.contains('touch') ? next.touch : next.keys;
      read.textContent = `${name}: ${next.say}${doing ? ` ${order}: ${plainKeys(doing)}` : ''}`;
      speak(next.say);
    },
    // The same scene goes on, with other words.
    remark(line) { card.hidden = false; read.textContent = `${name}: ${line}`; text = ''; speak(line); },
    end(label, act) {
      const button = el('button', 'voice-end', label); button.type = 'button'; button.addEventListener('click', act); root.append(button);
    },
  };
}
