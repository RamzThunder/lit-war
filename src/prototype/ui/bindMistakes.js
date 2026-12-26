// What a wrong answer changes in the mission window: the bonus badge in the header, and a few seconds in which the answer
// buttons rest while the student reads the right answer, on a band across the window (rightAnswer.css).
import { answerOf } from '../minigames/review.js';
import { FIRST_VISIT_POINTS, FLAWLESS_POINTS, WRONG_PAUSE_MS } from '../../shared/rules.js';
// A double press lands on the next question before anyone could read it, and would cost the bonus.
// After the last answer it lands on a button of the completion screen and closes it unseen.
export const SETTLE_MS = 350;
// Missions that change the question under the same buttons.
const STAGED = new Set(['identity', 'filter', 'engine', 'upload', 'truth', 'mail']);
const questionOf = round => JSON.stringify([round.type, round.era, round.works, round.order ?? round.targets ?? round.pond ?? round.pieces, STAGED.has(round.type) && round.stage]);

export function bonusBadge({ mistakes = 0, complete }) {
  if (mistakes) return `실수 ${mistakes}번 · +${FLAWLESS_POINTS} 놓침`;
  return complete ? `실수 없음 +${FLAWLESS_POINTS}` : `실수 없이 깨면 +${FLAWLESS_POINTS}`;
}

// Bind after the code that draws the missions: it repeats the wrong-answer line on top of theirs.
export function bindMistakes(state) {
  const dialog = document.querySelector('#terminal'), badge = document.querySelector('#mission-bonus'), first = document.querySelector('#mission-first'), band = document.querySelector('#right-answer');
  const [asked, answer, note] = ['.ra-line span', '.ra-line b', '.ra-note'].map(selector => band.querySelector(selector));
  first.textContent = `첫 방문 +${FIRST_VISIT_POINTS}`;
  let restUntil = 0, settledAt = 0, shown = null, told = null;
  const draw = () => {
    const left = restUntil - performance.now(), resting = left > 0;
    if (!resting && !dialog.classList.contains('resting')) return;
    dialog.classList.toggle('resting', resting);
    dialog.style.setProperty('--rest', resting ? left / WRONG_PAUSE_MS : 0);
    band.hidden = !resting || !told;
  };
  // CSS keeps the pointer off resting buttons; this also stops the keyboard and double presses.
  dialog.addEventListener('click', event => {
    const now = performance.now();
    if ((now < restUntil || now < settledAt) && event.target.closest('.dialog-body')) { event.preventDefault(); event.stopPropagation(); }
  }, true);
  state.subscribe(({ terminalOpen, round }) => {
    const mission = terminalOpen && round && round.type !== 'repair' ? round : null, now = performance.now();
    const playing = Boolean(mission) && !mission.complete, reopened = playing && !shown;
    const next = playing ? questionOf(mission) : mission && 'complete';
    // The face of the band comes before it is needed: a hidden band does not ask for it.
    if (playing && !shown) document.fonts?.load('800 40px Paperlogy', '오답').catch(() => {});
    if (next !== shown) { shown = next; settledAt = next ? now + SETTLE_MS : 0; }
    badge.hidden = !mission;
    first.hidden = !mission?.first || Boolean(mission.practice);
    if (mission) { badge.textContent = bonusBadge(mission); badge.classList.toggle('lost', Boolean(mission.mistakes)); }
    // Never longer than one rest, whatever happens to the device clock meanwhile.
    restUntil = playing && mission.pausedUntil ? now + Math.min(WRONG_PAUSE_MS, mission.pausedUntil - Date.now()) : 0;
    told = restUntil > now ? answerOf(mission) : null;
    if (told) { asked.textContent = told.asked; answer.textContent = told.answer; note.textContent = told.note; }
    draw();
    // Back within the rest: say again why the buttons rest.
    if (reopened && restUntil > now) state.emit('wrong');
  });
  return draw;
}
