// Numbers the server judges by and the screens explain, in one place so a notice never
// disagrees with the rule. Everything else stays in RULES (server/RoomEngine.js).
export const SABOTAGE_EVERY = 5; // sabotage right at 5, 10, 15 … missions
export const RAID_FIRST = 5; // the first live raid comes early,
export const RAID_EVERY = 10; // then every ten missions: 5, 15, 25 …
export const MAX_TRAP_ERAS = 3; // eras the Guardians may have trapped at the same time
export const BAIT_POINTS = 20;
export const CLEANSE_POINTS = 30;

// Rights earned in total after this many missions, and missions left until the next one.
export const sabotagesEarned = missions => Math.floor(missions / SABOTAGE_EVERY);
export const raidsEarned = missions => (missions < RAID_FIRST ? 0 : 1 + Math.floor((missions - RAID_FIRST) / RAID_EVERY));
export const toNextSabotage = missions => SABOTAGE_EVERY - (missions % SABOTAGE_EVERY);
export const toNextRaid = missions => (missions < RAID_FIRST ? RAID_FIRST - missions : RAID_EVERY - ((missions - RAID_FIRST) % RAID_EVERY));
