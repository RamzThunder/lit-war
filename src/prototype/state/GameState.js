import { createFrequencyRound, isTuned } from '../minigames/frequency.js';
import { ERAS, createWiringRound, recordById, roundRecords, samePeriod, wiringRecords } from '../minigames/wiring.js';
import { createRepairRound, nextRepairId } from '../minigames/repair.js';
import { createMissionRound, MISSION_POOL, REVEAL_MS } from '../minigames/missionTypes.js';
import { EXTRA_TYPES, extraTarget, decadeOf } from '../minigames/extraMissions.js';
import { ENGINE_TOLERANCE, WRONG_PAUSE_MS, missionPoints } from '../../shared/rules.js';
const emptyProgress = () => Object.fromEntries(ERAS.map(era => [era, 0]));
// One student's room: mission rounds, personal progress and the sabotages placed in it.
// Used locally (solo practice) and by the server, which owns the multiplayer copy.
export class GameState {
  #listeners = new Set();
  // `parked`: the unfinished mission waiting at each terminal, by era. `visited`: the eras a mission was finished in.
  #state = { terminalOpen: false, terminal: null, round: null, missions: 0, progress: emptyProgress(), sabotages: [], parked: {}, visited: [] };
  // `open`: the eras that can be entered. A teacher may have closed some (RoomEngine.js).
  constructor(snapshot, random = Math.random, open = () => ERAS) { if (snapshot) this.#state = { ...this.#state, ...structuredClone(snapshot) }; this.random = random; this.open = open; }
  get snapshot() { return structuredClone(this.#state); }
  subscribe(listener) {
    this.#listeners.add(listener); listener(this.snapshot);
    return () => this.#listeners.delete(listener);
  }
  #publish(patch) {
    this.#state = { ...this.#state, ...patch };
    this.#listeners.forEach(listener => listener(this.snapshot));
  }
  activeSabotages(now = Date.now()) { return this.#state.sabotages.filter(s => !s.until || s.until > now); }
  hasSabotage(kind, era, now = Date.now()) { return this.activeSabotages(now).some(s => s.kind === kind && s.era === era); }
  prune(now = Date.now()) {
    const active = this.activeSabotages(now);
    if (active.length !== this.#state.sabotages.length) this.#publish({ sabotages: active });
  }
  addSabotage(sabotage) { this.#publish({ sabotages: [...this.#state.sabotages, sabotage] }); }
  removeSabotage(predicate) { this.#publish({ sabotages: this.#state.sabotages.filter(s => !predicate(s)) }); }
  // `first`: nothing was finished in this era yet, which pays once.
  #deal(era, now, type) { return { ...this.#newRound(era, type, now), ...(this.#state.visited.includes(era) ? {} : { first: true }) }; }
  #newRound(era, type = null, now = Date.now()) {
    if (!type) type = MISSION_POOL[Math.floor(this.random() * MISSION_POOL.length)];
    if (type === 'frequency') return createFrequencyRound(era, this.random);
    if (type === 'wiring') return createWiringRound(era, this.random);
    return createMissionRound(era, type, this.random, now, this.open());
  }
  // The open mission if it can be answered now: this type, unfinished, not resting after a mistake.
  #answerable(now, ...types) {
    const { round, terminalOpen } = this.#state;
    return terminalOpen && round && types.includes(round.type) && !round.complete && !(now < round.pausedUntil) ? round : null;
  }
  // Every mission answer ends in one of these two, so bonus and pause work the same everywhere.
  #right(next) {
    if (!next.complete) { this.#publish({ round: next }); return 'correct'; }
    const { progress, missions, visited } = this.#state, points = missionPoints(next);
    if (next.practice) { this.#publish({ round: { ...next, points } }); return 'complete'; }
    this.#publish({ round: { ...next, points }, missions: missions + 1, visited: visited.includes(next.era) ? visited : [...visited, next.era], progress: { ...progress, [next.era]: progress[next.era] + points } });
    return 'complete';
  }
  // `about`: the work, word or step the rest is used to read about (minigames/review.js puts it into words). In a mission
  // about an order it is the one whose turn it was.
  #wrong(now, about, patch) {
    const { round } = this.#state;
    this.#publish({ round: { ...round, ...patch, about, mistakes: (round.mistakes ?? 0) + 1, pausedUntil: now + WRONG_PAUSE_MS } });
    return 'incorrect';
  }
  openTerminal(era, now = Date.now()) {
    if (this.#state.terminalOpen || !this.open().includes(era) || this.hasSabotage('broken', era, now)) return false;
    const { [era]: waiting, ...parked } = this.#state.parked;
    this.#publish({ terminalOpen: true, terminal: era, parked, round: waiting ? this.#resume(waiting, now) : this.#deal(era, now) });
    return true;
  }
  // A mission chosen from the list (bindPractice.js), or any of them. It leaves no trace: no points, and nothing waits at
  // the terminal.
  practise(type, era, now = Date.now()) {
    if (this.#state.terminalOpen || !ERAS.includes(era) || (type && !MISSION_POOL.includes(type))) return false;
    this.#publish({ terminalOpen: true, terminal: era, round: { ...this.#newRound(era, type, now), practice: type ?? 'any' } });
    return true;
  }
  // The same question with its progress, mistakes and rest time. Memory words are shown once more, and longer if the
  // answer to a mistake still stands in front of them.
  #resume(round, now) { return { ...round, resumed: true, ...(round.type === 'memory' ? { revealUntil: Math.max(now, round.pausedUntil ?? 0) + REVEAL_MS } : {}) }; }
  // The class quiz covered the window: memory words that were showing are shown once more.
  revealAgain(now = Date.now()) {
    const { round } = this.#state;
    if (round?.type !== 'memory' || round.complete) return false;
    this.#publish({ round: { ...round, revealUntil: Math.max(now, round.pausedUntil ?? 0) + REVEAL_MS } });
    return true;
  }
  openRepair(kind, era, now = Date.now(), random = Math.random) {
    if (this.#state.terminalOpen || !this.hasSabotage(kind, era, now)) return false;
    this.#publish({ terminalOpen: true, terminal: null, round: createRepairRound(kind, era, random, this.open()) });
    return true;
  }
  // Leaving keeps the unfinished mission: a raid must not cost the work done, and closing the
  // window after a mistake must not deal an easier question. Returns whether one was kept.
  closeTerminal() {
    const { round, parked } = this.#state;
    const waiting = Boolean(round) && round.type !== 'repair' && !round.complete && !round.practice;
    this.#publish({ terminalOpen: false, terminal: null, round: null, parked: waiting ? { ...parked, [round.era]: round } : parked });
    return waiting;
  }
  nextRound(now = Date.now()) {
    const { terminalOpen, round } = this.#state;
    if (!terminalOpen || !round?.complete || round.type === 'repair') return;
    const { era, practice } = round;
    this.#publish({ round: practice ? { ...this.#newRound(era, practice === 'any' ? null : practice, now), practice } : this.#deal(era, now) });
  }
  chooseGame(type) {
    const { terminalOpen, terminal, round } = this.#state;
    if (!['wiring', 'frequency'].includes(type) || !terminalOpen || !terminal || round?.type === type) return;
    this.#publish({ round: this.#deal(terminal, Date.now(), type) });
  }
  tune(value) {
    const round = this.#state.round;
    if (!this.#state.terminalOpen || round?.type !== 'frequency' || round.complete || !Number.isFinite(value)) return;
    this.#publish({ round: { ...round, value: Math.max(0, Math.min(100, Math.round(value))) } });
  }
  // The button works only while both waves match, so an early press is not a mistake.
  lockFrequency(now = Date.now()) {
    const round = this.#answerable(now, 'frequency');
    if (!round) return 'ignored';
    if (!isTuned(round)) return 'incorrect';
    const stage = round.stage + 1, complete = stage === round.concepts.length;
    return this.#right({ ...round, stage, complete, value: complete ? round.value : 0 });
  }
  connect(authorId, workId, now = Date.now()) {
    const round = this.#answerable(now, 'wiring'), records = roundRecords(round);
    if (!round || !records.some(r => r.id === authorId) || round.matched.includes(authorId)) return 'ignored';
    if (authorId !== workId) return this.#wrong(now, workId);
    const matched = [...round.matched, authorId];
    return this.#right({ ...round, matched, complete: matched.length === records.length });
  }
  recall(word, now = Date.now()) {
    const round = this.#answerable(now, 'memory');
    // A word already in its slot is a double press, not a wrong order.
    if (!round || now < round.revealUntil || !round.options.includes(word) || round.order.slice(0, round.stage).includes(word)) return 'ignored';
    if (word !== round.order[round.stage]) return this.#wrong(now, round.order[round.stage], { stage: 0 });
    const stage = round.stage + 1;
    return this.#right({ ...round, stage, complete: stage === round.order.length });
  }
  shoot(word, now = Date.now()) {
    const round = this.#answerable(now, 'shooter');
    if (!round || !round.targets.includes(word) || round.hit.includes(word)) return 'ignored';
    if (!round.wrong.includes(word)) return this.#wrong(now, word);
    const hit = [...round.hit, word];
    return this.#right({ ...round, hit, complete: hit.length === round.wrong.length });
  }
  verifyIdentity(authorId, workId, swiped, now = Date.now()) {
    const round = this.#answerable(now, 'identity');
    if (!round || !swiped || authorId !== round.order[round.stage]) return 'ignored';
    if (authorId !== workId) return this.#wrong(now, authorId);
    const stage = round.stage + 1;
    return this.#right({ ...round, stage, complete: stage === round.order.length });
  }
  classify(id, era, now = Date.now()) {
    const round = this.#answerable(now, 'filter');
    if (!round || id !== round.order[round.stage] || !['current', 'other'].includes(era)) return 'ignored';
    const isCurrent = wiringRecords[round.era].some(record => record.id === id) || samePeriod(recordById(id).era, round.era);
    if (era !== (isCurrent ? 'current' : 'other')) return this.#wrong(now, id);
    const stage = round.stage + 1;
    return this.#right({ ...round, stage, complete: stage === round.order.length });
  }
  shelve(id, now = Date.now()) {
    const round = this.#answerable(now, 'chronology');
    if (!round || !round.order.includes(id) || round.picked.includes(id)) return 'ignored';
    const remaining = round.order.filter(item => !round.picked.includes(item));
    const expected = [...remaining].sort((a, b) => {
      const left = recordById(a);
      const right = recordById(b);
      return left.year - right.year || left.title.localeCompare(right.title, 'ko');
    })[0];
    if (id !== expected) return this.#wrong(now, expected, { picked: [] });
    const picked = [...round.picked, id];
    return this.#right({ ...round, picked, complete: picked.length === round.order.length });
  }
  // `stage`: the question the student was looking at. A second press that arrives after the
  // next question was dealt must not answer that one unread.
  submitExtra(value, { stage, now = Date.now() } = {}) {
    const round = this.#answerable(now, ...EXTRA_TYPES);
    if (!round || (stage != null && round.stage != null && stage !== round.stage)) return 'ignored';
    const expected = extraTarget(round);
    if (round.type === 'fishing') {
      if (typeof value !== 'string' || !round.pond.includes(value) || round.caught.includes(value)) return 'ignored';
      if (!round.concepts.some(r => r.word === value)) return this.#wrong(now, value);
      const caught = [...round.caught, value];
      return this.#right({ ...round, caught, complete: caught.length === round.concepts.length });
    }
    if (round.type === 'cooking' || round.type === 'puzzle') {
      const pieces = round.type === 'cooking' ? round.order : round.pieces.map(p => p.id);
      if (!pieces.includes(value) || round.picked.includes(value)) return 'ignored';
      if (value !== expected) return this.#wrong(now, round.type === 'cooking' ? expected : round.work, { picked: [] });
      const picked = [...round.picked, value];
      return this.#right({ ...round, picked, complete: picked.length === pieces.length });
    }
    if (round.type === 'engine' && (!Number.isInteger(value) || decadeOf(value) !== decadeOf(expected))) return 'ignored';
    if (round.type === 'upload' && typeof value !== 'string') return 'ignored';
    if (round.type === 'truth' && typeof value !== 'boolean') return 'ignored';
    if (round.type === 'mail' && !ERAS.includes(value)) return 'ignored';
    const correct = round.type === 'mail' ? samePeriod(value, expected)
      : round.type === 'engine' ? Math.abs(value - expected) <= ENGINE_TOLERANCE : value === expected;
    // The dial tells which way to turn, so it needs the year that was judged.
    if (!correct) return this.#wrong(now, round.claims?.[round.stage].id ?? round.order[round.stage], round.type === 'engine' ? { miss: value } : undefined);
    const next = round.stage + 1;
    return this.#right({ ...round, stage: next, complete: next === (round.claims ?? round.order).length });
  }
  pickRepair(id, now = Date.now()) {
    const { round, terminalOpen } = this.#state;
    if (!terminalOpen || round?.type !== 'repair' || round.complete || !round.order.includes(id) || round.picked.includes(id)) return 'ignored';
    if (id !== nextRepairId(round)) { this.#publish({ round: { ...round, picked: [] } }); return 'incorrect'; }
    const picked = [...round.picked, id];
    const complete = picked.length === round.order.length;
    const patch = { round: { ...round, picked, complete } };
    if (complete) patch.sabotages = this.activeSabotages(now).filter(s => !(s.kind === round.kind && s.era === round.era));
    this.#publish(patch);
    return complete ? 'repaired' : 'correct';
  }
}
