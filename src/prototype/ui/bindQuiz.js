// The emergency record check on a student screen. It lies on top of every other window, and
// whatever was open under it stays as it was until the quiz is over.
import { createQuizView } from '../../shared/quizView.js';
import { SETTLE_MS } from './bindMistakes.js';

export function bindQuiz(state, { voice } = {}) {
  const dialog = document.querySelector('#quiz'), gate = document.querySelector('#fs-gate');
  let shownAt = 0, stage = '', stageKey = '';
  const current = () => (state.online && state.connected && state.lesson?.phase === 'playing' ? state.lesson.quiz : null);
  const pick = choice => {
    // A press meant for the window underneath must not become an answer.
    if (stage !== 'ask' || state.gated || performance.now() - shownAt < SETTLE_MS) return;
    state.answerQuiz(choice);
  };
  const view = createQuizView(dialog, { onPick: pick, voice });
  // Dialogs stack in the order they open: the full-screen gate goes over the quiz, the quiz over the rest.
  const raise = () => {
    if (dialog.open) dialog.close();
    dialog.showModal(); dialog.focus({ preventScroll: true });
    if (gate.open) { gate.close(); gate.showModal(); }
  };
  function render() {
    const quiz = current(), next = quiz ? `${quiz.id}:${quiz.stage}` : '';
    if (next !== stageKey) {
      stageKey = next; stage = quiz?.stage ?? ''; shownAt = performance.now();
      if (quiz && dialog.open) dialog.focus({ preventScroll: true });
    }
    if (!quiz) { if (dialog.open) dialog.close(); view.draw(null); return; }
    view.draw(quiz, { scores: state.scores, choice: state.quizChoice });
    if (!dialog.open) raise();
  }
  // A terminal opened just before the notice shows its window half a second later.
  new MutationObserver(changes => {
    if (dialog.open && changes.some(({ target }) => target !== dialog && target !== gate && target.open)) raise();
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  dialog.addEventListener('cancel', event => event.preventDefault());
  dialog.addEventListener('close', () => { if (current()) queueMicrotask(() => { if (current() && !dialog.open) raise(); }); });
  // Before any other listener: ESC would close the mission underneath, and the number keys start raids.
  addEventListener('keydown', event => {
    if (!dialog.open || gate.open) return;
    event.stopPropagation();
    if (event.key === 'Escape') event.preventDefault();
    if (/^[1-4]$/.test(event.key) && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); pick(Number(event.key) - 1); }
  }, true);
  state.events.addEventListener('lesson', render);
  state.subscribeSession(render);
  setInterval(() => { if (dialog.open) render(); }, 200);
}
