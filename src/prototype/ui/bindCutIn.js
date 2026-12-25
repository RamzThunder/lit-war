import { createCutIn } from '../../shared/cutin.js';
import { cutFor, facesFor } from '../../shared/cutRules.js';
// The student's own cut-ins. They stay away while anything has to be read or answered: the notices tell the same.
export function bindCutIn(state) {
  const $ = selector => document.querySelector(selector);
  const free = () => !document.querySelector('dialog[open]') && $('#opening').hidden && !state.inputBlocked && !state.lesson?.quiz && !document.hidden;
  const cutIn = createCutIn($('#game'), { allowed: free });
  for (const type of ['raid', 'raid-end', 'sabotage-done', 'sabotaged', 'trap-sprung', 'trap-penalty']) {
    state.events.addEventListener(type, ({ detail }) => cutIn.show(cutFor(type, detail, { team: state.me?.team })));
  }
  // Nothing to cut to before a lesson is on.
  state.events.addEventListener('lesson', ({ detail }) => { if (detail?.phase === 'playing') cutIn.load(facesFor(state.me?.team)); });
  return cutIn;
}
