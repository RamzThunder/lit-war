// How the game went: the score difference over time, blue above the middle line and red below it,
// with the stretches of quiz, alert and hidden scores behind it and the winning blow marked.
const NS = 'http://www.w3.org/2000/svg';
const W = 1776, LEFT = 214, RIGHT = 24, TOP = 66, PLOT = 320, H = TOP + PLOT + 40;
const MARKS = { quiz: '긴급 기록 검증', alert: '오염 경보', sealed: '점수 비공개' };
const LABEL_WIDTH = 160;  // room a mark's name needs
const el = (tag, attributes, text) => {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text != null) node.textContent = text;
  return node;
};
// A round number that the biggest lead fits under, and about six round minutes along the bottom.
export const niceTop = value => [20, 50, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000].find(top => top >= value) ?? Math.ceil(value / 1000) * 1000;
export const minuteStep = seconds => [.5, 1, 2, 3, 5, 10, 15].find(step => seconds / 60 / step <= 8) ?? 20;

export function flowGraph({ points, marks, played }, blow = null) {
  const end = Math.max(1, played), leads = points.map(([t, blue, red]) => [Math.min(t, end), blue - red]);
  const top = niceTop(Math.max(...leads.map(([, lead]) => Math.abs(lead))));
  const x = t => LEFT + (W - LEFT - RIGHT) * t / end, y = lead => TOP + PLOT / 2 - lead / top * PLOT / 2;
  const middle = y(0), svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '시간에 따른 두 진영의 점수 차' });

  // A name that would run into the one before it goes one line up.
  let lastAt = -Infinity, lastRow = 0;
  for (const [kind, from, to] of marks) {
    const at = Math.min(W - RIGHT - LABEL_WIDTH / 2 + 24, (x(from) + x(to ?? end)) / 2);
    lastRow = at - lastAt < LABEL_WIDTH ? 1 - lastRow : 0; lastAt = at;
    svg.append(el('rect', { x: x(from), y: TOP, width: Math.max(3, x(to ?? end) - x(from)), height: PLOT, class: 'fg-mark' }),
      el('text', { x: at, y: TOP - 12 - lastRow * 28, 'text-anchor': 'middle', class: 'fg-note' }, MARKS[kind]));
  }
  for (const [side, sign, name] of [['blue', 1, '보존관 우세'], ['red', -1, '러다이트 우세']]) {
    svg.append(el('circle', { cx: 10, cy: y(sign * top * .5) - 8, r: 8, class: `fg-dot ${side}` }), el('text', { x: 28, y: y(sign * top * .5), class: 'fg-side' }, name),
      el('text', { x: LEFT - 14, y: sign > 0 ? TOP + 18 : TOP + PLOT, 'text-anchor': 'end', class: 'fg-note' }, `+${top}`));
  }
  svg.append(el('text', { x: LEFT - 14, y: middle + 8, 'text-anchor': 'end', class: 'fg-note' }, '0'));

  // The score jumps, so the line has steps.
  const line = [`${x(leads[0][0])},${y(leads[0][1])}`];
  leads.slice(1).forEach(([t, lead], i) => line.push(`${x(t)},${y(leads[i][1])}`, `${x(t)},${y(lead)}`));
  line.push(`${x(end)},${y(leads.at(-1)[1])}`);
  const curve = el('g', { class: 'fg-curve' });
  for (const [side, from, height] of [['blue', 0, middle], ['red', middle, H - middle]]) {
    const clip = el('clipPath', { id: `fg-${side}` }); clip.append(el('rect', { x: 0, y: from, width: W, height }));
    curve.append(clip, el('polygon', { points: `${x(0)},${middle} ${line.join(' ')} ${x(end)},${middle}`, class: `fg-area ${side}`, 'clip-path': `url(#fg-${side})` }),
      el('polyline', { points: line.join(' '), class: `fg-line ${side}`, 'clip-path': `url(#fg-${side})` }));
  }
  svg.append(el('line', { x1: LEFT, x2: W - RIGHT, y1: middle, y2: middle, class: 'fg-middle' }), curve);

  const step = minuteStep(end) * 60;
  for (let t = 0; t <= end - step * .4; t += step) svg.append(el('text', { x: x(t), y: H - 8, 'text-anchor': 'middle', class: 'fg-note' }, !t ? '시작' : t < 60 ? `${t}초` : `${t / 60}분`));
  svg.append(el('text', { x: x(end) + RIGHT, y: H - 8, 'text-anchor': 'end', class: 'fg-note' }, '종료'));

  if (blow) {
    const lead = leads.findLast(([t]) => t <= blow.at)?.[1] ?? 0, right = x(blow.at) > W * .7, up = lead >= 0;
    const place = up ? Math.max(TOP + 26, y(lead) - 20) : Math.min(TOP + PLOT - 10, y(lead) + 36);
    const mark = el('g', { class: 'fg-blow' });
    mark.append(el('circle', { cx: x(blow.at), cy: y(lead), r: 9 }), el('text', { x: x(blow.at) + (right ? -16 : 16), y: place, 'text-anchor': right ? 'end' : 'start' }, `결정타 · ${blow.name}`));
    svg.append(mark);
  }
  const figure = document.createElement('figure'), caption = document.createElement('figcaption'), title = document.createElement('b'), note = document.createElement('span');
  figure.className = 'rs-flow'; title.textContent = '경기 흐름'; note.textContent = '두 진영의 점수 차 · 승패는 점령한 시대 수로 정한다';
  caption.append(title, note); figure.append(caption, svg);
  return figure;
}
