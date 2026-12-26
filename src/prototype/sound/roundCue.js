import { missionProgress } from '../ui/missionFrame.js';
// What a change of the open window sounds like: [cue, detail], or null. `before` is what this returned as `seen`.
export function roundCue(before, { terminalOpen, round }) {
  const open = Boolean(terminalOpen && round), repair = round?.type === 'repair';
  const seen = open ? { type: round.type, done: repair ? round.picked.length : missionProgress(round)[0], complete: Boolean(round.complete), mistakes: round.mistakes ?? 0 } : null;
  // The window of a mission waits for the student to step up to the terminal (bindUI.js).
  if (!before || !seen) return { seen, cue: seen && !before ? ['open', { wait: repair || round.practice ? 0 : .5 }] : null };
  if (before.complete || before.type !== seen.type) return { seen, cue: null };
  if (seen.complete) return { seen, cue: repair ? ['fixed', { kind: round.kind }] : ['done', { flawless: !seen.mistakes }] };
  if (seen.mistakes > before.mistakes) return { seen, cue: ['wrong', {}] };
  if (seen.done > before.done) return { seen, cue: repair ? ['fix', { kind: round.kind, index: seen.done - 1 }] : ['step', { index: seen.done - 1 }] };
  return { seen, cue: null };
}
