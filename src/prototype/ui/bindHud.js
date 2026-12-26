import { ERAS, eraLabel } from '../minigames/wiring.js';
import { TEAM_INFO, teamShort } from '../teams.js';
import { eraOwner, isClose, teamTotal } from '../../shared/eras.js';
import { icon, iconNode } from '../../shared/icons.js';
import { tile } from '../../shared/tiles.js';
import { BAIT_POINTS, CLEANSE_POINTS, FIRST_VISIT_POINTS, MAX_TRAP_ERAS, SABOTAGE_EVERY, nextRights } from '../../shared/rules.js';
import { lessonClock } from './lessonClock.js';
// The HUD over the game: the student's plate, the state of the match, mission progress, the three slots, and the
// clocks of a raid and of the alert. What is said in words is in bindNews.js.
const LAST_MINUTE = 60;
export function bindHud(state) {
  const $ = selector => document.querySelector(selector);
  $('#use-raid').addEventListener('click', () => { state.startRaid(); $('#game').focus({ preventScroll: true }); });
  $('#use-sabotage').addEventListener('click', () => state.startSabotage());
  $('#use-trap .slot-icon').innerHTML = tile('trap', 'blue', 56);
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
  // The state of the match, top centre: both totals around the clock, and the eight eras in a row under them in the
  // colour of the leading team, underlined in a close match and with a pennant while the student has not been there.
  // Solo practice shows the student's own points instead.
  let recommended = null;
  const renderBoard = () => {
    const { teams, scores, sealed, closed, unvisited } = state.board;
    const versus = $('.versus'); versus.classList.toggle('solo', !teams); versus.classList.toggle('sealed', Boolean(sealed));
    for (const team of ['blue', 'red']) {
      const total = $(`#total-${team}`);
      if (sealed) total.replaceChildren(iconNode('lock', 26)); else total.textContent = teamTotal(scores, ERAS, team);
      total.title = sealed ? '점수 비공개 · 결과는 교실 TV에서 공개' : '';
    }
    $('.half.blue span').textContent = teams ? teamShort('blue') : '내 복원 점수';
    $('#board-rows').replaceChildren(...ERAS.map(era => {
      const s = scores[era], cell = document.createElement('span'), shut = closed.includes(era), first = unvisited.includes(era), owner = sealed ? 'empty' : teams ? eraOwner(s) : s.blue ? 'blue' : 'empty';
      cell.className = shut ? 'point shut' : `point ${owner}${teams && !sealed && isClose(s) ? ' close' : ''}${era === recommended ? ' recommended' : ''}${first ? ' first' : ''}`;
      cell.append(Object.assign(document.createElement('i'), { textContent: era.slice(2) }));
      cell.title = shut ? `${eraLabel(era)} · 폐쇄` : sealed ? `${eraLabel(era)} · 결과는 교실 TV에서 공개`
        : teams ? `${eraLabel(era)} · ${teamShort('blue')} ${s.blue} : ${s.red} ${teamShort('red')}${isClose(s) ? ' · 접전' : ''}${era === recommended ? ' · 추천 단말기' : ''}` : `${eraLabel(era)} · ${s.blue}점`;
      if (first) cell.title += ` · 첫 방문 +${FIRST_VISIT_POINTS}`;
      return cell;
    }));
  };
  let boardKey = '', toolShown = '';
  const count = (slot, text, empty) => { $(`${slot} b`).textContent = text; $(slot).classList.toggle('empty', empty); };
  const renderSession = () => {
    const me = state.online ? state.me : null;
    const info = TEAM_INFO[me?.team];
    $('#my-name').textContent = state.online ? state.name : '연습생';
    $('#my-team').textContent = info ? `${info.access} · ${info.name}` : state.online ? '배정 중…' : '혼자 복원 연습';
    // The student's own frame follows the team: a light HUMAN plate for guardians, a hacked one for Luddites.
    document.body.dataset.team = me?.team ?? 'solo';
    const lost = $('#link-lost'); lost.hidden = !state.online || state.connected; lost.textContent = lost.hidden ? '' : state.status;
    const missions = me?.missions ?? state.local.snapshot.missions, next = me && nextRights(missions);
    $('#mission-count').textContent = missions;
    $('#mission-word').textContent = me?.team === 'red' ? '탈취 미션' : '복원 미션';
    // One bar from right to right: they come every five missions, whichever kinds they are.
    $('#mission-pips').replaceChildren(...Array.from({ length: SABOTAGE_EVERY }, (_, i) => { const pip = document.createElement('i'); if (me && i < missions % SABOTAGE_EVERY) pip.className = 'on'; return pip; }));
    $('#next-right').textContent = me ? `다음 권한까지 ${next.left}개` : '교실에서는 미션 5개마다 권한 획득';
    const { tool, icon: toolIcon } = TEAM_INFO[me?.team] ?? { tool: '방해 공작', icon: 'barricade' };
    const key = `${me?.team}:${next?.sabotage}:${next?.raid}`;
    if (key !== toolShown) {
      toolShown = key;
      $('#use-sabotage .slot-icon').innerHTML = tile(toolIcon, me?.team, 56); $('#use-raid .slot-icon').innerHTML = tile('bolt', me?.team, 56); $('#use-sabotage small').textContent = tool;
      $('#next-icons').innerHTML = `${next?.raid ? icon('bolt', 17) : ''}${next?.sabotage ? icon(toolIcon, 17) : ''}`;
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
    $('#use-trap').title = traps.length ? `우리 팀 함정: ${traps.map(t => `${eraLabel(t.era)}(${t.by})`).join(', ')}` : '우리 팀 함정 없음';
    $('#use-trap').disabled = busy;
    const boardNow = JSON.stringify(state.board);
    if (boardNow !== boardKey) { boardKey = boardNow; renderBoard(); }
  };
  state.subscribeSession(renderSession);
  state.subscribe(renderSession);
  let bannerKey = '', lessonKey = null;
  const renderLesson = () => {
    const lesson = state.online ? state.lesson : null;
    const show = lesson && lesson.phase !== 'free';
    const { seconds, text: clock, alertLeft: eventLeft } = lessonClock(lesson);
    const key = show ? `${lesson.phase}:${seconds}:${eventLeft}` : '';
    if (key === lessonKey) return;
    lessonKey = key;
    // Between the totals: the time left, or in words why there is none. The contamination alert has the event
    // slot below instead (a live raid's clock takes priority there).
    renderAlertSlot(eventLeft);
    const chip = $('#lesson-chip'), phase = show ? lesson.phase : 'none';
    const word = { lobby: '시작 대기', opening: '오프닝', paused: '일시 정지', ended: '게임 끝' }[phase];
    chip.innerHTML = phase === 'none' ? '<b>VS</b>' : `${['playing', 'paused', 'ended'].includes(phase) ? `<b>${clock}</b>` : ''}${word ? `<span>${word}</span>` : ''}`;
    chip.className = `clock ${phase}${phase === 'playing' && seconds != null && seconds <= LAST_MINUTE ? ' last' : ''}`;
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
    $('#room-owner').textContent = away ? `${raid.opponent.name}의 기록실` : '내 기록실'; $('.where').classList.toggle('away', away);
    if (!raid) { if (!banner.hidden) { banner.hidden = true; bannerKey = ''; renderSession(); lessonKey = null; } return; }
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
