// The next right or wrong press for any open mission, as the message a student's browser sends.
import { ERAS, createWiringRound, recordById, samePeriod, wiringRecords } from '../src/prototype/minigames/wiring.js';
import { MISSION_POOL, createMissionRound } from '../src/prototype/minigames/missionTypes.js';
import { createFrequencyRound } from '../src/prototype/minigames/frequency.js';
import { extraTarget } from '../src/prototype/minigames/extraMissions.js';
export const TYPES = [...new Set(MISSION_POOL)];
export const deal = (type, era = '1930', now = 0, random = Math.random) =>
  type === 'wiring' ? createWiringRound(era, random) : type === 'frequency' ? createFrequencyRound(era, random) : createMissionRound(era, type, random, now);
const byYear = ids => ids.map(recordById).sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'ko')).map(r => r.id);
const isCurrent = (id, era) => wiringRecords[era].some(r => r.id === id) || samePeriod(recordById(id).era, era);
export function answer(round, right = true) {
  const { type, era, stage } = round;
  const pick = (good, bad) => (right ? good : bad);
  switch (type) {
    case 'memory': return { type: 'recall', word: pick(round.order[stage], round.options.find(word => !round.order.includes(word))) };
    case 'shooter': return { type: 'shoot', word: pick(round.wrong.find(word => !round.hit.includes(word)), round.concepts[0].word) };
    case 'identity': return { type: 'identify', author: round.order[stage], work: pick(round.order[stage], round.order.find(id => id !== round.order[stage])), swiped: true };
    case 'filter': return { type: 'classify', id: round.order[stage], era: isCurrent(round.order[stage], era) === right ? 'current' : 'other' };
    case 'chronology': { const left = byYear(round.order.filter(id => !round.picked.includes(id))); return { type: 'shelve', id: pick(left[0], left.at(-1)) }; }
    case 'wiring': { const [first, second] = round.works.filter(id => !round.matched.includes(id)); return { type: 'connect', author: first, work: pick(first, second) }; }
    case 'frequency': return { type: 'lock', value: pick(round.targets[stage], 0) };
  }
  const target = extraTarget(round), later = list => list.find(id => id !== target && !round.picked.includes(id));
  const value = {
    engine: () => pick(target, target % 10 > 4 ? target - 2 : target + 2),
    upload: () => pick(target, round.options[stage].find(word => word !== target)),
    truth: () => pick(target, !target),
    mail: () => pick(target, ERAS.find(e => !samePeriod(e, target))),
    cooking: () => pick(target, later(round.order)),
    puzzle: () => pick(target, later(round.pieces.map(p => p.id))),
    fishing: () => pick(round.concepts.find(c => !round.caught.includes(c.word))?.word, round.pond.find(word => !round.concepts.some(c => c.word === word))),
  }[type]();
  return { type: 'extra', value, stage };
}
