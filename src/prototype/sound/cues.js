// What a student hears on the device in front of them: what they do themselves, and what is done to them. Whatever
// happens to the whole class (start, alert, emergency check, end) is left to the classroom TV (src/tv/cues.js), or
// thirty devices would say it at once.
//
// A score is a list of [instrument, its value, seconds, gain, pan]. `level`: how loud the whole is, in dB below a blow.
// The notes are C, D, G and A only: every piece of music on the TV has them.
const RISE = [67, 72, 74, 79, 84, 86, 91, 96];
const run = (notes, from, gap, gain) => notes.map((note, i) => ['bell', note, from + i * gap, gain, 0]);
const horns = (notes, from, gap, gain) => notes.map((note, i) => ['horn', note, from + i * gap, gain, 0]);
export const HOLD = .09;        // s: how long a blow holds before it lets go, as in scenes/strike.js.
const LAND = .25, TITLE = .4;   // s after a cut-in begins: the face is there, the title is stamped on (shared/cutin.css).
const NAME = .96;               // s until a student reads the name of their side.

// What a cut-in is about, on top of the band that flies in.
const CUTS = {
  attack: () => [['crackle', .14, LAND, .8, 0], ...horns([55, 62], TITLE, .1, .34)],
  alarm: () => horns([69, 62, 69, 62], LAND + .06, .13, .5),
  win: () => run([67, 72, 74, 79], TITLE - .04, .07, .42),
  dodge: () => [['whoosh', .16, .16, .6, .4], ...run([79, 84], TITLE, .09, .4)],
  hurt: () => horns([55, 50], TITLE, .13, .42),
  trap: () => [['clank', 940, .17, .5, 0], ['clank', 610, LAND, .7, 0], ['crackle', .2, LAND + .03, .4, 0], ...run([74, 79], TITLE + .04, .08, .36)],
  broken: () => [['clank', 430, LAND, 1, 0], ['glass', .5, LAND + .02, .6, 0]],
  // Dragged in, dropped, and bolted to the floor.
  barricade: () => [['drag', .24, LAND - .22, .9, 0], ['slab', 88, LAND, 1.5, 0], ['slab', 66, TITLE + .06, 1.7, 0], ['clank', 210, TITLE + .06, .4, 0]],
};

