import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES } from '../server/RoomEngine.js';
import { CHASE, tipsFor } from '../src/prototype/ui/tips.js';
test('what the waiting screen tells is what the server does', () => {
  assert.deepEqual(CHASE, { seconds: RULES.raidMs / 1000, shocks: RULES.maxShocks, points: RULES.steal, barricadeMinutes: RULES.barricadeMs / 60000 });
  for (const team of ['blue', 'red']) for (const tip of tipsFor(team)) { assert.match(tip, /니다\.$/); assert.doesNotMatch(tip, /undefined|NaN|·/); assert.ok(tip.length <= 48, tip); }
  assert.match(tipsFor('blue').join(), /통로 봉쇄 권한/); assert.match(tipsFor('red').join(), /장비 파괴 권한/);
  assert.doesNotMatch(tipsFor(null).join(), /봉쇄|파괴|오염|함정|undefined/, 'without a side only what holds for both');
  assert.match(tipsFor('red').join(), /5번째, 15번째, 25번째 미션/);
});
