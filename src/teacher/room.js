// Shared teacher-socket model for the teacher console and the view-only TV page.
// Owns the connection (retry + heartbeat) and the room view; pages subscribe and render.
// Live raids form a queue: the one being watched is never interrupted by a newer raid;
// when it ends its result shows for RESULT_MS, then the oldest waiting raid is watched.
// The TV has no room for scores next to a raid, so there the scoreboard gets BOARD_MS first
// (unless the scores are hidden) and the raid with the most time left follows, if enough of it
// is left to watch. A raid the TV could not show leaves its result in the log.
export const RESULT_MS = 3000;
export const BOARD_MS = 8000;
const WORTH_WATCHING_MS = 5000;
// Music and effects of the classroom TV; the console sets them, films keep their own volume.
export const DEFAULT_SOUND = Object.freeze({ music: 70, effects: 70, muted: false });
const CUT_SHORT_MS = 1000;  // more time left than this: a pause, the end or a lost player stopped it
const store = {
  get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { sessionStorage.setItem(key, value); } catch { /* private mode */ } },
};
// Out of the room: the password stays for the next one.
export const forgetRoom = () => store.set('teacher-room', '');
// The TV page on the same computer follows the console from room to room.
export const tvChannel = () => ('BroadcastChannel' in globalThis ? new BroadcastChannel('lit-war-tv') : null);
export const savedLogin = () => ({ room: store.get('teacher-room') ?? '', key: store.get('teacher-key') ?? '' });

// Students away from the game tab: the server sends how long; keep a local start time.
const stampAway = roster => roster.map(p => ({ ...p, awaySince: p.away ? performance.now() - (p.awayFor ?? 0) : null }));
export const awayList = view => view.roster.filter(p => p.online && p.away).sort((a, b) => a.awaySince - b.awaySince);

