// The TV's sound effects as little scores: [instrument, step, beat, gain, pan].
// Steps follow the scale of the music that is playing (music.js) and beats count from the grid
// line the cue lands on, so an effect sounds like part of the song. For `swell` and `crackle`
// the second value is a length in seconds, and a swell ends on its beat.
//
// step    grid the cue waits for, in beats (4 = next bar, 0 = right away)
// pickup  beats needed before that grid line; `swell` is the same in seconds
// now     noise that cannot wait, because it goes with the picture
// duck    [music gain, seconds] while the cue has the floor
export const PAN = { blue: -.55, red: .55 };
// Both phrases rise, since either side is gaining something: neither is the good or the bad one.
const PHRASE = { blue: [2, 4, 6], red: [-2, 0, 2] };
const run = (steps, gap, gain, pan = 0) => steps.map((step, i) => ['pluck', step, i * gap, gain, pan]);
const chord = (steps, gain) => steps.map((step, i) => ['pluck', step, 0, gain, (i / (steps.length - 1) - .5) * .7]);
// The Luddites' notes carry the click of a relay.
const phrase = (team, gap, gain, { steps = PHRASE[team], at = 0 } = {}) => steps.flatMap((step, i) => [['pluck', step, at + i * gap, gain, PAN[team]], ...(team === 'red' ? [['relay', 0, at + i * gap, gain * .6, PAN.red]] : [])]);

export const CUES = {
  // ---- before the game
  // The same for everybody: which side somebody is on is still a secret.
  join: { step: .5, score: ({ count }) => [['pluck', (count % 4) + (count % 2 ? 0 : 4), 0, .22, 0]] },
  ready: { step: 1, score: () => run([0, 2, 4, 5, 6], .5, .26) },
  // ---- the course of the game
  start: { step: 4, swell: 1.2, score: () => [['swell', 1.2, 0, .4, 0], ['boom', -8, 0, .5, 0], ...chord([0, 2, 4, 6], .24)] },
  pause: { step: 0, score: () => [['drum', -6, 0, .34, 0], ['drum', -8, .5, .34, 0]] },
  resume: { step: 4, pickup: 1, score: () => [['relay', 0, -1, .22, 0], ['relay', 0, -.5, .3, 0], ['drum', -8, 0, .42, 0]] },
  lead: { step: 4, swell: 1.2, duck: [.75, .6], score: ({ team }) => [['swell', 1.2, 0, .3, PAN[team]], ['boom', -8, 0, .4, 0], ...phrase(team, .5, .3)] },
  seal: { step: 1, duck: [.5, 1.2], score: () => [['boom', -8, 0, .5, 0], ...run([6, 4, 2, 0], 1, .24)] },
  // The clock itself is the beat here: the music has stopped.
  count: { step: 0, score: ({ left }) => [['relay', 0, 0, .6, 0], ['drum', -6, 0, left > 3 ? .6 : .9, 0], ...(left > 3 ? [] : [['pluck', 4, 0, .36, 0]])] },
  end: { step: 0, score: () => [['boom', -8, 0, .6, 0], ...chord([0, 2, 4], .26)] },
  // ---- on the scoreboard: tiles that changed hands, one short phrase per side
  flip: { step: .5, score: ({ teams }) => teams.flatMap((team, i) => phrase(team, .25, .17, { steps: PHRASE[team].slice(1), at: i })) },
  // ---- the contamination alert
  alert: { step: 1, duck: [.5, 2], score: () => [['boom', -8, 0, .5, 0], ...[0, 1, 2, 3].map(beat => ['drum', -6, beat, .36, 0]), ...run([5, 6, 5, 6, 5, 6, 5, 6], .5, .28)] },
  bait: { step: .5, now: [['crackle', .3, 0, .24, PAN.red]], score: () => [['drum', -6, 0, .3, PAN.red]] },
  cleanse: { step: .5, score: () => run([4, 5, 6, 8], .25, .2, PAN.blue) },
  alertEnd: { step: 1, score: () => [['drum', -8, 0, .32, 0], ...run([6, 4, 2], .5, .24)] },
  // ---- the emergency record check: the notice, the question, its last seconds, the
  // moment nothing can be changed any more (then a breath of near silence) and the answer
  quiz: { step: 1, swell: .8, duck: [.5, 1.4], score: () => [['swell', .8, 0, .34, 0], ['boom', -8, 0, .44, 0], ...run([0, 2, 4, 6], .5, .28)] },
  quizAsk: { step: .5, score: () => [['drum', -6, 0, .34, 0], ...run([4, 6], .5, .28)] },
  quizTick: { step: 0, score: () => [['relay', 0, 0, .4, 0]] },
  quizHold: { step: 0, duck: [.35, .9], score: () => [['relay', 0, 0, .5, 0], ['drum', -8, 0, .42, 0]] },
  quizResult: { step: 1, duck: [.6, 1], score: () => [['boom', -8, 0, .42, 0], ...chord([0, 2, 4, 6], .26)] },
  // ---- a live raid; each hit is one step higher than the last
  raid: { step: 1, pickup: .75, duck: [.55, .9], score: () => [['drum', -6, -.75, .3, -.3], ['drum', -6, -.5, .36, .3], ['drum', -6, -.25, .42, 0], ['boom', -8, 0, .46, 0], ['crackle', .2, 0, .2, 0]] },
  shock: { step: .25, now: [['crackle', .18, 0, .42, 0]], duck: [.6, .35], score: ({ count, team }) => [['drum', -6, 0, .42, 0], ['pluck', 3 + Math.min(count, 5), 0, .3, PAN[team] / 2]] },
  stolen: { step: 1, duck: [.6, 1], score: ({ team }) => [['drum', -8, 0, .44, 0], ...phrase(team, .5, .32)] },
  escaped: { step: .5, duck: [.7, .7], score: ({ team }) => [['shaker', 0, 0, .26, 0], ['shaker', 0, .25, .2, 0], ...phrase(team, .25, .3)] },
  // ---- the results show
  winner: { step: 4, duck: [.6, .8], score: () => [['boom', -8, 0, .55, 0], ...chord([0, 2, 4, 6], .26)] },
  comeback: { step: .25, duck: [.5, 1], score: ({ team }) => [['boom', -8, 0, .5, 0], ...phrase(team, .5, .32)] },
  award: { step: 0, score: ({ index }) => [['pluck', [4, 5, 6, 8, 9, 10][index % 6], 0, .3, (index % 3 - 1) * .5], ['relay', 0, 0, .2, (index % 3 - 1) * .5]] },
  // ---- a sample for the teacher who is setting the volume on the console
  check: { step: .5, score: () => run([4, 6], .5, .26) },
};

// Soft pulses under the music, asked for beat by beat.
export const PULSES = {
  sealed: beat => (beat % 2 ? [] : [['drum', -8, 0, .36, 0], ['drum', -8, .36, .22, 0]]),
  alert: () => [['relay', 0, 0, .13, 0], ['shaker', 0, .5, .08, 0]],
};
