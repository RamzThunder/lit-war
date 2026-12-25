import test from 'node:test';
import assert from 'node:assert/strict';
import { touchAct } from '../src/prototype/ui/touchAct.js';
import { icon } from '../src/shared/icons.js';
test('the button of a phone shows what can be done here', () => {
  const look = context => touchAct(context, 1000);
  assert.deepEqual(look({}), ['', 'terminal', '']);
  assert.deepEqual(look({ target: { action: 'open' } }), ['기록 열기', 'terminal', 'ready']);
  assert.deepEqual(look({ target: { action: 'repair' } }), ['수리', 'wrench', 'repair']);
  assert.deepEqual(look({ target: { action: 'cleanse' } }), ['정화', 'drop', 'cleanse']);
  assert.equal(look({ open: true, target: { action: 'open' } })[2], '', 'nothing behind an open window');
  const raid = { role: 'attacker', protectedUntil: 0, stunMs: 500, invulnMs: 2000 };
  assert.equal(look({ raid, inRange: false, target: { action: 'open' } })[2], 'idle'); assert.equal(look({ raid, inRange: true })[2], 'shock');
  assert.equal(look({ raid: { ...raid, protectedUntil: 1500 }, inRange: true })[2], 'wait'); assert.equal(look({ raid: { ...raid, role: 'defender' } })[2], 'none');
  for (const context of [{}, { raid }, ...['open', 'repair', 'cleanse'].map(action => ({ target: { action } }))]) assert.doesNotMatch(icon(look(context)[1]), /undefined/);
});
