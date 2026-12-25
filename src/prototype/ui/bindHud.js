import { ERAS, eraLabel } from '../minigames/wiring.js';
import { TEAM_INFO, SOLO_INFO, teamName, teamShort } from '../teams.js';
import { eraOwner, isClose } from '../../shared/eras.js';
import { icon, iconNode } from '../../shared/icons.js';
import { BAIT_POINTS, CLEANSE_POINTS, MAX_TRAP_ERAS, SABOTAGE_EVERY, nextRights } from '../../shared/rules.js';
import { lessonClock } from './lessonClock.js';
// Team badge, mission progress, the three slots, era scoreboard, and the clocks of a raid and of the alert.
// What is said in words is in bindNews.js.
export function bindHud(state) {
  const $ = selector => document.querySelector(selector);
  $('#use-raid').addEventListener('click', () => { state.startRaid(); $('#game').focus({ preventScroll: true }); });
  $('#use-sabotage').addEventListener('click', () => state.startSabotage());
  $('#use-raid .slot-icon').innerHTML = icon('bolt', 26);
  $('#use-trap .slot-icon').innerHTML = icon('trap', 26);
  // A word above a slot about the slot itself: why it does nothing, or that it wants a second press.
  const saying = document.createElement('span');
  saying.className = 'slot-say'; saying.setAttribute('role', 'status');
  let quiet = null;
  state.events.addEventListener('slot', ({ detail: { slot, text, ms = 2200 } }) => {
    clearTimeout(quiet);
    if (!text) { saying.remove(); return; }
    saying.textContent = text; $(slot).append(saying);
    quiet = setTimeout(() => saying.remove(), ms);
  });
  state.events.addEventListener('raid', () => saying.remove());
  // Compact era map (top right of the game): 8 cells coloured by the leading team, with a
  // yellow ring for a close match (<=10 points). Solo practice shows personal points instead.
  let recommended = null;
  const renderBoard = () => {
    const { teams, scores, sealed } = state.board;
    if (sealed) {
      $('#board-title').replaceChildren(iconNode('lock', 13), ' 점수 비공개');
      $('#board-total').innerHTML = '<b class="c-blue">?</b> : <b class="c-red">?</b>';
      $('#board-rows').replaceChildren(...ERAS.map(era => {
        const cell = document.createElement('span');
        cell.className = `s-cell empty${era === recommended ? ' recommended' : ''}`;
        cell.textContent = era.slice(2);
        cell.title = `${eraLabel(era)} · 결과는 교실 TV에서 공개한다`;
        return cell;
      }));
      return;
    }
    $('#board-title').textContent = teams ? '점령 현황' : '내 복원 점수';
    const total = team => ERAS.reduce((sum, era) => sum + scores[era][team], 0);
    $('#board-total').innerHTML = teams ? `<b class="c-blue">${total('blue')}</b> : <b class="c-red">${total('red')}</b>` : `<b>${total('blue')}점</b>`;
    $('#board-rows').replaceChildren(...ERAS.map(era => {
      const s = scores[era];
      const cell = document.createElement('span');
      const owner = teams ? eraOwner(s) : s.blue ? 'blue' : 'empty';
      cell.className = `s-cell ${owner}${teams && isClose(s) ? ' close' : ''}${era === recommended ? ' recommended' : ''}`;
      cell.textContent = era.slice(2);
      cell.title = teams ? `${eraLabel(era)} · ${teamShort('blue')} ${s.blue} : ${s.red} ${teamShort('red')}${isClose(s) ? ' · 접전' : ''}${era === recommended ? ' · 추천 단말기' : ''}` : `${eraLabel(era)} · ${s.blue}점`;
      return cell;
    }));
  };
  let boardKey = '', toolShown = '';
  const count = (slot, text, empty) => { $(`${slot} b`).textContent = text; $(slot).classList.toggle('empty', empty); };
  const renderSession = () => {
    const me = state.online ? state.me : null;
    const badge = $('#team-badge');
    badge.textContent = me ? teamName(me.team) : state.online ? '배정 중…' : '혼자 연습';
    const info = (me && TEAM_INFO[me.team]) || SOLO_INFO;
    $('#role-code').textContent = info.mark; $('#role-caption').textContent = info.terminal; $('#role-caption').title = info.role;
    // The outer frame follows the team: light HUMAN terminal for guardians, hacked terminal for Luddites.
    document.body.dataset.team = me?.team ?? 'solo';
    badge.className = `s-badge ${me?.team ?? ''}`;
    const missions = me?.missions ?? state.local.snapshot.missions, next = me && nextRights(missions);
    $('#mission-count').textContent = missions;
    $('#mission-word').textContent = me?.team === 'red' ? '탈취 미션' : '복원 미션';
    // One bar from right to right: they come every five missions, whichever kinds they are.
    $('#mission-pips').replaceChildren(...Array.from({ length: SABOTAGE_EVERY }, (_, i) => { const pip = document.createElement('i'); if (me && i < missions % SABOTAGE_EVERY) pip.className = 'on'; return pip; }));
    $('#next-right').textContent = me ? `다음 권한까지 ${next.left}개` : '교실에서는 미션 5개마다 권한 획득';
    const { tool, icon: toolIcon } = TEAM_INFO[me?.team] ?? { tool: '방해 공작', icon: 'barricade' };
    const key = `${toolIcon}:${next?.sabotage}:${next?.raid}`;
    if (key !== toolShown) {
      toolShown = key;
      $('#use-sabotage .slot-icon').innerHTML = icon(toolIcon, 26); $('#use-sabotage small').textContent = tool;
      $('#next-icons').innerHTML = `${next?.raid ? icon('bolt', 15) : ''}${next?.sabotage ? icon(toolIcon, 15) : ''}`;
    }
    const busy = !state.connected || Boolean(state.raid);
    count('#use-sabotage', me?.sabotageRights ?? 0, !me?.sabotageRights);
    count('#use-raid', me?.raidRights ?? 0, !me?.raidRights);
    $('#use-sabotage').disabled = busy || !me?.sabotageRights;
    $('#use-raid').disabled = busy || !me?.raidRights;
    $('#use-trap').hidden = me?.team !== 'blue';
    // Traps belong to the team: show how many of its places are taken, and by whom on hover.
    const traps = me?.traps ?? [];
    count('#use-trap', `${traps.length}/${MAX_TRAP_ERAS}`, false);
    $('#use-trap').title = traps.length ? `우리 팀 함정: ${traps.map(t => `${eraLabel(t.era)}(${t.by})`).join(', ')}` : '우리 팀 함정이 아직 없다';
    $('#use-trap').disabled = busy;
    const counts = { blue: 0, red: 0 };
    for (const player of state.players.values()) if (counts[player.team] !== undefined) counts[player.team]++;
    $('#player-count').textContent = state.online ? `${teamShort('blue')} ${counts.blue}명 · ${teamShort('red')} ${counts.red}명` : '';
    const boardNow = JSON.stringify(state.board);
    if (boardNow !== boardKey) { boardKey = boardNow; renderBoard(); }
  };
  state.subscribeSession(renderSession);
  state.subscribe(renderSession);
  let bannerKey = '', lessonKey = '';
  const renderLesson = () => {
    const lesson = state.online ? state.lesson : null;
    const show = lesson && lesson.phase !== 'free';
    const { seconds, text: clock, alertLeft: eventLeft } = lessonClock(lesson);
    const key = show ? `${lesson.phase}:${seconds}:${eventLeft}` : '';
    if (key === lessonKey) return;
    lessonKey = key;
    // Centre of the top bar: remaining time (pixel digits) + phase. The contamination alert
    // gets the event slot over the game instead (a live raid banner takes priority there).
    const chip = $('#lesson-chip'); chip.hidden = !show;
    renderAlertSlot(eventLeft);
    if (!show) return;
    const label = { lobby: '시작 대기', opening: '오프닝 영상', playing: '진행 중', paused: '잠시 멈춤', ended: '게임 끝' }[lesson.phase];
    chip.innerHTML = `<b class="sys">${lesson.phase === 'lobby' || lesson.phase === 'opening' ? '--:--' : clock}</b><span>${label}</span>`;
    chip.className = `s-clock ${lesson.phase}`;
  };
  const renderAlertSlot = eventLeft => {
    const slot = $('#alert-slot');
    slot.hidden = eventLeft == null || !$('#raid-banner').hidden;
    if (slot.hidden) return;
    $('#alert-seconds').textContent = eventLeft;
    $('#alert-detail').textContent = state.me?.team === 'red' ? `미션을 깨면 미끼 심기 · 성공 +${BAIT_POINTS}` : `오염된 단말기 찾아 정화 · 성공 +${CLEANSE_POINTS}`;
  };
  return function tick({ raid, recommend }) {
    renderLesson();
    if ((recommend?.era ?? null) !== recommended) { recommended = recommend?.era ?? null; renderBoard(); }
    const banner = $('#raid-banner'), away = raid?.role === 'attacker';
    $('#room-owner').textContent = away ? `${raid.opponent.name}의 기록실` : '내 기록실';
    if (!raid) { if (!banner.hidden) { banner.hidden = true; bannerKey = ''; renderSession(); lessonKey = ''; } return; }
    const seconds = Math.max(0, Math.ceil((raid.endsAt - performance.now()) / 1000));
    const key = `${raid.role}:${seconds}:${raid.shocks}`;
    if (key === bannerKey) return;
    if (banner.hidden) renderSession();
    bannerKey = key; banner.hidden = false; $('#alert-slot').hidden = true;
    banner.className = `event raid ${raid.role}${seconds <= 5 ? ' last' : ''}`;
    $('#raid-title').textContent = away ? '침입 중' : '침입자 추격 중';
    $('#raid-detail').textContent = raid.opponent.name;
    $('#raid-seconds').textContent = seconds;
    // Who is struck, protected or recharging is shown beside the figures (scenes/dial.js).
    const pips = $('#raid-pips');
    pips.setAttribute('aria-label', `감전 ${raid.shocks} / ${raid.maxShocks}`);
    pips.replaceChildren(...Array.from({ length: raid.maxShocks }, (_, i) => { const pip = document.createElement('i'); if (i < raid.shocks) pip.className = 'on'; return pip; }));
  };
}
