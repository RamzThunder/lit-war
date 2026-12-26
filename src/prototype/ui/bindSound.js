import { createPlayer } from '../sound/player.js';
import { cutKind } from '../sound/cues.js';
import { roundCue } from '../sound/roundCue.js';
import { holdOf } from '../scenes/strike.js';
// Which of the things that happen to a student makes which sound (sound/cues.js). Nothing here changes anything.

export function bindSound(state, menu) {
  const { play, isOn, turn } = createPlayer(), hear = (type, act) => state.events.addEventListener(type, ({ detail }) => act(detail));
  menu?.toggle(['sound', 'mute'], '효과음', isOn, on => { turn(on); play('step', { index: 3 }); });

  // ---- keys: whatever can be pressed gives way with a click
  document.addEventListener('click', event => { if (event.target.closest?.('button:not(:disabled),summary')) play('press', {}, { vary: .05 }); }, true);
  hear('slot', ({ text, ms }) => { if (text) play(ms ? 'arm' : 'refuse'); });
  hear('refused', () => play('refuse'));
  hear('quiz-answered', () => play('lock'));

  // ---- missions and repairs
  let seen = null;
  state.subscribe(snapshot => {
    const next = roundCue(seen, snapshot); seen = next.seen;
    if (next.cue) play(...next.cue);
  });
  // Nothing in the round of a repair tells a wrong pick from none.
  hear('wrong', () => { if (seen?.type === 'repair') play('wrong', { shut: true }); });

  // ---- a live raid
  hear('shock', ({ shocks, maxShocks, stolen }) => {
    const role = state.raid?.role, last = shocks >= maxShocks, hold = holdOf(last) / 1000;
    if (!role) return;
    play(role === 'attacker' ? 'hit' : 'hurt', { hold, last }, { vary: .035 });
    if (role === 'attacker' && stolen) play('points', { count: Math.min(stolen, 8) }, { after: hold + .51 });
  });
  hear('raid', raid => {
    for (const left of [3, 2, 1]) setTimeout(() => { if (state.raid === raid) play('clock', { left }); }, raid.endsAt - performance.now() - left * 1000);
  });
  hear('raid-end', ({ role, shocks, reason, aborted }) => { if (role === 'attacker' && !shocks && !reason && !aborted) play('missed'); });
  hear('cut', cut => { const team = state.me?.team, kind = cutKind(cut, team); play('cut', { kind, foe: cut.team !== team }); });

  // ---- records tampered with, and what else comes in
  hear('contaminated', () => play('taint'));
  for (const [type, won] of [['bait-result', 'ok'], ['cleanse-result', 'correct']]) hear(type, result => play(result[won] ? 'cleansed' : 'wrong'));
  hear('gains', ({ count }) => play('gain', { count }));
  hear('plate', () => play('right'));
  hear('voice', () => play('voice', { team: state.me?.team === 'red' ? 'red' : 'blue' }));
  hear('entered', () => play('enter'));
  hear('told', () => play('told'));
  return play;
}
