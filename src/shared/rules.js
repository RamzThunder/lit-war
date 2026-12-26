// Numbers the server judges by and the screens explain, in one place so a notice never
// disagrees with the rule. Everything else stays in RULES (server/RoomEngine.js).
export const MAX_PLAYERS = 35; // students in one room
export const MISSION_POINTS = 10; // one finished mission, for the team in that era
export const FLAWLESS_POINTS = 5; // on top of that when nothing was answered wrongly
export const FIRST_VISIT_POINTS = 5; // once for each student in each era, so that everyone goes round all of them
export const WRONG_PAUSE_MS = 4000; // a wrong answer rests the buttons while the right one is read, so guessing costs time
export const ENGINE_TOLERANCE = 1; // years the engine dial may be off
export const SABOTAGE_EVERY = 5; // sabotage right at 5, 10, 15 … missions
export const RAID_FIRST = 5; // the first live raid comes early,
export const RAID_EVERY = 10; // then every ten missions: 5, 15, 25 …
export const MIN_OPEN_ERAS = 4; // eras a teacher has to leave open: repairing a terminal takes works of four
export const MAX_TRAP_ERAS = 3; // eras the Guardians may have trapped at the same time
export const BAIT_POINTS = 20;
export const CLEANSE_POINTS = 30;
export const SEAL_MS = 30000; // students and the TV stop seeing the score this long before the end
// Emergency record check: the whole class answers one question at the same time.
export const QUIZ_NOTICE_MS = 5000;
export const QUIZ_ASK_MS = 7000;
export const QUIZ_HOLD_MS = 1000; // answers are in, the right one is not shown yet
export const QUIZ_RESULT_MS = 8000;
export const QUIZ_MS = QUIZ_NOTICE_MS + QUIZ_ASK_MS + QUIZ_HOLD_MS + QUIZ_RESULT_MS;
export const QUIZ_ERAS = 3; // eras it is about
export const QUIZ_POINTS = 100; // for a team in each of them when everyone is right; 80% right pays 80
export const QUIZ_AT = [.75, .25]; // it starts by itself with this much of the lesson left
// The same in milliseconds. One that could not finish before the scores are hidden is left out.
export const quizFits = left => left >= QUIZ_MS + SEAL_MS;
export const quizMarks = durationMs => QUIZ_AT.map(part => Math.round(durationMs * part)).filter(quizFits);

// What a finished mission pays. A mistake never takes points away, it only costs the bonus.
export const missionPoints = ({ mistakes, first }) => MISSION_POINTS + (mistakes ? 0 : FLAWLESS_POINTS) + (first ? FIRST_VISIT_POINTS : 0);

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
