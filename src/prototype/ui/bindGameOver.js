import './opening.css';
import './ending.css';
import { iconNode } from '../../shared/icons.js';
import { TEAM_INFO, teamName, teamShort } from '../teams.js';
import { fitFace } from '../../shared/faces.js';
import guardianWait from '../../shared/endings/guardian-wait.webp';
import guardianDraw from '../../shared/endings/guardian-draw.webp';
import guardianWon from '../../shared/endings/guardian-win.webp';
import guardianLost from '../../shared/endings/guardian-lose.webp';
import ludditeWait from '../../shared/endings/luddite-wait.webp';
import ludditeDraw from '../../shared/endings/luddite-draw.webp';
import ludditeWon from '../../shared/endings/luddite-win.webp';
import ludditeLost from '../../shared/endings/luddite-lose.webp';
// Once the game ends the student's screen is covered. First both sides stand against each other and the classroom TV
// has the word; when the teacher's reveal arrives, this student's own result takes the screen.
// These pictures are seen nowhere else: after a lesson full of cut-ins the same faces again would look borrowed.
const FACING = { blue: guardianWait, red: ludditeWait };
const WHO = { blue: { draw: guardianDraw, win: guardianWon, lose: guardianLost }, red: { draw: ludditeDraw, win: ludditeWon, lose: ludditeLost } };
const VERDICT = { win: '승리', lose: '패배', draw: '접전' };
// The first two always stand there, the others when there is something to tell.
const statsOf = ({ team, missions, stats }) => [
  ['복원한 미션', missions, '개'], ['실수 없는 미션', stats.flawless, '개'],
  ...[['빼앗은 점수', stats.stolen, '점'], ['공격 회피', stats.escapes, '번'], ['오염 정화', stats.cleansed, '번'], ['가짜 기록', stats.baits, '번'],
    [TEAM_INFO[team].tool, stats.sabotages, '번'], ['함정 성공', stats.traps, '번'], ['수리', stats.repairs, '번']].filter(([, value]) => value > 0),
];
const el = (tag, className, ...inside) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...inside.filter(part => part != null));
  return node;
};
const figure = (team, how) => el('div', 'over-figure', fitFace(Object.assign(el('img', 'film-who'), { src: how === 'wait' ? FACING[team] : WHO[team][how], alt: '' }), `end/${team === 'red' ? 'luddite' : 'guardian'}-${how}`));

function waiting() {
  const half = team => el('div', `over-half ${team}`, el('div', 'over-band', el('div', 'film-mark')), figure(team, 'wait'));
  return el('div', 'over-wait', el('div', 'film-hall'), half('blue'), half('red'),
    el('div', 'over-call', el('p', 'film-tag', '게임 종료'), el('h2', '', '교실 TV 주목'), el('p', 'over-sub', '최종 결과는 TV에서 공개')));
}
function card({ winner, teams }, mine, team) {
  const verdict = !winner ? 'draw' : winner === team ? 'win' : 'lose';
  const held = side => el('span', side, el('small', '', teamShort(side)), el('b', '', teams[side].held));
  const words = el('div', 'over-words', el('p', 'film-tag', teamName(team)), el('h2', '', VERDICT[verdict]),
    el('p', 'over-score', el('span', 'over-of', '점령 시대'), held('blue'), el('span', 'over-to', ':'), held('red')));
  if (mine?.awards.length) words.append(el('div', 'over-awards', ...mine.awards.map((award, i) => {
    const plate = el('p', 'over-award', iconNode('medal', 26), el('b', '', award.title), el('span', '', `${award.value}${award.unit}`));
    plate.style.animationDelay = `${.55 + i * .16}s`;
    return plate;
  })));
  if (mine) words.append(el('dl', 'over-stats', ...statsOf(mine).map(([label, value, unit]) => el('div', '', el('dt', '', label), el('dd', '', el('b', '', value), unit)))));
  words.append(el('p', 'over-tv', el('b', '', 'TV'), '전체 결과와 수상자 공개'));
  const box = el('div', `over-card ${team}`, el('div', 'film-hall'), el('div', 'film-side', el('div', 'film-mark'), figure(team, verdict)), words);
  box.dataset.verdict = verdict;
  return box;
}

export function bindGameOver(state) {
  const dialog = document.querySelector('#game-over');
  dialog.addEventListener('cancel', event => event.preventDefault());
  let key = '';
  // Fetched before they are needed, also on a slow school line: the first two while the scores are hidden, every
  // outcome while the class waits.
  const fetched = new Map(), fetchAhead = pictures => { for (const src of pictures) if (!fetched.has(src)) fetched.set(src, Object.assign(new Image(), { src })); };
  const render = () => {
    if (state.online && state.lesson?.sealed) fetchAhead(Object.values(FACING));
    const ended = state.online && state.connected && state.lesson?.phase === 'ended';
    const next = !ended ? '' : state.results ? `result:${state.results.at}` : 'wait';
    if (next === key) return;
    key = next;
    if (!ended) { if (dialog.open) dialog.close(); dialog.replaceChildren(); return; }
    for (const open of document.querySelectorAll('dialog[open]')) if (open !== dialog) open.close();
    if (!state.results) fetchAhead(Object.values(WHO[state.me?.team] ?? {}));
    dialog.replaceChildren(state.results ? card(state.results, state.mine, state.mine?.team ?? state.me?.team ?? 'blue') : waiting());
    if (!dialog.open) dialog.showModal();
  };
  state.subscribeSession(render);
  state.events.addEventListener('lesson', render);
}
