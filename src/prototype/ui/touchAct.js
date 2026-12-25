import { raidDials } from '../../shared/raidDials.js';
const ACTS = { open: ['기록 열기', 'terminal', 'ready'], cleanse: ['정화', 'drop', 'cleanse'], repair: ['수리', 'wrench', 'repair'] };
// What the button shows: [word, picture, look]. In a chase the hunted has nothing to press.
export function touchAct({ open, target, raid, inRange }, now) {
  if (raid?.role === 'defender') return ['', 'terminal', 'none'];
  if (raid) return ['감전', 'zap', raidDials(raid, now).peer ? 'wait' : inRange ? 'shock' : 'idle'];
  return (!open && ACTS[target?.action]) || ['', 'terminal', ''];
}
