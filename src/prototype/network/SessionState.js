import { GameState } from '../state/GameState.js';
import { ERAS } from '../minigames/wiring.js';
const tokenKey = (room, name) => `lit-war:token:${room}:${name}`;
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
};
// Server sabotages carry remaining milliseconds; convert to the local clock once on receipt.
const localize = list => (list ?? []).map(({ left, ...rest }) => ({ ...rest, expiresAt: left == null ? null : performance.now() + left }));
// Times inside a mission round: until when memory words show, and buttons rest after a mistake.
const ROUND_TIMES = ['revealUntil', 'pausedUntil'];
// Online commands go to the room authority. Solo mode retains the local model.
export class SessionState {
  constructor() {
    this.local = new GameState(); this.listeners = new Set(); this.sessionListeners = new Set();
    this.online = false; this.connected = false; this.players = new Map(); this.status = '혼자 연습 중';
    this.remote = this.local.snapshot; this.me = null; this.scores = null; this.raid = null; this.sabotageTarget = null;
    this.local.subscribe(() => { if (!this.online) this.publish(); });
    this.correction = null; this.retry = 0; this.roundTimes = {}; this.quizPick = null;
    this.events = new EventTarget(); this.lesson = null;
  }
  // Server sends remaining ms; keep a local deadline for the countdown.
  setLesson(lesson, announce) {
    const previous = this.lesson?.phase, hadEvent = Boolean(this.lesson?.event), wasSealed = Boolean(this.lesson?.sealed);
    this.lesson = lesson ? { ...lesson, endsAt: lesson.left == null ? null : performance.now() + lesson.left, event: lesson.event ? { endsAt: performance.now() + lesson.event.left } : null, quiz: lesson.quiz ? { ...lesson.quiz, endsAt: performance.now() + lesson.quiz.left } : null } : null;
    if (announce && lesson && Boolean(lesson.event) !== hadEvent) {
      // The start is shown in the alert slot over the game; only announce the end.
      if (!lesson.event) this.notice('오염 경보가 끝났다.', 'info');
    }
    // A fresh opening (first time or the teacher replayed it) must be watched again.
    if (lesson?.opening && lesson.opening.id !== this.openingId) this.openingWatched = false;
    this.openingId = lesson?.opening?.id;
    if (lesson?.phase !== 'ended') { this.results = null; this.mine = null; }
    this.emit('lesson', this.lesson);
    if (announce && lesson && previous === 'playing' && lesson.phase === 'playing' && lesson.sealed && !wasSealed) this.notice('🔒 마지막 30초! 점수는 게임이 끝난 뒤 공개한다. 미션 점수는 계속 쌓인다.', 'warn');
    if (!announce || !lesson || previous === lesson.phase) return;
    const text = { playing: ['▶ 게임 시작! 단말기에서 미션을 시작하라.', 'good'], paused: ['⏸ 선생님이 게임을 잠시 멈췄다.', 'warn'], lobby: ['선생님이 시작할 때까지 대기하라.', 'info'] }[lesson.phase];
    if (lesson.phase !== 'playing' && this.remote.terminalOpen) { this.remote.terminalOpen = false; this.remote.round = null; this.publish(); }
    if (text) this.notice(...text);
  }
  get snapshot() { return this.online ? structuredClone(this.remote) : this.local.snapshot; }
  // `gated` = the full-screen gate covers the game (see bindFocus).
  get inputBlocked() { return (this.online && !this.connected) || Boolean(this.gated) || (this.online && this.lesson?.phase === 'ended'); }
  subscribe(fn) { this.listeners.add(fn); fn(this.snapshot); return () => this.listeners.delete(fn); }
  publish() { for (const fn of this.listeners) fn(this.snapshot); }
  subscribeSession(fn) { this.sessionListeners.add(fn); fn(this); return () => this.sessionListeners.delete(fn); }
  sessionChanged() { for (const fn of this.sessionListeners) fn(this); }
  emit(type, detail = {}) { this.events.dispatchEvent(new CustomEvent(type, { detail })); }
  // `strip`: what the one-line strip of an open mission window says instead — a shorter text,
  // or false when that window already shows the news itself.
  notice(message, tone = 'info', { strip = message } = {}) { this.emit('notice', { message, tone, strip }); }
  send(message) { if (this.connected && this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(message)); }
  // Team points while online; personal progress in solo practice.
  get board() {
    if (this.online && this.scores) return { teams: true, scores: this.scores, sealed: Boolean(this.lesson?.sealed) };
    const { progress } = this.local.snapshot;
    return { teams: false, scores: Object.fromEntries(ERAS.map(era => [era, { blue: progress[era] ?? 0, red: 0 }])) };
  }
  // Sabotages of the room currently on screen: the raid target's while attacking, else mine.
  roomSabotages(now = performance.now()) {
    const list = this.raid?.role === 'attacker' ? this.raid.room : this.online ? this.remote.sabotages : [];
    return (list ?? []).filter(s => s.expiresAt == null || s.expiresAt > now);
  }
  setRemote({ now, ...state }) { this.remote = { ...state, round: this.localRound(state.round, now), sabotages: localize(state.sabotages) }; }
  // A round's times are on the server's clock, and this device's clock may be wrong by seconds or
  // more. Each time is converted once: converting it again with every message would move it by the
  // network delay and redraw the question.
  localRound(round, serverNow) {
    if (!round || serverNow == null) return round;
    const local = { ...round };
    for (const key of ROUND_TIMES) {
      const at = round[key];
      if (at == null) continue;
      if (this.roundTimes[key]?.at !== at) this.roundTimes[key] = { at, local: Date.now() + at - serverNow };
      local[key] = this.roundTimes[key].local;
    }
    return local;
  }
  join(room, name) {
    this.stopSocket(); this.online = true; this.connected = false;
    this.token = storage.get(tokenKey(room, name)) ?? crypto.randomUUID();
    storage.set(tokenKey(room, name), this.token);
    this.room = room; this.name = name; this.players.clear(); this.raid = null; this.me = null; this.scores = null;
    this.remote = { ...this.local.snapshot, terminalOpen: false, terminal: null, round: null, sabotages: [] };
    this.retry = 0; this.publish(); this.connectSocket();
  }
  connectSocket() {
    this.status = this.retry ? '연결이 끊겨 재접속 중…' : '교실에 접속 중…'; this.sessionChanged();
    const url = new URL(`/api/rooms/${this.room}`, location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    url.searchParams.set('name', this.name); url.searchParams.set('token', this.token);
    const socket = new WebSocket(url); this.socket = socket;
    let fatal = false;
    const timeout = setTimeout(() => socket.close(), 10000);
    socket.addEventListener('message', ({ data }) => {
      if (this.socket !== socket) return;
      const event = JSON.parse(data);
      this.lastReceived = Date.now();
      if (event.me) this.me = event.me;
      switch (event.type) {
        case 'welcome':
          clearTimeout(timeout); this.connected = true; this.retry = 0; this.id = event.id;
          this.players = new Map(event.players.map(player => [player.id, player]));
          this.setRemote(event.state); this.scores = event.scores; this.raid = null;
          this.results = event.results ?? null; this.mine = event.mine ?? null;
          this.quizPick = event.quizPick ?? null;
          // The server knows whether this student already finished the current opening.
          this.openingWatched = Boolean(event.openingWatched); this.openingId = event.lesson?.opening?.id;
          this.setLesson(event.lesson, false);
          if (event.lesson?.phase === 'lobby') this.notice('선생님이 시작할 때까지 대기하라.');
          this.status = '연결됨';
          clearInterval(this.heartbeat);
          this.heartbeat = setInterval(() => {
            if (Date.now() - this.lastReceived > 45000) socket.close();
            else this.send({ type: 'ping' });
          }, 15000);
          this.publish(); break;
        case 'error':
          if (event.fatal) { this.status = event.message; fatal = true; }
          else this.notice(event.message, 'warn');
          break;
        default: this.applyGameEvent(event);
      }
      this.sessionChanged();
    });
    socket.addEventListener('close', () => {
      clearTimeout(timeout);
      if (this.socket !== socket) return;
      clearInterval(this.heartbeat); this.connected = false; this.players.clear();
      if (this.raid) { this.raid = null; this.emit('raid-end', { aborted: true }); }
      this.remote.terminalOpen = false; this.remote.round = null; this.publish();
      if (!fatal && this.online && this.retry < 5) {
        this.retry++; this.status = `재접속 대기 (${this.retry}/5)…`;
        this.reconnectTimer = setTimeout(() => this.connectSocket(), Math.min(1000 * 2 ** (this.retry - 1), 8000));
      } else if (!fatal) this.status = '연결할 수 없다. 서버 실행을 확인하고 다시 입장하라.';
      this.sessionChanged();
    });
    socket.addEventListener('error', () => { /* close drives the reconnect state */ });
  }
  applyGameEvent(event) {
    if (event.me) this.me = event.me;
    switch (event.type) {
        case 'state':
          this.setRemote(event.state); this.publish();
          // Solo play gets this verdict as a return value. Here it must follow the redraw above.
          if (event.result === 'incorrect') this.emit('wrong');
          if (event.result === 'repaired') this.notice('수리 완료! 다시 사용할 수 있다.', 'good', { strip: false });
          break;
        case 'scores': this.scores = event.scores; break;
        case 'results': this.results = event.results; this.mine = event.mine; break;
        case 'lesson': this.setLesson(event.lesson, true); break;
        case 'quiz-pick': this.quizPick = event.pick; break;
        case 'away-back': this.notice(`${event.reason === 'fullscreen' ? '⛶ 전체 화면을 껐다' : '🚪 게임 화면을 벗어났다'} (${event.count}번째, ${event.seconds}초) · 선생님 화면과 TV에 표시된다`, 'warn'); break;
        case 'bait-offer': this.emit('bait-offer', event.offer); break;
        case 'bait-result': this.emit('bait-result', event); this.notice(event.message, event.ok ? 'good' : 'warn', { strip: false }); break;
        case 'contaminated':
          this.setRemote(event.state); this.publish();
          this.notice(`🧪 ${event.by}이(가) ${event.era}년대 단말기에 가짜 기록을 심었다! 찾아서 정화하라`, 'bad', { strip: `🧪 ${event.by}이(가) ${event.era}년대 단말기에 가짜 기록을 심었다!` });
          break;
        case 'cleanse-result':
          this.setRemote(event.state); this.publish(); this.emit('cleanse-result', event);
          this.notice(event.correct ? `✨ 정화 성공! +${event.points}` : '정화 실패. 정답을 확인하라', event.correct ? 'good' : 'warn');
          break;
        case 'trap-sprung': this.emit('trap-sprung', event); this.notice(`🪤 함정 발동! ${event.by}이(가) ${event.era}년대 함정에 걸렸다`, 'good'); break;
        case 'trap-saved': this.notice(`🪤 ${event.owner}의 함정이 내 ${event.era}년대 단말기를 지켰다! ${event.by}의 고장은 실패했다`, 'good', { strip: `🪤 우리 팀 함정이 ${event.by}의 ${event.era}년대 고장을 막았다!` }); break;
        case 'trap-penalty': this.emit('trap-penalty', event); this.notice(`🪤 함정에 걸렸다! ${event.era}년대에서 ${event.stolen}점을 빼앗겼다`, 'bad'); break;
        case 'right':
          if (event.rights.includes('raid')) this.notice('⚡ 실시간 공격권 획득! 상대 진영 방에 쳐들어갈 수 있다.', 'good', { strip: false });
          if (event.rights.includes('sabotage')) this.notice('🛠 사보타주 권한 획득! 상대 방에 방해 공작을 걸 수 있다.', 'good', { strip: false });
          break;
        case 'joined': this.players.set(event.player.id, event.player); break;
        case 'left': this.players.delete(event.id); break;
        case 'raid':
          this.setRemote(event.state); this.publish();
          this.raid = {
            role: event.role, counter: Boolean(event.counter), opponent: { ...event.opponent, receivedAt: performance.now() }, endsAt: performance.now() + event.ms,
            shocks: 0, maxShocks: event.maxShocks, stunnedUntil: 0, entry: event.entry, room: localize(event.room), started: performance.now(),
          };
          this.emit('raid', this.raid);
          break;
        case 'peer': if (this.raid) this.raid.opponent = { ...this.raid.opponent, ...event.player, receivedAt: performance.now() }; break;
        case 'shock':
          if (this.raid) {
            this.raid.shocks = event.shocks; this.raid.stunnedUntil = performance.now() + event.stunMs;
            this.raid.protectedUntil = this.raid.stunnedUntil + (event.invulnMs ?? 0);
            this.raid.recoveryUntil = performance.now() + (event.recoveryMs ?? 0);
            if (this.raid.role === 'attacker') this.raid.opponent = { ...this.raid.opponent, ...event.defender };
          }
          this.emit('shock', event);
          break;
        case 'shock-miss': this.notice(event.reason, 'warn'); break;
        case 'raid-end': {
          const role = this.raid?.role ?? event.role; this.raid = null;
          const points = event.stolen ? ` · ${event.stolen}점` : '';
          if (event.reason) this.notice(event.reason, 'warn');
          else if (role === 'attacker') this.notice(event.shocks ? `공격 종료! ${event.shocks}번 감전시켰다${points ? `${points} 빼앗음` : ''}.` : '공격 종료! 한 번도 감전시키지 못했다.', event.shocks ? 'good' : 'info');
          else this.notice(event.shocks ? `공격이 끝났다. ${event.shocks}번 감전당했다${points ? `${points} 빼앗김` : ''}.` : '공격을 완벽하게 피했다!', event.shocks ? 'warn' : 'good');
          this.emit('raid-end', event);
          break;
        }
        case 'sabotage-target': this.sabotageTarget = { ...event, sabotages: localize(event.sabotages) }; this.emit('sabotage-target', this.sabotageTarget); break;
        case 'sabotage-done':
          this.sabotageTarget = null; this.emit('sabotage-done', event);
          if (event.trapped) this.notice(`🪤 ${event.name}의 함정에 걸렸다! 고장은 실패했다`, 'bad');
          else this.notice(`${event.name}의 방에 ${event.kind === 'broken' ? '단말기 고장' : '바리케이드'}를 걸었다!`, 'good');
          break;
        case 'sabotaged':
          this.setRemote(event.state); this.publish(); this.emit('sabotaged', event);
          this.notice(`⚠️ ${event.by}이(가) ${event.era}년대 ${event.kind === 'broken' ? '단말기를 고장 냈다!' : '통로에 바리케이드를 쳤다!'}`, 'bad');
          break;
        case 'correction': this.correction = event.player; break;
    }
  }
  stopSocket() {
    clearTimeout(this.reconnectTimer); clearInterval(this.heartbeat);
    const socket = this.socket; this.socket = null; socket?.close();
  }
  leave() {
    this.stopSocket(); this.online = false; this.connected = false; this.players.clear();
    if (this.raid) { this.raid = null; this.emit('raid-end', { aborted: true }); }
    this.me = null; this.scores = null; this.sabotageTarget = null; this.lesson = null;
    this.status = '혼자 연습 중'; this.correction = null;
    this.publish(); this.sessionChanged();
  }
  // Safety net if the server's raid-end never arrives (e.g. the room restarted).
  checkRaidTimeout(now = performance.now()) {
    if (this.raid && now > this.raid.endsAt + 3000) { this.raid = null; this.emit('raid-end', { aborted: true }); this.sessionChanged(); }
  }
  openTerminal(era, at) { if (this.online) this.send({ type: 'open', era, x: at.x, y: at.y }); else this.local.openTerminal(era); }
  openRepair(kind, era, at) { if (this.online) this.send({ type: 'repair', kind, era, x: at.x, y: at.y }); }
  closeTerminal() {
    if (this.online) { this.remote.terminalOpen = false; this.remote.round = null; this.publish(); this.send({ type: 'close' }); }
    else this.local.closeTerminal();
  }
  nextRound() { if (this.online) this.send({ type: 'next' }); else this.local.nextRound(); }
  recall(word) { if (this.online) this.send({ type: 'recall', word }); else return this.local.recall(word); }
  shoot(word) { if (this.online) this.send({ type: 'shoot', word }); else return this.local.shoot(word); }
  verifyIdentity(author, work, swiped) { if (this.online) this.send({ type: 'identify', author, work, swiped }); else return this.local.verifyIdentity(author, work, swiped); }
  classify(id, era) { if (this.online) this.send({ type: 'classify', id, era }); else return this.local.classify(id, era); }
  shelve(id) { if (this.online) this.send({ type: 'shelve', id }); else return this.local.shelve(id); }
  // `stage`: the question on screen when the button was pressed (see GameState.submitExtra).
  submitExtra(value, stage) { if (this.online) this.send({ type: 'extra', value, stage }); else return this.local.submitExtra(value, { stage }); }
  tune(value) {
    if (!this.online) return this.local.tune(value);
    if (this.remote.round?.type === 'frequency' && !this.remote.round.complete && Number.isFinite(value)) { this.remote.round.value = Math.max(0, Math.min(100, Math.round(value))); this.publish(); }
  }
  lockFrequency() { if (this.online) this.send({ type: 'lock', value: this.remote.round?.value }); else return this.local.lockFrequency(); }
  connect(author, work) {
    if (!this.online) return this.local.connect(author, work);
    this.send({ type: 'connect', author, work });
    // A right pair is confirmed at once; a wrong one comes back as a 'wrong' event with its pause.
    return author === work ? 'correct' : undefined;
  }
  pickRepair(id) { if (this.online) this.send({ type: 'pick', id }); }
  // My answer in the class quiz going on. It shows at once; the server's reply is what counts.
  get quizChoice() { return this.quizPick && this.quizPick.id === this.lesson?.quiz?.id ? this.quizPick.choice : null; }
  answerQuiz(choice) {
    const quiz = this.lesson?.quiz;
    if (!this.connected || quiz?.stage !== 'ask' || this.quizChoice != null) return;
    this.quizPick = { id: quiz.id, choice }; this.send({ type: 'quiz', id: quiz.id, choice }); this.sessionChanged();
  }
  finishOpening() { if (this.openingWatched) return; this.openingWatched = true; this.send({ type: 'opening-done' }); this.emit('lesson', this.lesson); }
  startRaid() { this.send({ type: 'raid' }); }
  setTrap(era) { this.send({ type: 'trap', era }); }
  plantBait(value) { this.send({ type: 'bait', value }); }
  cleanse(id, value, at) { this.send({ type: 'cleanse', id, value, x: at.x, y: at.y }); }
  shock() { if (!(performance.now() < this.raid?.protectedUntil)) this.send({ type: 'shock' }); }
  startSabotage() { this.send({ type: 'sabotage-start' }); }
  placeSabotage(kind, era) { this.send({ type: 'sabotage', kind, era }); }
}
