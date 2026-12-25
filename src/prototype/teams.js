// Team identity in one place (see docs/WORLD.md). Colours stay blue/red.
// `short` is used where space is tight (score lines, tiles, banners). `tool` is what a team disturbs a room with;
// it has this one name everywhere, and `icon` is its picture in src/shared/icons.js.
export const TEAM_INFO = Object.freeze({
  // `access` stands before the team's name on the student's plate: guardians are on HUMAN's official
  // terminal, Luddites on one they broke into.
  blue: { name: '인류유산 보존관', short: '보존관', code: 'GUARDIAN', access: 'HUMAN', tool: '통로 봉쇄', icon: 'barricade' },
  red: { name: '러다이트', short: '러다이트', code: 'LUDDITE', access: '비인가 접속', tool: '장비 파괴', icon: 'broken' },
});
export const teamName = team => TEAM_INFO[team]?.name ?? '';
export const teamShort = team => TEAM_INFO[team]?.short ?? '';
