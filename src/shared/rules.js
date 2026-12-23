// Numbers the server judges by and the screens explain, in one place so a notice never
// disagrees with the rule. Everything else stays in RULES (server/RoomEngine.js).
export const MISSION_POINTS = 10; // one finished mission, for the team in that era
export const FLAWLESS_POINTS = 5; // on top of that when nothing was answered wrongly
export const WRONG_PAUSE_MS = 3000; // a wrong answer rests the buttons, so guessing costs time
export const ENGINE_TOLERANCE = 1; // years the engine dial may be off
export const SABOTAGE_EVERY = 5; // sabotage right at 5, 10, 15 … missions
export const RAID_FIRST = 5; // the first live raid comes early,
export const RAID_EVERY = 10; // then every ten missions: 5, 15, 25 …
export const MAX_TRAP_ERAS = 3; // eras the Guardians may have trapped at the same time
export const BAIT_POINTS = 20;
export const CLEANSE_POINTS = 30;

// What a finished mission pays. A mistake never takes points away, it only costs the bonus.
export const missionPoints = mistakes => MISSION_POINTS + (mistakes ? 0 : FLAWLESS_POINTS);

// Rights earned in total after this many missions, and missions left until the next one.
export const sabotagesEarned = missions => Math.floor(missions / SABOTAGE_EVERY);
export const raidsEarned = missions => (missions < RAID_FIRST ? 0 : 1 + Math.floor((missions - RAID_FIRST) / RAID_EVERY));
export const toNextSabotage = missions => SABOTAGE_EVERY - (missions % SABOTAGE_EVERY);
export const toNextRaid = missions => (missions < RAID_FIRST ? RAID_FIRST - missions : RAID_EVERY - ((missions - RAID_FIRST) % RAID_EVERY));

// The next right to arrive: missions left, and which kinds come with it (5, 15, 25 … give both).
export const nextRights = missions => {
  const left = Math.min(toNextSabotage(missions), toNextRaid(missions));
  return { left, sabotage: toNextSabotage(missions) === left, raid: toNextRaid(missions) === left };
};
// What finishing mission number `missions` gave.
export const rightsAt = missions => ({
  sabotage: missions > 0 && sabotagesEarned(missions) > sabotagesEarned(missions - 1),
  raid: missions > 0 && raidsEarned(missions) > raidsEarned(missions - 1),
});
