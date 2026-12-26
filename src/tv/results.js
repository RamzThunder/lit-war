import { teamName, teamShort } from '../prototype/teams.js';
import { iconNode } from '../shared/icons.js';
import { flowGraph } from './flowGraph.js';
// The TV's final-result show: winner, two scenes of the day, awards, then the stats page with the
// course of the game, which stays up.
const HOLD = { winner: 4500, moment: 7500, awards: 10000 };
const DIRECTIONS = ['up', 'down', 'left', 'right'];
const LEAD_IN_MS = 1100, LEAD_OUT_MS = 1700, SLOW_RANGE_MS = 650, SLOW_SPEED = .35, LOAD_LIMIT_MS = 6000, REST_MS = 250, STEP_MS = 100;
const STAT_ROWS = [['missions', '복원한 미션'], ['stolen', '빼앗은 점수'], ['shocks', '감전 성공'], ['escapes', '공격 회피'], ['sabotages', '방해 공작'], ['repairs', '수리'], ['cleansed', '오염 정화'], ['baits', '미끼 심기']];
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};

const hall = () => el('div', 'rs-hall');
// The side's colour, its mark and its figure (results.css knows which picture belongs to which outcome).
const stand = (team, mood) => { const node = el('div', `rs-stand ${team} ${mood}`); node.append(el('div', 'rs-mark'), el('div', 'rs-figure')); return node; };
const held = r => {
  const score = el('p', 'rs-score'), side = team => { const node = el('span', team); node.append(el('small', '', teamShort(team)), el('b', '', r.teams[team].held)); return node; };
  score.append(side('blue'), el('span', 'rs-to', ':'), side('red'));
  return score;
};
function winnerSlide(r) {
  const slide = el('section', `rs-slide rs-winner ${r.winner ?? 'draw'}`), words = el('div', 'rs-words');
  words.append(el('p', 'rs-label', r.winner ? teamName(r.winner) : '최종 결과'), el('h1', '', r.winner ? '승리' : '접전'), held(r), el('p', 'rs-under', '점령한 시대'));
  slide.append(hall(), ...(r.winner ? [stand(r.winner, 'win')] : [stand('blue', 'draw'), stand('red', 'draw')]), words);
  return slide;
}
// The two scenes of the day look like a broadcast: what and who on the left, the scene itself on the right.
const plate = (name, team, role) => { const node = el('p', `rs-name ${team === 'red' ? 'red' : 'blue'}`), text = el('b', '', name); text.style.fontSize = `${Math.min(76, 520 / Math.max(1, name.length))}px`; if (role) node.append(el('small', '', role)); node.append(text); return node; };
// The best play when nothing of it can be shown moving: the figure of the cut-in, and who did what to whom.
const MOMENT = { raid: ['실시간 공격', '공격', '방어'], escape: ['완벽 회피', '방어', '공격'], trap: ['함정 적중', '설치', '발각'], bait: ['미끼 성공'], cleanse: ['정화 성공'] };
function momentSlide({ highlight: { kind, name, team, other, line } }) {
  const slide = el('section', `rs-slide rs-moment ${team}`), words = el('div', 'rs-words'), [title, does, suffers] = MOMENT[kind];
  words.append(el('p', 'rs-label', '오늘의 명장면'), el('h2', '', title), plate(name, team, does), ...(other ? [plate(other, team === 'red' ? 'blue' : 'red', suffers)] : []), el('p', 'rs-when', line));
  slide.append(hall(), stand(team, `best-${kind}`), words);
  return slide;
}
function scene({ tag, staged = false, title, lines }) {
  const slide = el('section', 'rs-slide rs-replay'), words = el('div', 'rs-words'), frame = el('div', 'rs-frame'), arena = el('div', 'rs-arena'), callout = el('div', 'rs-callout');
  callout.hidden = true;
  words.append(el('p', 'rs-label', '오늘의 명장면'), el('h2', '', title), ...lines);
  frame.append(arena);
  slide.append(hall(), frame, el('p', `rs-tag${staged ? ' staged' : ''}`, tag), callout, words);
  const shout = (text, tone, high = false) => { callout.textContent = text; callout.className = `rs-callout ${tone}${high ? ' high' : ''}`; callout.hidden = false; callout.style.animation = 'none'; void callout.offsetWidth; callout.style.animation = ''; };
  return { slide, arena, callout, shout };
}
// The raid was recorded as a position about every tenth of a second. In between, and in slow
// motion above all, the figures walk on from one to the next.
export function pathOf(replay, role) {
  const start = replay[role].player, index = role === 'attacker' ? 0 : 1;
  return [...(start ? [{ t: 0, ...start }] : []), ...replay.moves.filter(move => move[1] === index)
    .map(([t, , x, y, direction, moving]) => ({ t, x, y, direction: DIRECTIONS[direction], moving: Boolean(moving) }))];
}
export function poseAt(path, clock) {
  const next = path.findIndex(point => point.t > clock);
  const from = path[(next < 0 ? path.length : next) - 1], to = path[next];
  if (!from) return null;
  if (!to) return { ...from, moving: false };
  // Someone who stood still sent nothing: they set off just before the next position.
  const start = to.t - from.t > REST_MS ? to.t - STEP_MS : from.t, part = (clock - start) / (to.t - start);
  if (part <= 0 || (from.x === to.x && from.y === to.y)) return { ...from, moving: false };
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part, direction: to.direction, moving: true };
}
// Plays the recorded raid through the same Phaser view the TV uses for live raids.
function replaySlide(replay, { onShock, onEscape }) {
  const { attacker, defender } = replay;
  const { slide, arena, callout, shout } = scene({ tag: 'REPLAY', title: replay.kind === 'escape' ? '완벽 회피' : '실시간 공격', lines: [plate(attacker.name, attacker.team, '공격'), plate(defender.name, defender.team, '방어')] });
  let spectator = null, ticker = 0, limit = null, cancelled = false;
  const slowAt = replay.shocks.at(-1)?.t ?? null;
  const paths = { attacker: pathOf(replay, 'attacker'), defender: pathOf(replay, 'defender') };
  const play = done => {
    // Shocks cut off before the clip still count toward the running total.
    let stolen = replay.totalStolen - replay.shocks.reduce((sum, shock) => sum + shock.stolen, 0);
    let clock = -LEAD_IN_MS, shockAt = 0, last = null;
    const frame = time => {
      const delta = Math.min(100, time - (last ?? time)); last = time;
      const pace = slowAt != null && Math.abs(clock - slowAt) < SLOW_RANGE_MS ? SLOW_SPEED : 1;
      clock += delta * pace;
      spectator.pace(pace);
      const now = {};
      for (const role of ['attacker', 'defender']) { now[role] = poseAt(paths[role], clock); if (now[role]) spectator.place(role, now[role]); }
      while (shockAt < replay.shocks.length && replay.shocks[shockAt].t <= clock) {
        const shock = replay.shocks[shockAt++];
        spectator.shock({ stolen: shock.stolen, defender: now.defender });
        stolen += shock.stolen;
        shout(`누적 ${stolen}점 탈취!`, 'hit', spectator.low());
        onShock?.({ count: shockAt, team: replay.attacker.team });
      }
      if (replay.kind === 'escape' && clock >= replay.durationMs - 900 && callout.hidden) { shout('완벽 회피!', 'safe', spectator.low()); onEscape?.({ team: replay.defender.team }); }
      if (clock < replay.durationMs + LEAD_OUT_MS) ticker = requestAnimationFrame(frame); else done();
    };
    ticker = requestAnimationFrame(frame);
  };
  return {
    kind: 'replay', node: slide,
    enter(done) {
      cancelled = false; callout.hidden = true;
      limit = setTimeout(done, LOAD_LIMIT_MS);
      import('../teacher/spectator.js').then(({ createSpectator }) => {
        if (cancelled) return;
        spectator = createSpectator(arena);
        spectator.ready(() => {
          if (cancelled) return;
          clearTimeout(limit);
          spectator.show({ room: replay.room, attacker: replay.attacker, defender: replay.defender });
          play(done);
        });
      }).catch(() => { if (!cancelled) { clearTimeout(limit); done(); } });
    },
    leave() {
      cancelled = true; clearTimeout(limit); cancelAnimationFrame(ticker);
      spectator?.destroy(); spectator = null; arena.replaceChildren();
    },
  };
}
// The winning blow: the winners' last mission that took an era they kept to the end.
// Missions keep no movement record, so this scene is labelled as a reenactment, not a replay.
const timeText = seconds => (seconds < 60 ? `${seconds}초` : `${Math.floor(seconds / 60)}분${seconds % 60 ? ` ${seconds % 60}초` : ''}`);
function blowSlide({ blow }, { onFlip }) {
  const { name, team, era, from, left } = blow;
  const { slide, arena, callout, shout } = scene({ tag: '재현', staged: true, title: '결정타', lines: [plate(name, team), el('p', 'rs-when', `종료 ${timeText(left)} 전`)] });
  let spectator = null, limit = null, cancelled = false;
  return {
    kind: 'blow', node: slide,
    enter(done) {
      cancelled = false; callout.hidden = true;
      limit = setTimeout(done, LOAD_LIMIT_MS);
      import('../teacher/spectator.js').then(({ createSpectator }) => {
        if (cancelled) return;
        spectator = createSpectator(arena);
        spectator.ready(() => {
          if (cancelled) return;
          clearTimeout(limit);
          spectator.stageFlip({ name, team, era }, {
            onArrive: () => shout(`${era}년대 복원 중…`, 'typing', spectator.low()),
            onFlip: () => { shout(`${era}년대 ${from === 'empty' ? '점령' : '탈환'}!`, 'hit', spectator.low()); onFlip?.({ team }); },
            onDone: () => { if (!cancelled) done(); },
          });
        });
      }).catch(() => { if (!cancelled) { clearTimeout(limit); done(); } });
    },
    leave() { cancelled = true; clearTimeout(limit); spectator?.destroy(); spectator = null; arena.replaceChildren(); },
  };
}
// `onAwards` may answer when each badge should drop (seconds from now), to follow the music.
function awardsSlide(r, { onAwards }) {
  const slide = el('section', 'rs-slide rs-awards');
  slide.append(hall(), el('p', 'rs-label', '수상자 발표'), el('h2', '', '오늘의 기록원'));
  const grid = el('div', 'rs-badges');
  for (const award of r.awards) {
    const card = el('article', `rs-badge ${award.team}`), title = el('h3', '', award.title), name = el('b', '', award.name);
    title.prepend(iconNode('medal', 40)); name.style.fontSize = `${Math.min(70, 470 / Math.max(1, award.name.length))}px`;
    card.append(title, name, el('p', '', award.desc), el('span', 'rs-value', `${award.value}${award.unit}`));
    grid.append(card);
  }
  slide.append(grid);
  return {
    kind: 'awards', node: slide, hold: HOLD.awards,
    enter() { const beats = onAwards?.(r.awards.length); [...grid.children].forEach((card, index) => { card.style.animationDelay = `${beats?.[index] ?? index * .45}s`; }); },
  };
}
function statsSlide(r) {
  const slide = el('section', 'rs-slide rs-stats');
  const head = el('header');
  const side = key => {
    const box = el('div', `rs-total ${key}`), text = el('p');
    text.append(el('b', '', teamName(key)), el('span', '', `점령 ${r.teams[key].held}곳`));
    box.append(el('strong', '', r.teams[key].total), text);
    return box;
  };
  head.append(side('blue'), el('h2', r.winner ?? '', r.winner ? `${teamShort(r.winner)} 승리` : '접전'), side('red'));
  const compare = el('div', 'rs-compare');
  for (const [key, label] of STAT_ROWS) {
    const blue = r.teams.blue[key], red = r.teams.red[key], sum = blue + red;
    const row = el('div', 'rs-row');
    const bar = el('div', 'rs-bar'), fill = el('div'); fill.style.width = `${sum ? (blue / sum) * 100 : 50}%`; bar.append(fill);
    row.append(el('b', '', blue), el('span', '', label), el('b', '', red), bar);
    compare.append(row);
  }
  const eras = el('div', 'rs-eras');
  for (const item of r.eras) {
    const tile = el('div', `rs-era ${item.owner}`);
    tile.append(el('b', '', item.era), el('span', '', item.owner === 'closed' ? '폐쇄' : `${item.blue} : ${item.red}`));
    eras.append(tile);
  }
  const lower = el('div', 'rs-lower');
  lower.append(compare, eras);
  slide.append(hall(), head, ...(r.flow ? [flowGraph(r.flow, r.blow)] : []), lower);
  return slide;
}

