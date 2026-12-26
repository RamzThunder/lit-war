// Each kind of news has one place, so nothing is told twice and nothing covers anything else:
//   cut-in (bindCutIn.js)   raids, sabotage and traps, with no words beside it
//   plate, upper middle     rights just earned, once the student is back in the room
//   points, lower right     what this student has just earned
//   line, at the top        who took an era, and whatever else has to be said
//   voice, under the line   HUMAN or the commander, now and then (bindRadio.js)
// The raid's clock and the alert's (bindHud.js) stand above the line. While a mission window is open, its strip
// (bindStrip.js) speaks instead.
import { ERAS } from '../minigames/wiring.js';
import { TEAM_INFO, teamShort } from '../teams.js';
import { eraOwner } from '../../shared/eras.js';
import { icon } from '../../shared/icons.js';
import { tile } from '../../shared/tiles.js';
import { FIRST_VISIT_POINTS, FLAWLESS_POINTS, MISSION_POINTS } from '../../shared/rules.js';

const LINE_MS = 3600, LINE_MIN_MS = 1500;     // One line stays this long, or only this long when another waits.
const PLATE_MS = 3400, GLOW_MS = 12000, GAIN_MS = 4400;
const TAKEN_GAP_MS = 6000, ERA_REST_MS = 15000; // In a full class eras change hands all the time.
const TAGS = { info: '안내', good: '안내', warn: '안내', bad: '피해' };
const HINTS = {
  attacker: touch => `상대 가까이에서 ${touch ? '「감전」' : 'SPACE'} · 최대 5번`,
  defender: touch => `${touch ? '조이스틱으로' : 'WASD·방향키로'} 15초 동안 피하기`,
};

// Eras held by another team than was last told, by their new team. A tie takes an era from nobody.
export function takenEras(scores, told) {
  const taken = { blue: [], red: [] };
  for (const era of ERAS) {
    const owner = eraOwner(scores[era]);
    if (taken[owner] && owner !== told[era]) taken[owner].push(era);
  }
  return taken;
}
export const takenText = eras => `${eras.slice(0, 3).join('·')}년대${eras.length > 3 ? ` 외 ${eras.length - 3}곳` : ''} 점령`;

// The same thing earned again before it was shown goes on the same line.
export function addGain(gains, { icon, label, points }) {
  const same = gains.find(gain => gain.label === label);
  if (same) { same.points += points; same.times++; } else gains.push({ icon, label, points, times: 1 });
  return gains;
}

