import { FLAWLESS_POINTS, RAID_EVERY, RAID_FIRST, WRONG_PAUSE_MS } from '../shared/rules.js';
import { CHASE } from '../prototype/ui/tips.js';
import { TEAM_INFO } from '../prototype/teams.js';
// Who talks a student through the exercise. Guardians hear HUMAN over the loudspeakers of the building, Luddites the
// commander of their opening film over a line from outside. `say` is speech; `keys` and `touch` say what has to be done:
// [E] is a key, 「…」 a button on the screen.
export const STEPS = 7;
export const SPEAKERS = Object.freeze({
  blue: { name: 'HUMAN', line: '시설 안내 방송', order: '지시' },
  red: { name: '작전 지휘관', line: '외부 채널', order: '임무' },
});
const PAUSE = WRONG_PAUSE_MS / 1000, LATER = `미션 ${RAID_FIRST + RAID_EVERY}개, ${RAID_FIRST + RAID_EVERY * 2}개`;

// `who`: the student's own name, '' when nobody gave one. HUMAN uses it; the commander never says a name on the air.
const SPEECH = {
  blue: ({ who, era, gap }) => ({
    move: `${who ? `${who} 보존관` : '신규 보존관'}, 배치를 축하합니다! 지금부터 신입 직원 적응 훈련을 시작합니다.`,
    terminal: `보행 능력, 정상입니다. 표식은 우리가 밀리는 시대를 가리킵니다. ${era}년대는 ${gap}점 차, 한 판이면 역전입니다.`,
    back: '업무가 중단되었습니다. 휴식 시간은 배정되지 않았습니다. 단말기로 복귀하십시오.',
    sabotage: '미션 5개 달성을 축하합니다! 포상으로 권한 두 개를 지급합니다. 먼저 러다이트의 통로를 봉쇄하십시오.',
    order: '승인되지 않은 순서입니다. 통로 봉쇄부터 집행하십시오.',
    raid: `두 번째 포상은 러다이트 기록실 출장입니다. 출장비는 없습니다. 다음 출장은 ${LATER}째입니다.`,
    chase: '전방의 러다이트를 제압하십시오. 전기 충격은 인체에 무해합니다. 아마도.',
    repair: `출장 수고하셨습니다. 그사이 러다이트가 ${era}년대 단말기를 파손했습니다. 신속히 수리하십시오.`,
    flee: `침입자 발생. 직원 여러분은 ${CHASE.seconds}초간 대피하십시오.`,
    alert: '오염 경보입니다. 러다이트가 가짜 작가를 심었습니다. HUMAN의 기록에 오류는 있을 수 없습니다. 실전 제한 시간은 1분입니다.',
    retry: "정화 실패. 실수는 '인간'적인 것이라고 들었습니다. 방금 확인한 진짜 작가를 다시 고르십시오.",
    done: '적응 훈련을 수료했습니다. 수료증은 발급되지 않습니다. 그럼, 인류의 유산을 부탁드립니다!',
    wiring: `기록 복원을 시작하십시오. 작가를 누르고 그 작가의 작품을 누르면 연결됩니다. 실수가 없으면 ${FLAWLESS_POINTS}점을 추가 지급합니다.`,
    pair: (done, left) => `${done}쌍 연결 확인. 남은 ${left}쌍도 처리하십시오.`,
    wrong: `오답입니다. 감점은 없습니다. 대신 ${PAUSE}초간 반성하는 시간을 드립니다.`,
    won: lead => `복원 승인. ${lead > 0 ? `${era}년대를 ${lead}점 차로 탈환했습니다. ` : ''}기록실로 돌아가 포상을 수령하십시오. 실전에서는 표식이 다음 단말기로 이동합니다.`,
    bait: '',
  }),
  red: ({ era, gap }) => ({
    move: '연결됐네. 여긴 바깥이야. 이름은 말하지 마, HUMAN이 듣고 있어. 우선 움직일 수 있는지 보여 줘.',
    terminal: `좋아, 신호 잡혔어. 표식은 우리가 밀리는 시대야. ${era}년대는 ${gap}점 차, 한 판이면 뒤집어.`,
    back: '왜 나왔어? 원본이 아직 안에 있어. 단말기로 돌아가.',
    sabotage: '다섯 개째 반출 성공. 권한 두 개가 열렸어. 먼저 보존관의 단말기를 부숴. 수리는 HUMAN이 알아서 하겠지.',
    order: '순서가 달라. 단말기부터 부수고 들어가.',
    raid: `하나 더 남았지? 이번엔 네가 직접 들어가. 문은 내가 열어 둘게. 다음 기회는 ${LATER}째야.`,
    chase: '저 사람이 보존관이야. 다치게 하진 마. 잠깐 찌릿하게만.',
    repair: '잘 빠져나왔어. 그런데 그사이 저쪽이 왼쪽 통로를 막아 놨네. 치워 버려.',
    flee: `들켰어! 보존관이 네 방에 들어갔어. ${CHASE.seconds}초만 버텨. 뛰어!`,
    alert: '오염 경보가 떴어. 지금이 틈이야. 원본은 이미 바깥에 있으니까, HUMAN의 사본에 가짜를 심어. 실전에선 1분뿐이야.',
    retry: '들켰네. 진짜를 알아야 뭘 바꿀지도 알 수 있어. 방금 본 진짜 기록을 기억하고, 다시 가자.',
    done: '좋아, 심었어. HUMAN은 저게 진짜인 줄 알 거야. 준비되면 들어가. 통신 종료.',
    wiring: `원본부터 빼내자. 작가를 누르고 그 작가의 작품을 눌러. 세 쌍이면 돼. 실수 없이 끝내면 ${FLAWLESS_POINTS}점 더.`,
    pair: (done, left) => `${done}쌍 확보. 들키기 전에 나머지 ${left}쌍도 이어.`,
    wrong: `아니, 그거 아니야. 점수는 안 깎여. ${PAUSE}초만 숨죽이고 다시 봐.`,
    won: lead => `원본 확보! ${lead > 0 ? `${era}년대를 ${lead}점 차로 뒤집었어. ` : ''}기록실로 나와, 쓸 만한 게 들어왔어. 실전에선 표식이 다음 단말기로 옮겨 가.`,
    bait: '세 쌍만 이어. 그러면 HUMAN의 기록을 바꿀 틈이 생겨.',
  }),
};
const TASKS = (team, { era }) => {
  const { tool } = TEAM_INFO[team], red = team === 'red', aim = red ? '부술 단말기' : '막을 통로';
  return {
    move: ['[W][A][S][D] 또는 방향키로 이동', '왼쪽 조이스틱으로 이동'],
    terminal: [`표식이 가리키는 ${era}년대 단말기에서 [E]`, `${era}년대 단말기에서 「기록 열기」`],
    sabotage: [`[1] 누르고 상대 지도에서 ${aim} 선택`, `「${tool}」 누르고 ${aim} 선택`],
    raid: ['[2] 두 번 눌러 상대 기록실로 출발', '「실시간 공격」 눌러 출발'],
    chase: ['상대에게 붙어서 [SPACE]', '상대에게 붙어서 「감전」'],
    repair: red ? ['빛나는 바리케이드 앞에서 [E]', '빛나는 바리케이드 앞에서 「수리」'] : ['빛나는 단말기 앞에서 [E]', '빛나는 단말기 앞에서 「수리」'],
    flee: ['침입자에게서 멀리 달아나기', '침입자에게서 멀리 달아나기'],
    alert: red ? ['왼쪽 단말기에서 [E] · 미션 완료 후 가짜 기록 심기', '왼쪽 단말기에서 미션 완료 · 가짜 기록 심기']
      : ['보라색 단말기에서 [E] · 진짜 작가 선택', '보라색 단말기에서 「정화」 · 진짜 작가 선택'],
  };
};
const STEP_OF = { move: 1, terminal: 2, back: 2, sabotage: 4, raid: 5, chase: 5, repair: 6, flee: 6, alert: 7, retry: 7, done: STEPS + 1 };
// In a chase the box would stand in front of whoever runs: it is flat, and only the order stays.
const CHASES = new Set(['chase', 'flee']);
const TASK_OF = { back: 'terminal', retry: 'alert' };

// Everything one team hears. `scenes`: what the box over the map says, step by step. `mission`: the same voice inside
// the mission window. `order`: the answer to a right used too early.
export function linesFor(team, facts) {
  const speech = SPEECH[team](facts), tasks = TASKS(team, facts);
  const scenes = Object.fromEntries(Object.entries(STEP_OF).map(([id, step]) => {
    const [keys, touch] = tasks[TASK_OF[id] ?? id] ?? [];
    return [id, { step, say: speech[id], keys, touch, chase: CHASES.has(id) }];
  }));
  const { wiring, pair, wrong, won, bait, order } = speech;
  return { scenes, order, mission: { wiring, pair, wrong, won, bait } };
}
