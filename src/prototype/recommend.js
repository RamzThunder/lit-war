// Recommended terminal: where one more mission helps my team the most, and eras this student has not been to first.
// Display only, computed from the scores every student already receives (no extra messages).
import { ERAS, eraLabel } from './minigames/wiring.js';
import { CLOSE_GAP } from '../shared/eras.js';
import { FIRST_VISIT_POINTS } from '../shared/rules.js';

// 1 = losing by one mission or less (one win ties or flips it), 2 = losing by more,
// 3 = tied (including 0:0), 4 = leading by one mission or less (defend it), 5 = safely ahead.
export function eraTier(score, team) {
  const other = team === 'blue' ? 'red' : 'blue';
  const diff = score[team] - score[other];
  if (diff < 0) return -diff <= CLOSE_GAP ? 1 : 2;
  if (diff === 0) return 3;
  return diff <= CLOSE_GAP ? 4 : 5;
}

// Where the team is not ahead, an era this student has not been to comes before all others: the work is needed there and
// pays more. Where it is ahead, only before those that need it as little.
const rank = (tier, fresh) => (fresh ? tier - (tier <= 3 ? 3 : .5) : tier);

// Best rank first; a random era within it so teammates spread out. `unvisited`: eras this student has not been to.
export function pickEra(scores, team, blocked = new Set(), random = Math.random, unvisited = []) {
  const open = ERAS.filter(era => !blocked.has(era));
  if (!open.length) return null;
  const ranks = new Map(open.map(era => [era, rank(eraTier(scores[era], team), unvisited.includes(era))]));
  const best = Math.min(...ranks.values()), pool = open.filter(era => ranks.get(era) === best);
  return pool[Math.floor(random() * pool.length)] ?? pool[0];
}

const FIRST = `첫 방문 +${FIRST_VISIT_POINTS}`;
// One line explaining why this era is recommended. A first visit pays enough to turn a close one over in any case.
export function reasonFor(score, team, first = false) {
  const other = team === 'blue' ? 'red' : 'blue';
  const diff = score[team] - score[other];
  if (first) return [FIRST, { 1: '한 판이면 역전', 2: `${-diff}점 차 열세`, 3: score[team] ? '한 판이면 우위' : '한 판이면 점령', 4: `${diff}점 차 우위` }[eraTier(score, team)]].filter(Boolean).join(' · ');
  switch (eraTier(score, team)) {
    // Exactly one mission behind: a clean win brings the bonus and turns the era over.
    case 1: return `${-diff}점 차 열세 · 한 판이면 ${-diff === CLOSE_GAP ? '동점, 실수 없으면 역전' : '역전'}`;
    case 2: return `${-diff}점 차 열세 · 추격 필요`;
    case 3: return score[team] ? '동점 · 한 판이면 우위' : '빈 시대 · 한 판이면 점령';
    case 4: return `${diff}점 차 우위 · 방어 필요`;
    default: return '전 시대 우위 · 격차 벌리기';
  }
}

// What to do there, in a word, and the sign for it on the mark (scenes/waypoint.js).
export function callFor(score, team) {
  return { 1: { word: '역전', act: 'attack' }, 2: { word: '추격', act: 'attack' }, 3: score[team] ? { word: '접전', act: 'attack' } : { word: '선점', act: 'take' },
    4: { word: '방어', act: 'defend' }, 5: { word: '굳히기', act: 'defend' } }[eraTier(score, team)];
}

// Keeps one recommendation until it is finished or no longer worth it, so the arrow does
// not swing around every time a classmate scores.
export class Recommender {
  constructor(random = Math.random) { this.random = random; this.era = null; this.key = ''; this.missions = null; }
  blockedEras(state) {
    const blocked = new Set(state.closed);
    for (const s of state.roomSabotages()) if (s.kind === 'broken' || s.kind === 'barricade') blocked.add(s.era);
    return blocked;
  }
  update(state) {
    const team = state.me?.team, scores = state.scores;
    const phase = state.lesson?.phase;
    const live = state.online && state.connected && team && scores && !state.raid && (!phase || phase === 'playing' || phase === 'free');
    if (!live) { if (!state.online) this.reset(); return null; }
    const key = `${state.room}:${state.name}`;
    if (key !== this.key) { this.reset(); this.key = key; }
    // The guided tutorial points at its own exercise terminal.
    if (state.training) {
      const era = state.training.recommendEra;
      return era ? this.view(era, state) : null;
    }
    const missions = state.me.missions;
    if (this.missions != null && missions > this.missions) this.era = null; // finished one: pick again
    this.missions = missions;
    const blocked = this.blockedEras(state);
    const best = Math.min(...ERAS.filter(era => !blocked.has(era)).map(era => eraTier(scores[era], team)));
    const tier = this.era && eraTier(scores[this.era], team);
    // Keep the current one while it is reachable and still losing or tied (or nothing better exists).
    if (!this.era || blocked.has(this.era) || (tier > 3 && best < tier)) this.era = pickEra(scores, team, blocked, this.random, state.unvisited);
    return this.era ? this.view(this.era, state) : null;
  }
  // The score is hidden near the end of the game, so neither the reason nor the word may give the gap away.
  view(era, { scores, me: { team }, lesson, unvisited }) {
    const first = Boolean(unvisited?.includes(era));
    return { era, label: eraLabel(era), tier: eraTier(scores[era], team), ...(lesson?.sealed ? { word: '추천', act: 'take', reason: first ? `${FIRST} · 점수 비공개` : '점수 비공개 · 마지막까지 한 판 더' } : { ...callFor(scores[era], team), reason: reasonFor(scores[era], team, first) }) };
  }
  reset() { this.era = null; this.missions = null; this.key = ''; }
}