export function createRoom({ boardMs = 0 } = {}) {
  const listeners = new Set();
  const emit = (type, detail = {}) => { for (const fn of listeners) fn(type, detail); };
  const view = { room: '', lesson: null, endsAt: null, eventEndsAt: null, scores: null, ending: null, results: null, roster: [], feed: [], contam: [], raids: new Map(), watching: null, result: null, sound: null, names: null, quiz: null, quizPlan: null, quizCount: null };
  let socket = null, key = '', fresh = false, retry = 0, fatal = false, heartbeat = null, turnTimer = null, boardUntil = 0;

  const send = data => { if (socket?.readyState !== WebSocket.OPEN) return false; socket.send(JSON.stringify(data)); return true; };
  // `onlyNew` refuses a code that was used before, until the room has let us in.
  function connect(room = view.room, password = key, onlyNew = fresh) {
    view.room = room; key = password; fresh = onlyNew; fatal = false;
    emit('status', { text: retry ? `재접속 중 (${retry}/5)…` : '접속 중…', ok: false });
    const url = new URL(`/api/rooms/${room}`, location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    url.searchParams.set('role', 'teacher'); url.searchParams.set('key', key);
    if (fresh) url.searchParams.set('fresh', '1');
    socket?.close();
    const ws = new WebSocket(url); socket = ws;
    ws.addEventListener('message', ({ data }) => { if (socket === ws) handle(JSON.parse(data)); });
    ws.addEventListener('close', () => {
      if (socket !== ws) return;
      clearInterval(heartbeat);
      if (fatal) return;
      if (retry < 5) { retry++; setTimeout(() => connect(), Math.min(1000 * 2 ** (retry - 1), 8000)); emit('status', { text: `재접속 대기 (${retry}/5)…`, ok: false }); }
      else emit('status', { text: '연결 끊김 · 새로고침 필요', ok: false });
    });
  }
  function setLesson(lesson) {
    view.lesson = lesson;
    view.endsAt = lesson.left == null ? null : performance.now() + lesson.left;
    view.eventEndsAt = lesson.event ? performance.now() + lesson.event.left : null;
    view.quiz = lesson.quiz ? { ...lesson.quiz, endsAt: performance.now() + lesson.quiz.left } : null;
  }
  // ---- raid queue --------------------------------------------------------------------
  const addRaid = raid => { if (raid) view.raids.set(raid.id, { ...raid, endsAt: performance.now() + raid.left }); };
  // The raid that follows the scoreboard: the one with the most time left when its turn is over.
  function upNext() {
    const from = Math.max(performance.now(), boardUntil);
    return [...view.raids.values()].filter(raid => raid.id !== view.watching && raid.endsAt - from >= WORTH_WATCHING_MS).sort((a, b) => b.endsAt - a.endsAt)[0] ?? null;
  }
  function watchNext() {
    const next = boardMs ? upNext()?.id : [...view.raids.keys()][0];
    if (next) watch(next); else showBoard();
  }
  function showBoard() {
    clearTimeout(turnTimer); view.result = null; view.watching = null;
    emit('watch', { raid: null });
  }
  // After a raid (or a reconnect): the scoreboard's turn on the TV, the next raid on the console.
  function takeTurns() {
    if (!boardMs || view.lesson?.sealed) { watchNext(); return; }
    boardUntil = performance.now() + boardMs; showBoard();
    turnTimer = setTimeout(watchNext, boardMs);
  }
  function watch(id) {
    if (!view.raids.has(id)) return;
    clearTimeout(turnTimer); view.result = null; view.watching = id;
    emit('watch', { raid: view.raids.get(id) });
  }
  function endRaid({ id, shocks, stolen }) {
    const raid = view.raids.get(id); if (!raid) return;
    view.raids.delete(id);
    const cut = raid.endsAt - performance.now() > CUT_SHORT_MS;
    if (view.watching !== id) {
      const { attacker, defender } = raid;
      if (boardMs && !cut) addFeed({ at: Date.now(), tone: (shocks ? attacker : defender).team, text: `${shocks ? '🏁' : '💨'} ${attacker.name} → ${defender.name} · ${stolen ? `${stolen}점 탈취` : shocks ? `감전 ${shocks}번` : '완벽 회피!'}` });
      emit('raids'); return;
    }
    view.result = { raid, shocks, stolen, cut };
    emit('raid-result', view.result);
    clearTimeout(turnTimer); turnTimer = setTimeout(takeTurns, RESULT_MS);
  }
  function addFeed(item) { view.feed = [...view.feed.slice(-29), item]; emit('feed', item); }
  function handle(event) {
    switch (event.type) {
      case 'teacher-welcome':
        retry = 0; fresh = false; store.set('teacher-room', view.room); store.set('teacher-key', key);
        Object.assign(view, { scores: event.scores, ending: event.ending ?? null, results: event.results ?? null, roster: stampAway(event.roster), feed: event.feed ?? [], contam: event.contam ?? [], sound: event.sound ?? null, names: event.names ?? null, quizPlan: event.quizPlan ?? null, quizCount: event.quizCount ?? null });
        setLesson(event.lesson);
        view.raids.clear(); view.watching = null; view.result = null; clearTimeout(turnTimer); boardUntil = 0;
        for (const raid of event.raids ?? []) addRaid(raid);
        clearInterval(heartbeat); heartbeat = setInterval(() => send({ type: 'ping' }), 15000);
        emit('status', { text: '연결됨', ok: true });
        emit('welcome');
        if (view.raids.size) takeTurns();
        break;
      case 'lesson': setLesson(event.lesson); emit('lesson'); break;
      case 'scores': view.scores = event.scores; emit('scores'); break;
      case 'ending': view.ending = event.ending; emit('ending'); break;
      case 'results': view.results = event.results; emit('results', { live: true }); break;
      case 'roster': view.roster = stampAway(event.roster); emit('roster'); break;
      case 'feed': addFeed(event.item); break;
      case 'names': view.names = event.names; emit('names'); break;
      case 'sound': view.sound = event.sound; emit('sound'); break;
      case 'quiz-plan': view.quizPlan = event.plan; emit('quiz-plan'); break;
      case 'quiz-count': view.quizCount = event.count; emit('quiz-count'); break;
      case 'contam-log': view.contam = event.log; emit('contam'); break;
      case 'watch-start':
        addRaid(event.raid);
        if (!view.watching && !view.result && (performance.now() >= boardUntil || view.lesson?.sealed)) watch(event.raid.id); else emit('raids');
        break;
      case 'watch-move': {
        const raid = view.raids.get(event.id); if (!raid) break;
        raid[event.role].player = event.player;
        if (view.watching === event.id) emit('watch-move', event);
        break;
      }
      case 'watch-shock': {
        const raid = view.raids.get(event.id); if (!raid) break;
        Object.assign(raid, { shocks: event.shocks, stolen: event.totalStolen });
        if (event.defender) raid.defender.player = event.defender;
        if (view.watching === event.id) emit('watch-shock', event);
        break;
      }
      case 'watch-end': endRaid(event); break;
      case 'error':
        if (event.fatal) { fatal = true; clearInterval(heartbeat); }
        emit('error', { message: event.message, fatal: Boolean(event.fatal), taken: Boolean(event.taken) });
        break;
    }
  }
  return { view, send, connect, watch, upNext, subscribe: fn => { listeners.add(fn); return () => listeners.delete(fn); } };
}

// ---- shared formatting -----------------------------------------------------------------
export const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
export const timeLeft = view => (view.endsAt != null ? view.endsAt - performance.now() : view.lesson?.left ?? null);
export const feedTime = at => new Date(at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
// Four digits: quick to type on any keyboard, with no Korean/English switch and no look-alikes.
export const newCode = () => String(1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
// The QR goes straight to the game. By hand students type the shorter address: gugeo.party
// forwards number codes to the game, those of a class (0301) too (dist/_redirects in the gugeo repo).
const GAME_HOST = '2030.gugeo.party', SHORT_HOST = 'gugeo.party';
export const joinUrl = room => new URL(`/${room}`, location.href).href;
export function joinHost(room, host = location.host) {
  if (/^(localhost|[\d.]+)(:\d+)?$/.test(host)) return host;
  return /^\d{4}$/.test(room) ? SHORT_HOST : GAME_HOST;
}
