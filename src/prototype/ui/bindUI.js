import { bindFrequency } from './bindFrequency.js';
import { bindRepair } from './bindRepair.js';
import { bindSabotage } from './bindSabotage.js';
import { bindContam } from './bindContam.js';
import { bindHud } from './bindHud.js';
import { bindStrip } from './bindStrip.js';
import { bindNewMissions } from './bindNewMissions.js';
import { bindMistakes } from './bindMistakes.js';
import { bindMissionFrame } from './missionFrame.js';
import { showHint, showWrong } from './hintLine.js';
import { MISSION_LABEL } from '../minigames/missionTypes.js';
import { bindWiringDrag } from './wiringDrag.js';
import { roundRecords, eraLabel } from '../minigames/wiring.js';
import { reviewLines } from '../minigames/review.js';
import { FLAWLESS_POINTS, MISSION_POINTS, rightsAt } from '../../shared/rules.js';
export function bindUI(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#terminal'), feedback = $('#terminal-feedback');
  bindFrequency(state); bindRepair(state); bindSabotage(state); bindNewMissions(state); bindContam(state); bindMissionFrame(state);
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
  const select = id => {
    selected = id;
    document.querySelectorAll('[data-author]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.author === id)));
    showHint(feedback, `${records.find(r => r.id === id).author}의 작품을 골라라.`);
  };
  const connect = id => {
    if (!selected) { showHint(feedback, '왼쪽에서 작가를 먼저 골라라.'); return; }
    const author = selected;
    selected = null;
    document.querySelectorAll('[data-author]').forEach(button => button.setAttribute('aria-pressed', 'false'));
    const result = state.connect(author, id);
    if (result === 'incorrect') wrongPair();
    // The tutorial answers at once: its completion line may already be on screen, or the last pair
    // of the alert exercise has already closed this window for the bait.
    else if (result === 'correct' && state.snapshot.round?.complete === false) {
      const r = records.find(r => r.id === id);
      showHint(feedback, `연결 복구 · ${r.author} 「${r.title}」 · ${r.keyword}`);
    }
  };
  const wrongPair = () => showWrong(feedback, '잘못된 연결이다. 작가와 작품을 다시 확인하라.');
  state.events.addEventListener('wrong', () => { if (state.snapshot.round?.type === 'wiring') wrongPair(); });
  const makePort = (record, side) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'port';
    button.dataset[side] = record.id;
    button.textContent = side === 'author' ? record.author : record.title;
    if (side === 'author') {
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => select(record.id));
    } else button.addEventListener('click', () => connect(record.id));
    return button;
  };
  const cancelDrag = bindWiringDrag($('#wiring-board'), {
    onSelect: select,
    onConnect: (author, work) => { selected = author; connect(work); },
    onCancel: () => {
      selected = null;
      document.querySelectorAll('[data-author]').forEach(button => button.setAttribute('aria-pressed', 'false'));
      showHint(feedback, '연결 취소. 반대편 단자 위에서 놓아라.');
    },
  });
  // ---- completion screen: what was earned and where to go next ----
  let finished = null, nextKey = '';
  const node = (tag, className, ...children) => { const el = document.createElement(tag); el.className = className; el.append(...children); return el; };
  const keys = (...names) => names.map(name => node('kbd', '', name));
  const showEarned = () => {
    const red = state.me?.team === 'red', { sabotage, raid } = rightsAt(state.me?.missions ?? 0);
    const earned = [
      sabotage && { icon: '🛠', name: red ? '단말기 고장' : '바리케이드', use: red ? '상대 단말기 하나를 고장 낸다' : '상대 방 통로 하나를 막는다', press: [...keys('1'), ' 누르기'] },
      raid && { icon: '⚡', name: '실시간 공격', use: '상대 방에 쳐들어가 점수를 빼앗는다', press: [...keys('2', '2'), ' 두 번 누르기'] },
    ].filter(Boolean);
    $('#earned-rights').hidden = !earned.length;
    if (!earned.length) return false;
    $('#earned-rights').replaceChildren(
      node('strong', 'earned-title', `미션 ${state.me.missions}개 달성 · ${earned.length > 1 ? `권한 ${earned.length}개` : '새 권한'} 획득`),
      node('div', 'earned-list', ...earned.map(({ icon, name, use, press }) => node('div', 'earned-right', node('b', '', `${icon} ${name}`), node('span', '', use), node('span', 'earned-key', ...press)))),
      node('small', '', '기록실로 돌아가 키를 누르거나 아래쪽 버튼으로 쓴다.'),
    );
    return true;
  };
  // The recommendation decides which of the two equal buttons stands out, so students are not
  // drawn into replaying the same terminal. It is refreshed every frame, like the arrow.
  const showNext = recommend => {
    if (!finished) return;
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
      showHint(feedback, '작가를 먼저 누른다. 작품까지 끌어도 된다.');
    }
    previousRound = signature;
    $('#wiring-board').hidden = !round;
    document.querySelectorAll('.port').forEach(button => {
      const matched = round?.matched.includes(button.dataset.author ?? button.dataset.work) ?? false;
      button.disabled = matched;
      button.classList.toggle('matched', matched);
    });
    $('#wires').replaceChildren();
    round?.matched.forEach(id => {
      const from = records.findIndex(r => r.id === id) * 78 + 32;
      const to = round.order.indexOf(id) * 78 + 32;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M 0 ${from} C 45 ${from}, 55 ${to}, 100 ${to}`);
      $('#wires').append(path);
    });
    $('#mission-done').hidden = !complete;
    feedback.classList.toggle('done', complete);
    // Sabotage or bait can republish the state while the result is on screen; draw it once.
    if (!complete) finished = null;
    else if (!finished) {
      showHint(feedback, `${state.me?.team === 'red' ? '원본 탈취 완료 · 인간의 기록으로 빼돌렸다' : `${MISSION_LABEL[missionRound.type]} 완료`} · ${eraLabel(era)} +${missionRound.points}점`);
      if (!missionRound.mistakes) feedback.append(' ', node('span', 'bonus-sum', `완료 ${MISSION_POINTS} + 실수 없음 ${FLAWLESS_POINTS}`));
      $('#restored-records').replaceChildren(...reviewLines(missionRound).map(line => node('p', '', line)));
      finished = { era, earned: showEarned() };
      nextKey = ''; showNext(null);
    }
    if (open && !dialog.open && terminalReveal === null) {
      // Let the player settle at the controls before the modal covers the scene.
      terminalReveal = setTimeout(() => {
        terminalReveal = null;
        if (state.snapshot.terminalOpen && state.snapshot.terminal && !dialog.open) dialog.showModal();
      }, 500);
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
    const { open, target, raid, inRange, stunned, recommend } = context;
    showNext(recommend);
    const key = `${open}:${target?.action}:${target?.kind}:${target?.era}:${raid?.role}:${inRange}:${stunned}:${recommend?.era}:${recommend?.reason}`;
    if (key === lastContext) return;
    lastContext = key;
    let prompt = '', status;
    if (raid?.role === 'attacker') {
      prompt = inRange ? '<kbd>SPACE</kbd> 감전!' : '';
      status = inRange ? '사정거리 안! 스페이스바를 눌러라' : '상대에게 다가가라';
    } else if (raid?.role === 'defender') {
      status = stunned ? '감전! 잠시 움직일 수 없다' : '침입자에게서 도망쳐라!';
    } else if (open) status = '작업 중 · 이동 잠금';
    else if (target?.action === 'open') { prompt = `<kbd>E</kbd> ${eraLabel(target.era)} 기록 열기`; status = '접속 가능 · E 키를 눌러라'; }
    else if (target?.action === 'cleanse') { prompt = `<kbd>E</kbd> 🧪 오염된 기록 정화`; status = '가짜 기록 발견 · E 키로 정화 (기회 한 번)'; }
    else if (target?.action === 'repair') { prompt = `<kbd>E</kbd> ${target.kind === 'broken' ? '고장 난 단말기 수리' : '바리케이드 치우기'}`; status = '방해 공작 발견 · E 키로 수리'; }
    else status = recommend ? `➜ 추천 ${recommend.label} · ${recommend.reason}` : '단말기에 접근하라';
    $('#interaction').classList.toggle('shock-prompt', raid?.role === 'attacker');
    $('#interaction').innerHTML = prompt;
    $('#interaction').hidden = !prompt;
    $('#status').textContent = status;
  };
}
