import { COOKING, EXTRA_TYPES } from '../minigames/extraMissions.js';
import { eraLabel, recordById } from '../minigames/wiring.js';
import { ENGINE_TOLERANCE } from '../../shared/rules.js';
import { extraProgress } from './renderExtraMission.js';
import { node } from './recordInstruments.js';

const sameYear = round => { const years = round.order.map(id => recordById(id).year); return new Set(years).size < years.length; };
// The order on top of every mission window. *Stars* mark the words that decide the answer.
const TASKS = {
  memory: () => ['세 낱말을 외운 뒤 *순서대로* 누르자'],
  shooter: () => ['*정상 신호가 아닌* 낱말 3개를 격추하자'],
  identity: () => ['*이 작가의 작품*을 고르고 카드를 판독기에 넣자'],
  filter: round => [`*${eraLabel(round.era)}* 작품인지 분류하자`],
  chronology: round => ['*먼저 나온 책*부터 순서대로 꽂자', sameYear(round) ? '같은 해에 나온 책은 제목 가나다순' : ''],
  engine: () => ['작품이 나온 *연도*에 눈금을 맞추자', `${ENGINE_TOLERANCE}년 차이까지 정답`],
  upload: () => ['*이 작품의 키워드*를 꽂아 전송하자'],
  truth: () => ['작품과 지은이가 *맞는 짝*인지 판정하자'],
  mail: () => ['작품을 *나온 시대*의 우편함에 넣자'],
  cooking: round => [`「${COOKING[round.era].title}」의 사건을 *일어난 순서대로* 배열하자`],
  fishing: round => [`*${eraLabel(round.era)} 키워드*만 낚자`],
  puzzle: round => [`조각을 맞춰 *${recordById(round.work).author}의 작품 제목*을 복원하자`],
  wiring: () => ['작가와 *그 작가의 작품*을 연결하자'],
  frequency: () => ['*두 파형을 겹쳐* 신호를 복구하자', '점선은 목표, 실선은 내 신호 · 방향키로도 조정'],
  repair: () => ['*먼저 나온 작품*부터 누르자'],
};
// The painting (missionStage.css) that stays on the screen when the mission is done.
const ART = { memory: 'memory', shooter: 'optics', identity: 'identity', filter: 'sort-chutes', chronology: 'shelf', engine: 'motor', upload: 'reader', truth: 'inspection', mail: 'sorter', cooking: 'optics', fishing: 'optics', puzzle: 'tools', wiring: 'receiver', frequency: 'receiver' };
export const missionTask = round => TASKS[round.type](round);
export const plainTask = round => missionTask(round)[0].replaceAll('*', '');

export function missionProgress(round) {
  if (EXTRA_TYPES.includes(round.type)) return extraProgress(round);
  if (round.type === 'shooter') return [round.hit.length, round.wrong.length];
  if (round.type === 'wiring') return [round.matched.length, round.order.length];
  if (round.type === 'frequency') return [round.stage, round.targets.length];
  return [round.picked?.length ?? round.stage, round.order.length];
}

// Same sentence, place and size in every window.
export function showTask(dialog, round) {
  const task = dialog.querySelector('.mission-task');
  task.hidden = !round || round.complete;
  if (task.hidden) return;
  const [say, note = ''] = missionTask(round), [done, total] = missionProgress(round), steps = task.querySelector('.task-steps');
  task.querySelector('.task-say').replaceChildren(...say.split('*').map((part, i) => node(i % 2 ? 'em' : 'span', '', part)));
  task.querySelector('.task-note').textContent = note;
  steps.setAttribute('aria-label', `${total}개 중 ${done}개 완료`);
  steps.replaceChildren(...Array.from({ length: total }, (_, i) => node('span', i < done ? 'done' : i === done ? 'now' : '')));
}

export function bindMissionFrame(state) {
  const dialog = document.querySelector('#terminal'), done = document.querySelector('#mission-done');
  state.subscribe(({ round }) => {
    showTask(dialog, round?.type === 'repair' ? null : round);
    if (ART[round?.type]) done.className = `art-${ART[round.type]}`;
  });
}
