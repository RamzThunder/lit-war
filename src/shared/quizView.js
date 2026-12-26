import './cutnote.css';
import './cutin.css';
import './plain.css';
import './quiz.css';
import { teamShort } from '../prototype/teams.js';
import { eraOwner } from './eras.js';
// The emergency record check as students and the classroom TV see it. Every size is in em, so the
// font size of the root scales it. It is redrawn only when something other than the clock changed.
const TEAMS = ['blue', 'red'];
const node = (tag, className = '', ...children) => { const el = document.createElement(tag); el.className = className; el.append(...children.filter(child => child != null)); return el; };

export const secondsLeft = (quiz, now = performance.now()) => Math.max(0, Math.ceil((quiz.endsAt - now) / 1000));
// What the line next to the name says: to a student about their own answer, to the class what to do.
export function subtitle({ stage, result }, { tv = false, choice = null } = {}) {
  if (stage === 'notice') return '반 전체가 함께 푸는 문제';
  if (stage === 'ask') return tv ? '각자 화면에서 답 선택' : choice == null ? '기회는 한 번' : '답 제출 완료';
  if (stage === 'hold') return tv ? '곧 정답 공개' : choice == null ? '시간 종료' : '답 제출 완료';
  if (tv) return '결과';
  return choice == null ? '미응답' : choice === result.answer ? '정답!' : '오답';
}

function eraCard(era, score, taken) {
  const owner = eraOwner(score), text = taken ? `${teamShort(taken)} 탈환!` : { empty: '미점령', tie: '동점' }[owner] ?? `${teamShort(owner)} 점령`;
  return node('div', `qz-era ${owner}`, node('b', 'qz-year', era), node('span', 'qz-owner', text), node('span', 'qz-split', node('b', '', score.blue), node('b', '', score.red)));
}
const eraCards = (quiz, scores, taken = {}) => node('div', 'qz-eras', ...quiz.eras.map(era => eraCard(era, scores[era], taken[era])));

function rateRow(team, { rate, points }) {
  const bar = node('span', 'qz-bar', node('span')); bar.firstChild.style.width = `${rate}%`;
  return node('div', `qz-rate ${team}`, node('span', '', teamShort(team)), bar, node('b', '', `${rate}%`), node('small', '', `시대마다 +${points}점`));
}

// `voice`: somebody who speaks along, right under the top line (the exercise).
export function createQuizView(root, { tv = false, onPick = () => {}, voice = null } = {}) {
  let key = '', seconds = null, count = null;
  const draws = {
    notice: (quiz, { scores }) => [
      node('div', 'qz-main', node('h2', 'qz-lead', '문제 공개', seconds), node('p', '', `${tv ? '' : '우리 '}팀 정답률만큼 아래 세 시대의 점수 획득`)),
      node('div', 'qz-foot', eraCards(quiz, scores), tv ? null : node('p', 'qz-hint', '하던 미션은 검증이 끝난 뒤 이어서 진행')),
    ],
    ask: (quiz, { choice }) => {
      const over = quiz.stage === 'hold', locked = over || choice != null;
      const options = quiz.options.map((text, i) => {
        const option = node(tv ? 'div' : 'button', `qz-option${choice === i ? ' picked' : ''}`, node('b', '', i + 1), node('span', '', text));
        if (!tv) { option.type = 'button'; option.disabled = locked; option.setAttribute('aria-pressed', String(choice === i)); option.addEventListener('click', () => onPick(i)); }
        return option;
      });
      return [
        node('div', 'qz-main', node('h2', '', quiz.question), node('div', `qz-options${!tv && locked ? ' done' : ''}`, ...options)),
        node('div', 'qz-foot', tv ? count : over ? node('p', 'qz-hint', '곧 정답 공개') : choice == null ? node('p', 'qz-hint qz-keys', '숫자 키 1~4로 선택 가능') : node('p', 'qz-hint', '모두 답하면 바로 결과 공개')),
      ];
    },
    result: ({ options, eras, result }) => [
      node('div', 'qz-main', node('h2', 'qz-answer', node('small', '', '정답'), options[result.answer]), node('p', 'qz-note', result.note), node('div', 'qz-rates', ...TEAMS.map(team => rateRow(team, result.teams[team])))),
      node('div', 'qz-foot', eraCards({ eras }, result.scores, result.taken)),
    ],
  };
  draws.hold = draws.ask;  // the same picture, only nothing can be picked any more
  return {
    // `choice`: this student's answer. `answered`: how many have one, for the TV.
    draw(quiz, { scores, choice = null, answered = null } = {}) {
      if (!quiz) { if (key) { key = ''; root.replaceChildren(); } return; }
      const next = JSON.stringify([quiz.id, quiz.stage, choice]);
      if (next !== key) {
        key = next; seconds = node('b', 'qz-seconds'); count = node('p', 'qz-count');
        const top = node('div', 'qz-top', node('strong', '', '긴급 기록 검증'), node('span', '', subtitle(quiz, { tv, choice })), ['notice', 'hold'].includes(quiz.stage) ? null : seconds);
        root.replaceChildren(top, ...(voice ? [voice] : []), ...draws[quiz.stage](quiz, { scores, choice }));
        root.dataset.stage = quiz.stage;
      }
      const left = String(secondsLeft(quiz)), total = answered ? `${answered.answered}/${answered.total}` : '';
      if (seconds.textContent !== left) seconds.textContent = left;
      if (count.dataset.total !== total) { count.dataset.total = total; count.replaceChildren(...(answered ? [node('b', '', answered.answered), ` / ${answered.total}명 응답`] : [])); }
    },
  };
}
