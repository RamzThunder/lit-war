import { showSignal } from './recordInstruments.js';
import { isTuned, wavePath } from '../minigames/frequency.js';
export function bindFrequency(state) {
  const $ = selector => document.querySelector(selector);
  const slider = $('#frequency-slider');
  slider.addEventListener('input', () => state.tune(Number(slider.value)));
  $('#lock-frequency').addEventListener('click', () => {
    state.lockFrequency();
    if (!state.snapshot.round?.complete) slider.focus();
  });
  let previousStage = -1;
  state.subscribe(({ round }) => {
    const active = round?.type === 'frequency' && !round.complete;
    $('#frequency-panel').hidden = !active;
    if (!active) { previousStage = -1; return; }
    const frequencyRecords = round.concepts;
    const { stage } = round;
    const tuned = isTuned(round);
    slider.value = round.value;
    showSignal($('#signal-meter'), round.value, round.targets[stage]);
    $('#target-wave').setAttribute('d', wavePath(round.targets[stage]));
    $('#live-wave').setAttribute('d', wavePath(round.value));
    $('#frequency-wave').classList.toggle('tuned', tuned);
    $('#lock-frequency').disabled = !tuned;
    $('#lock-frequency').textContent = tuned ? '일치 · 신호 복구' : '파형 불일치';
    if (previousStage !== round.stage) {
      $('#frequency-feedback').textContent = round.stage ? `${frequencyRecords[round.stage - 1].word} 복구 · ${frequencyRecords[round.stage - 1].description}` : '';
      previousStage = round.stage;
    }
  });
}
