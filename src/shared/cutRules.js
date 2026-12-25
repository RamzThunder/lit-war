// Which cut-in a special action calls up: whose face, and the words beside it.
//   face: which picture. 'hit' comes in from the right and looks left; all others the other way round.
//   line: the title. Its typeface draws a final ㄹ like a ㅅ (탈취 reads 탓취), so no title may have one.
//   tag, sub: the two pieces above it, a word for what follows and the thing itself.
// Both students of an action see the same moment, each in words of their own.
const OTHER = { blue: 'red', red: 'blue' };

// The faces a student may meet in a lesson, to be fetched ahead: everything of the own side, and whoever comes in.
// Only the Guardians set traps.
const OWN = { blue: ['attack', 'hit', 'win', 'sabotage', 'trap'], red: ['attack', 'hit', 'win', 'sabotage'] };
export const facesFor = team => (OTHER[team] ? [...OWN[team].map(face => ({ team, face })), ...['attack', 'sabotage'].map(face => ({ team: OTHER[team], face }))] : []);
export const tvFaces = ['blue', 'red'].flatMap(team => ['attack', 'win'].map(face => ({ team, face })));

// What a raid came to, for whoever gained or lost by it.
const outcome = ({ stolen, shocks }, won) => (stolen ? `${stolen}점 ${won ? '획득' : '감점'}` : `감전 ${shocks}회`);

// Fifteen seconds without a single shock. The smile stands in until the faces of ART-ORDER-CUTIN-4 are drawn.
const DODGED = { face: 'win', line: '회피 성공', tag: '성과', sub: '피해 없음' };

// `team`: the student's own side.
export function cutFor(type, detail, { team } = {}) {
  if (!OTHER[team]) return null;
  const other = OTHER[team];
  switch (type) {
    case 'raid': {
      const name = detail.opponent.name;
      if (detail.role === 'attacker') return detail.counter ? { team, face: 'trap', line: '함정 작동', tag: '반격', sub: name } : { team, face: 'attack', line: '침입 개시', tag: '목표', sub: `${name}의 기록실` };
      if (detail.counter) return { team, face: 'hit', line: '함정에 당함', tag: '상대', sub: name };
      return { team: other, face: 'attack', line: '침입자 감지', tag: '정체', sub: name };
    }
    case 'raid-end': {
      if (detail.aborted || detail.reason) return null;
      if (!detail.shocks) return detail.role === 'defender' ? { team, ...DODGED } : null;
      if (detail.role === 'defender') return { team, face: 'hit', line: detail.stolen ? '침입당함' : '감전당함', tag: '피해', sub: outcome(detail, false) };
      return { team, face: 'win', line: detail.stolen ? '침입 성공' : '감전 성공', tag: '성과', sub: outcome(detail, true) };
    }
    case 'sabotage-done': {
      if (detail.trapped) return { team, face: 'hit', line: '함정에 당함', tag: '상대', sub: detail.name };
      return { team, face: 'sabotage', line: detail.kind === 'broken' ? '장비 파괴' : '통로 봉쇄', tag: '목표', sub: `${detail.name}의 ${detail.era}년대` };
    }
    case 'sabotaged': return { team: other, face: 'sabotage', line: detail.kind === 'broken' ? '내 장비 고장' : '내 통로 봉쇄', tag: '범인', sub: `${detail.by} · ${detail.era}년대` };
    case 'trap-sprung': return { team, face: 'trap', line: '함정 작동', tag: '상대', sub: `${detail.by} 걸림` };
    case 'trap-penalty': return { team, face: 'hit', line: '함정에 당함', tag: '피해', sub: `${detail.stolen}점 감점` };
    default: return null;
  }
}

// The classroom TV: how the raid on screen begins, and what it came to: the one who came out on top smiles.
export function tvCut(type, { attacker, defender, shocks = 0, stolen = 0 }) {
  if (type === 'start') return { team: attacker.team, face: 'attack', line: '침입 개시', tag: '대결', sub: `${attacker.name} → ${defender.name}` };
  if (!shocks) return { team: defender.team, ...DODGED, sub: `${defender.name} 피해 없음` };
  return { team: attacker.team, face: 'win', line: stolen ? '침입 성공' : '감전 성공', tag: '성과', sub: `${attacker.name} ${stolen ? outcome({ stolen }, true) : `→ ${defender.name}`}` };
}
