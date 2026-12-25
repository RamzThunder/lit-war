// Number-key shortcuts for the HUD actions, so Chromebook players keep their hands on the
// keyboard: 1 sabotage, 2 live raid, 3 trap (guardians only). Each key clicks the existing
// button, so the usual checks (rights, busy, raid in progress) still apply.
// A raid spends a right immediately, so 2 must be pressed twice within ARM_MS.
import { toNextRaid, toNextSabotage } from '../../shared/rules.js';
export const ARM_MS = 2500;
const KEYS = { 1: '#use-sabotage', 2: '#use-raid', 3: '#use-trap' };
const typing = el => Boolean(el) && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

export function bindShortcuts(state) {
  const $ = selector => document.querySelector(selector);
  let armedUntil = 0, armTimer = null;
  const disarm = () => { if (armedUntil) state.emit('slot', {}); armedUntil = 0; clearTimeout(armTimer); $('#use-raid').classList.remove('armed'); };
  // Never fire while the student is typing, a window is open, or the opening film plays.
  const blocked = () => typing(document.activeElement) || Boolean(document.querySelector('dialog[open]'))
    || state.snapshot.terminalOpen || !$('#opening').hidden || Boolean(state.gated);

  document.addEventListener('keydown', event => {
    const selector = KEYS[event.key];
    if (!selector || event.repeat || event.ctrlKey || event.metaKey || event.altKey || blocked()) return;
    const button = $(selector);
    if (button.hidden) return; // 3 does nothing for Luddites
    event.preventDefault();
    if (button.disabled) {
      // Solo practice or a raid in progress: the rights message would be misleading.
      if (!state.online || !state.connected || state.raid) { disarm(); return; }
      const missions = state.me?.missions ?? 0, left = { 1: toNextSabotage, 2: toNextRaid }[event.key]?.(missions);
      disarm();
      if (left) state.emit('slot', { slot: selector, text: `미션 ${left}개 뒤 획득` });
      return;
    }
    if (event.key !== '2') { disarm(); button.click(); return; }
    if (performance.now() < armedUntil) { disarm(); button.click(); return; }
    armedUntil = performance.now() + ARM_MS;
    button.classList.add('armed');
    clearTimeout(armTimer); armTimer = setTimeout(disarm, ARM_MS);
    state.emit('slot', { slot: selector, text: '2 한 번 더 · 출발', ms: ARM_MS });
  });
  // Rights can change (e.g. a raid starts) while armed; drop the pending confirmation.
  state.subscribeSession(() => { if (armedUntil && $('#use-raid').disabled) disarm(); });
}
