import { RoomEngine } from '../server/RoomEngine.js';
import { GameState } from './prototype/state/GameState.js';
import { map, doorFor, validPosition } from './prototype/map.js';
import { allRecords, wiringRecords } from './prototype/minigames/wiring.js';
import { TEAM_INFO } from './prototype/teams.js';
import { bindQuiz } from './prototype/ui/bindQuiz.js';
import { stayMs } from './prototype/ui/bindRadio.js';
import { SIDE, createClassCheck, eraCount, overtaken } from './tutorial/classCheck.js';
import { linesFor } from './tutorial/lines.js';
import { createVoice } from './tutorial/voice.js';
import './tutorial-preview.css';

export function startTraining(state) {
  const params = new URLSearchParams(location.search);
  const red = params.get('team') === 'red';
  // The page that opened the exercise knows the student's name. It is handed over on the frame, never in the address.
  const who = window.frameElement?.dataset.who ?? '';
  const room = new RoomEngine();
  // Works of the eras the class does not play stay out of the exercise too. Its own era is the exercise.
  const firstTerminal = map.terminals[4];
  room.lesson.closed = (params.get('closed') ?? '').split(',').filter(era => era !== firstTerminal.era && map.terminals.some(t => t.era === era));
  const joinBot = () => room.join('bot', '연습 상대', 'bot');
  if (red) joinBot();
  room.join('student', who || '기록원', 'student');
  if (!red) joinBot();
  const student = room.sessions.get('student');
  const bot = room.sessions.get('bot');
  student.game = new GameState({ missions: 4 }, Math.random, () => room.openEras);
  // Practice scoreboard: my team leads everywhere except the exercise era, which it trails
  // by 5 points, so the real recommendation rule picks that terminal.
  const mine = student.profile.team, theirs = mine === 'blue' ? 'red' : 'blue';
  for (const era of Object.keys(room.scores)) Object.assign(room.scores[era], era === firstTerminal.era ? { [mine]: 20, [theirs]: 25 } : { [mine]: 30, [theirs]: 10 });
  Object.assign(state, { online: true, connected: true, name: student.name, room: '연습', status: '튜토리얼',
    me: room.me('student'), scores: room.scores, players: room.sessions });
  state.setRemote(room.state('student'));
  state.correction = { x: 218, y: firstTerminal.y };
  const lines = linesFor(mine, { who, era: firstTerminal.era, gap: 5, mates: SIDE - 1, ...eraCount(overtaken(room.scores, mine, firstTerminal.era), mine) });
  const voice = createVoice(mine), inMission = createVoice(mine, { small: true }), inCheck = createVoice(mine, { small: true });
  bindQuiz(state, { voice: inCheck.root });
  document.querySelector('.top-news').append(voice.root);   // One column with the news: neither can cover the other.
  document.querySelector('#terminal .dialog-body').prepend(inMission.root);
  const say = id => voice.scene(lines.scenes[id]);
  let phase = 'move';
  const start = { ...state.correction };
  state.training = {
    goal: null,
    recommendEra: null,
    canInteract(target) {
      return target.era === firstTerminal.era && (((phase === 'terminal' || phase === 'alert-mission') && target.action === 'open') || (phase === 'cleanse' && target.action === 'cleanse') || (phase === 'repair' && target.action === 'repair'));
    },
    onPosition(player) {
      if (phase !== 'move' || Math.hypot(player.x - start.x, player.y - start.y) < 24) return;
      phase = 'terminal';
      this.goal = firstTerminal;
      this.recommendEra = firstTerminal.era;
      say('terminal');
    },
  };
  say('move');
  const talkThrough = round => {
    const { wiring, pair, wrong, won, bait } = lines.mission, done = round.matched.length;
    if (phase === 'alert-mission') return bait;
    if (round.complete) { const score = room.scores[firstTerminal.era]; return won(score[mine] - score[theirs]); }
    // What is said about a mistake belongs to that mistake. The next right answer brings the usual words back.
    if (round.pausedUntil > Date.now()) return wrong;
    return done ? pair(done, round.order.length - done) : wiring;
  };
  // The exercise is short and has its own way out: no menu, no full screen.
  const nav = document.querySelector('.keys');
  nav.replaceChildren();
  function button(label, fn) {
    const el = document.createElement('button');
    el.className = 'key-word'; el.textContent = label; el.onclick = fn; nav.append(el);
  }
  function exit() {
    if (parent !== window) parent.postMessage('training-exit', location.origin);
    else location.assign('./');
  }
  // Free practice can switch sides; the required pre-game run keeps the student's real team.
  if (!params.has('required')) {
    const picker = document.createElement('div');
    picker.className = 'training-team'; picker.setAttribute('role', 'group'); picker.setAttribute('aria-label', '연습할 진영');
    for (const team of ['blue', 'red']) {
      const el = document.createElement('button');
      el.type = 'button'; el.className = `key-word ${team}`; el.textContent = TEAM_INFO[team].short;
      const current = (team === 'red') === red;
      el.setAttribute('aria-pressed', String(current));
      el.onclick = () => {
        if (current) return;
        const url = new URL(location.href); url.searchParams.set('team', team); url.searchParams.delete('step');
        location.replace(url);
      };
      picker.append(el);
    }
    nav.append(picker);
    button('연습 나가기', exit);
  }

  function startContamination(id = 'alert') {
    state.correction = { ...start };
    state.training.goal = firstTerminal;
    // Keep the classroom event open while the learner reads or retries the exercise.
    room.lesson.event = { endsAt: Infinity };
    say(id);
    if (red) {
      phase = 'alert-mission';
      return;
    }
    phase = 'cleanse';
    const record = wiringRecords[firstTerminal.era][0];
    const fake = Object.values(wiringRecords).flat().find(other => other.author !== record.author);
    bot.bait = { era: firstTerminal.era, recordId: record.id, field: 'author', truth: record.author, options: [record.author, fake.author] };
    deliver(room.command('bot', { type: 'bait', value: fake.author }));
  }

  // The last step: the emergency record check, about the record whose truth the alert has just shown.
  let check = null, behind = null, answered = false, opensAt = null;
  function startCheck(truth) {
    phase = 'check'; room.lesson.event = null; state.training.goal = null;
    const record = allRecords.find(item => item.title === truth.title && item.author === truth.author);
    behind = overtaken(room.scores, mine, firstTerminal.era); opensAt = null;
    check = createClassCheck({ team: mine, record, scores: behind });
  }
  function follow(change) {
    if (!change) return;
    const { stage, lesson, choice, missed, right } = change, { check: words } = lines;
    if (!stage && !answered) { follow(check.start()); return; } // Nobody answered: once more.
    Object.assign(room.scores, structuredClone(change.scores)); answered = choice != null;
    if (!stage) { state.setLesson(null, false); check = null; completeTraining(); state.sessionChanged(); return; }
    if (stage === 'notice') state.quizPick = null;
    inCheck.speak(stage === 'hold' ? answered ? words.sent : words.unsent : stage === 'result' ? missed ? words.missed : (right ? words.right : words.wrong)(change) : words[stage]);
    state.setLesson(lesson, false); state.sessionChanged();
  }
  // It opens by itself, as in a lesson, but not before the record of the alert is read and closed and the voice was heard.
  function runCheck() {
    if (opensAt == null) {
      if (document.querySelector('dialog[open]')) return;
      Object.assign(room.scores, structuredClone(behind)); state.sessionChanged();
      say('quiz'); opensAt = performance.now() + stayMs(lines.scenes.quiz);
    } else if (performance.now() >= opensAt) follow(state.lesson ? check.tick() : check.start());
  }

  function completeTraining() {
    phase = 'done';
    say('done');
    if (parent !== window) voice.end('준비 완료', () => parent.postMessage('training-finished', location.origin));
    else voice.end('다시 연습', () => location.reload());
  }

  function deliver(messages) {
    for (const {to, data} of messages) {
      if (to !== 'student' && to !== '*') continue;
      if (data.type === 'error') state.notice(data.message, 'warn');
      else state.applyGameEvent(data);
      if (data.type === 'state' && data.state.round?.type === 'wiring') inMission.speak(talkThrough(data.state.round));
      if (data.type === 'state' && phase === 'mission' && !data.state.terminalOpen) {
        phase = 'terminal';
        state.training.goal = firstTerminal;
        state.training.recommendEra = firstTerminal.era;
        say('back');
      }
      if (data.type === 'bait-offer' && phase === 'alert-mission') {
        // The offer opens over the completed terminal. Return to the map under it.
        deliver(room.command('student', { type: 'close' }));
        phase = 'bait';
      }
      if ((phase === 'bait' && data.type === 'bait-result') || (phase === 'cleanse' && data.type === 'cleanse-result')) {
        if (data.ok || data.correct) startCheck(data.truth);
        else startContamination('retry');
      }
      if (data.type === 'right' && phase === 'mission') {
        phase = 'sabotage';
        say('sabotage');
      }
      if (data.type === 'sabotage-done' && phase === 'sabotage') {
        // The fifth mission also gave the first live-raid right.
        phase = 'raid';
        say('raid');
      }
      if (data.type === 'state' && phase === 'repair' && data.result === 'repaired') {
        phase = 'repaired';
        state.training.goal = null;
      }
      if (data.type === 'state' && phase === 'repaired' && !data.state.terminalOpen) {
        phase = 'defend';
        bot.profile.raidRights = 1;
        queueMicrotask(() => deliver(room.command('bot', { type: 'raid' })));
      }
      if (data.type === 'raid') {
        say(data.role === 'attacker' ? 'chase' : 'flee');
        if (data.role === 'defender') state.correction = { x: map.entry.x, y: map.entry.y - 90 };
      }
      if (data.type === 'raid-end') {
        if (phase === 'raid') {
          phase = 'repair';
          const kind = red ? 'barricade' : 'broken';
          const door = doorFor(firstTerminal.era);
          state.training.goal = red ? { x: door.x + door.width / 2, y: door.y + door.height / 2 } : firstTerminal;
          state.correction = { ...start };
          bot.profile.sabotageRights = 1;
          room.command('bot', { type: 'sabotage-start' });
          deliver(room.command('bot', { type: 'sabotage', era: firstTerminal.era, kind }));
          // Keep the practice obstacle available even if the learner takes a break.
          if (kind === 'barricade') {
            student.game.removeSabotage(item => item.kind === kind);
            student.game.addSabotage({ kind, era: firstTerminal.era, by: bot.name, until: null });
            state.setRemote(room.state('student'));
          }
          say('repair');
        } else if (phase === 'defend') {
          startContamination();
        }
      }
    }
    state.sessionChanged();
  }
  state.send = message => {
    if (message.type === 'quiz') { if (!check) return; const { pick, change } = check.answer(message); if (pick) state.quizPick = pick; follow(change); return; }
    if (message.type === 'raid' && phase !== 'raid') { if (phase === 'sabotage') voice.remark(lines.order); return; }
    if (message.type === 'next' || message.type === 'trap' || message.type === 'sabotage-start' && phase !== 'sabotage') return;
    if (message.type === 'open') {
      if ((phase !== 'terminal' && phase !== 'alert-mission') || message.era !== firstTerminal.era) return;
      const result = room.command('student', message);
      if (!student.game.snapshot.terminalOpen) { deliver(result); return; }
      student.game.chooseGame('wiring');
      if (phase !== 'alert-mission') phase = 'mission';
      state.training.goal = null;
      state.training.recommendEra = null;
      deliver([{ to: 'student', data: { type: 'state', state: room.state('student') } }]);
      return;
    }
    deliver(room.command('student', message));
  };
  document.body.classList.add('guided-training');
  if (parent === window && params.get('step') === 'contamination') startContamination();
  if (parent === window && params.get('step') === 'check') startCheck(wiringRecords[firstTerminal.era][0]);
  const timer = setInterval(() => {
    if (check) runCheck();
    if (!state.raid) return;
    deliver(room.tick());
    if (!state.raid) return;
    if (phase === 'raid' && !bot.player) {
      deliver(room.command('bot', { type: 'move', x: map.entry.x, y: map.entry.y - 60, moving: false, direction: 'down' }));
    } else if (phase === 'raid' && student.player && bot.player) {
      // Short, slower strides give the student time to catch up and use SPACE.
      const dx = bot.player.x - student.player.x, dy = bot.player.y - student.player.y;
      if (Math.hypot(dx, dy) < 115) {
        const away = Math.atan2(dy, dx);
        for (const angle of [away, away + .7, away - .7, away + 1.5, away - 1.5]) {
          const vx = Math.cos(angle), vy = Math.sin(angle);
          const x = bot.player.x + vx * 6, y = bot.player.y + vy * 6;
          if (!validPosition(x, y)) continue;
          const direction = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
          deliver(room.command('bot', { type: 'move', x, y, moving: true, direction }));
          break;
        }
      }
    } else if (phase === 'defend' && student.player && bot.player) {
      const dx = student.player.x - bot.player.x, dy = student.player.y - bot.player.y;
      const dist = Math.hypot(dx,dy) || 1;
      const x = bot.player.x + dx / dist * 9, y = bot.player.y + dy / dist * 9;
      if (validPosition(x,y)) deliver(room.command('bot', { type: 'move', x, y, moving: true, direction: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up') }));
      if (dist <= 40) deliver(room.command('bot', { type: 'shock' }));
    }
  }, 100);
  window.addEventListener('pagehide', () => clearInterval(timer), {once:true});
}
