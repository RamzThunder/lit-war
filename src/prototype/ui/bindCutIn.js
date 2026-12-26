import { createCutIn } from '../../shared/cutin.js';
import { cutFor, facesFor } from '../../shared/cutRules.js';
// The student's own cut-ins. They stay away while anything has to be read or answered; `news` says it in words then.
export function bindCutIn(state, news) {
  const cutIn = createCutIn(document.querySelector('#game'), { allowed: news.inRoom, missed: news.missed, began: cut => state.emit('cut', cut) });
  for (const type of ['raid', 'raid-end', 'sabotage-done', 'sabotaged', 'trap-sprung', 'trap-penalty']) {
    state.events.addEventListener(type, ({ detail }) => cutIn.show(cutFor(type, detail, { team: state.me?.team })));
  }
  // Nothing to cut to before a lesson is on.
  state.events.addEventListener('lesson', ({ detail }) => { if (detail?.phase === 'playing') cutIn.load(facesFor(state.me?.team)); });
  return cutIn;
}
