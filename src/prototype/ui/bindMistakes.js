// What a wrong answer changes in the mission window: the bonus badge in the header, and three
// seconds in which the answer buttons rest while the student reads what was wrong.
import { FLAWLESS_POINTS, WRONG_PAUSE_MS } from '../../shared/rules.js';
// A double press lands on the next question before anyone could read it, and would cost the bonus.
// After the last answer it lands on a button of the completion screen and closes it unseen.
export const SETTLE_MS = 350;
// Missions that change the question under the same buttons.
const STAGED = new Set(['identity', 'filter', 'engine', 'upload', 'truth', 'mail']);
const questionOf = round => JSON.stringify([round.type, round.era, round.works, round.order ?? round.targets ?? round.pond ?? round.pieces, STAGED.has(round.type) && round.stage]);

export function bonusBadge({ mistakes = 0, complete }) {
  if (mistakes) return `실수 ${mistakes}번 · 보너스 없음`;
  return complete ? `✨ 실수 없음 +${FLAWLESS_POINTS}` : `✨ 실수 없이 깨면 +${FLAWLESS_POINTS}`;
}

// Bind after the code that draws the missions: it repeats the wrong-answer line on top of theirs.
export function bindMistakes(state) {
  const dialog = document.querySelector('#terminal'), badge = document.querySelector('#mission-bonus');
  let restUntil = 0, settledAt = 0, shown = null;
  const draw = () => {
    const left = restUntil - performance.now(), resting = left > 0;
    if (!resting && !dialog.classList.contains('resting')) return;
    dialog.classList.toggle('resting', resting);
    dialog.style.setProperty('--rest', resting ? left / WRONG_PAUSE_MS : 0);
    dialog.style.setProperty('--rest-text', resting ? `"${Math.ceil(left / 1000)}초 뒤 다시"` : '""');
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
    if (next !== shown) { shown = next; settledAt = next ? now + SETTLE_MS : 0; }
    badge.hidden = !mission;
    if (mission) { badge.textContent = bonusBadge(mission); badge.classList.toggle('lost', Boolean(mission.mistakes)); }
    // Never longer than one rest, whatever happens to the device clock meanwhile.
    restUntil = playing && mission.pausedUntil ? now + Math.min(WRONG_PAUSE_MS, mission.pausedUntil - Date.now()) : 0;
    draw();
    // Back within the three seconds: say again why the buttons rest.
    if (reopened && restUntil > now) state.emit('wrong');
  });
  return draw;
}
