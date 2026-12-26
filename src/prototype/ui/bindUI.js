import { bindFrequency } from './bindFrequency.js';
import { bindRepair } from './bindRepair.js';
import { bindSabotage } from './bindSabotage.js';
import { bindContam } from './bindContam.js';
import { bindTrap } from './bindTrap.js';
import { bindHud } from './bindHud.js';
import { bindStrip } from './bindStrip.js';
import { bindNewMissions } from './bindNewMissions.js';
import { bindMistakes } from './bindMistakes.js';
import { bindMissionFrame } from './missionFrame.js';
import { showHint, showWrong } from './hintLine.js';
import { MISSION_LABEL } from '../minigames/missionTypes.js';
import { bindWiringDrag } from './wiringDrag.js';
import { switchboard } from './switchboard.js';
import { roundRecords, eraLabel } from '../minigames/wiring.js';
import { reviewLines } from '../minigames/review.js';
import { tile } from '../../shared/tiles.js';
import { FIRST_VISIT_POINTS, FLAWLESS_POINTS, MISSION_POINTS, rightsAt } from '../../shared/rules.js';
import { TEAM_INFO } from '../teams.js';
export function bindUI(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#terminal'), feedback = $('#terminal-feedback');
  bindFrequency(state); bindRepair(state); bindSabotage(state); bindNewMissions(state); bindContam(state); bindTrap(state); bindMissionFrame(state);
  const hudTick = bindHud(state), stripTick = bindStrip(state);
  let terminalReveal = null;
  let selected = null, previousRound = null, records = [];
  const close = () => { cancelDrag(); selected = null; state.closeTerminal(); };
  $('#close-terminal').addEventListener('click', close);
  $('#return-game').addEventListener('click', close);
  $('#next-round').addEventListener('click', () => { selected = null; state.nextRound(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && state.snapshot.terminalOpen) { event.preventDefault(); close(); }
  });
  const port = (side, id) => id && document.querySelector(`.port[data-${side}="${id}"]`);
  const drawCords = () => {
    const { round } = state.snapshot, matched = round?.type === 'wiring' ? round.matched : [];
    cords.show(matched.map(id => [port('author', id), port('work', id)]).filter(([author, work]) => author && work), port('author', selected));
  };
  const choose = id => {
    selected = id;
    document.querySelectorAll('[data-author]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.author === id)));
    drawCords();
  };
  const select = id => {
    choose(id);
    showHint(feedback, `${records.find(r => r.id === id).author}의 작품을 고르자.`);
  };
  const connect = id => {
    if (!selected) { showHint(feedback, '왼쪽에서 작가를 먼저 고르자.'); return; }
    const author = selected;
    choose(null);
    const result = state.connect(author, id);
    if (result === 'incorrect') wrongPair();
    // The tutorial answers at once: its completion line may already be on screen, or the last pair
    // of the alert exercise has already closed this window for the bait.
    else if (result === 'correct' && state.snapshot.round?.complete === false) {
      const r = records.find(r => r.id === id);
      showHint(feedback, `연결 복구 · ${r.author} 「${r.title}」 · ${r.keyword}`);
    }
  };
  const wrongPair = () => showWrong(feedback, '흠... 이 짝이 아니다. 다시 연결하자.');
  state.events.addEventListener('wrong', () => { if (state.snapshot.round?.type === 'wiring') wrongPair(); });
  const makePort = (record, side) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'port';
    button.dataset[side] = record.id;
    const name = document.createElement('span'), socket = document.createElement('span'), lamp = document.createElement('span');
    name.className = 'name'; socket.className = 'socket'; lamp.className = 'lamp';
    name.textContent = side === 'author' ? record.author : record.title;
    name.classList.toggle('long', name.textContent.length > 15);
    socket.append(lamp); button.append(name, socket);
    if (side === 'author') {
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => select(record.id));
    } else button.addEventListener('click', () => connect(record.id));
    return button;
  };
  const cords = switchboard($('#wiring-board'));
  const cancelDrag = bindWiringDrag($('#wiring-board'), {
    cords,
    onSelect: select,
    onConnect: (author, work) => { selected = author; connect(work); },
    onCancel: () => {
      choose(null);
      showHint(feedback, '연결 취소. 반대편 단자 위에서 놓자.');
    },
  });
  // ---- completion screen: what was earned and where to go next ----
  let finished = null, nextKey = '';
  const node = (tag, className, ...children) => { const el = document.createElement(tag); el.className = className; el.append(...children); return el; };
  const keys = (...names) => names.map(name => node('kbd', '', name));
  const picture = name => { const holder = document.createElement('template'); holder.innerHTML = tile(name, state.me?.team, 34); return holder.content.firstChild; };
  const showEarned = () => {
    const team = state.me?.team ?? 'blue', { tool, icon } = TEAM_INFO[team], { sabotage, raid } = rightsAt(state.me?.missions ?? 0);
    const earned = [
      sabotage && { icon, name: tool, use: team === 'red' ? '상대 단말기 하나 고장' : '상대 방 통로 하나 봉쇄', press: [...keys('1'), ' 누르기'] },
      raid && { icon: 'bolt', name: '실시간 공격', use: '상대 방에 침입해 점수 탈취', press: [...keys('2', '2'), ' 두 번 누르기'] },
    ].filter(Boolean);
    $('#earned-rights').hidden = !earned.length;
    if (!earned.length) return false;
    $('#earned-rights').replaceChildren(
      node('strong', 'earned-title', `미션 ${state.me.missions}개 달성 · ${earned.length > 1 ? `권한 ${earned.length}개` : '새 권한'} 획득`),
      node('div', 'earned-list', ...earned.map(({ icon, name, use, press }) => node('div', 'earned-right', node('b', '', picture(icon), name), node('span', '', use), node('span', 'earned-key', ...press)))),
      node('small', '', '기록실로 돌아가서 쓰자. 키나 아래쪽 버튼을 누르면 된다.'),
    );
    return true;
  };
  // The recommendation decides which of the two equal buttons stands out, so students are not
  // drawn into replaying the same terminal. It is refreshed every frame, like the arrow.
  const showNext = recommend => {
    if (!finished || finished.practice) return;
    const away = Boolean(recommend) && recommend.era !== finished.era;
    const key = `${recommend?.era}:${recommend?.reason}`;
    if (key === nextKey) return;
    nextKey = key;
    $('#next-terminal').hidden = !recommend;
    if (recommend) $('#next-terminal').replaceChildren('➜ 추천 ', node('b', '', away ? recommend.label : `여기 ${recommend.label}`), ` · ${recommend.reason}`);
    const leave = finished.earned || away;
    $('#return-game').textContent = finished.earned ? '기록실로 돌아가 권한 쓰기' : away ? `나가서 ${recommend.label}로 가기` : '기록실로 돌아가기';
    $('#next-round').textContent = `여기서 한 판 더 +${MISSION_POINTS}`;
    $('#return-game').classList.toggle('primary', leave); $('#next-round').classList.toggle('primary', !leave);
  };
  state.subscribe(({ terminalOpen, terminal, round: currentRound }) => {
    const missionRound = currentRound && currentRound.type !== 'repair' ? currentRound : null;
    const era = missionRound?.era ?? terminal;
    const open = terminalOpen && Boolean(terminal);
    records = roundRecords(missionRound);
    const round = missionRound?.type === 'wiring' ? missionRound : null;
    const complete = Boolean(missionRound?.complete);
    if (era) {
      $('#terminal-title').textContent = `${eraLabel(era)} ${state.me?.team === 'red' ? '원본 탈취' : '기록 복원'}`;
    }
    $('#wiring-panel').hidden = !round || complete;
    $('#mission-type').textContent = missionRound ? `${missionRound.resumed && !complete ? '이어서 · ' : ''}${MISSION_LABEL[missionRound.type]}` : '미션 로딩 중…';
    // This line belongs to wiring and to the completion message; the other missions have their own.
    if (!round && !complete) showHint(feedback);
    // Rebuild only for a new round; preserve focus and DOM on individual connections.
    const signature = round ? `${round.era}:${round.order.join(',')}:${round.matched.length === 0}` : null;
    if (round && (previousRound === null || (round.matched.length === 0 && signature !== previousRound))) {
      selected = null;
      $('#author-ports').replaceChildren(...records.map(r => makePort(r, 'author')));
      $('#work-ports').replaceChildren(...round.order.map(id => makePort(records.find(r => r.id === id), 'work')));
      showHint(feedback, '작가를 먼저 누르자. 전선을 끌어서 꽂아도 된다.');
    }
    previousRound = signature;
    $('#wiring-board').hidden = !round;
    document.querySelectorAll('.port').forEach(button => {
      const matched = round?.matched.includes(button.dataset.author ?? button.dataset.work) ?? false;
      button.disabled = matched;
      button.classList.toggle('matched', matched);
    });
    drawCords();
    $('#mission-done').hidden = !complete;
    feedback.classList.toggle('done', complete);
    // Sabotage or bait can republish the state while the result is on screen; draw it once.
    if (!complete) finished = null;
    else if (!finished) {
      showHint(feedback);
      feedback.append(node('strong', 'done-word', state.me?.team === 'red' ? '탈취 완료' : '복원 완료'));
      const sum = [`완료 ${MISSION_POINTS}`, ...(missionRound.mistakes ? [] : [`실수 없음 ${FLAWLESS_POINTS}`]), ...(missionRound.first ? [`첫 방문 ${FIRST_VISIT_POINTS}`] : [])];
      if (!missionRound.practice) feedback.append(' ', node('span', 'done-score', node('span', 'done-points', `+${missionRound.points}점`), ' ', ...(sum.length > 1 ? [node('span', 'bonus-sum', sum.join(' + '))] : [])));
      $('#restored-records').replaceChildren(...reviewLines(missionRound).map(line => { const [name, about] = line.split(' — '); return node('p', '', node('b', '', name), node('span', '', about.replaceAll(' · ', '\u00a0· '))); }));
      finished = { era, earned: showEarned(), practice: missionRound.practice };
      nextKey = ''; showNext(null);
      if (finished.practice) {
        $('#next-terminal').hidden = true;
        $('#next-round').textContent = '한 판 더'; $('#return-game').textContent = '미션 고르기';
        $('#next-round').classList.add('primary'); $('#return-game').classList.remove('primary');
      }
    }
    if (open && !dialog.open && terminalReveal === null) {
      // Let the player settle at the controls before the modal covers the scene. From the list nobody walks there.
      terminalReveal = setTimeout(() => {
        terminalReveal = null;
        if (state.snapshot.terminalOpen && state.snapshot.terminal && !dialog.open) dialog.showModal();
      }, missionRound?.practice ? 0 : 500);
    } else if (!open && terminalReveal !== null) {
      clearTimeout(terminalReveal);
      terminalReveal = null;
    }
    if (!open && dialog.open) { cancelDrag(); dialog.close(); $('#game').focus({ preventScroll: true }); }
  });
  const restTick = bindMistakes(state);
  let lastContext = '';
  return context => {
    hudTick(context); stripTick(); restTick();
    const { open, target, raid, inRange, recommend } = context;
    showNext(recommend);
    const key = `${open}:${target?.action}:${target?.kind}:${target?.era}:${raid?.role}:${inRange}:${recommend?.era}:${recommend?.reason}`;
    if (key === lastContext) return;
    lastContext = key;
    // The prompt says what a key does here; the line below it only why a terminal is recommended.
    let prompt = '', status = '';
    if (raid) { if (raid.role === 'attacker' && inRange) prompt = '<kbd>SPACE</kbd> 감전!'; }
    else if (open) prompt = '';
    else if (target?.action === 'open') prompt = `<kbd>E</kbd> ${eraLabel(target.era)} 기록 열기`;
    else if (target?.action === 'cleanse') prompt = '<kbd>E</kbd> 오염된 기록 정화 · 기회 한 번';
    else if (target?.action === 'repair') prompt = `<kbd>E</kbd> ${target.kind === 'broken' ? '고장 난 단말기 수리' : '바리케이드 치우기'}`;
    else if (recommend) status = recommend.reason;
    $('#interaction').classList.toggle('shock-prompt', raid?.role === 'attacker');
    $('#interaction').innerHTML = prompt;
    $('#interaction').hidden = !prompt;
    $('#tip-era').textContent = recommend?.label ?? ''; $('#status').textContent = status; $('.tip').hidden = !status;
  };
}
