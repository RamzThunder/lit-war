// One-line strip on top of the mission and repair windows. Those windows cover the whole game,
// so the strip carries what the student would otherwise miss: time, this era's score, the next
// right, the contamination alert, and news that arrives meanwhile (the line in the room is behind the window).
import { eraLabel } from '../minigames/wiring.js';
import { icon } from '../../shared/icons.js';
import { BAIT_POINTS, CLEANSE_POINTS, nextRights } from '../../shared/rules.js';
import { TEAM_INFO } from '../teams.js';
import { lessonClock } from './lessonClock.js';
export const NOTICE_MS = 4000;
const MAX_WAITING = 3;

// What to do about the alert from inside a window. A Guardian can only cleanse their own room,
// so name the contaminated eras there instead of sending everyone out to look.
function alertTask(state, { repair, complete }) {
  if (state.me?.team === 'red') return `${repair ? '수리 후 미션' : complete ? '다음 미션' : '이 미션'} 완료 시 미끼 심기 가능 · 성공 +${BAIT_POINTS}`;
  const eras = [...new Set(state.roomSabotages().filter(s => s.kind === 'contam').map(s => s.era))].sort();
  if (!eras.length) return '미션 계속 · 내 단말기 오염 시 바로 알림';
  return `내 ${eras.join('·')}년대 단말기 오염 · 나가서 정화 시 +${CLEANSE_POINTS}`;
}

// Everything the strip shows, as plain data. It only reads what this student already receives,
// so Luddites cannot learn about traps here, and a sealed score stays hidden.
export function stripView(state, view, notice = null, now = performance.now()) {
  const lesson = state.online ? state.lesson : null, me = state.online ? state.me : null;
  const { seconds, text, alertLeft } = lessonClock(lesson, now);
  const alert = alertLeft != null;
  const { teams, scores, sealed } = state.board;
  const team = me?.team ?? 'blue', score = scores[view.era];
  const next = me && nextRights(me.missions);
  return {
    alert,
    label: alert ? '오염 경보' : seconds != null ? '남은 시간' : '',
    time: alert ? `${alertLeft}초` : seconds != null ? text : '',
    era: eraLabel(view.era),
    team,
    score: view.practice ? '연습' : sealed ? '점수 비공개' : teams ? [score[team], score[team === 'blue' ? 'red' : 'blue']] : `내 점수 ${score.blue}점`,
    next: next ? `다음 권한까지 미션 ${next.left}개` : '',
    nextIcons: next ? [next.raid && 'bolt', next.sabotage && TEAM_INFO[team].icon].filter(Boolean) : [],
    say: notice?.message ?? (alert ? alertTask(state, view) : ''),
    tone: notice?.tone ?? '',
  };
}

export function bindStrip(state) {
  const strips = [...document.querySelectorAll('.mission-strip')];
  let view = null, waiting = [], notice = null, drawn = '';
  state.subscribe(({ terminalOpen, round }) => {
    view = terminalOpen && round ? { era: round.era, repair: round.type === 'repair', complete: round.complete, practice: Boolean(round.practice) } : null;
    if (!view) { waiting = []; notice = null; }
  });
  state.events.addEventListener('notice', ({ detail }) => {
    if (view && detail.strip) waiting = [...waiting, { message: detail.strip, tone: detail.tone }].slice(-MAX_WAITING);
  });
  const draw = (strip, data) => {
    const $ = selector => strip.querySelector(selector);
    strip.className = `mission-strip ${data.alert ? 'alert' : ''} ${data.tone}`;
    $('.strip-clock').hidden = !data.label;
    $('.strip-label').textContent = data.label;
    $('.strip-time').textContent = data.time;
    $('.strip-line').hidden = Boolean(data.say);
    $('.strip-era').textContent = data.era;
    const score = $('.strip-score');
    if (Array.isArray(data.score)) {
      const part = (text, side) => { const b = document.createElement('b'); b.className = `c-${side}`; b.textContent = text; return b; };
      score.replaceChildren('우리 ', part(data.score[0], data.team), ' : ', part(data.score[1], data.team === 'blue' ? 'red' : 'blue'), ' 상대');
    } else score.textContent = data.score;
    $('.strip-next').innerHTML = data.nextIcons.map(name => icon(name, 15)).join('') + data.next;
    $('.strip-say').textContent = data.say;
  };
  // Runs every frame with the HUD: the clock counts down and scores arrive on their own.
  return (now = performance.now()) => {
    if (!view) return;
    if (notice && now >= notice.until) notice = null;
    if (!notice && waiting.length) notice = { ...waiting.shift(), until: now + NOTICE_MS };
    const data = stripView(state, view, notice, now);
    const key = JSON.stringify(data);
    if (key === drawn) return;
    drawn = key;
    for (const strip of strips) draw(strip, data);
  };
}
