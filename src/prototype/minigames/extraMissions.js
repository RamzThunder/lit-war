import { ERAS, allRecords, drawWorks, recordById, samePeriod, shuffle } from './wiring.js';
import { drawConcepts, frequencyRecords } from './frequency.js';
import { storyBank } from './worksheet.js';

export const EXTRA_TYPES = Object.freeze(['engine', 'upload', 'truth', 'mail', 'cooking', 'fishing', 'puzzle']);
// One four-event plot per era, taken from the class plan.
export const COOKING = storyBank;

const others = (era, open) => allRecords.filter(r => open.includes(r.era) && !samePeriod(r.era, era));
const keywordOf = record => record.keyword.split(' · ')[0];
const foreignWords = (era, own, open) => [...new Set(open.filter(e => !samePeriod(e, era)).flatMap(e => frequencyRecords[e].map(r => r.word)))].filter(word => !own.includes(word));
const squeeze = text => text.replace(/\s/g, '');
// How many orders of the pieces spell the title. With two, a right-looking answer would be judged wrong.
const spellings = (title, pieces) => pieces.length
  ? pieces.reduce((sum, piece, i) => sum + (title.startsWith(piece) ? spellings(title.slice(piece.length), pieces.filter((_, j) => j !== i)) : 0), 0)
  : 1;
// Up to four pieces. Spaces and punctuation stay with a letter, so no piece looks blank. The cut
// shifts, or uses one piece fewer, until only one order is right (「흥부 부부상」 has three 부).
export function makePieces(title) {
  const letters = title.match(/[^\p{L}\p{N}]*[\p{L}\p{N}][^\p{L}\p{N}]*/gu);
  for (let count = Math.min(4, letters.length); ; count--) {
    for (let shift = 0; shift < count; shift++) {
      const cut = i => Math.floor((i * letters.length + shift) / count);
      const texts = Array.from({ length: count }, (_, i) => letters.slice(cut(i), cut(i + 1)).join(''));
      if (spellings(squeeze(title), texts.map(squeeze)) === 1) return texts.map((text, id) => ({ id, text }));
    }
  }
}
// The engine dial covers the ten years of the work's own decade.
export const decadeOf = year => Math.floor(year / 10) * 10;

// `open`: the eras this room has open. Nothing of a closed one is shown.
export function createExtraRound(era, type, random = Math.random, open = ERAS) {
  const concepts = drawConcepts(era, random);
  const works = drawWorks(era, random, { dated: type === 'engine', minTitle: type === 'puzzle' ? 3 : 0 });
  const records = works.map(recordById);
  const base = { type, era, works, concepts };
  if (type === 'engine') return { ...base, order: shuffle(works, random), stage: 0, complete: false };
  if (type === 'upload') {
    const order = shuffle(works, random);
    const options = order.map(id => {
      const correct = keywordOf(recordById(id));
      const wrong = [...new Set(others(era, open).map(keywordOf))].filter(word => word !== correct);
      return shuffle([correct, ...shuffle(wrong, random).slice(0, 2)], random);
    });
    return { ...base, order, options, stage: 0, complete: false };
  }
  if (type === 'truth') {
    const claims = shuffle(records.map((r, i) => ({ id: r.id, author: (i % 2 ? records[(i + 1) % records.length] : r).author, answer: i % 2 === 0 })), random);
    return { ...base, claims, stage: 0, complete: false };
  }
  if (type === 'mail') return { ...base, drawers: open, order: shuffle([...works, ...shuffle(others(era, open), random).slice(0, 3).map(r => r.id)], random), stage: 0, complete: false };
  if (type === 'cooking') return { ...base, order: shuffle(COOKING[era].steps.map((_, i) => i), random), picked: [], complete: false };
  if (type === 'fishing') {
    const words = concepts.map(r => r.word);
    return { ...base, pond: shuffle([...words, ...shuffle(foreignWords(era, words, open), random).slice(0, 3)], random), caught: [], complete: false };
  }
  if (type === 'puzzle') {
    const chosen = records[Math.floor(random() * records.length)];
    return { ...base, work: chosen.id, pieces: shuffle(makePieces(chosen.title), random), picked: [], complete: false };
  }
  return null;
}

export function extraTarget(round) {
  if (round.type === 'engine') return recordById(round.order[round.stage]).year;
  if (round.type === 'upload') return keywordOf(recordById(round.order[round.stage]));
  if (round.type === 'truth') return round.claims[round.stage].answer;
  if (round.type === 'mail') return recordById(round.order[round.stage]).era;
  if (round.type === 'cooking') return round.picked.length;
  if (round.type === 'puzzle') return round.picked.length;
  return null;
}

export function uploadOptions(round) {
  return round.options[round.stage];
}
