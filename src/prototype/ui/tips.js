import { BAIT_POINTS, CLEANSE_POINTS, FIRST_VISIT_POINTS, FLAWLESS_POINTS, MAX_TRAP_ERAS, MISSION_POINTS, RAID_EVERY, RAID_FIRST, SABOTAGE_EVERY, SEAL_MS, WRONG_PAUSE_MS } from '../../shared/rules.js';
import { TEAM_INFO } from '../teams.js';
// The only full sentences on these screens ("~합니다."), as the loading tips of other games have them. One at a time
// while the class waits for its film or for the start. What the server alone knows (the length of a chase, its shocks,
// how long a barricade stands) is compared with its rules in tests/tips.test.js.
export const CHASE = { seconds: 15, shocks: 5, points: 5, barricadeMinutes: 2 };
// Without a side: only what holds for both, for as long as the students do not know theirs.
export function tipsFor(team) {
  const tool = TEAM_INFO[team]?.tool;
  return [
    `미션 하나를 끝내면 ${MISSION_POINTS}점을 얻습니다.`,
    `실수 없이 미션을 끝내면 ${FLAWLESS_POINTS}점을 더 얻습니다.`,
    `처음 가는 시대에서 미션을 끝내면 ${FIRST_VISIT_POINTS}점을 더 얻습니다.`,
    `오답을 고르면 정답이 공개되고 ${WRONG_PAUSE_MS / 1000}초 동안 멈춥니다.`,
    ...(tool ? [`미션 ${SABOTAGE_EVERY}개를 끝낼 때마다 ${tool} 권한을 얻습니다.`] : []),
    `실시간 공격 권한은 ${[0, 1, 2].map(i => `${RAID_FIRST + i * RAID_EVERY}번째`).join(', ')} 미션에서 얻습니다.`,
    `실시간 공격은 ${CHASE.seconds}초 동안 이어지며, 최대 ${CHASE.shocks}번까지 감전시킬 수 있습니다.`,
    `상대를 감전시킬 때마다 ${CHASE.points}점을 빼앗습니다.`,
    `긴급 기록 검증에서는 반 전체가 같은 문제를 풉니다.`,
    `긴급 기록 검증은 정답률이 높을수록 많은 점수를 얻습니다.`,
    `마지막 ${SEAL_MS / 1000}초 동안은 점수가 공개되지 않습니다.`,
    ...(!tool ? [] : team === 'red'
      ? [`오염 경보가 울렸을 때 가짜 기록을 심으면 ${BAIT_POINTS}점을 얻습니다.`, `막힌 통로는 ${CHASE.barricadeMinutes}분 뒤 저절로 열립니다.`]
      : [`오염 경보가 울렸을 때 기록을 정화하면 ${CLEANSE_POINTS}점을 얻습니다.`, `함정은 시대 ${MAX_TRAP_ERAS}곳까지 놓을 수 있습니다.`, `함정을 놓은 시대에서는 장비 파괴가 실패합니다.`]),
  ];
}
