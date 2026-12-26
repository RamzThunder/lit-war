import { DEFAULT_SOUND, timeLeft } from '../teacher/room.js';
import { COUNTDOWN_MS, createLeader, leading, sceneOf } from './music.js';
// Turns what happens in the room into music and effects: for what the TV is showing, and for news
// that concerns the whole class. What only one student sees stays silent, and so does everything
// that happened before the TV (re)connected.
const FLIP_GAP_MS = 1500;     // tiles changing hands in quick succession share one phrase
const MAX_JOINS = 3;          // names that arrive together
const QUIZ_COUNTDOWN_MS = 3000;  // the last seconds to answer the class quiz
const TICK_AHEAD_MS = 400;    // the countdown is placed on the audio clock a little early
const ON_BOARD = new Set(['board', 'alert']);

export function createSoundtrack(room, sound, { now = () => performance.now() } = {}) {
  const { view } = room, leader = createLeader();
  let was = null, names = new Set(), joined = 0, contam = new Map(), slide = null, counted = Infinity, flippedAt = -Infinity, effects = null, prepared = null;
  const look = ({ phase, sealed, event, quiz, opening }) => ({ phase, sealed: Boolean(sealed), event: Boolean(event), quiz: quiz?.stage ?? null, ready: Boolean(opening?.ready && opening.total) });
  const scene = () => sceneOf({ lesson: view.lesson, ending: view.ending, results: view.results, slide, raiding: Boolean(view.watching || view.result), left: timeLeft(view) });
  const waiting = () => !['playing', 'paused', 'ended'].includes(view.lesson?.phase);
  const list = () => (view.results && slide ? `show-${view.results.winner ?? 'draw'}` : waiting() ? 'lobby' : leader.side);
  const update = (cue, detail, restart) => sound.music(list(), scene(), { cue, detail, restart });
  const statuses = () => new Map(view.contam.map(item => [item.id, item.status]));
  const online = () => view.roster.filter(student => student.online);

  function lessonCue(is) {
    if (is.phase !== was.phase) return { playing: was.phase === 'paused' ? 'resume' : 'start', paused: 'pause', ended: 'end' }[is.phase];
    if (is.phase === 'opening') return is.ready && !was.ready ? 'ready' : null;
    if (is.phase !== 'playing') return null;
    if (is.sealed) return was.sealed ? null : 'seal';
    if (is.quiz !== was.quiz && is.quiz) return { notice: 'quiz', ask: 'quizAsk', hold: 'quizHold', result: 'quizResult' }[is.quiz];
    return is.event === was.event ? null : is.event ? 'alert' : 'alertEnd';
  }
  const on = {
    welcome() {
      const first = !was;
      was = look(view.lesson); names = new Set(online().map(student => student.name)); contam = statuses(); slide = null; counted = Infinity;
      // A TV that opens during a game starts on the leader's music, unless the scores are hidden;
      // one that only lost its connection goes on with what it was playing.
      if (was.phase !== 'playing' && was.phase !== 'paused') leader.reset();
      else if (first && !was.sealed) leader.reset(leading(view.scores));
      sound.levels(view.sound); effects = (view.sound ?? DEFAULT_SOUND).effects;
      update();
    },
    lesson() {
      const is = look(view.lesson), cue = lessonCue(is);
      if (is.phase !== was.phase || is.quiz !== was.quiz) counted = Infinity;
      if (cue === 'start' || is.phase === 'lobby') leader.reset();
      was = is;
      update(cue, undefined, cue === 'start');
    },
    ending: () => update(),
    results() { slide = null; update(); },
    // One note for every student who comes in, so the class builds a little melody.
    roster() {
      const fresh = online().filter(student => !names.has(student.name));
      for (const student of fresh) names.add(student.name);
      if (scene() === 'lobby') for (let i = 0; i < Math.min(fresh.length, MAX_JOINS); i++) sound.cue('join', { count: joined++ });
    },
    // Baits and cleansings show as 🧪 marks on the scoreboard.
    contam() {
      const before = contam; contam = statuses();
      if (!ON_BOARD.has(scene())) return;
      const fresh = [...contam].filter(([id, status]) => before.get(id) !== status).map(([, status]) => status);
      if (fresh.includes('planted')) sound.cue('bait');
      if (fresh.includes('fixed')) sound.cue('cleanse');
    },
    watch: ({ raid }) => update(raid ? 'raid' : null),
    'watch-shock': ({ shocks }) => sound.cue('shock', { count: shocks, team: view.raids.get(view.watching).attacker.team }),
    'raid-result'({ raid, shocks, cut }) {
      if (!cut) sound.cue(shocks ? 'stolen' : 'escaped', { team: (shocks ? raid.attacker : raid.defender).team });
    },
    sound() {
      sound.levels(view.sound);
      if (view.sound.effects !== effects) { effects = view.sound.effects; sound.cue('check'); }
    },
  };
  // A tick for every number a clock shows from `from` on, placed as that number appears.
  function countDown(left, from, cue) {
    const second = Math.floor(left / 1000), early = left - second * 1000;
    if (second < 1 || second * 1000 > from || second >= counted || early > TICK_AHEAD_MS) return;
    counted = second; sound.cue(cue, { left: second }, early / 1000);
  }
  function tick() {
    if (!view.lesson) return;
    if (leader.update(view.lesson, view.scores, now())) update('lead', { team: leader.side }); else update();
    const next = waiting() ? leader.side : leader.next;  // what may have to start at once
    if (next !== prepared) { prepared = next; if (prepared) sound.prepare(prepared); }
    if (view.quiz?.stage === 'ask') countDown(view.quiz.endsAt - now(), QUIZ_COUNTDOWN_MS, 'quizTick');
    else if (view.lesson.phase === 'playing') countDown(timeLeft(view), COUNTDOWN_MS, 'count');
    sound.tick();
  }
  // Trouble with the sound must never stop the scoreboard.
  const safely = fn => (...args) => { try { return fn(...args); } catch (error) { console.error(error); return null; } };
  return {
    on: safely((type, detail) => on[type]?.(detail)),
    tick: safely(tick),
    // Teams that took an era on the scoreboard, as its tiles flash.
    flips: safely(teams => {
      if (!teams.length || !ON_BOARD.has(scene()) || now() - flippedAt < FLIP_GAP_MS) return;
      flippedAt = now(); sound.cue('flip', { teams });
    }),
    // What the results show (results.js) reports, and asks: the badges drop on the beat.
    show: {
      onSlide: safely(kind => { const first = !slide; slide = kind; update(first && kind === 'winner' ? 'winner' : null, undefined, first); }),
      onShock: safely(detail => sound.cue('shock', detail)),
      onEscape: safely(detail => sound.cue('escaped', detail)),
      onFlip: safely(detail => sound.cue('comeback', detail)),
      onAwards: safely(count => sound.onBeats('award', count)),
    },
  };
}
