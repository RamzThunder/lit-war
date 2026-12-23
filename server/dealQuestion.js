import { ERAS, allRecords, eraLabel, recordById, shuffle } from '../src/prototype/minigames/wiring.js';
import { storyBank } from '../src/prototype/minigames/worksheet.js';
import { QUIZ_BANK } from './quizBank.js';
// Draws a question of the emergency record check. Only worker.js imports this and hands it to the
// RoomEngine: the practice run has the engine in the browser, and the bank must not go with it.
const STORIES = Object.values(storyBank).map(story => ({ ...story, id: allRecords.find(r => r.title === story.title && r.author === story.author).id }));

// Three wrong options: from the work's own era first, then from the eras being taught, then any.
function options(right, pool, value, eras, random) {
  const rank = record => (record.era === right.era ? 0 : eras.includes(record.era) ? 1 : 2);
  const picked = [value(right)];
  for (const record of shuffle(pool, random).sort((a, b) => rank(a) - rank(b))) {
    if (picked.length === 4) break;
    if (!picked.includes(value(record))) picked.push(value(record));
  }
  return shuffle(picked, random);
}

// `asked`: works this lesson has used. An era is drawn first, because the last one has far more works.
export function dealQuestion({ eras = ERAS, asked = [] } = {}, random = Math.random) {
  const draw = list => list[Math.floor(random() * list.length)];
  const fresh = era => allRecords.filter(r => r.era === era && !asked.includes(r.id));
  const open = eras.filter(era => fresh(era).length);
  // Every work of the chosen eras has been asked: start over rather than ask about another era.
  const work = open.length ? draw(fresh(draw(open))) : draw(allRecords.filter(r => eras.includes(r.era)));
  const [clue, note] = QUIZ_BANK[work.id];
  const story = STORIES.find(s => s.id === work.id);
  const kind = draw(['clue', 'clue', 'author', ...(story ? ['scene'] : [])]);
  const when = work.year ? `${work.year}년` : eraLabel(work.era), title = r => r.title, author = r => r.author;
  const { question, right, pool, value, lead } = {
    clue: () => ({ question: clue, right: work.title, pool: allRecords, value: title, lead: work.author }),
    author: () => ({ question: `「${work.title}」의 작가는?`, right: work.author, pool: allRecords, value: author, lead: `「${work.title}」` }),
    // Only works with a story here, so no other option has the same scene.
    scene: () => ({ question: `‘${draw(story.steps.filter(step => !step.includes(work.title)))}’ 이 장면이 나오는 작품은?`, right: work.title, pool: STORIES.map(s => recordById(s.id)), value: title, lead: work.author }),
  }[kind]();
  const list = options(work, pool, value, eras, random);
  return { work: work.id, question, options: list, answer: list.indexOf(right), note: `${lead}, ${when}. ${note}` };
}
