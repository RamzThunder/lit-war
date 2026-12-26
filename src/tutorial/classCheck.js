import { RoomEngine } from '../../server/RoomEngine.js';
import { fourOptions } from '../../server/quiz.js';
import { ERAS, allRecords, eraLabel } from '../prototype/minigames/wiring.js';
import { heldCount } from '../shared/eras.js';
// The emergency record check of the exercise. It is a check of the whole class, so the student gets a class: a room of its
// own with made-up people in it, run by the same engine as a lesson. The others always answer alike. With the student's
// right answer the team takes the three eras back; without it, it just misses them.
export const SIDE = 10, MATES_RIGHT = 7, FOES_RIGHT = 6;
const NEAR = 15, FAR = 40, MINUTES = 90;   // So long that nothing else of a lesson comes up.
const STUDENT = 'student', TEACHER = 'teacher', TEAMS = ['blue', 'red'];
const other = team => (team === 'blue' ? 'red' : 'blue');

// The other side has overtaken: it leads five eras, three of them (`era` is one) only just. A check is about those three.
export function overtaken(scores, team, era) {
  const rest = ERAS.filter(id => id !== era), near = [era, rest[2], rest[5]], far = [rest[0], rest[4]], foe = other(team);
  return Object.fromEntries(ERAS.map(id => {
    const mine = scores[id][team];
    return [id, { [team]: mine, [foe]: near.includes(id) ? mine + NEAR : far.includes(id) ? mine + FAR : Math.min(scores[id][foe], Math.max(0, mine - NEAR)) }];
  }));
}
export const eraCount = (scores, team) => ({ mine: heldCount(scores, ERAS, team), theirs: heldCount(scores, ERAS, other(team)) });

// `record`: a work the student has just seen the truth about; the question is who wrote it.
function askAuthor(record, random) {
  const author = work => work.author, options = fourOptions(record, allRecords, author, [record.era], random);
  const when = record.year ? `${record.year}년` : eraLabel(record.era);
  return { work: record.id, question: `「${record.title}」의 작가는?`, options, answer: options.indexOf(record.author), note: `「${record.title}」, ${when}. 핵심어는 ‘${record.keyword}’이다.` };
}

export function createClassCheck({ team, record, scores }, random = Math.random) {
  const question = askAuthor(record, random), room = new RoomEngine({ deal: () => structuredClone(question) }, random);
  room.joinTeacher(TEACHER, 'practice');
  // The engine puts people into the two teams in turn, the first one with the Guardians.
  for (let i = 0; i < SIDE * 2; i++) { const id = i === TEAMS.indexOf(team) ? STUDENT : `made-up-${i}`; room.join(id, `가상 인력 ${i}`, id); }
  room.command(TEACHER, { type: 'start', minutes: MINUTES });
  const others = [...room.sessions.values()].filter(session => session.id !== STUDENT);
  const answers = [team, other(team)].flatMap(side => others.filter(session => session.profile.team === side)
    .map((session, i) => ({ id: session.id, right: i < (side === team ? MATES_RIGHT : FOES_RIGHT) })));
  let stage = '', choice = null;
  // What the student's screen needs to know, or null while nothing has changed.
  const look = now => {
    const { quiz } = room.lesson, before = stage;
    stage = quiz?.stage ?? '';
    if (stage === before) return null;
    if (stage === 'ask') for (const { id, right } of answers) room.command(id, { type: 'quiz', id: quiz.id, choice: (quiz.answer + (right ? 0 : 1)) % quiz.options.length }, now);
    const { result } = quiz ?? {};
    return { stage, lesson: room.lessonView(now), scores: room.scores, choice, ...(result ? { missed: choice == null, right: choice === result.answer, ...result.teams[team], taken: Object.values(result.taken).filter(side => side === team).length } : {}) };
  };
  return {
    // Also after a check nobody answered: from the same scores, with the same question.
    start(now = Date.now()) {
      for (const era of ERAS) Object.assign(room.scores[era], scores[era]);
      choice = null; stage = '';
      room.command(TEACHER, { type: 'quiz-now' }, now);
      return look(now);
    },
    answer(message, now = Date.now()) {
      const pick = room.command(STUDENT, message, now).find(({ to, data }) => to === STUDENT && data.type === 'quiz-pick')?.data.pick ?? null;
      if (pick) choice = pick.choice;
      return { pick, change: look(now) };
    },
    tick(now = Date.now()) { room.tick(now); return look(now); },
  };
}
