// Which cut-in a special action calls up: whose face, and the words beside it.
//   face 'attack' comes in from the left and looks right, 'hit' the other way round.
//   line: the title. Its typeface draws a final ㄹ like a ㅅ (탈취 reads 탓취), so no title may have one.
//   tag, sub: the two pieces above it, a word for what follows and the thing itself.
// Both students of an action see the same moment, each in words of their own.
const OTHER = { blue: 'red', red: 'blue' };

// What a raid came to, for whoever gained or lost by it.
const outcome = ({ stolen, shocks }, won) => (stolen ? `${stolen}점 ${won ? '획득' : '감점'}` : `감전 ${shocks}회`);

// `team`: the student's own side.
export function cutFor(type, detail, { team } = {}) {
  if (!OTHER[team]) return null;
  const other = OTHER[team];
  switch (type) {
    case 'raid': {
      const name = detail.opponent.name;
      if (detail.role === 'attacker') return { team, face: 'attack', ...(detail.counter ? { line: '함정 작동', tag: '반격', sub: name } : { line: '침입 개시', tag: '목표', sub: `${name}의 기록실` }) };
      if (detail.counter) return { team, face: 'hit', line: '함정에 당함', tag: '상대', sub: name };
      return { team: other, face: 'attack', line: '침입자 감지', tag: '정체', sub: name };
    }
    case 'raid-end': {
      if (detail.aborted || detail.reason || !detail.shocks) return null;
      if (detail.role === 'defender') return { team, face: 'hit', line: detail.stolen ? '침입당함' : '감전당함', tag: '피해', sub: outcome(detail, false) };
      return { team: other, face: 'hit', line: detail.stolen ? '침입 성공' : '감전 성공', tag: '성과', sub: outcome(detail, true) };
    }
    case 'sabotage-done': {
      if (detail.trapped) return { team, face: 'hit', line: '함정에 당함', tag: '상대', sub: detail.name };
      return { team, face: 'attack', line: detail.kind === 'broken' ? '장비 파괴' : '통로 봉쇄', tag: '목표', sub: `${detail.name}의 ${detail.era}년대` };
    }
    case 'sabotaged': return { team: other, face: 'attack', line: detail.kind === 'broken' ? '내 장비 고장' : '내 통로 봉쇄', tag: '범인', sub: `${detail.by} · ${detail.era}년대` };
    case 'trap-sprung': return { team, face: 'attack', line: '함정 작동', tag: '상대', sub: `${detail.by} 걸림` };
    case 'trap-penalty': return { team, face: 'hit', line: '함정에 당함', tag: '피해', sub: `${detail.stolen}점 감점` };
    default: return null;
  }
}

// The classroom TV: how the raid on screen begins, and what it came to.
export function tvCut(type, { attacker, defender, shocks = 0, stolen = 0 }) {
  if (type === 'start') return { team: attacker.team, face: 'attack', line: '침입 개시', tag: '대결', sub: `${attacker.name} → ${defender.name}` };
  if (!shocks) return null;
  return { team: defender.team, face: 'hit', line: stolen ? '침입 성공' : '감전 성공', tag: '성과', sub: `${attacker.name} ${stolen ? outcome({ stolen }, true) : `→ ${defender.name}`}` };
}
