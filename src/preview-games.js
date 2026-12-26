// Dev server only: /?game=all opens the missions in the real window one after another ("여기서 한
// 판 더" deals the next), /?game=truth,repair only those. &era=1970 fixes the room. A list beside
// the window jumps to any of them.
import { ERAS } from './prototype/minigames/wiring.js';
import { MISSION_LABEL, MISSION_POOL } from './prototype/minigames/missionTypes.js';
const REPAIRS = { broken: '단말기 수리', barricade: '바리케이드 해체' };

function list(current) {
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', '시안 목록');
  nav.style.cssText = 'display:grid;gap:3px;width:170px;font-size:14px';
  for (const [type, label] of [...Object.entries(MISSION_LABEL), ...Object.entries(REPAIRS)]) {
    const link = document.createElement('a');
    link.href = `?game=${type}`; link.textContent = label;
    link.style.cssText = `padding:7px 12px;color:${type === current ? '#241a08' : '#d8d2c2'};background:${type === current ? '#d9b768' : '#1b2328'};text-decoration:none`;
    nav.append(link);
  }
  const fold = document.createElement('details'), name = document.createElement('summary');
  name.textContent = '시안 목록'; name.style.cssText = 'width:max-content;padding:7px 12px;color:#d8d2c2;background:#1b2328e0;font-size:13px;cursor:pointer';
  fold.style.cssText = 'position:fixed;z-index:9;left:10px;bottom:10px;display:flex;flex-direction:column-reverse';
  fold.append(name, nav);
  return fold;
}

export function previewGames(state, params) {
  const local = state.local, asked = params.get('game') === 'all' ? Object.keys(MISSION_LABEL) : params.get('game').split(',');
  const era = params.get('era') ?? ERAS[Math.floor(Math.random() * ERAS.length)], types = asked.filter(type => MISSION_POOL.includes(type));
  if (innerWidth > 1330) document.querySelector('#terminal').append(list(asked[0]));
  if (REPAIRS[asked[0]]) {
    local.addSabotage({ kind: asked[0], era, until: Infinity });
    state.pickRepair = id => { if (local.pickRepair(id) === 'incorrect') state.emit('wrong'); };
    setTimeout(() => local.openRepair(asked[0], era), 600);
    return;
  }
  if (!types.length) return;
  let turn = 0;
  // The first number a new round asks for picks its type.
  const deal = action => (...args) => {
    let first = true;
    local.random = () => { if (!first) return Math.random(); first = false; return (MISSION_POOL.indexOf(types[turn++ % types.length]) + .5) / MISSION_POOL.length; };
    const result = action(...args);
    local.random = Math.random;
    return result;
  };
  local.openTerminal = deal(local.openTerminal.bind(local));
  local.nextRound = deal(local.nextRound.bind(local));
  setTimeout(() => state.openTerminal(era), 600);
}
