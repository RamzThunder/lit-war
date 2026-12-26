import { ERAS } from '../prototype/map.js';
import { teamTotal } from '../shared/eras.js';
// The TV's music as data and decisions. No Web Audio here, so Node can test it.

// `marks` is the time of every eighth downbeat, measured on each file: the tracks drift a few
// hundredths of a second from a fixed tempo, so a beat is read between two marks.
// `scale` starts on the key note: C D G A in the HUMAN tracks (B flat for A where they are in C
// minor), D G A C in the Luddite ones, so
// step 0 is always the key note and step 2 its fifth, and an effect fits whatever is playing.
export const TRACKS = {
  steps: { url: new URL('../../assets/music/themes/human-sub-progressive-steps.mp3', import.meta.url).href, lufs: -14.6, scale: [60, 62, 67, 69], bars: 57, marks: [.402, 18.057, 35.724, 53.401, 71.084, 88.778, 106.485, 124.149], end: 126.348 },
  lockdown: { url: new URL('../../assets/music/themes/human-battle-perimeter-lockdown.m4a', import.meta.url).href, lufs: -14.7, scale: [60, 62, 67, 70], bars: 94, marks: [.23, 14.516, 28.784, 43.042, 57.298, 71.547, 85.786, 100.009, 114.22, 128.421, 142.616, 156.798], end: 167.427 },
  alert: { url: new URL('../../assets/music/themes/human-battle-intruder-alert.m4a', import.meta.url).href, lufs: -14.8, scale: [60, 62, 67, 70], bars: 97, marks: [.17, 14.306, 28.425, 42.529, 56.613, 70.687, 84.751, 98.811, 112.876, 126.925, 140.972, 155.022, 169.062], end: 170.818 },
  future: { url: new URL('../../assets/music/themes/human-main-future-loop.mp3', import.meta.url).href, lufs: -14.2, scale: [60, 62, 67, 69], bars: 68, marks: [.523, 18.3, 36.079, 53.857, 71.633, 89.411, 107.189, 124.974, 142.784], end: 151.691 },
  stand: { url: new URL('../../assets/music/themes/luddite-sub-final-stand.mp3', import.meta.url).href, lufs: -13.7, scale: [62, 67, 69, 72], bars: 105, marks: [.392, 14.799, 29.189, 43.588, 57.982, 72.378, 86.776, 101.175, 115.575, 129.973, 144.379, 158.786, 173.187, 187.592], end: 189.392 },
  assault: { url: new URL('../../assets/music/themes/luddite-main-square-wave-assault.mp3', import.meta.url).href, lufs: -14.1, scale: [62, 67, 69, 72], bars: 119, marks: [.028, 13.643, 27.246, 40.844, 54.434, 68.015, 81.598, 95.183, 108.768, 122.351, 135.937, 149.518, 163.1, 176.684, 190.267], end: 202.145 },
  noloop: { url: new URL('../../assets/music/themes/real-human-no-loop.m4a', import.meta.url).href, lufs: -12.8, scale: [60, 62, 67, 70], bars: 36, marks: [.37, 13.432, 26.532, 39.638, 52.748], end: 59.302 },
};
const points = ({ marks, bars, end }) => [...marks.map((time, i) => [i * 32, time]), [bars * 4, end]];
const between = (list, value, from, to) => {
  let i = 1; while (i < list.length - 1 && list[i][from] < value) i++;
  const a = list[i - 1], b = list[i];
  return a[to] + (value - a[from]) * (b[to] - a[to]) / (b[from] - a[from]);
};
export const timeAt = (track, beat) => between(points(track), beat, 0, 1);
export const beatAt = (track, time) => between(points(track), time, 1, 0);
export const noteAt = (track, step) => track.scale[((step % 4) + 4) % 4] + 12 * Math.floor(step / 4);

// What plays one after the other: [track, first bar, bar to stop at]. HUMAN's bright advertising
// themes are for the lobby and the winner; in the game its music is cold, and each track
// starts where its quiet intro is over.
export const LISTS = {
  lobby: [['steps', 0]],
  blue: [['lockdown', 8], ['alert', 8]],
  red: [['stand', 0], ['assault', 0]],
  // The results show opens on the winner's main theme where it is at its fullest.
  'show-blue': [['future', 8]],
  'show-red': [['assault', 88]],
  'show-draw': [['noloop', 16, 32]],
};

// Whose music plays: the team ahead on the scoreboard, once it has stayed ahead for a while and
// not too soon after the last change. It never moves while the scores are hidden, because the
// music would give the hidden lead away.
export const LEAD_HOLD_MS = 8000;
export const LEAD_GAP_MS = 30000;
export function createLeader() {
  let side = 'blue', ahead = null, since = 0, changedAt = -Infinity;
  return {
    get side() { return side; },
    // The other side is ahead and may take over soon: time to load its music.
    get next() { return ahead && ahead !== side ? ahead : null; },
    // A game starts on the Guardians' music; a TV that joins midway starts on the leader's.
    reset(leader = null) { side = leader ?? 'blue'; ahead = leader; since = 0; changedAt = -Infinity; },
    update(lesson, scores, now) {
      if (lesson?.phase !== 'playing' || lesson.sealed || !scores) return false;
      const leader = leading(scores);
      if (leader !== ahead) { ahead = leader; since = now; }
      if (!leader || leader === side || now - since < LEAD_HOLD_MS || now - changedAt < LEAD_GAP_MS) return false;
      side = leader; changedAt = now;
      return true;
    },
  };
}
export const leading = scores => {
  const gap = teamTotal(scores, ERAS, 'blue') - teamTotal(scores, ERAS, 'red');
  return gap > 0 ? 'blue' : gap < 0 ? 'red' : null;
};

// How the music sounds in each situation: loudness, and how much of the top end is let through.
// A scene without an entry is silent: pause, films, the opening (each student's device plays its
// own video then) and the last ten seconds, where only the clock is heard.
export const COUNTDOWN_MS = 10000;
export const SCENES = {
  lobby: { level: .5, cutoff: 1800 },
  board: { level: .8, cutoff: 6500 },
  alert: { level: .9, cutoff: 9000 },
  quiz: { level: .55, cutoff: 1500 },  // held back, so the class can read and think
  raid: { level: 1, cutoff: 18000 },
  sealed: { level: .95, cutoff: 750 },
  show: { level: 1.5, cutoff: 18000 },
};
export function sceneOf({ lesson, ending, results, slide, raiding, left }) {
  if (!lesson || ending) return 'silent';
  if (results) return slide && slide !== 'stats' ? 'show' : 'silent';
  switch (lesson.phase) {
    case 'lobby': case 'free': return lesson.prologue?.on ? 'silent' : 'lobby';
    case 'opening': return lesson.opening?.ready && lesson.opening.total ? 'lobby' : 'silent';
    case 'playing':
      if (lesson.sealed) return left <= COUNTDOWN_MS ? 'countdown' : 'sealed';
      return lesson.quiz ? 'quiz' : raiding ? 'raid' : lesson.event ? 'alert' : 'board';
    default: return 'silent';
  }
}
