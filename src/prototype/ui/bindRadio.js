import './radio.css';
import { createVoice } from '../../tutorial/voice.js';
import { Director, STREAKS, raidRemark } from '../radio.js';
// Now and then somebody speaks to the student: HUMAN to a Guardian, the commander to a Luddite. The box stands where
// the news does, only over the room and only while nothing else has to be read; it never takes a key or a touch.
const LOOK_MS = 200, LEAVE_MS = 220, GLOW_MS = 12000;
// Long enough to be spoken and then read once more.
export const stayMs = ({ say, keys }) => 3000 + say.length * 62 + (keys ? 1400 : 0);

export function bindRadio(state, news) {
  const place = document.querySelector('#radio'), director = new Director(), now = () => performance.now();
  let current = null, looked = 0, leaving = 0;
  const facts = () => {
    const { me, lesson } = state, phase = lesson?.phase;
    return {
      team: me?.team, who: `${state.name} 보존관`, scores: state.scores, sealed: Boolean(lesson?.sealed), alert: Boolean(lesson?.event), left: lesson?.endsAt == null ? null : lesson.endsAt - now(),
      live: Boolean(state.online && state.connected && me?.team && (!phase || phase === 'playing' || phase === 'free')),
      sabotageRights: me?.sabotageRights, raidRights: me?.raidRights, trap: me?.trap, traps: me?.traps,
    };
  };
  const hide = () => {
    if (!current) return;
    current = null; place.classList.add('leaving');
    clearTimeout(leaving); leaving = setTimeout(() => { place.hidden = true; place.replaceChildren(); }, LEAVE_MS);
  };
  const speak = cue => {
    if (!cue) return;
    clearTimeout(leaving); news.hush();
    const voice = createVoice(state.me.team, { radio: true });
    place.className = 'radio'; place.hidden = false; place.replaceChildren(voice.root);
    voice.scene({ ...cue, chase: false }); state.emit('voice');
    current = { kind: cue.kind, until: now() + stayMs(cue) };
    if (!cue.slot) return;
    const slot = document.querySelector(cue.slot);
    slot.classList.add('new'); setTimeout(() => slot.classList.remove('new'), GLOW_MS);
  };
  const hear = (kind, data) => { if (kind) director.hear(kind, data, now()); };

  state.events.addEventListener('raid', hide);
  state.events.addEventListener('raid-end', ({ detail }) => hear(raidRemark(detail)));
  state.events.addEventListener('bait-result', ({ detail }) => { if (detail.ok) hear('alert'); });
  state.events.addEventListener('cleanse-result', ({ detail }) => { if (detail.correct) hear('alert'); });
  state.events.addEventListener('lesson', ({ detail }) => { if (!['playing', 'paused', 'free'].includes(detail?.phase)) { director.reset(); row = 0; hide(); } });
  let playing = false, row = 0, room = '';
  state.subscribe(({ round }) => {
    const mission = round && round.type !== 'repair' ? round : null;
    if (mission?.complete && playing) { row = mission.mistakes ? 0 : row + 1; if (STREAKS.includes(row)) hear('streak', { n: row }); }
    playing = Boolean(mission) && !mission.complete;
  });

  return {
    // For the preview: any line at once.
    say(kind, data) { speak(director.line(kind, facts(), data, now())); },
    // Runs every frame with the HUD.
    tick() {
      const time = now();
      if (time - looked < LOOK_MS) return; looked = time;
      const here = `${state.online ? state.room : ''}:${state.name ?? ''}`;
      if (here !== room) { room = here; director.reset(); row = 0; hide(); }
      const seen = facts(); director.watch(seen, time);
      // Whatever opens over the room ends the call. The last call of a lesson interrupts any other.
      const urgent = seen.sealed && current?.kind !== 'sealed' && director.heard.some(item => item.kind === 'sealed');
      if (current && (time >= current.until || !news.inRoom() || !seen.live || urgent)) hide();
      if (!current && news.free()) speak(director.next(seen, time));
    },
  };
}
