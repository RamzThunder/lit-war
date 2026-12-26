import { ERAS, shuffle } from '../src/prototype/minigames/wiring.js';
import { eraOwner, heldCount } from '../src/shared/eras.js';
import { QUIZ_ERAS, QUIZ_POINTS } from '../src/shared/rules.js';
// The emergency record check without its clock (that is in RoomEngine.js): which eras it is about,
// and what the answers are worth. Dealing the question is in dealQuestion.js.
const TEAMS = ['blue', 'red'];

// The closest eras of the team that holds more. With equal counts, or when that team holds too
// few, the closest of the rest follow. Equal gaps are drawn at random. `open`: the eras being played.
export function pickEras(scores, random = Math.random, open = ERAS) {
  const [blue, red] = TEAMS.map(team => heldCount(scores, open, team));
  const ahead = blue > red ? 'blue' : red > blue ? 'red' : null;
  const rank = era => (ahead && eraOwner(scores[era]) !== ahead ? 1 : 0);
  const gap = era => Math.abs(scores[era].blue - scores[era].red);
  return shuffle(open, random).sort((a, b) => rank(a) - rank(b) || gap(a) - gap(b)).slice(0, QUIZ_ERAS).sort();
}

// `votes`: [{ team, choice }] of everyone who counts; no choice is a wrong one. A team earns its
// share of right answers in every era, so a larger team has no advantage.
export function judge(votes, answer) {
  return Object.fromEntries(TEAMS.map(team => {
    const list = votes.filter(vote => vote.team === team), share = list.filter(vote => vote.choice === answer).length / (list.length || 1);
    return [team, { rate: Math.round(100 * share), points: Math.round(QUIZ_POINTS * share) }];
  }));
}

// Three wrong options: from the work's own era first, then from the eras being taught, then any.
export function fourOptions(right, pool, value, eras, random) {
  const rank = record => (record.era === right.era ? 0 : eras.includes(record.era) ? 1 : 2);
  const picked = [value(right)];
  for (const record of shuffle(pool, random).sort((a, b) => rank(a) - rank(b))) {
    if (picked.length === 4) break;
    if (!picked.includes(value(record))) picked.push(value(record));
  }
  return shuffle(picked, random);
}
