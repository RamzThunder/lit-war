// What a student is told about the questions: all of them on the completion screen, and the one that went wrong while the
// buttons rest. Works and keywords speak for themselves (worksheet.js); the answers of the class quiz never come here.
import { COOKING } from './extraMissions.js';
import { frequencyRecords } from './frequency.js';
import { ERAS, allRecords, eraLabel, recordById, roundRecords } from './wiring.js';
const KEYWORD_MISSIONS = new Set(['memory', 'shooter', 'fishing', 'frequency']);
const storyWork = era => allRecords.filter(r => r.title === COOKING[era].title && r.author === COOKING[era].author);
export function reviewLines(round) {
  if (KEYWORD_MISSIONS.has(round.type)) return round.concepts.map(r => `${r.word} — ${r.description}`);
  const works = round.type === 'cooking' ? storyWork(round.era) : roundRecords(round);
  return works.map(r => `${r.author} — 「${r.title}」${r.year ? ` (${r.year})` : ''} · ${r.keyword}`);
}

const PLACES = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째', '여섯 번째'];
const titleOf = r => `「${r.title}」`, yearOf = r => r.year && `${r.year}년${r.yearNote ? ` ${r.yearNote}` : ''}`;
// 은 after a closed syllable, 는 after an open one; titles may end in a bracket or a number (「유리창 1」, read 일).
const topic = text => {
  const last = text.replace(/[^가-힣0-9]+$/, '').at(-1);
  return `${text}${(/[0-9]/.test(last) ? '013678'.includes(last) : (last.charCodeAt() - 0xac00) % 28) ? '은' : '는'}`;
};
const joined = (...parts) => parts.filter(Boolean).join(' · ');
const byYear = ids => ids.map(recordById).sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'ko')).map(r => r.id);
// The question that was just answered wrongly (`round.about`, GameState.js): what it asked and the right answer, which read as
// one sentence (「무정」의 작가는 이광수), and one line to remember it by.
export function answerOf(round) {
  const told = round.about == null ? null : answerTo(round);
  return told && { ...told, asked: topic(told.asked) };
}
function answerTo({ type, era, about, ...round }) {
  if (type === 'cooking') {
    const [work] = storyWork(era);
    return { asked: PLACES[about], answer: COOKING[era].steps[about], note: joined(work.author, titleOf(work), work.keyword) };
  }
  if (KEYWORD_MISSIONS.has(type)) {
    const from = ERAS.find(e => frequencyRecords[e].some(r => r.word === about)), { description } = frequencyRecords[from].find(r => r.word === about);
    return type === 'memory' ? { asked: PLACES[round.order.indexOf(about)], answer: about, note: description } : { asked: about, answer: eraLabel(from), note: description };
  }
  const work = recordById(about), { author, keyword } = work, title = titleOf(work), year = yearOf(work);
  switch (type) {
    case 'wiring': case 'truth': return { asked: `${title}의 작가`, answer: author, note: joined(year, keyword) };
    case 'identity': case 'puzzle': return { asked: `${author}의 작품`, answer: title, note: joined(year, keyword) };
    case 'filter': case 'mail': return { asked: title, answer: eraLabel(work.era), note: joined(author, year, keyword) };
    case 'engine': return { asked: title, answer: year, note: joined(author, keyword) };
    case 'chronology': return { asked: PLACES[byYear(round.order).indexOf(about)], answer: title, note: joined(year, author, keyword) };
    case 'upload': { const [first, ...others] = keyword.split(' · '); return { asked: `${title}의 키워드`, answer: first, note: joined(author, year, ...others) }; }
  }
  return null;
}
