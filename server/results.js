import { eraOwner, heldCount, teamTotal } from '../src/shared/eras.js';
// End-of-game summary: per-student counters, awards, team comparison and the best moment.
export const newStats = () => ({ points: 0, shocks: 0, stolen: 0, lost: 0, escapes: 0, sabotages: 0, repairs: 0, cleansed: 0, baits: 0, traps: 0, clutch: 0, flawless: 0 });
export const AWARDS = Object.freeze([
  { id: 'restorer', title: '기록 복원왕', desc: '최다 미션 복원', unit: '개', value: p => p.game?.missions ?? 0 },
  { id: 'flawless', title: '완벽주의자', desc: '실수 없는 미션 최다', unit: '개', value: p => p.stats.flawless },
  { id: 'hunter', title: '번개 사냥꾼', desc: '감전으로 최다 점수 탈취', unit: '점', value: p => p.stats.stolen },
  { id: 'clutch', title: '막판의 손', desc: '마지막 30초 최다 미션', unit: '개', value: p => p.stats.clutch },
  { id: 'cleanser', title: '오염 정화사', desc: '가짜 기록 최다 정화', unit: '건', value: p => p.stats.cleansed },
  { id: 'baiter', title: '미끼 장인', desc: '가짜 기록 최다 설치', unit: '건', value: p => p.stats.baits },
  { id: 'escape', title: '철벽 회피', desc: '감전 없이 최다 회피', unit: '번', value: p => p.stats.escapes },
  { id: 'trapper', title: '함정 설계자', desc: '함정 최다 적중', unit: '번', value: p => p.stats.traps },
  { id: 'saboteur', title: '그림자 공작원', desc: '방해 공작 최다 성공', unit: '번', value: p => p.stats.sabotages },
  { id: 'mechanic', title: '수리 장인', desc: '고장 최다 수리', unit: '번', value: p => p.stats.repairs },
]);
const MAX_AWARDS = 6;
const TEAM_KEYS = ['shocks', 'stolen', 'escapes', 'sabotages', 'repairs', 'cleansed', 'baits'];

// `closed`: eras this class did not play. They are without points and only named.
export function buildResults({ scores, eras, closed = [], profiles, highlight, blow = null, film, at }) {
  const players = [...profiles].map(([token, profile]) => ({ token, profile: { ...profile, stats: { ...newStats(), ...profile.stats } } }));
  const team = side => {
    const list = players.filter(p => p.profile.team === side);
    const sum = pick => list.reduce((total, p) => total + pick(p.profile), 0);
    return {
      total: teamTotal(scores, eras, side), held: heldCount(scores, eras, side), players: list.length,
      missions: sum(p => p.game?.missions ?? 0),
      ...Object.fromEntries(TEAM_KEYS.map(key => [key, sum(p => p.stats[key])])),
    };
  };
  const teams = { blue: team('blue'), red: team('red') };
  const winner = teams.blue.held > teams.red.held ? 'blue' : teams.red.held > teams.blue.held ? 'red' : null;
  // The true leader always wins an award. A tie goes to someone with fewer awards so far.
  const count = new Map(), awards = [], awardTokens = {};
  for (const award of AWARDS) {
    const best = Math.max(0, ...players.map(p => award.value(p.profile)));
    if (!best || awards.length >= MAX_AWARDS) continue;
    const [pick] = players.filter(p => award.value(p.profile) === best)
      .sort((a, b) => (count.get(a.token) ?? 0) - (count.get(b.token) ?? 0) || a.profile.name.localeCompare(b.profile.name, 'ko'));
    count.set(pick.token, (count.get(pick.token) ?? 0) + 1);
    awardTokens[award.id] = pick.token;
    awards.push({ id: award.id, title: award.title, desc: award.desc, unit: award.unit, value: best, name: pick.profile.name, team: pick.profile.team });
  }
  return {
    results: {
      at, film, winner, teams, awards,
      eras: eras.map(era => ({ era, ...scores[era], owner: closed.includes(era) ? 'closed' : eraOwner(scores[era]) })),
      blow,
      highlight: highlight?.name ? { kind: highlight.kind, name: highlight.name, team: highlight.team, line: highlight.line, other: highlight.other ?? null } : null,
    },
    awardTokens,
  };
}
export function personalResult(results, awardTokens, profile, token) {
  if (!results || !profile) return null;
  return {
    team: profile.team, missions: profile.game?.missions ?? 0, stats: { ...newStats(), ...profile.stats },
    awards: results.awards.filter(award => awardTokens?.[award.id] === token),
  };
}
