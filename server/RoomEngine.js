import { GameState } from '../src/prototype/state/GameState.js';
import { map, ERAS, clearWay, validPosition, terminalFor, doorFor, isNearTerminal, isNearDoor } from '../src/prototype/map.js';
import { wiringRecords, samePeriod, shuffle } from '../src/prototype/minigames/wiring.js';
import { eraOwner, heldCount, teamTotal } from '../src/shared/eras.js';
import { checkNames, findName, twinsOf } from '../src/shared/names.js';
import { MAX_PLAYERS, BAIT_POINTS, CLEANSE_POINTS, MAX_TRAP_ERAS, MIN_OPEN_ERAS, QUIZ_ASK_MS, QUIZ_HOLD_MS, QUIZ_NOTICE_MS, QUIZ_RESULT_MS, RAID_EVERY, RAID_FIRST, SABOTAGE_EVERY, SEAL_MS, quizFits, quizMarks, raidsEarned, sabotagesEarned } from '../src/shared/rules.js';
import { judge, pickEras } from './quiz.js';
import { buildResults, newStats, personalResult } from './results.js';
import { clipTrack, newTrack, recordMove, recordShock } from './replay.js';
export { validPosition };
export { MAX_PLAYERS };
export const TEAMS = ['blue', 'red'];
export const RULES = Object.freeze({
  sabotageEvery: SABOTAGE_EVERY, raidFirst: RAID_FIRST, raidEvery: RAID_EVERY,
  raidMs: 15000, shockRange: 40, shockCooldown: 1000, stunMs: 500, recoveryMs: 1400, invulnMs: 2000, maxShocks: 5, steal: 5,
  barricadeMs: 120000, maxBarricades: 3, maxBroken: 1,
  trapSteal: 10, maxTrapEras: MAX_TRAP_ERAS,
  // Contamination alert: a 1-minute event. Luddites may plant one bait per mission,
  // Guardians cleanse it; both get one try. Cleansing pays more because it needs the true value.
  eventMs: 60000, eventAutoBefore: 600000, baitPoints: BAIT_POINTS, cleansePoints: CLEANSE_POINTS, maxContam: 3,
  // Students and the TV stop seeing the score this long before the end; only the teacher sees it.
  sealScoresMs: SEAL_MS,
});
const emptyScores = () => Object.fromEntries(ERAS.map(era => [era, { blue: 0, red: 0 }]));
// What a student keeps between connections: mission count, sabotages in the room, unfinished missions, eras been to.
const newGame = () => ({ missions: 0, sabotages: [], parked: {}, visited: [] });
const newProfile = (name, team) => ({ name, team, sabotageRights: 0, raidRights: 0, trap: null, stats: newStats(), game: newGame() });
const BLOCKING = new Set(['barricade', 'broken']);
const recordOf = (era, id) => wiringRecords[era].find(r => r.id === id);
// Lesson flow. `free` = no teacher has claimed the room yet, so students play right away.
// Once a teacher connects the room waits in `lobby` until the teacher starts the timer.
// `opening` = students watch their team's opening video; the timer does not run and the
// teacher can start once every connected student has finished it.
// The film for everybody (`prologue`) belongs to the lobby: only the classroom TV plays it. Of a class list the
// students there are told no more than its length (`seats`).
export const PHASES = ['free', 'lobby', 'opening', 'playing', 'paused', 'ended'];
// World units: how far a student gets in a second at most (they walk 130), and how much of it a late message may make up for.
const WALK = 150, SPARE = 45;
const ACTIVE = new Set(['free', 'playing']);
const UNSEALED = Object.freeze({ sealed: false, sealedScores: null, ending: null, results: null, awardTokens: null });
// The emergency record check. `quiz`: the one going on. `quizDue`: one that waits for raids or the
// alert to finish. `quizMarks`: time left at which the next ones start by themselves.
const noQuiz = () => ({ quiz: null, quizDue: false, quizMarks: [], quizAsked: [] });
const QUIZ_STAGE_MS = { notice: QUIZ_NOTICE_MS, ask: QUIZ_ASK_MS, hold: QUIZ_HOLD_MS, result: QUIZ_RESULT_MS };
const ANSWERING = new Set(['ask', 'hold']); // students cannot pick in `hold`, but an answer sent at the last moment still arrives
// The teacher's settings stay with the room; `eras` null asks about every era. `names` is the class list: with one,
// only its names get in. It goes to teachers alone, never to students. `closed`: eras this class does not play. Nobody
// gets into them and nothing of theirs is shown or asked, so they stay without points and count for no team.
const newLesson = () => ({ phase: 'free', endsAt: null, remainMs: null, durationMs: null, keyHash: null, event: null, eventFired: false, opening: null, prologue: null, highlight: null, replay: null, takes: {}, flow: null, playedMs: null, sound: null, quizSet: { auto: true, eras: null }, names: null, closed: [], ...noQuiz(), ...UNSEALED });
const FLOW_STEP_S = 5;  // the graph takes a new point this often at most
// The team holding more eras wins; an equal count (including 0:0) is the draw ending.
export const endingFilm = scores => {
  const blue = heldCount(scores, ERAS, 'blue'), red = heldCount(scores, ERAS, 'red');
  return blue > red ? 'guardian' : red > blue ? 'luddite' : 'draw';
};
const PHASE_BLOCKED = { lobby: '게임 시작 전', opening: '영상·튜토리얼 종료 후 게임 시작', paused: '게임 일시 정지', ended: '게임 종료' };
// Room authority. Students roam their own copy of the map without sending positions; the
// server judges missions, awards team points and attack rights, and relays movement only
// between the two players of a live raid. command() returns messages as { to, data } where
// `to` is a session id or '*' for everyone.
export class RoomEngine {
  // `deal` draws the quiz questions (dealQuestion.js). A room whose lessons never start can do without.
  constructor({ scores, profiles, raids, lesson, deal } = {}, random = Math.random) {
    this.deal = deal;
    this.scores = scores ?? emptyScores();
    this.lesson = { ...newLesson(), ...lesson }; this.lessonDirty = false;
    this.teachers = new Map(); this.feedLog = []; this.contamLog = [];
    this.profiles = new Map(profiles ?? []);
    this.sessions = new Map(); this.raids = new Map((raids ?? []).map(raid => [raid.id, raid]));
    this.raidTracks = new Map();
    this.random = random; this.dirty = new Set(); this.gone = new Set(); this.scoresDirty = false; this.raidsDirty = false;
  }
  get openEras() { const { closed } = this.lesson; return closed.length ? ERAS.filter(era => !closed.includes(era)) : ERAS; }
  #game(saved) { return new GameState(saved, this.random, () => this.openEras); }
  // ---- sessions ------------------------------------------------------------------------
  pickTeam() {
    const count = list => TEAMS.map(team => list.filter(t => t === team).length);
    const live = count([...this.sessions.values()].map(s => s.profile.team));
    if (live[0] !== live[1]) return live[0] < live[1] ? 'blue' : 'red';
    const all = count([...this.profiles.values()].map(p => p.team));
    return all[0] <= all[1] ? 'blue' : 'red';
  }
  // Students enter only rooms a teacher has opened; the classroom TV shows the code and QR.
  get open() { return Boolean(this.lesson.keyHash); }
  assertOpen() { if (!this.open) throw new Error('아직 열리지 않은 방 · 코드 확인'); }
  join(id, name, token, now = Date.now()) {
    if (this.sessions.size >= MAX_PLAYERS) throw new Error(`정원 초과 · 최대 ${MAX_PLAYERS}명`);
    const { names } = this.lesson, device = token;
    if (names) name = this.#listed(name);
    if ([...this.sessions.values()].some(s => s.name === name && s.device !== device)) throw new Error(names ? '이미 접속 중인 이름 · 선생님께 확인' : '이미 쓰는 이름 · 다른 이름 입력');
    // On a class list the name says who it is: the record follows the student to another device.
    if (names && this.profiles.get(token)?.name !== name) token = [...this.profiles].find(([, p]) => p.name === name)?.[0] ?? token;
    let profile = this.profiles.get(token);
    if (!profile) { profile = newProfile(name, this.pickTeam()); this.profiles.set(token, profile); }
    profile.name = name; this.dirty.add(token);
    return this.#attach({ id, name, token, device, profile, game: this.#game(profile.game) }, now);
  }
  #listed(name) {
    const { names } = this.lesson, listed = findName(names, name), twins = listed ? [] : twinsOf(names, name);
    if (!listed) throw new Error(twins.length > 1 ? `같은 이름 있음 · ${twins.join(' / ')}` : '명단에 없는 이름 · 본인 이름 입력');
    return listed;
  }
  // Whoever is inside under a name that is not on the new list has to leave. The record of a game that has begun stays.
  #setNames(names, now) {
    this.lesson.names = names.length ? names : null; this.lessonDirty = true;
    const out = [], taken = new Set(), begun = ['playing', 'paused', 'ended'].includes(this.lesson.phase);
    if (names.length) for (const [token, p] of [...this.profiles].sort(([a], [b]) => Boolean(this.#liveSession(b)) - Boolean(this.#liveSession(a)))) {
      const live = this.#liveSession(token), name = findName(names, p.name);
      if (name && !taken.has(name)) {
        taken.add(name);
        if (p.name !== name) { p.name = name; this.dirty.add(token); if (live) live.name = name; }
        continue;
      }
      if (live) out.push({ to: live.id, data: { type: 'error', fatal: true, message: '명단에 없는 이름 · 본인 이름 입력' }, close: 4004 });
      if (!begun) this.#forget(token);
    }
    return [...out, ...(this.lesson.phase === 'lobby' ? [this.#lessonMessage(now)] : []), ...this.#toTeachers({ type: 'names', names: this.lesson.names }), ...this.#feed(names.length ? `📋 명렬 저장 · ${names.length}명` : '📋 명렬 해제 · 자유 입장', 'info', now), ...this.teacherUpdate()];
  }
  #forget(token) { this.profiles.delete(token); this.dirty.delete(token); this.gone.add(token); }
  #attach(session, now, player = null) {
    // Live raids are stored, so a session woken from hibernation rejoins its raid.
    const raid = [...this.raids.values()].find(r => r.attacker === session.id || r.defender === session.id);
    session.device ??= session.token;
    Object.assign(session, { away: null, player: raid ? player : null, raid: raid?.id ?? null, pending: null, lastMove: now, lastSeen: now, rateAt: now, rateCount: 0 });
    this.sessions.set(session.id, session); return session;
  }
  // ---- teacher -------------------------------------------------------------------------
  // The first teacher sets the room password (hashed by the worker); later teachers must match.
  // `fresh` asks for a room nobody has used: number codes are short, so one can come up twice.
  joinTeacher(id, keyHash, now = Date.now(), { fresh = false } = {}) {
    if (fresh && this.open) throw Object.assign(new Error('이미 사용한 방 코드 · 새 코드 필요'), { taken: true });
    if (this.lesson.keyHash && this.lesson.keyHash !== keyHash) throw new Error('교사 비밀번호 불일치');
    if (!this.lesson.keyHash) {
      this.lesson.keyHash = keyHash;
      if (this.lesson.phase === 'free') this.lesson.phase = 'lobby';
      this.lessonDirty = true;
    }
    this.teachers.set(id, { id, lastSeen: now });
    return this.teacherWelcome(now);
  }
  isTeacher(id) { return this.teachers.has(id); }
  lessonView(now = Date.now()) {
    const { phase, endsAt, remainMs, durationMs, event, sealed, closed, prologue, names } = this.lesson;
    const quiz = this.#quizView(now);
    return { phase, ...(sealed ? { sealed: true } : {}), ...(closed.length ? { closed } : {}), ...(quiz ? { quiz } : {}), ...(prologue ? { prologue } : {}), ...(names && phase === 'lobby' ? { seats: names.length } : {}), durationMs, left: phase === 'playing' ? Math.max(0, endsAt - now) : phase === 'paused' ? remainMs : null, event: event ? { left: Math.max(0, event.endsAt - now) } : null, opening: phase === 'opening' ? this.openingProgress() : null };
  }
  // Opening progress counts only students connected right now; finished ones are kept by token
  // so a reload does not make them watch again.
  openingProgress() {
    const done = new Set(this.lesson.opening?.done ?? []);
    const online = [...this.sessions.values()];
    const finished = online.filter(s => done.has(s.token)).length;
    // `id` changes on every replay so clients know to watch again.
    return { id: this.lesson.opening?.at ?? 0, done: finished, total: online.length, ready: finished === online.length };
  }
  // What the teacher sees per student during the opening: done, or the last status the
  // student reported (loading %, waiting for a click, playing, error).
  #openingStatus(token, s) {
    if (this.lesson.phase !== 'opening' || !s) return null;
    if (this.openingWatched(token)) return { status: 'done' };
    return s.opening ?? { status: 'waiting' };
  }
  openingWatched(token) { return Boolean(this.lesson.opening?.done.includes(token)); }
  // Joins and leaves change the opening head count; the worker calls this after a join.
  openingUpdate(now = Date.now()) { return this.lesson.phase === 'opening' ? [this.#lessonMessage(now)] : []; }
  get active() { return ACTIVE.has(this.lesson.phase); }
  roster(now = Date.now()) {
    const live = new Map([...this.sessions.values()].map(s => [s.token, s]));
    return [...this.profiles.entries()].map(([token, p]) => {
      const s = live.get(token);
      return { name: p.name, team: p.team, missions: s ? s.game.snapshot.missions : p.game.missions, sabotageRights: p.sabotageRights, raidRights: p.raidRights, online: Boolean(s), raiding: Boolean(s?.raid), opening: this.#openingStatus(token, s), away: Boolean(s?.away), awayReason: s?.away ? s.awayReason : null, awayFor: s?.away ? now - s.away : null, awayCount: p.awayCount ?? 0 };
    });
  }
  teacherWelcome(now = Date.now()) {
    return { type: 'teacher-welcome', lesson: this.lessonView(now), sound: this.lesson.sound ?? null, names: this.lesson.names, quizPlan: this.quizPlan(), quizCount: this.#quizCount(), scores: this.scores, ending: this.lesson.ending ?? null, results: this.#teacherResults(), roster: this.roster(), feed: this.feedLog, contam: this.contamLog, raids: [...this.raids.keys()].map(id => this.watchView(id, now)).filter(Boolean) };
  }
  // Spectator snapshot of a live raid for teachers: both players, the defender's room
  // sabotages (the map the raid happens in), timer and shocks.
  watchView(raidId, now = Date.now()) {
    const raid = this.raids.get(raidId);
    const attacker = raid && this.sessions.get(raid.attacker), defender = raid && this.sessions.get(raid.defender);
    if (!attacker || !defender) return null;
    const actor = s => ({ name: s.name, team: s.profile.team, player: s.player });
    return { id: raid.id, attacker: actor(attacker), defender: actor(defender), left: Math.max(0, raid.endsAt - now), shocks: raid.shocks, maxShocks: RULES.maxShocks, stolen: raid.stolen, room: this.#roomOf(defender, now) };
  }
  // A room as it is drawn on the TV: its sabotages, and the eras nobody gets into.
  #roomOf(s, now) { return [...this.view(s.game.activeSabotages(now), now), ...this.lesson.closed.map(era => ({ kind: 'closed', era }))]; }
  #toTeachers(data) { return [...this.teachers.keys()].map(to => ({ to, data })); }
  teacherUpdate() { return [...this.#toTeachers({ type: 'roster', roster: this.roster() }), ...this.#quizCountOut()]; }
  #feed(text, tone = 'info', now = Date.now()) {
    const item = { at: now, text, tone };
    this.feedLog = [...this.feedLog.slice(-29), item];
    return this.#toTeachers({ type: 'feed', item });
  }
  #lessonMessage(now) { return { to: '*', data: { type: 'lesson', lesson: this.lessonView(now) } }; }
  // While sealed, live scores go to teacher sockets only.
  #scoresOut() {
    const data = { type: 'scores', scores: this.scores };
    return this.lesson.sealed ? this.#toTeachers(data) : [{ to: '*', data }];
  }
  // ---- end-of-game records -----------------------------------------------------------------
  #stat(token, key, amount = 1) {
    const profile = this.profiles.get(token); if (!profile) return;
    profile.stats = { ...newStats(), ...profile.stats };
    profile.stats[key] += amount; this.dirty.add(token);
  }
  // Keeps the single most dramatic play; a later play wins an equal weight. `who` did it, to `other` if there was one.
  #moment(weight, kind, who, line, other) {
    if (this.lesson.highlight && this.lesson.highlight.weight > weight) return;
    this.lesson.highlight = { weight, kind, name: who.name, team: who.team, line, ...(other ? { other: other.name } : {}) }; this.lessonDirty = true;
  }
  // Milliseconds of play so far. Pauses do not count.
  #played(now) {
    const { durationMs, endsAt, remainMs } = this.lesson;
    return Math.min(durationMs, durationMs - (endsAt == null ? remainMs ?? 0 : endsAt - now));
  }
  // The last mission that took each era. #trace drops the ones the other team took back.
  #noteTake(s, era, before, now) {
    const { team } = s.profile;
    if (this.lesson.phase !== 'playing' || before === team || eraOwner(this.scores[era]) !== team) return;
    this.lesson.takes[era] = { name: s.name, team, from: before, at: this.#played(now) }; this.lessonDirty = true;
  }
  // The winning blow: the winners' last mission that took an era they then kept to the end. In a
  // draw it can be either team's.
  #winningBlow() {
    const winner = { guardian: 'blue', luddite: 'red' }[endingFilm(this.scores)];
    const [last] = Object.entries(this.lesson.takes)
      .filter(([era, take]) => eraOwner(this.scores[era]) === take.team && (!winner || take.team === winner))
      .sort(([, a], [, b]) => b.at - a.at);
    if (!last) return null;
    const [era, { name, team, from, at }] = last;
    return { name, team, era, from, at: Math.round(at / 1000), left: Math.max(1, Math.ceil((this.lesson.playedMs - at) / 1000)) };
  }
  // How the lesson went, for the graph on the last screen: [second, blue total, red total], and
  // when the quiz, the alert and the hidden scores were on. Sampled, so a long lesson stays small.
  #trace(now, over = false) {
    const { flow, takes, phase, durationMs, quiz, event, sealed } = this.lesson;
    for (const [era, take] of Object.entries(takes)) if (eraOwner(this.scores[era]) !== take.team) { delete takes[era]; this.lessonDirty = true; }
    if (!flow || (phase !== 'playing' && !over)) return;
    const second = Math.round(this.#played(now) / 1000), mark = flow.marks.at(-1), open = mark?.[2] == null ? mark : null;
    const kind = over ? null : quiz ? 'quiz' : event ? 'alert' : sealed ? 'sealed' : null;
    if ((open?.[0] ?? null) !== kind) {
      if (open) open[2] = second;
      if (kind) flow.marks.push([kind, second, null]);
      this.lessonDirty = true;
    }
    const [at, ...before] = flow.points.at(-1), totals = TEAMS.map(team => teamTotal(this.scores, ERAS, team));
    if (!over && (second - at < Math.max(FLOW_STEP_S, durationMs / 240000) || totals.every((total, i) => total === before[i]))) return;
    flow.points.push([second, ...totals]); this.lessonDirty = true;
  }
  // The replay and the graph are only drawn on the TV, so they stay off student sockets.
  #teacherResults() {
    const { results, replay, flow, playedMs } = this.lesson;
    if (!results) return null;
    const { weight, ...clip } = replay ?? {};
    return { ...results, ...(replay ? { replay: clip } : {}), ...(flow ? { flow: { ...flow, played: Math.round(playedMs / 1000) } } : {}) };
  }
  #keepReplay(raidId, endedAt, weight) {
    const track = this.raidTracks.get(raidId);
    this.raidTracks.delete(raidId);
    if (!track || weight == null || (this.lesson.replay && this.lesson.replay.weight > weight)) return;
    this.lesson.replay = clipTrack(track, endedAt, weight); this.lessonDirty = true;
  }
  #reveal(now) {
    const { results, awardTokens } = buildResults({ scores: this.scores, eras: ERAS, closed: this.lesson.closed, profiles: this.profiles, highlight: this.lesson.highlight, blow: this.#winningBlow(), film: this.lesson.ending?.film ?? endingFilm(this.scores), at: now });
    Object.assign(this.lesson, UNSEALED, { results, awardTokens }); this.lessonDirty = true;
    const personal = [...this.sessions].map(([to, s]) => ({ to, data: { type: 'results', results, mine: personalResult(results, awardTokens, s.profile, s.token) } }));
    return [this.#lessonMessage(now), ...this.#scoresOut(), ...this.#endingOut(), ...this.#toTeachers({ type: 'results', results: this.#teacherResults() }), ...personal, ...this.#feed('📊 최종 결과 공개', 'lesson', now)];
  }
  #endingOut() { return this.#toTeachers({ type: 'ending', ending: this.lesson.ending ?? null }); }
  #sealScores() {
    if (this.lesson.sealed) return false;
    Object.assign(this.lesson, { sealed: true, sealedScores: structuredClone(this.scores) });
    this.lessonDirty = true;
    return true;
  }
  // Pausing/ending closes every terminal and stops live raids so nobody keeps scoring.
  #halt(now, reason) {
    const out = this.lesson.event ? this.#endEvent(now) : [];
    for (const raid of [...this.raids.values()]) out.push(...this.#endRaid(raid.id, now, reason));
    for (const [id, s] of this.sessions) {
      s.pending = null; s.bait = null;
      if (this.#closeTerminal(s)) out.push(this.stateMessage(id, now));
    }
    return out;
  }
  #setPhase(phase, now, patch = {}) {
    if (phase === 'ended') { this.#sealScores(); this.#trace(now, true); patch.playedMs = this.#played(now); }
    // Only a pause keeps a quiz: it goes on where it stopped.
    Object.assign(this.lesson, { phase, prologue: null }, phase === 'playing' || phase === 'paused' ? {} : noQuiz(), patch); this.lessonDirty = true;
    // Away warnings only matter while students should be watching or playing.
    if (phase === 'lobby' || phase === 'ended') for (const s of this.sessions.values()) s.away = null;
    const label = { opening: '🎬 진영별 영상 재생', playing: '▶ 게임 시작', paused: '⏸ 일시 정지', ended: '■ 게임 종료', lobby: '↺ 대기 상태' }[phase];
    return [this.#lessonMessage(now), ...this.#quizPlanOut(), ...this.#feed(label, 'lesson', now)];
  }
  #reset(now) {
    const out = this.#halt(now, '게임 초기화');
    Object.assign(this.lesson, UNSEALED, { highlight: null, replay: null, takes: {}, flow: null, playedMs: null });
    this.raidTracks.clear();
    this.scores = emptyScores(); this.scoresDirty = true;
    // A room with a class list is used lesson after lesson: whoever is not here is given a side anew next time.
    if (this.lesson.names) for (const token of [...this.profiles.keys()]) if (!this.#liveSession(token)) this.#forget(token);
    for (const [token, p] of this.profiles) { Object.assign(p, { sabotageRights: 0, raidRights: 0, trap: null, awayCount: 0, stats: newStats(), game: newGame() }); this.dirty.add(token); }
    for (const s of this.sessions.values()) s.away = null;
    this.contamLog = []; out.push(...this.#toTeachers({ type: 'contam-log', log: this.contamLog }));
    for (const [id, s] of this.sessions) { s.game = this.#game(s.profile.game); out.push(this.stateMessage(id, now)); }
    this.feedLog = [];
    out.push(...this.#scoresOut(), ...this.#endingOut(), ...this.#toTeachers({ type: 'results', results: null }));
    for (const id of this.sessions.keys()) out.push({ to: id, data: { type: 'me', me: this.me(id) } });
    return [...out, ...this.#setPhase('lobby', now, { endsAt: null, remainMs: null, opening: null }), ...this.teacherUpdate()];
  }
  #teacherCommand(id, message, now) {
    const t = this.teachers.get(id); t.lastSeen = now;
    const error = text => [{ to: id, data: { type: 'error', message: text } }];
    const { phase } = this.lesson;
    switch (message.type) {
      case 'ping': return [{ to: id, data: { type: 'pong' } }];
      case 'event':
        if (phase !== 'playing') return error('게임 진행 중에만 발동 가능');
        if (this.lesson.event) return error('이미 오염 경보 진행 중');
        if (this.lesson.quiz || this.lesson.quizDue) return error('긴급 기록 검증 종료 후 발동 가능');
        return this.#startEvent(now);
      // The film for everybody, on the classroom TV. Students whose own films were started too early are called back.
      case 'prologue': {
        if (phase !== 'lobby' && phase !== 'opening') return error('공통 오프닝은 게임 시작 전에만 재생 가능');
        for (const s of this.sessions.values()) s.opening = s.away = null;
        Object.assign(this.lesson, { phase: 'lobby', opening: null, prologue: { at: now, on: true, playing: false } }); this.lessonDirty = true;
        return [this.#lessonMessage(now), ...this.#feed('🎬 공통 오프닝 재생 · TV', 'lesson', now), ...this.teacherUpdate()];
      }
      // From the TV: its picture runs, so the console knows that somebody shows the film.
      case 'prologue-playing': {
        const { prologue } = this.lesson;
        if (!prologue?.on || prologue.playing || message.at !== prologue.at) return [];
        this.lesson.prologue = { ...prologue, playing: true }; this.lessonDirty = true;
        return this.#toTeachers({ type: 'lesson', lesson: this.lessonView(now) });
      }
      // The TV passes the film it finished; the console skips whatever is on.
      case 'prologue-end': {
        const { prologue } = this.lesson;
        if (!prologue?.on || (message.at != null && message.at !== prologue.at)) return [];
        this.lesson.prologue = { at: prologue.at, on: false }; this.lessonDirty = true;
        return [this.#lessonMessage(now)];
      }
      case 'opening':
        if (phase === 'playing' || phase === 'paused') return error('게임 중에는 오프닝 재생 불가');
        for (const s of this.sessions.values()) s.opening = null;
        return [...this.#setPhase('opening', now, { endsAt: null, remainMs: null, opening: { done: [], at: now }, ...UNSEALED }), ...this.#scoresOut(), ...this.#endingOut(), ...this.#toTeachers({ type: 'results', results: null }), ...this.teacherUpdate()];
      case 'start': {
        if (phase === 'playing' || phase === 'paused') return error('이미 진행 중');
        if (phase === 'opening' && !this.openingProgress().ready && !message.force) {
          const { done, total } = this.openingProgress();
          return error(`영상·튜토리얼 진행 중인 학생 있음 (${done}/${total}명 완료)`);
        }
        const minutes = Math.round(Number(message.minutes));
        if (!Number.isFinite(minutes) || minutes < 1 || minutes > 90) return error('수업 시간은 1~90분');
        const durationMs = minutes * 60000;
        return [...this.#setPhase('playing', now, { durationMs, endsAt: now + durationMs, remainMs: null, event: null, eventFired: false, opening: null, ...noQuiz(), quizMarks: quizMarks(durationMs), takes: {}, flow: { points: [[0, ...TEAMS.map(team => teamTotal(this.scores, ERAS, team))]], marks: [] }, playedMs: null, ...UNSEALED }), ...(this.lesson.closed.length ? this.#feed(`🔒 ${this.lesson.closed.join(' · ')}년대 폐쇄`, 'lesson', now) : []), ...this.#scoresOut(), ...this.#endingOut(), ...this.#toTeachers({ type: 'results', results: null })];
      }
      case 'pause':
        if (phase !== 'playing') return error('게임 진행 중에만 일시 정지 가능');
        if (this.lesson.quiz) Object.assign(this.lesson.quiz, { left: Math.max(0, this.lesson.quiz.endsAt - now), endsAt: null });
        return [...this.#halt(now, '게임 일시정지'), ...this.#setPhase('paused', now, { remainMs: Math.max(0, this.lesson.endsAt - now), endsAt: null })];
      case 'resume':
        if (phase !== 'paused') return error('일시 정지 상태 아님');
        if (this.lesson.quiz) Object.assign(this.lesson.quiz, { endsAt: now + this.lesson.quiz.left, left: null });
        return this.#setPhase('playing', now, { endsAt: now + this.lesson.remainMs, remainMs: null });
      case 'end':
        if (phase !== 'playing' && phase !== 'paused') return error('진행 중인 게임 없음');
        return [...this.#halt(now, '게임 종료'), ...this.#setPhase('ended', now, { endsAt: null, remainMs: null })];
      case 'ending': {
        if (phase !== 'ended') return error('게임 종료 후 엔딩 재생 가능');
        if (!this.lesson.sealed) return error('이미 공개한 결과');
        this.lesson.ending = { film: endingFilm(this.scores), at: now }; this.lessonDirty = true;
        return [...this.#endingOut(), ...this.#feed('🎬 엔딩 재생', 'lesson', now)];
      }
      case 'reveal': {
        // The TV passes the ending it finished, so a stale player cannot reveal a replay early.
        if (phase !== 'ended' || !this.lesson.sealed) return [];
        if (message.at != null && message.at !== this.lesson.ending?.at) return [];
        return this.#reveal(now);
      }
      case 'reset': return this.#reset(now);
      // Volume of the classroom TV, set on the console. Kept with the room, sent to teachers only.
      case 'sound': {
        const { music, effects, muted } = message;
        if (!Number.isFinite(music) || !Number.isFinite(effects)) return [];
        const level = value => Math.min(100, Math.max(0, Math.round(value)));
        this.lesson.sound = { music: level(music), effects: level(effects), muted: muted === true }; this.lessonDirty = true;
        return this.#toTeachers({ type: 'sound', sound: this.lesson.sound });
      }
      case 'names': {
        const names = checkNames(message.names);
        return names ? this.#setNames(names, now) : error('명렬 확인 · 같은 이름, 12자 초과, 40명 초과는 저장 불가');
      }
      case 'quiz-now':
        if (phase !== 'playing') return error('게임 진행 중에만 시작 가능');
        if (this.lesson.quiz) return error('이미 긴급 기록 검증 진행 중');
        if (this.lesson.quizDue) return error('공격·경보 종료 후 바로 시작');
        if (this.lesson.event) return error('오염 경보 종료 후 시작 가능');
        if (!quizFits(this.lesson.endsAt - now)) return error('남은 시간 부족 · 시작 불가');
        // It takes the place of the next automatic one, so the lesson keeps its number of quizzes.
        if (this.lesson.quizSet.auto) this.lesson.quizMarks = this.lesson.quizMarks.slice(1);
        return [...this.#callQuiz(now), ...this.#quizTick(now)];
      case 'quiz-set': {
        const auto = message.auto !== false, chosen = Array.isArray(message.eras) ? message.eras : [];
        this.lesson.quizSet = { auto, eras: this.#quizEras(chosen) }; this.lessonDirty = true;
        return this.#quizPlanOut();
      }
      case 'eras-set': return this.#closeEras(Array.isArray(message.closed) ? ERAS.filter(era => message.closed.includes(era)) : [], now, error);
      case 'kick': {
        const target = [...this.sessions.values()].find(s => s.name === message.name);
        if (!target) return error('접속 중인 학생 아님');
        return [{ to: target.id, data: { type: 'error', fatal: true, message: '선생님이 접속 해제' }, close: 4004 }, ...this.#feed(`${target.name} 퇴장`, 'info', now)];
      }
      default: return [];
    }
  }
  // The eras to ask about, or null for every open one.
  #quizEras(chosen) { const eras = this.openEras.filter(era => chosen?.includes(era)); return eras.length && eras.length < this.openEras.length ? eras : null; }
  // Which eras this class does not play. Settled before a game: what an unreset one has left there goes.
  #closeEras(closed, now, error) {
    if (!['lobby', 'opening'].includes(this.lesson.phase)) return error('시대 닫기는 게임 시작 전에만 가능 · 게임 후에는 초기화 먼저');
    if (ERAS.length - closed.length < MIN_OPEN_ERAS) return error(`최소 ${MIN_OPEN_ERAS}개 시대는 열어 두기`);
    this.lesson.closed = closed; this.lessonDirty = true;
    this.lesson.quizSet = { ...this.lesson.quizSet, eras: this.#quizEras(this.lesson.quizSet.eras) };
    for (const era of closed) this.scores[era] = { blue: 0, red: 0 };
    this.scoresDirty = true;
    const out = [];
    for (const [token, p] of this.profiles) {
      // An unfinished mission may show works of an era that has been closed since.
      const live = this.#liveSession(token), sabotages = this.#activeFor(token, now).filter(x => !closed.includes(x.era) && !closed.includes(x.trueEra));
      Object.assign(p, { trap: closed.includes(p.trap) ? null : p.trap, game: { ...p.game, sabotages, parked: {} } }); this.dirty.add(token);
      if (live) { live.game = this.#game(p.game); live.pending = live.bait = null; out.push(this.stateMessage(live.id, now)); }
    }
    return [this.#lessonMessage(now), ...this.#scoresOut(), ...out, ...this.#quizPlanOut()];
  }
  // ---- emergency record check --------------------------------------------------------------
  // The whole class answers one question at once: notice, question, a second of suspense, result.
  // Nothing else can be done meanwhile and open missions wait under it. Until the result nobody is
  // sent the answer or how a team is doing; the TV only learns how many have answered.
  #quizView(now) {
    const { phase, quiz } = this.lesson;
    if (!quiz || phase !== 'playing') return null;
    const { id, stage, eras, question, options, result } = quiz;
    return { id, stage, left: Math.max(0, quiz.endsAt - now), eras, ...(stage === 'notice' ? {} : { question, options }), ...(stage === 'result' ? { result } : {}) };
  }
  quizPlan() {
    const { quizSet, quizMarks: marks, quizDue } = this.lesson;
    return { ...quizSet, next: quizSet.auto ? marks[0] ?? null : null, due: quizDue };
  }
  #quizPlanOut() { return this.#toTeachers({ type: 'quiz-plan', plan: this.quizPlan() }); }
  #quizCount() {
    const { quiz } = this.lesson;
    if (!ANSWERING.has(quiz?.stage)) return null;
    const online = [...this.sessions.values()];
    return { answered: online.filter(s => s.token in quiz.answers).length, total: online.length };
  }
  #quizCountOut() { const count = this.#quizCount(); return count ? this.#toTeachers({ type: 'quiz-count', count }) : []; }
  #quizPick(token) { const { quiz } = this.lesson; return quiz && token in quiz.answers ? { id: quiz.id, choice: quiz.answers[token] } : null; }
  #callQuiz(now) {
    this.lesson.quizDue = true; this.lessonDirty = true;
    const why = this.lesson.event ? '오염 경보가' : this.raids.size ? '진행 중인 공격이' : null;
    return [...this.#quizPlanOut(), ...(why ? this.#feed(`📢 ${why} 끝나면 긴급 기록 검증 시작`, 'lesson', now) : [])];
  }
  #quizTick(now) {
    const { lesson } = this, out = [];
    if (lesson.phase !== 'playing' || now >= lesson.endsAt) return out;
    if (lesson.quiz) return now >= lesson.quiz.endsAt ? this.#nextQuizStage(now) : out;
    const left = lesson.endsAt - now, passed = lesson.quizMarks.filter(mark => left <= mark).length;
    if (passed) {
      lesson.quizMarks = lesson.quizMarks.slice(passed); this.lessonDirty = true;
      if (lesson.quizSet.auto && !lesson.quizDue) out.push(...this.#callQuiz(now)); else out.push(...this.#quizPlanOut());
    }
    if (!lesson.quizDue || lesson.event) return out;
    if (!quizFits(left)) {
      lesson.quizDue = false; this.lessonDirty = true;
      return [...out, ...this.#quizPlanOut(), ...this.#feed('📢 남은 시간이 짧아 긴급 기록 검증 생략', 'lesson', now)];
    }
    if (this.raids.size) return out;
    const { work, ...question } = this.deal({ eras: lesson.quizSet.eras ?? this.openEras, asked: lesson.quizAsked, shown: this.openEras }, this.random);
    lesson.quizAsked = [...lesson.quizAsked, work]; lesson.quizDue = false;
    lesson.quiz = { id: now, eras: pickEras(this.scores, this.random, this.openEras), ...question, answers: {}, result: null };
    return [...out, ...this.#quizStage('notice', now), ...this.#quizPlanOut(), ...this.#feed(`📢 긴급 기록 검증! ${lesson.quiz.eras.join(' · ')}년대 점수`, 'lesson', now)];
  }
  #quizStage(stage, now) {
    Object.assign(this.lesson.quiz, { stage, endsAt: now + QUIZ_STAGE_MS[stage] }); this.lessonDirty = true;
    return [this.#lessonMessage(now), ...this.#quizCountOut()];
  }
  #nextQuizStage(now) {
    const { stage } = this.lesson.quiz;
    if (stage === 'notice') return this.#quizStage('ask', now);
    if (stage === 'ask') return this.#quizStage('hold', now);
    if (stage === 'hold') return this.#judgeQuiz(now);
    this.lesson.quiz = null; this.lessonDirty = true;
    const again = [...this.sessions].filter(([, s]) => s.game.revealAgain(now)).map(([id]) => this.stateMessage(id, now));
    return [this.#lessonMessage(now), ...again];
  }
  #quizAnswer(s, { id, choice }, now) {
    const { quiz } = this.lesson;
    if (!ANSWERING.has(quiz?.stage) || id !== quiz.id || !Number.isInteger(choice) || !quiz.options[choice]) return [];
    // The first answer stands, whichever tab or connection it came from.
    if (!(s.token in quiz.answers)) { quiz.answers[s.token] = choice; this.lessonDirty = true; }
    return [{ to: s.id, data: { type: 'quiz-pick', pick: this.#quizPick(s.token) } }, ...this.#quizCountOut(), ...this.#quizDone(now)];
  }
  // Everyone here has answered: no need to wait for the clock.
  #quizDone(now) {
    const { phase, quiz } = this.lesson, count = phase === 'playing' && quiz?.stage === 'ask' && this.#quizCount();
    return count && count.total && count.answered === count.total ? this.#quizStage('hold', now) : [];
  }
  // Who is connected counts, answered or not. Who left counts only with the answer they gave.
  #judgeQuiz(now) {
    const { quiz } = this.lesson, votes = [];
    for (const [token, { team }] of this.profiles) if (token in quiz.answers || this.#liveSession(token)) votes.push({ team, choice: quiz.answers[token] });
    const teams = judge(votes, quiz.answer), taken = {};
    for (const era of quiz.eras) {
      const before = eraOwner(this.scores[era]);
      for (const team of TEAMS) this.scores[era][team] += teams[team].points;
      const after = eraOwner(this.scores[era]);
      if (TEAMS.includes(before) && TEAMS.includes(after) && before !== after) taken[era] = after;
    }
    this.scoresDirty = true;
    quiz.result = { answer: quiz.answer, note: quiz.note, teams, taken, scores: Object.fromEntries(quiz.eras.map(era => [era, { ...this.scores[era] }])) };
    const line = TEAMS.map(team => `${team === 'blue' ? '보존관' : '러다이트'} ${teams[team].rate}%`).join(' : ');
    return [...this.#scoresOut(), ...this.#quizStage('result', now), ...this.#feed(`📢 긴급 기록 검증 정답률 · ${line}`, 'lesson', now)];
  }
  // ---- contamination alert ------------------------------------------------------------
  #eventAutoAt() {
    const { endsAt, durationMs } = this.lesson;
    return endsAt - Math.min(RULES.eventAutoBefore, durationMs / 2);
  }
  #startEvent(now) {
    this.lesson.event = { endsAt: now + RULES.eventMs }; this.lesson.eventFired = true; this.lessonDirty = true;
    return [this.#lessonMessage(now), ...this.#feed(`⚠️ 오염 경보 발동! 1분 동안 미끼 +${RULES.baitPoints} · 정화 +${RULES.cleansePoints}`, 'lesson', now)];
  }
  #endEvent(now) {
    this.lesson.event = null; this.lessonDirty = true;
    for (const s of this.sessions.values()) s.bait = null;
    return [this.#lessonMessage(now), ...this.#feed('오염 경보 종료', 'lesson', now)];
  }
  #logContam(entry) {
    this.contamLog = [...this.contamLog, entry];
    return this.#toTeachers({ type: 'contam-log', log: this.contamLog });
  }
  #updateContam(id, status) {
    const entry = this.contamLog.find(e => e.id === id);
    if (entry) entry.status = status;
    return this.#toTeachers({ type: 'contam-log', log: this.contamLog });
  }
  // A Luddite who finishes a mission during the alert is offered one bait from that era:
  // a real record with one field (era or author) to overwrite with a wrong value.
  #offerBait(s, era) {
    const record = shuffle(wiringRecords[era], this.random)[0];
    const field = this.random() < .5 ? 'era' : 'author';
    const others = field === 'era'
      ? shuffle(this.openEras.filter(e => !samePeriod(e, era)), this.random).slice(0, 3)
      : shuffle([...new Set(this.openEras.filter(e => e !== era).flatMap(e => wiringRecords[e].map(r => r.author)))].filter(a => a !== record.author), this.random).slice(0, 3);
    const truth = field === 'era' ? era : record.author;
    s.bait = { era, recordId: record.id, field, truth, options: shuffle([truth, ...others], this.random) };
    const card = field === 'era' ? { title: record.title, author: record.author } : { title: record.title, era };
    return [{ to: s.id, data: { type: 'bait-offer', offer: { field, card, options: s.bait.options, points: RULES.baitPoints } } }];
  }
  #plantBait(s, message, now) {
    const reply = data => [{ to: s.id, data }];
    const bait = s.bait;
    if (!bait || !this.lesson.event) return reply({ type: 'bait-result', ok: false, message: '오염 경보 종료 · 미끼 설치 불가' });
    s.bait = null;
    const record = recordOf(bait.era, bait.recordId);
    const truth = { title: record.title, author: record.author, era: bait.era };
    if (!bait.options.includes(message.value)) return reply({ type: 'bait-result', ok: false, truth, message: '선택지에 없는 값' });
    if (message.value === bait.truth) return [...reply({ type: 'bait-result', ok: false, truth, message: '진짜 정보 선택 · 기회 소멸' }), ...this.#feed(`🧪 ${s.name}의 미끼 실패 (진짜 정보를 고름)`, 'red', now)];
    const canHold = token => (this.#activeFor(token, now).filter(x => x.kind === 'contam').length < RULES.maxContam);
    const guardians = [...this.profiles.entries()].filter(([t, p]) => p.team !== s.profile.team && canHold(t));
    const online = guardians.filter(([t]) => this.#liveSession(t));
    const pool = online.length ? online : guardians;
    if (!pool.length) return reply({ type: 'bait-result', ok: false, truth, message: '미끼를 심을 상대 방 없음' });
    const [token, target] = pool[Math.floor(this.random() * pool.length)];
    const fake = { ...truth, [bait.field]: message.value };
    const terminalEra = bait.field === 'era' ? message.value : bait.era;
    const others = bait.field === 'era'
      ? shuffle(this.openEras.filter(e => !samePeriod(e, bait.era) && e !== message.value), this.random).slice(0, 2)
      : shuffle([...new Set(this.openEras.flatMap(e => wiringRecords[e].map(r => r.author)))].filter(a => a !== record.author && a !== message.value), this.random).slice(0, 2);
    const id = `${now}-${s.id}`;
    const contam = { kind: 'contam', era: terminalEra, by: s.name, until: null, id, field: bait.field, card: fake, trueEra: bait.era, truth: bait.truth, options: shuffle([bait.truth, message.value, ...others], this.random) };
    const live = this.#liveSession(token);
    if (live) { live.game.prune(now); live.game.addSabotage(contam); this.#persist(live); }
    else { target.game.sabotages = [...this.#activeFor(token, now), contam]; this.dirty.add(token); }
    this.scores[bait.era][s.profile.team] += RULES.baitPoints; this.scoresDirty = true;
    this.#stat(s.token, 'baits'); this.#stat(s.token, 'points', RULES.baitPoints);
    this.#moment(30, 'bait', s.profile, `「${truth.title}」 ${bait.field === 'era' ? '시대' : '작가'} 변조`);
    const out = [
      ...reply({ type: 'bait-result', ok: true, name: target.name, truth, fake, message: `미끼 성공 · ${target.name}의 기록실에 설치 (+${RULES.baitPoints})` }),
      ...this.#scoresOut(),
      ...this.#feed(`🧪 ${s.name} → ${target.name}의 방에 미끼 (「${truth.title}」 ${bait.field === 'era' ? '시대' : '작가'} 변조)`, 'red', now),
      ...this.#logContam({ id, era: bait.era, by: s.name, target: target.name, title: truth.title, field: bait.field, fake: message.value, truth: bait.truth, status: 'planted' }),
    ];
    if (live) out.push({ to: live.id, data: { type: 'contaminated', by: s.name, era: terminalEra, state: this.state(live.id, now) } });
    return out;
  }
  #cleanse(s, message, now) {
    const error = text => [{ to: s.id, data: { type: 'error', message: text } }];
    const contam = s.game.activeSabotages(now).find(x => x.kind === 'contam' && x.id === message.id);
    if (!contam) return error('이미 정리된 기록');
    if (!isNearTerminal({ x: message.x, y: message.y }, terminalFor(contam.era))) return error('오염된 단말기 가까이에서 정화 가능');
    s.game.removeSabotage(x => x.kind === 'contam' && x.id === contam.id); this.#persist(s);
    const correct = message.value === contam.truth;
    const record = wiringRecords[contam.trueEra].find(r => r.title === contam.card.title);
    const truth = { title: record.title, author: record.author, era: contam.trueEra };
    if (correct) {
      this.scores[contam.trueEra][s.profile.team] += RULES.cleansePoints; this.scoresDirty = true;
      this.#stat(s.token, 'cleansed'); this.#stat(s.token, 'points', RULES.cleansePoints);
      this.#moment(30, 'cleanse', s.profile, `「${truth.title}」 ${contam.field === 'era' ? '시대' : '작가'} 복원`);
    }
    return [
      { to: s.id, data: { type: 'cleanse-result', correct, truth, field: contam.field, points: correct ? RULES.cleansePoints : 0, state: this.state(s.id, now) } },
      ...(correct ? this.#scoresOut() : []),
      ...this.#feed(correct ? `✨ ${s.name} · 「${truth.title}」 오염 정화` : `${s.name} · 「${truth.title}」 정화 실패`, s.profile.team, now),
      ...this.#updateContam(contam.id, correct ? 'fixed' : 'missed'),
    ];
  }
  restore(data, now = Date.now()) {
    if (data.teacher) { this.teachers.set(data.id, { id: data.id, lastSeen: now }); return true; }
    const profile = this.profiles.get(data.token);
    if (!profile) return false;
    this.#attach({ id: data.id, name: profile.name, token: data.token, device: data.device, profile, game: this.#game({ ...profile.game, ...data.game }) }, now, data.player ?? null);
    return true;
  }
  // Hibernation attachment: only the open round; persistent fields live in storage profiles.
  serialize(id) {
    const s = this.sessions.get(id); const { terminalOpen, terminal, round } = s.game.snapshot;
    return { id, name: s.name, token: s.token, device: s.device, game: { terminalOpen, terminal, round }, player: s.player };
  }
  takeDirty() {
    const entries = {};
    for (const token of this.dirty) if (this.profiles.has(token)) entries[`p:${token}`] = this.profiles.get(token);
    if (this.scoresDirty) entries.scores = this.scores;
    if (this.raidsDirty) entries.raids = [...this.raids.values()];
    if (this.lessonDirty) entries.lesson = this.lesson;
    this.dirty.clear(); this.scoresDirty = false; this.raidsDirty = false; this.lessonDirty = false;
    return Object.keys(entries).length ? entries : null;
  }
  // Records that are to be deleted from the storage.
  takeGone() { const keys = [...this.gone].map(token => `p:${token}`); this.gone.clear(); return keys; }
  #persist(s) {
    const { missions, sabotages, parked, visited } = s.game.snapshot;
    s.profile.game = { missions, sabotages, parked, visited }; this.dirty.add(s.token);
  }
  // However the window closes, its unfinished mission is kept for the next visit.
  #closeTerminal(s) {
    if (!s.game.snapshot.terminalOpen) return false;
    if (s.game.closeTerminal()) this.#persist(s);
    return true;
  }
  player(id) { const s = this.sessions.get(id); return { id, name: s.name, team: s.profile.team }; }
  players() { return [...this.sessions.keys()].map(id => this.player(id)); }
  me(id) {
    const s = this.sessions.get(id); const { missions, visited } = s.game.snapshot;
    const { team, sabotageRights, raidRights, trap } = s.profile;
    // Traps cover the whole team, so every Guardian sees them; Luddites never receive the list.
    return { team, missions, visited, sabotageRights, raidRights, trap: trap ?? null, ...(team === 'blue' ? { traps: this.#traps().map(([, p]) => ({ era: p.trap, by: p.name })) } : {}) };
  }
  // Barricades carry absolute server time; clients receive the remaining milliseconds.
  view(sabotages, now) {
    return sabotages.filter(x => !x.until || x.until > now).map(({ until, truth, trueEra, ...rest }) => ({ ...rest, left: until ? until - now : null }));
  }
  state(id, now = Date.now()) {
    const s = this.sessions.get(id); const { parked, visited, ...snapshot } = s.game.snapshot;
    // `now` lets the client turn the round's times into its own clock, which may be minutes off.
    return { ...snapshot, now, sabotages: this.view(snapshot.sabotages, now) };
  }
  stateMessage(id, now, extra = {}) { return { to: id, data: { type: 'state', state: this.state(id, now), me: this.me(id), ...extra } }; }
  welcome(id, now = Date.now()) {
    return { type: 'welcome', id, me: this.me(id), players: this.players(), state: this.state(id, now), scores: this.lesson.sealed ? this.lesson.sealedScores : this.scores, results: this.lesson.results ?? null, mine: personalResult(this.lesson.results, this.lesson.awardTokens, this.sessions.get(id)?.profile, this.sessions.get(id)?.token), lesson: this.lessonView(now), openingWatched: this.openingWatched(this.sessions.get(id)?.token), quizPick: this.#quizPick(this.sessions.get(id)?.token) };
  }
  remove(id, now = Date.now()) {
    if (this.teachers.delete(id)) {
      // Nobody is left to show the film. A class code is used again: the next lesson must not begin in the middle of it.
      if (this.teachers.size || !this.lesson.prologue) return [];
      this.lesson.prologue = null; this.lessonDirty = true;
      return [this.#lessonMessage(now)];
    }
    const s = this.sessions.get(id);
    if (!s) return [];
    const out = s.raid ? this.#endRaid(s.raid, now, '상대 연결 끊김 · 공격 종료') : [];
    this.#closeTerminal(s);
    this.sessions.delete(id);
    return [...out, { to: '*', data: { type: 'left', id } }, ...this.teacherUpdate(), ...this.openingUpdate(now), ...this.#quizDone(now)];
  }
  #openingDone(s, now) {
    const opening = this.lesson.opening;
    if (this.lesson.phase !== 'opening' || !opening || opening.done.includes(s.token)) return [];
    opening.done.push(s.token); this.lessonDirty = true; s.opening = null;
    const progress = this.openingProgress();
    return [this.#lessonMessage(now), ...this.teacherUpdate(), ...(progress.ready ? this.#feed(`🎬 전원 오프닝 시청 완료 (${progress.total}명)`, 'lesson', now) : [])];
  }
  #openingReport(s, { status, pct }) {
    if (this.lesson.phase !== 'opening' || !['loading', 'click', 'playing', 'tutorial', 'error'].includes(status)) return [];
    s.opening = status === 'loading' ? { status, pct: Math.max(0, Math.min(100, Math.round(Number(pct) || 0))) } : { status };
    return this.teacherUpdate();
  }
  // Leaving the game tab (another tab/window or minimised) during the opening or the game.
  // The browser cannot stop it, so the teacher console and the TV show who is away; the
  // student is told on return. Only whether the game is on screen is known, not where they went.
  #focus(s, { away, reason, ms }, now) {
    const counted = this.lesson.phase === 'opening' || this.lesson.phase === 'playing';
    if (away && !s.away && counted) {
      // `ms`: how long the game had already been off screen (debounce / grace), capped at 1 minute.
      s.away = now - Math.min(60000, Math.max(0, Number(ms) || 0)); s.awayReason = reason === 'fullscreen' ? 'fullscreen' : 'tab';
      s.profile.awayCount = (s.profile.awayCount ?? 0) + 1; this.dirty.add(s.token);
      // Teachers see one wording (수업 이탈); the reason stays in the roster data.
      return [...this.teacherUpdate(), ...this.#feed(`🚨 ${s.name} 수업 이탈 (${s.profile.awayCount}번째)`, 'away', now)];
    }
    if (!away && s.away) {
      const seconds = Math.round((now - s.away) / 1000);
      s.away = null;
      const was = s.awayReason; s.awayReason = null;
      return [{ to: s.id, data: { type: 'away-back', count: s.profile.awayCount, seconds, reason: was } }, ...this.teacherUpdate()];
    }
    return [];
  }
  // ---- clock -----------------------------------------------------------------------------
  tick(now = Date.now()) {
    const out = [];
    for (const raid of [...this.raids.values()]) if (now >= raid.endsAt) out.push(...this.#endRaid(raid.id, now));
    if (this.lesson.event && now >= this.lesson.event.endsAt) out.push(...this.#endEvent(now));
    // The alert and the quiz take turns; the one that is due first goes first.
    if (this.lesson.quiz) out.push(...this.#quizTick(now));
    if (this.lesson.phase === 'playing' && !this.lesson.eventFired && !this.#quizComing && now >= this.#eventAutoAt() && now < this.lesson.endsAt) out.push(...this.#startEvent(now));
    if (!this.lesson.quiz) out.push(...this.#quizTick(now));
    if (this.lesson.phase === 'playing' && now >= this.lesson.endsAt - RULES.sealScoresMs && now < this.lesson.endsAt && this.#sealScores()) out.push(this.#lessonMessage(now), ...this.#feed('🔒 마지막 30초 · 학생과 TV 점수 비공개', 'lesson', now));
    if (this.lesson.phase === 'playing' && now >= this.lesson.endsAt) out.push(...this.#halt(now, '제한 시간 종료'), ...this.#setPhase('ended', now, { endsAt: null, remainMs: null }));
    this.#trace(now);
    return out;
  }
  get #quizComing() { return Boolean(this.lesson.quiz || this.lesson.quizDue); }
  nextDeadline() {
    const playing = this.lesson.phase === 'playing', { quiz, quizMarks: marks } = this.lesson;
    const lessonEnd = playing ? [this.lesson.endsAt, ...(this.lesson.sealed ? [] : [this.lesson.endsAt - RULES.sealScoresMs]), ...(this.lesson.eventFired || this.#quizComing ? [] : [this.#eventAutoAt()]), ...(this.lesson.event ? [this.lesson.event.endsAt] : []), ...(quiz ? [quiz.endsAt] : marks.length ? [this.lesson.endsAt - marks[0]] : [])] : [];
    return Math.min(Infinity, ...lessonEnd, ...[...this.raids.values()].map(r => r.endsAt));
  }
  // ---- commands --------------------------------------------------------------------------
  command(id, message, now = Date.now()) {
    if (this.teachers.has(id)) return message && typeof message === 'object' ? this.#teacherCommand(id, message, now) : [];
    const s = this.sessions.get(id);
    if (!s || !message || typeof message !== 'object') return [];
    s.lastSeen = now;
    if (now - s.rateAt >= 1000) { s.rateAt = now; s.rateCount = 0; }
    if (++s.rateCount > 60) return [];
    const reply = data => [{ to: id, data }];
    const error = text => reply({ type: 'error', message: text });
    if (message.type === 'ping') return reply({ type: 'pong' });
    if (message.type === 'move') return this.#move(s, message, now);
    if (message.type === 'shock') return this.#shock(s, now);
    if (message.type === 'opening-done') return this.#openingDone(s, now);
    if (message.type === 'opening-status') return this.#openingReport(s, message);
    if (message.type === 'focus') return this.#focus(s, message, now);
    if (!this.active && message.type !== 'close') return error(PHASE_BLOCKED[this.lesson.phase]);
    if (message.type === 'quiz') return this.#quizAnswer(s, message, now);
    if (this.lesson.quiz && message.type !== 'close') return error('긴급 기록 검증 종료 후 계속 가능');
    if (message.type === 'raid' && this.#raidsHeld) return error('긴급 기록 검증 임박 · 종료 후 공격 가능');
    if (s.raid && ['open', 'repair', 'raid', 'sabotage-start', 'sabotage', 'cleanse', 'bait'].includes(message.type)) return error('공격 종료 후 가능');
    const at = { x: message.x, y: message.y };
    let result;
    switch (message.type) {
      case 'open': {
        const terminal = terminalFor(message.era);
        if (!terminal || !validPosition(at.x, at.y) || !isNearTerminal(at, terminal)) return error('단말기 가까이에서 접속 가능');
        if (this.lesson.closed.includes(terminal.era)) return error('이번 게임에서 폐쇄된 시대');
        if (s.game.hasSabotage('broken', terminal.era, now)) return error('고장 난 단말기 · 수리 먼저');
        // A resumed mission no longer waits there; from here on the attachment holds it.
        if (s.game.openTerminal(terminal.era, now) && s.game.snapshot.round.resumed) this.#persist(s);
        break;
      }
      case 'repair': {
        const kind = message.kind;
        const near = kind === 'broken' ? isNearTerminal(at, terminalFor(message.era)) : kind === 'barricade' && isNearDoor(at, doorFor(message.era));
        if (!near || !Number.isFinite(at.x) || !Number.isFinite(at.y)) return error('고장 난 곳 가까이에서 수리 가능');
        if (!s.game.openRepair(kind, message.era, now, this.random)) return [this.stateMessage(id, now)];
        break;
      }
      case 'pick': result = s.game.pickRepair(message.id, now); if (result === 'repaired') { this.#persist(s); this.#stat(s.token, 'repairs'); } break;
      case 'close': this.#closeTerminal(s); break;
      // Mission selection is random. A client cannot change the issued round.
      case 'next': s.game.nextRound(now); break;
      case 'connect': result = s.game.connect(message.author, message.work, now); break;
      case 'lock': s.game.tune(message.value); result = s.game.lockFrequency(now); break;
      case 'recall': result = s.game.recall(message.word, now); break;
      case 'shoot': result = s.game.shoot(message.word, now); break;
      case 'identify': result = s.game.verifyIdentity(message.author, message.work, message.swiped, now); break;
      case 'classify': result = s.game.classify(message.id, message.era, now); break;
      case 'shelve': result = s.game.shelve(message.id, now); break;
      case 'extra': result = s.game.submitExtra(message.value, { stage: message.stage, now }); break;
      case 'raid': return this.#startRaid(s, now);
      case 'trap': return this.#setTrap(s, message);
      case 'bait': return this.#plantBait(s, message, now);
      case 'cleanse': return this.#cleanse(s, message, now);
      case 'sabotage-start': return this.#sabotageStart(s, now);
      case 'sabotage': return this.#sabotage(s, message, now);
      default: return [];
    }
    const out = [this.stateMessage(id, now, { result })];
    if (result === 'complete') {
      out.push(...this.#award(s, now));
      if (this.lesson.event && s.profile.team === 'red' && !s.bait) out.push(...this.#offerBait(s, s.game.snapshot.round.era));
    }
    return out;
  }
  #award(s, now) {
    const { round, missions } = s.game.snapshot;
    const before = eraOwner(this.scores[round.era]);
    this.scores[round.era][s.profile.team] += round.points; this.scoresDirty = true;
    this.#stat(s.token, 'points', round.points);
    if (!round.mistakes) this.#stat(s.token, 'flawless');
    if (this.lesson.sealed) this.#stat(s.token, 'clutch');
    this.#noteTake(s, round.era, before, now);
    const rights = [];
    if (raidsEarned(missions) > raidsEarned(missions - 1)) { s.profile.raidRights++; rights.push('raid'); }
    if (sabotagesEarned(missions) > sabotagesEarned(missions - 1)) { s.profile.sabotageRights++; rights.push('sabotage'); }
    this.#persist(s);
    const out = [...this.#scoresOut(), ...this.teacherUpdate()];
    if (rights.length) out.push({ to: s.id, data: { type: 'right', rights, me: this.me(s.id) } }, ...this.#feed(`${s.name} ${rights.map(right => (right === 'raid' ? '⚡ 실시간 공격 권한' : '🛠 방해 공작 권한')).join(' · ')} 획득`, s.profile.team, now));
    return out;
  }
  // ---- live raid ---------------------------------------------------------------------------
  #partner(s) { const raid = this.raids.get(s.raid); return raid && this.sessions.get(raid.attacker === s.id ? raid.defender : raid.attacker); }
  #raidSolids(raid, now) {
    const defender = this.sessions.get(raid.defender);
    return [...defender.game.activeSabotages(now).filter(x => x.kind === 'barricade').map(x => x.era), ...this.lesson.closed].map(doorFor);
  }
  // A quiz that is due waits for the raids going on, so no new one may start.
  get #raidsHeld() { return this.lesson.quizDue && !this.lesson.event; }
  #startRaid(s, now) {
    const error = text => [{ to: s.id, data: { type: 'error', message: text } }];
    if (s.profile.raidRights < 1) return error(`실시간 공격 권한 없음 · 미션 ${RULES.raidFirst}개에 첫 권한, 이후 ${RULES.raidEvery}개마다`);
    const targets = [...this.sessions.values()].filter(t => t.profile.team !== s.profile.team && !t.raid);
    if (!targets.length) return error('공격할 상대 없음 · 권한 유지');
    const target = targets[Math.floor(this.random() * targets.length)];
    s.profile.raidRights--; this.dirty.add(s.token);
    return this.#beginRaid(s, target, now);
  }
  #beginRaid(s, target, now, counter = false) {
    const raid = { id: `${now}-${s.id}`, attacker: s.id, defender: target.id, endsAt: now + RULES.raidMs, shocks: 0, stolen: 0, cooldownUntil: 0, stunUntil: 0, invulnUntil: 0 };
    this.raids.set(raid.id, raid); this.raidsDirty = true;
    s.raid = target.raid = raid.id;
    const actor = x => ({ name: x.name, team: x.profile.team });
    this.raidTracks.set(raid.id, newTrack({ attacker: actor(s), defender: actor(target), room: this.#roomOf(target, now), entry: map.entry, now }));
    this.#closeTerminal(s); this.#closeTerminal(target);
    s.player = { ...map.entry, direction: 'up', moving: false }; s.lastMove = now; s.spare = target.spare = 0;
    target.player = null; // learned from the defender's first raid move
    const base = { type: 'raid', ms: RULES.raidMs, maxShocks: RULES.maxShocks, counter };
    return [...this.#feed(`${counter ? '🪤 반격! ' : '⚡ '}${s.name} → ${target.name}의 방 침입!`, s.profile.team, now), ...this.teacherUpdate(), ...this.#toTeachers({ type: 'watch-start', raid: this.watchView(raid.id, now) }),
      { to: s.id, data: { ...base, role: 'attacker', opponent: this.player(target.id), entry: map.entry, room: this.view(target.game.activeSabotages(now), now), state: this.state(s.id, now), me: this.me(s.id) } },
      { to: target.id, data: { ...base, role: 'defender', opponent: { ...this.player(s.id), ...s.player }, state: this.state(target.id, now) } },
    ];
  }
  #move(s, message, now) {
    if (!s.raid) return [];
    const raid = this.raids.get(s.raid);
    const correction = () => (s.player ? [{ to: s.id, data: { type: 'correction', player: { ...s.player } } }] : []);
    const { x, y, direction, moving } = message;
    if (!['up', 'down', 'left', 'right'].includes(direction) || typeof moving !== 'boolean') return correction();
    const lockedUntil = s.id === raid.defender ? raid.stunUntil : raid.recoveryUntil;
    if (now < lockedUntil && s.player && (x !== s.player.x || y !== s.player.y)) return correction();
    const extra = this.#raidSolids(raid, now);
    if (!validPosition(x, y, extra)) return correction();
    if (s.player) {
      // On a poor network two positions arrive at once: what the first left unused counts for the next.
      const distance = Math.hypot(x - s.player.x, y - s.player.y), allowed = Math.min(WALK * (now - s.lastMove) / 1000 + (s.spare ?? 0), WALK) + 12;
      // The way there as well, so a delayed packet cannot cross thin solids.
      if (distance > allowed || !clearWay(s.player, { x, y }, extra)) return correction();
      s.spare = Math.min(allowed - 12 - distance, SPARE);
    }
    s.player = { x, y, direction, moving }; s.lastMove = now;
    const track = this.raidTracks.get(raid.id);
    if (track) recordMove(track, s.id === raid.attacker ? 'attacker' : 'defender', now, s.player);
    const partner = this.#partner(s);
    const watch = this.#toTeachers({ type: 'watch-move', id: raid.id, role: s.id === raid.attacker ? 'attacker' : 'defender', player: s.player });
    return [...(partner ? [{ to: partner.id, data: { type: 'peer', player: { id: s.id, ...s.player } } }] : []), ...watch];
  }
  #shock(s, now) {
    const raid = s.raid && this.raids.get(s.raid);
    if (!raid || raid.attacker !== s.id) return [];
    const defender = this.sessions.get(raid.defender);
    const miss = reason => [{ to: s.id, data: { type: 'shock-miss', reason } }];
    if (raid.shocks >= RULES.maxShocks) return miss(`감전 ${RULES.maxShocks}회 모두 사용`);
    if (now < raid.cooldownUntil) return miss('충전 중…');
    if (!s.player || !defender?.player || now < raid.invulnUntil) return miss('감전 직후 · 잠시 무적');
    if (Math.hypot(s.player.x - defender.player.x, s.player.y - defender.player.y) > RULES.shockRange) return miss('더 가까이 붙자!');
    raid.shocks++; raid.cooldownUntil = now + RULES.shockCooldown; this.raidsDirty = true;
    raid.recoveryUntil = now + RULES.recoveryMs;
    raid.stunUntil = now + RULES.stunMs; raid.invulnUntil = raid.stunUntil + RULES.invulnMs;
    defender.player.moving = false;
    // Steal from the era where the defending team is strongest.
    const def = defender.profile.team, att = s.profile.team;
    const era = this.#strongest(def);
    const stolen = Math.min(RULES.steal, this.scores[era][def]);
    this.scores[era][def] -= stolen; this.scores[era][att] += stolen; raid.stolen += stolen; this.scoresDirty = true;
    this.#stat(s.token, 'shocks'); this.#stat(s.token, 'stolen', stolen); this.#stat(defender.token, 'lost', stolen);
    const track = this.raidTracks.get(raid.id);
    if (track) recordShock(track, now, stolen, defender.player);
    const data = { type: 'shock', shocks: raid.shocks, maxShocks: RULES.maxShocks, stunMs: RULES.stunMs, recoveryMs: RULES.recoveryMs, invulnMs: RULES.invulnMs, stolen, era, defender: { id: defender.id, ...defender.player } };
    return [{ to: s.id, data }, { to: defender.id, data }, ...this.#toTeachers({ type: 'watch-shock', id: raid.id, shocks: raid.shocks, stolen, totalStolen: raid.stolen, era, stunMs: RULES.stunMs, defender: defender.player }), ...this.#scoresOut(), ...this.#feed(`⚡ ${s.name} → ${defender.name} 감전${stolen ? ` · ${era}년대 ${stolen}점 탈취` : ''}`, att, now)];
  }
  #strongest(team) { return this.openEras.reduce((best, era) => (this.scores[era][team] > this.scores[best][team] ? era : best)); }
  #endRaid(raidId, now, reason) {
    const raid = this.raids.get(raidId);
    if (!raid) return [];
    this.raids.delete(raidId); this.raidsDirty = true;
    const attacker = this.sessions.get(raid.attacker), defender = this.sessions.get(raid.defender);
    let weight = null;
    if (attacker && defender) {
      if (raid.shocks) {
        weight = 20 + raid.stolen * 2 + (raid.shocks >= RULES.maxShocks ? 15 : 0);
        this.#moment(weight, 'raid', attacker.profile, `감전 ${raid.shocks}회${raid.stolen ? ` · ${raid.stolen}점 탈취` : ''}`, defender.profile);
      } else if (!reason) {
        weight = 35;
        this.#stat(defender.token, 'escapes');
        this.#moment(weight, 'escape', defender.profile, '15초 추격 · 감전 0회', attacker.profile);
      }
    }
    this.#keepReplay(raidId, Math.min(now, raid.endsAt), weight);
    const out = [];
    for (const id of [raid.attacker, raid.defender]) {
      const s = this.sessions.get(id);
      if (!s) continue;
      s.raid = null; s.player = null;
      const role = id === raid.attacker ? 'attacker' : 'defender';
      out.push({ to: id, data: { type: 'raid-end', role, shocks: raid.shocks, stolen: raid.stolen, reason, me: this.me(id) } });
    }
    return [...out, ...this.#toTeachers({ type: 'watch-end', id: raidId, shocks: raid.shocks, stolen: raid.stolen }), ...this.teacherUpdate()];
  }
  // ---- sabotage (async) -------------------------------------------------------------------
  #sabotageStart(s, now) {
    const error = text => [{ to: s.id, data: { type: 'error', message: text } }];
    if (s.profile.sabotageRights < 1) return error(`방해 공작 권한 없음 · 미션 ${RULES.sabotageEvery}개마다 획득`);
    const kind = s.profile.team === 'blue' ? 'barricade' : 'broken';
    const canTarget = token => this.#activeFor(token, now).filter(x => x.kind === kind).length < (kind === 'barricade' ? RULES.maxBarricades : RULES.maxBroken);
    const pending = s.pending && this.profiles.get(s.pending);
    let token = pending && canTarget(s.pending) ? s.pending : null;
    if (!token) {
      const pool = [...this.profiles.entries()].filter(([t, p]) => p.team !== s.profile.team && canTarget(t)).map(([t]) => t);
      if (!pool.length) return error('방해할 상대 방 없음 · 권한 유지');
      token = pool[Math.floor(this.random() * pool.length)];
    }
    s.pending = token;
    const target = this.profiles.get(token);
    return [{ to: s.id, data: { type: 'sabotage-target', name: target.name, team: target.team, kind, sabotages: this.view(this.#activeFor(token, now), now), max: kind === 'barricade' ? RULES.maxBarricades : RULES.maxBroken } }];
  }
  // ---- trap (Guardians) ---------------------------------------------------------------------
  // A trap guards one era in every Guardian's room, not one terminal: a Luddite who breaks that
  // era anywhere springs it. Each Guardian owns at most one, it is used up when it springs, and
  // the team may hold only RULES.maxTrapEras eras at once so it cannot shut out all sabotage.
  #traps() { return [...this.profiles].filter(([, p]) => p.team === 'blue' && p.trap); }
  #trapOwner(era) {
    const owners = this.#traps().filter(([, p]) => p.trap === era).map(([token]) => token);
    // Rooms saved before traps covered an era may hold two owners; prefer one who can strike back.
    return owners.find(token => { const live = this.#liveSession(token); return live && !live.raid; }) ?? owners[0] ?? null;
  }
  // Every Guardian's screen shows the team's traps, so a change goes to all of them.
  #trapsOut() { return [...this.sessions.values()].filter(x => x.profile.team === 'blue').map(x => ({ to: x.id, data: { type: 'me', me: this.me(x.id) } })); }
  #setTrap(s, message) {
    const error = text => [{ to: s.id, data: { type: 'error', message: text } }];
    if (s.profile.team !== 'blue') return error('함정 설치는 보존관 전용');
    const era = message.era ?? null;
    if (era !== null && !this.openEras.includes(era)) return [];
    if (era !== null && era !== s.profile.trap) {
      const others = this.#traps().filter(([token]) => token !== s.token).map(([, p]) => p);
      const taken = others.find(p => p.trap === era);
      if (taken) return error(`${taken.name}의 함정이 있는 시대 · 다른 시대 선택`);
      if (new Set(others.map(p => p.trap)).size >= RULES.maxTrapEras) return error(`우리 팀 함정 ${RULES.maxTrapEras}곳 모두 사용 중 · 하나가 터지면 설치 가능`);
    }
    s.profile.trap = era; this.dirty.add(s.token);
    return this.#trapsOut();
  }
  // A Luddite broke a trapped era in someone's room: the breakage fails and the trap's owner
  // strikes back with a free raid, or (owner offline/busy) the points are taken automatically.
  #springTrap(s, token, roomToken, era, now) {
    const owner = this.profiles.get(token); owner.trap = null; this.dirty.add(token);
    this.#stat(token, 'traps');
    const live = this.#liveSession(token), saved = roomToken === token ? null : this.#liveSession(roomToken);
    const out = [{ to: s.id, data: { type: 'sabotage-done', trapped: true, name: owner.name, kind: 'broken', era, me: this.me(s.id) } }, ...this.#trapsOut()];
    if (live) out.push({ to: live.id, data: { type: 'trap-sprung', by: s.name, era, me: this.me(live.id) } });
    if (saved) out.push({ to: saved.id, data: { type: 'trap-saved', by: s.name, owner: owner.name, era } });
    if (live && !live.raid && !s.raid && !this.#raidsHeld) return [...out, ...this.#feed(`🪤 ${owner.name}의 함정 적중 · ${s.name} 발각!`, 'blue', now), ...this.#beginRaid(live, s, now, true)];
    const def = s.profile.team, att = owner.team;
    const best = this.#strongest(def);
    const stolen = Math.min(RULES.trapSteal, this.scores[best][def]);
    this.scores[best][def] -= stolen; this.scores[best][att] += stolen; this.scoresDirty = true;
    this.#moment(55, 'trap', owner, stolen ? `${stolen}점 탈취` : '침입 차단', s.profile);
    this.#stat(token, 'stolen', stolen); this.#stat(s.token, 'lost', stolen);
    return [...out, { to: s.id, data: { type: 'trap-penalty', stolen, era: best } }, ...this.#scoresOut(), ...this.#feed(`🪤 ${owner.name}의 함정 적중 · ${s.name} ${stolen}점 감점`, 'blue', now)];
  }
  #liveSession(token) { return [...this.sessions.values()].find(x => x.token === token); }
  #activeFor(token, now) {
    const live = this.#liveSession(token);
    return live ? live.game.activeSabotages(now) : (this.profiles.get(token)?.game.sabotages ?? []).filter(x => !x.until || x.until > now);
  }
  #sabotage(s, message, now) {
    const error = text => [{ to: s.id, data: { type: 'error', message: text } }];
    const { kind, era } = message;
    if (!s.pending || s.profile.sabotageRights < 1) return error('방해할 방 선택 먼저');
    if (kind !== (s.profile.team === 'blue' ? 'barricade' : 'broken') || !this.openEras.includes(era)) return error('우리 진영이 쓸 수 없는 방해 공작');
    const active = this.#activeFor(s.pending, now);
    if (active.filter(x => x.kind === kind).length >= (kind === 'barricade' ? RULES.maxBarricades : RULES.maxBroken)) return error('이 방의 방해 공작 한도 도달');
    if (active.some(x => x.kind === kind && x.era === era)) return error('이미 방해 공작이 걸린 곳');
    const blocked = new Set([...active.filter(x => BLOCKING.has(x.kind)), { era }].map(x => x.era));
    if (blocked.size >= this.openEras.length) return error('단말기 전체 봉쇄 불가');
    const sabotage = { kind, era, by: s.name, until: kind === 'barricade' ? now + RULES.barricadeMs : null };
    const token = s.pending; s.pending = null;
    s.profile.sabotageRights--; this.dirty.add(s.token);
    this.#stat(s.token, 'sabotages');
    const target = this.profiles.get(token); const live = this.#liveSession(token);
    const trapOwner = kind === 'broken' ? this.#trapOwner(era) : null;
    if (trapOwner) return this.#springTrap(s, trapOwner, token, era, now);
    const out = [{ to: s.id, data: { type: 'sabotage-done', name: target.name, kind, era, me: this.me(s.id) } }, ...this.#feed(`${kind === 'broken' ? '💥' : '🚧'} ${s.name} → ${target.name}의 ${era}년대 ${kind === 'broken' ? '단말기 고장' : '바리케이드'}`, s.profile.team, now)];
    if (live) {
      live.game.prune(now); live.game.addSabotage(sabotage);
      const round = live.game.snapshot.round;
      if (kind === 'broken' && round && round.type !== 'repair' && round.era === era) live.game.closeTerminal();
      this.#persist(live);
      out.push({ to: live.id, data: { type: 'sabotaged', by: s.name, kind, era, state: this.state(live.id, now) } });
    } else {
      target.game.sabotages = [...active, sabotage]; this.dirty.add(token);
    }
    return out;
  }
}