export function createResults(root, hooks = {}) {
  let slides = [], index = 0, timer = null, shownAt = null;
  const dots = el('div', 'rs-dots');
  const show = next => {
    clearTimeout(timer);
    slides[index]?.leave?.();
    index = Math.min(next, slides.length - 1);
    slides.forEach(({ node }, i) => { node.hidden = i !== index; });
    [...dots.children].forEach((dot, i) => dot.classList.toggle('on', i === index));
    const slide = slides[index], at = index;
    hooks.onSlide?.(slide.kind);
    slide.enter?.(() => { if (index === at) show(at + 1); });
    if (slide.hold) timer = setTimeout(() => show(at + 1), slide.hold);
  };
  root.addEventListener('click', () => { if (index < slides.length - 1) show(index + 1); });
  addEventListener('keydown', event => {
    if (root.hidden) return;
    if (event.key === 'ArrowRight' || event.key === ' ') show(index + 1);
    if (event.key === 'ArrowLeft') show(Math.max(0, index - 1));
  });
  return {
    render(results, { animate = true } = {}) {
      if (!results) { clearTimeout(timer); slides[index]?.leave?.(); index = 0; shownAt = null; slides = []; root.replaceChildren(); root.hidden = true; return; }
      if (shownAt === results.at) return;
      slides[index]?.leave?.(); index = 0;
      shownAt = results.at;
      slides = [
        { kind: 'winner', node: winnerSlide(results), hold: HOLD.winner },
        // Two scenes of the day: the winning blow by a mission, then the best raid or escape.
        ...(results.blow ? [blowSlide(results, hooks)] : []),
        ...(results.replay ? [replaySlide(results.replay, hooks)] : []),
        ...(results.highlight && !results.blow && !results.replay ? [{ kind: 'moment', node: momentSlide(results), hold: HOLD.moment }] : []),
        ...(results.awards.length ? [awardsSlide(results, hooks)] : []),
        { kind: 'stats', node: statsSlide(results) },
      ];
      dots.replaceChildren(...slides.map(() => el('span')));
      root.replaceChildren(...slides.map(s => s.node), dots);
      root.hidden = false;
      if (animate && (results.blow || results.replay)) import('../teacher/spectator.js').catch(() => {});  // loads behind the winner screen
      // A reconnect lands on the stats page instead of replaying the show.
      show(animate ? 0 : slides.length - 1);
    },
  };
}
