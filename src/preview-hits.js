import { map } from './prototype/map.js';
// Dev only: /?hit puts a running figure in the room to strike, or to be struck by, without a class (not in
// production builds). Space, the touch button or the panel strikes; the numbers are the server's.
const RULES = { maxShocks: 5, stunMs: 500, recoveryMs: 1400, invulnMs: 2000, stolen: 5 };
const TURN = [{ x: map.spawn.x - 70, y: map.spawn.y + 34 }, { x: map.spawn.x + 70, y: map.spawn.y + 34 }];
export function previewHits(state) {
  const other = { blue: 'red', red: 'blue' };
  let timer = null, goal = 1, stopped = 0, role = 'attacker', team = 'blue', body = { ...TURN[0] };
  const begin = (nextTeam, nextRole) => {
    clearInterval(timer); team = nextTeam; role = nextRole;
    if (state.raid) { state.raid = null; state.emit('raid-end', { aborted: true }); }
    state.me = { team, missions: 0, sabotageRights: 0, raidRights: 0, traps: [] };
    state.raid = {
      role, opponent: { name: '연습 상대', team: other[team], ...body, direction: 'right', moving: true, receivedAt: performance.now() },
      endsAt: performance.now() + 9e5, shocks: 0, maxShocks: RULES.maxShocks, stunnedUntil: 0, entry: { x: map.spawn.x, y: map.spawn.y + 20 }, room: [],
    };
    state.emit('raid', state.raid);
    timer = setInterval(walk, 100);
  };
  const walk = () => {
    const now = performance.now(), to = TURN[goal], dx = to.x - body.x, moving = now > stopped;
    if (moving) { if (Math.abs(dx) < 5) goal = 1 - goal; else body = { x: body.x + Math.sign(dx) * 5, y: to.y }; }
    if (state.raid) state.raid.opponent = { ...state.raid.opponent, ...body, direction: dx < 0 ? 'left' : 'right', moving, receivedAt: now };
  };
  const strike = () => {
    const raid = state.raid, now = performance.now();
    if (!raid || now < (raid.protectedUntil ?? 0)) return;
    raid.shocks = raid.shocks % RULES.maxShocks + 1;
    Object.assign(raid, { stunMs: RULES.stunMs, invulnMs: RULES.invulnMs, recoveryMs: RULES.recoveryMs });
    raid.stunnedUntil = stopped = now + RULES.stunMs; raid.protectedUntil = raid.stunnedUntil + RULES.invulnMs; raid.recoveryUntil = now + RULES.recoveryMs;
    state.emit('shock', { ...RULES, shocks: raid.shocks });
  };
  state.shock = strike;
  const panel = document.createElement('div');
  panel.style.cssText = 'position:absolute;z-index:7;left:12px;top:56px;display:grid;gap:6px;padding:10px;border-radius:10px;background:#0c1016e8;color:#fff;font-size:13px';
  const button = (label, act) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
    b.style.cssText = 'padding:7px 11px;border:0;border-radius:6px;background:#22303c;color:#fff;cursor:pointer;text-align:left';
    b.addEventListener('click', () => { act(); document.querySelector('#game').focus({ preventScroll: true }); });
    panel.append(b);
  };
  button('보존관으로 때리기', () => begin('blue', 'attacker')); button('러다이트로 때리기', () => begin('red', 'attacker'));
  button('보존관으로 맞기', () => begin('blue', 'defender')); button('러다이트로 맞기', () => begin('red', 'defender'));
  button('⚡ 감전 (스페이스)', strike);
  document.querySelector('#game').append(panel);
}