// `training`: the exercise explains everything itself and has no cut-ins.
export function bindNews(state, { training = false } = {}) {
  const $ = selector => document.querySelector(selector);
  const line = $('#news'), tag = line.querySelector('em'), words = line.querySelector('span'), plate = $('#plate'), gainsBox = $('#gains'), radio = $('#radio');
  const now = () => performance.now();
  // Is the student looking at the room, with nothing to read or answer in front of it?
  let atTerminal = false;
  const inRoom = () => !document.querySelector('dialog[open]') && $('#opening').hidden && !state.inputBlocked && !state.lesson?.quiz && !document.hidden;
  let calmAt = 0;
  // With the alert's clock above them, the line and the plate would reach down to the student's figure together.
  const crowded = () => !$('#alert-slot').hidden;
  const calm = () => now() >= calmAt && !atTerminal && inRoom() && !state.raid && !document.querySelector('.cutin.on');
  const restart = element => { element.hidden = false; element.classList.remove('on'); void element.offsetWidth; element.classList.add('on'); };

  // ---- the line ----
  let current = null, waiting = [];
  const show = item => {
    current = { ...item, from: now(), until: now() + (item.ms ?? LINE_MS) };
    line.className = `news ${item.tone}`; tag.textContent = item.tag; words.textContent = item.text;
    restart(line);
  };
  const say = item => {
    const same = other => other?.text === item.text && other.tag === item.tag;
    if (same(current)) { current.until = now() + LINE_MS; return; }
    if (waiting.some(same)) return;
    if (!current || current.quiet) return show(item);
    waiting = [...waiting, item].slice(-2);
    current.until = Math.min(current.until, current.from + LINE_MIN_MS);
  };
  state.events.addEventListener('notice', ({ detail: { message, tone, tag, strip, cut } }) => {
    if ((cut && !training) || (strip === false && document.querySelector('dialog[open]'))) return;
    say({ text: message, tone, tag: tag ?? TAGS[tone] });
  });

  // ---- eras changing hands ----
  let told = null, takenAt = 0, room = '';
  const resting = {};
  const owners = () => Object.fromEntries(ERAS.map(era => [era, eraOwner(state.scores[era])]));
  const tellTaken = () => {
    const known = state.online && state.connected && state.scores;
    if (!known || !told || room !== state.room) { told = known ? owners() : null; room = state.room; return; }
    if (state.lesson?.sealed) return;
    for (const era of ERAS) if (eraOwner(state.scores[era]) === 'empty') told[era] = 'empty';
    const taken = takenEras(state.scores, told);
    if (!taken.blue.length && !taken.red.length || current || waiting.length || now() < takenAt || !radio.hidden || !calm() || (crowded() && !plate.hidden)) return;
    for (const team of ['blue', 'red']) {
      const eras = taken[team].filter(era => now() >= (resting[era] ?? 0));
      if (!eras.length) continue;
      for (const era of eras) { told[era] = team; resting[era] = now() + ERA_REST_MS; }
      takenAt = now() + TAKEN_GAP_MS;
      return show({ text: takenText(eras), tone: team, tag: teamShort(team), quiet: true });
    }
  };

  // ---- points ----
  let gains = [], playing = false;
  const gain = item => addGain(gains, item);
  state.events.addEventListener('gain', ({ detail }) => gain(detail));
  state.subscribe(({ round, terminalOpen }) => {
    atTerminal = terminalOpen;
    const mission = round && round.type !== 'repair' ? round : null;
    if (mission?.complete && playing) {
      gain({ icon: 'record', label: `${mission.era}년대 ${state.me?.team === 'red' ? '탈취' : '복원'}`, points: MISSION_POINTS });
      if (!mission.mistakes) gain({ icon: 'flawless', label: '실수 없음', points: FLAWLESS_POINTS });
      if (mission.first) gain({ icon: 'flag', label: '첫 방문', points: FIRST_VISIT_POINTS });
    }
    playing = Boolean(mission) && !mission.complete;
  });
  const showGains = () => {
    state.emit('gains', { count: Math.min(gains.length, 4) });
    gains.slice(-4).forEach(({ icon: name, label, points, times }, i) => {
      const row = document.createElement('div'), sum = document.createElement('b');
      row.innerHTML = icon(name, 17); sum.textContent = `+${points}`;
      row.append(`${label}${times > 1 ? ` ×${times}` : ''}`, sum);
      row.style.setProperty('--wait', `${i * 130}ms`);
      gainsBox.append(row);
      setTimeout(() => row.classList.add('leaving'), GAIN_MS + i * 130);
      setTimeout(() => row.remove(), GAIN_MS + 400 + i * 130);
    });
    while (gainsBox.children.length > 4) gainsBox.firstElementChild.remove();
    gains = [];
  };

  // ---- rights ----
  let earned = null, plateEnd = null;
  const hidePlate = () => { clearTimeout(plateEnd); plate.hidden = true; };
  state.events.addEventListener('right', ({ detail: { rights, missions } }) => {
    earned = { missions, rights: [...new Set([...(earned?.rights ?? []), ...rights])] };
  });
  const slotOf = { raid: '#use-raid', sabotage: '#use-sabotage' };
  const showPlate = () => {
    const { missions, rights } = earned, { tool, icon: toolIcon } = TEAM_INFO[state.me?.team] ?? TEAM_INFO.blue;
    earned = null;
    // Already used on the way here: nothing left to point at.
    const left = rights.filter(right => state.me?.[`${right}Rights`]);
    if (!left.length) return;
    $('#plate .plate-cap').textContent = `미션 ${missions}개 달성`;
    const kinds = { raid: ['실시간 공격', 'bolt', ['2', '2']], sabotage: [tool, toolIcon, ['1']] };
    $('#plate .plate-body').innerHTML = ['raid', 'sabotage'].filter(right => left.includes(right)).map(right => {
      const [name, picture, keys] = kinds[right];
      return `<div class="plate-right">${tile(picture, state.me?.team, 46)}<div><b>${name}<em>+1</em></b><span>${keys.map(key => `<kbd>${key}</kbd>`).join('')}</span></div></div>`;
    }).join('');
    restart(plate); state.emit('plate');
    clearTimeout(plateEnd); plateEnd = setTimeout(hidePlate, PLATE_MS);
    for (const right of left) {
      const slot = $(slotOf[right]);
      slot.classList.add('new'); setTimeout(() => slot.classList.remove('new'), GLOW_MS);
    }
  };
  for (const slot of Object.values(slotOf)) $(slot).addEventListener('click', event => event.currentTarget.classList.remove('new'));

  // ---- a raid, and how to play it the first time ----
  state.events.addEventListener('raid', ({ detail: { role } }) => {
    hidePlate(); waiting = []; if (current?.quiet) current.until = 0;
    if (training) return;
    const key = `lit-war:hint:${role}`;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch { return; }
    setTimeout(() => { if (state.raid?.role === role) say({ text: HINTS[role](document.body.classList.contains('touch')), tone: 'info', tag: '조작', ms: 5000 }); }, 1500);
  });
  // The cut-in of its end comes first.
  state.events.addEventListener('raid-end', () => { calmAt = now() + 1500; });
  state.events.addEventListener('lesson', ({ detail }) => { if (detail?.phase !== 'playing' && detail?.phase !== 'paused') { earned = null; gains = []; hidePlate(); } });

  return {
    inRoom,
    // Is there nothing to read, so that somebody may speak? The line about eras gives way to them.
    free: () => calm() && !earned && plate.hidden && !waiting.length && (!current || current.quiet),
    hush() { if (current?.quiet) { current = null; line.hidden = true; } },
    // A cut-in that could not be shown, in words.
    missed({ line: title, sub, face, team }) { say({ text: `${title} · ${sub}`, tone: face === 'hit' || team !== state.me?.team ? 'bad' : 'good', tag: '알림' }); },
    // Runs every frame with the HUD.
    tick() {
      if (current && now() >= current.until) { current = null; line.hidden = true; }
      if (!current && waiting.length) show(waiting.shift());
      tellTaken();
      if ((gains.length || earned) && calm()) {
        if (gains.length) showGains();
        if (training) earned = null;
        if (earned && radio.hidden && !(crowded() && current)) showPlate();
      }
    },
  };
}