export const CUES = {
  // ---- a live raid
  hit: { level: 0, score: ({ hold = HOLD, last }) => [
    ['smack', 0, 0, 2.4, 0], ['thump', 128, 0, .6, 0], ['zap', last ? .34 : .2, .004, .85, 0], ['crackle', .16, 0, 1, 0],
    ['thump', last ? 74 : 86, hold, last ? .8 : .5, 0], ['smack', 0, hold, last ? 1.3 : .7, 0], ['whoosh', .2, Math.max(0, hold - .03), .7, 0], ...(last ? [['clank', 340, hold, .9, 0]] : []),
  ] },
  hurt: { level: 0, score: ({ hold = HOLD, last }) => [
    ['smack', 0, 0, 1.9, 0], ['thump', 104, 0, .75, 0], ['zap', last ? .55 : .4, 0, 1, 0], ['crackle', .3, .02, .9, 0], ['thump', 72, hold, .6, 0], ['smack', 0, hold, .5, 0], ...horns(last ? [50, 48, 43] : [50, 43], hold + .12, .11, .3),
  ] },
  // The points it brought, as they arrive one by one.
  points: { level: -13, score: ({ count }) => Array.from({ length: count }, (_, i) => ['bell', RISE[3 + Math.min(i, 4)], i * .045, .6, 0]) },
  clock: { level: -13, score: ({ left }) => [['tick', left > 1 ? 1050 : 1500, 0, 1, 0]] },
  missed: { level: -11, score: () => [['whoosh', .3, 0, .7, 0], ...horns([55, 50], .08, .12, .3)] },
  // ---- the band with a face
  cut: { level: -4, score: ({ kind, foe }) => [...(kind === 'barricade' ? [['smack', 0, LAND, .4, 0]] : [['whoosh', .3, 0, .6, 0], ['thump', 112, LAND, .5, 0], ['smack', 0, LAND, 1.3, 0], ['clank', 620, TITLE, .3, 0], ['smack', 0, TITLE, .35, 0]]), ...CUTS[kind](), ...(foe && kind !== 'alarm' ? horns([55, 50], TITLE + .1, .13, .34) : [])] },
  // ---- missions. `wait`: until the window is there.
  open: { level: -13, score: ({ wait = 0 }) => [['tick', 1200, 0, .6, 0], ...(wait ? [['whoosh', wait - .04, .04, .5, 0]] : []), ['clank', 640, wait, .5, 0], ['thump', 150, wait, .45, 0]] },
  step: { level: -11, score: ({ index }) => [['tick', 2100, 0, .5, 0], ['bell', RISE[Math.min(index, 7)], 0, .7, 0]] },
  wrong: { level: -7, score: ({ shut }) => [['thump', 150, 0, .9, 0], ['smack', 0, 0, .8, 0], ...horns([50, 49], .02, .11, .5), ...(shut ? [['slab', 96, .03, .9, 0]] : [])] },
  done: { level: -6, score: ({ flawless }) => [['thump', 118, 0, .5, 0], ['smack', 0, 0, .7, 0], ['clank', 640, 0, .45, 0], ...run([67, 72, 74, 79], .05, .075, .6), ...run([67, 74, 79], .36, 0, .3), ...(flawless ? run([84, 86, 91], .44, .06, .26) : [])] },
  // A fuse comes on, a bar slides open.
  fix: { level: -8, score: ({ kind, index }) => [...(kind === 'broken' ? [['clank', 880, 0, .6, 0], ['crackle', .09, .03, .4, 0]] : [['slab', 104, 0, 1.2, 0], ['clank', 260, 0, .3, 0]]), ['bell', RISE[Math.min(index, 7)], .04, .45, 0]] },
  fixed: { level: -5, score: ({ kind }) => [...(kind === 'broken' ? [['clank', 620, 0, 1, 0], ['smack', 0, 0, .7, 0], ['thump', 94, 0, .5, 0], ['whoosh', .34, .04, .5, 0]] : [['slab', 72, 0, 1.5, 0], ['drag', .3, .1, .6, 0]]), ...run([67, 74, 79, 86], .12, .08, .42)] },
  // ---- what it brought
  gain: { level: -12, score: ({ count }) => Array.from({ length: count }, (_, i) => [['tick', 2600, i * .13, .4, 0], ['bell', RISE[4 + Math.min(i, 3)], i * .13, .6, 0]]).flat() },
  right: { level: -7, score: () => [['whoosh', .34, 0, .5, 0], ['thump', 120, .2, .45, 0], ['smack', 0, .2, .7, 0], ...horns([55, 62, 67], .2, .09, .3), ...run([79, 86], .47, .09, .4)] },
  // ---- records that were tampered with
  taint: { level: -7, score: () => [['crackle', .3, 0, .7, 0], ...horns([62, 61, 62, 61], .05, .1, .36)] },
  cleansed: { level: -7, score: () => [['whoosh', .3, 0, .5, 0], ...run([72, 74, 79, 84], .1, .07, .5)] },
  // ---- keys
  press: { level: -20, score: () => [['tick', 1450, 0, 1, 0]] },
  arm: { level: -12, score: () => [['tick', 1700, 0, .5, 0], ...horns([62, 67], 0, .09, .5)] },
  refuse: { level: -15, score: () => [['tick', 340, 0, 1, 0], ['tick', 300, .09, .8, 0]] },
  lock: { level: -12, score: () => [['clank', 760, 0, .6, 0], ['bell', 74, .02, .5, 0]] },
  // ---- somebody speaks: HUMAN over the loudspeaker, the commander over the radio
  voice: { level: -14, score: ({ team }) => (team === 'red' ? [['tick', 900, 0, .6, 0], ['static', .22, .01, .7, 0], ['tick', 700, .24, .5, 0]] : run([79, 72], 0, .16, .7)) },
  // ---- before the match
  enter: { level: -9, score: () => [['whoosh', .5, 0, .6, 0], ['clank', 300, .1, .4, 0], ...run([67, 74, 79], .2, .1, .5)] },
  // The doors go, the side comes in, and its name is slammed on (ui/opening.css, data-told).
  told: { level: -3, score: () => [['whoosh', .5, .22, .5, 0], ['swell', .5, NAME, .5, 0], ['thump', 84, NAME, .7, 0], ['smack', 0, NAME, 1.2, 0], ['clank', 290, NAME, .8, 0], ...run([55, 62, 67, 74], NAME + .02, 0, .3), ...run([79], NAME + .17, 0, .3)] },
};
// `kind` of the cut-in for what the student is shown (shared/cutRules.js). `team`: their own side.
export function cutKind(cut, team) {
  if (cut.face === 'attack') return cut.team === team ? 'attack' : 'alarm';
  if (cut.face === 'sabotage') return cut.team === 'red' ? 'broken' : 'barricade';
  return cut.face === 'hit' ? 'hurt' : cut.face;
}
// Worth having ready before they are needed: made while nothing else goes on.
export const READY = [
  ['press'], ...[0, 1, 2, 3].map(index => ['step', { index }]), ['wrong', {}], ['done', { flawless: true }], ['done', { flawless: false }], ['open', { wait: .5 }],
  ...['attack', 'alarm', 'win', 'dodge', 'hurt', 'trap'].map(kind => ['cut', { kind, foe: kind === 'alarm' }]), ...['broken', 'barricade'].flatMap(kind => [['cut', { kind, foe: true }], ['cut', { kind, foe: false }]]),
  ...[false, true].flatMap(last => ['hit', 'hurt'].map(name => [name, { hold: HOLD * (last ? 1.7 : 1), last }])), ['points', { count: 5 }], ['gain', { count: 1 }], ['gain', { count: 2 }], ['right'], ['clock', { left: 3 }], ['clock', { left: 1 }], ['arm'], ['refuse'],
];
