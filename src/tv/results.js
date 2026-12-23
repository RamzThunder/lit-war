import { teamName, teamShort } from '../prototype/teams.js';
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

function winnerSlide(r) {
  const slide = el('section', `rs-slide rs-winner ${r.winner ?? 'draw'}`);
  slide.append(
    el('p', 'rs-kicker sys', 'FINAL RECORD'),
    el('h1', '', r.winner ? `${teamName(r.winner)} 승리` : '접전'),
    el('p', 'rs-score sys', `점령 ${r.teams.blue.held} : ${r.teams.red.held}`),
  );
  return slide;
}
function momentSlide(r) {
  const slide = el('section', `rs-slide rs-moment ${r.highlight.team ?? ''}`);
  slide.append(el('p', 'rs-kicker sys', 'MOMENT OF THE MATCH'), el('h2', '', '오늘의 명장면'), el('blockquote', '', r.highlight.text));
  return slide;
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
  const slide = el('section', 'rs-slide rs-replay');
  const head = el('header');
  const names = el('h2');
  names.append(el('span', `c-${replay.attacker.team === 'blue' ? 'blue' : 'red'}`, replay.attacker.name), el('i', '', ' → '), el('span', `c-${replay.defender.team === 'blue' ? 'blue' : 'red'}`, replay.defender.name));
  head.append(el('p', 'rs-tag sys', 'REPLAY'), el('p', 'rs-kicker sys', `오늘의 명장면 · ${replay.kind === 'escape' ? '완벽 회피' : '실시간 공격'}`), names);
  const arena = el('div', 'rs-arena');
  const callout = el('div', 'rs-callout');
  callout.hidden = true;
  slide.append(head, arena, callout);
  let spectator = null, ticker = 0, limit = null, cancelled = false;
  const slowAt = replay.shocks.at(-1)?.t ?? null;
  const shout = (text, tone) => { callout.textContent = text; callout.className = `rs-callout ${tone}`; callout.hidden = false; callout.style.animation = 'none'; void callout.offsetWidth; callout.style.animation = ''; };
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
        shout(`⚡ 누적 ${stolen}점 탈취!`, 'hit');
        onShock?.({ count: shockAt, team: replay.attacker.team });
      }
      if (replay.kind === 'escape' && clock >= replay.durationMs - 900 && callout.hidden) { shout('완벽 회피!', 'safe'); onEscape?.({ team: replay.defender.team }); }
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
  const slide = el('section', 'rs-slide rs-replay');
  const head = el('header');
  head.append(el('p', 'rs-tag staged sys', '재현'), el('p', 'rs-kicker sys', '오늘의 명장면 · 결정타'), el('h2', `c-${team === 'blue' ? 'blue' : 'red'}`, `종료 ${timeText(left)} 전, ${name}`));
  const arena = el('div', 'rs-arena');
  const callout = el('div', 'rs-callout');
  callout.hidden = true;
  slide.append(head, arena, callout);
  let spectator = null, limit = null, cancelled = false;
  const shout = (text, tone) => { callout.textContent = text; callout.className = `rs-callout ${tone}`; callout.hidden = false; callout.style.animation = 'none'; void callout.offsetWidth; callout.style.animation = ''; };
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
            onArrive: () => shout(`${era}년대 복원 중…`, 'typing'),
            onFlip: () => { shout(`${era}년대 ${from === 'empty' ? '점령' : '탈환'}!`, 'hit'); onFlip?.({ team }); },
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
  slide.append(el('p', 'rs-kicker sys', 'RECORD KEEPERS'), el('h2', '', '오늘의 기록원'));
  const grid = el('div', 'rs-badges');
  r.awards.forEach((award, index) => {
    const card = el('article', `rs-badge ${award.team}`);
    card.append(el('span', 'rs-medal sys', String(index + 1).padStart(2, '0')), el('h3', '', award.title), el('b', '', award.name), el('small', '', teamShort(award.team)), el('p', '', award.desc), el('span', 'rs-value sys', `${award.value}${award.unit}`));
    grid.append(card);
  });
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
    const box = el('div', `rs-total ${key}`);
    box.append(el('b', 'sys', r.teams[key].total), el('span', '', `${teamName(key)} · ${r.teams[key].held}개 시대`));
    return box;
  };
  head.append(side('blue'), el('h2', '', r.winner ? `${teamShort(r.winner)} 승리` : '접전'), side('red'));
  const compare = el('div', 'rs-compare');
  for (const [key, label] of STAT_ROWS) {
    const blue = r.teams.blue[key], red = r.teams.red[key], sum = blue + red;
    const row = el('div', 'rs-row');
    const bar = el('span', 'rs-bar'); const fill = el('i'); fill.style.width = `${sum ? (blue / sum) * 100 : 50}%`; bar.append(fill);
    row.append(el('b', 'sys c-blue', blue), el('span', 'rs-label', label), el('b', 'sys c-red', red), bar);
    compare.append(row);
  }
  const eras = el('div', 'rs-eras');
  for (const item of r.eras) {
    const tile = el('div', `rs-era ${item.owner}`);
    tile.append(el('b', 'sys', item.era), el('span', 'sys', `${item.blue} : ${item.red}`));
    eras.append(tile);
  }
  const lower = el('div', 'rs-lower');
  lower.append(compare, eras);
  slide.append(head, ...(r.flow ? [flowGraph(r.flow, r.blow)] : []), lower);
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
      dots.replaceChildren(...slides.map(() => el('i')));
      root.replaceChildren(...slides.map(s => s.node), dots);
      root.hidden = false;
      if (animate && (results.blow || results.replay)) import('../teacher/spectator.js').catch(() => {});  // loads behind the winner screen
      // A reconnect lands on the stats page instead of replaying the show.
      show(animate ? 0 : slides.length - 1);
    },
  };
}
