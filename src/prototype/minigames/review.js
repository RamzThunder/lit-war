// What the completion screen reviews: only what the finished mission was actually about.
import { COOKING } from './extraMissions.js';
import { allRecords, roundRecords } from './wiring.js';
const KEYWORD_MISSIONS = new Set(['memory', 'shooter', 'fishing', 'frequency']);
const storyWork = era => allRecords.filter(r => r.title === COOKING[era].title && r.author === COOKING[era].author);
export function reviewLines(round) {
  if (KEYWORD_MISSIONS.has(round.type)) return round.concepts.map(r => `${r.word} — ${r.description}`);
  const works = round.type === 'cooking' ? storyWork(round.era) : roundRecords(round);
  return works.map(r => `${r.author} — 「${r.title}」${r.year ? ` (${r.year})` : ''} · ${r.keyword}`);
}
