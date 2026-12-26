import './opening.css';
import { teamName } from '../teams.js';
import { tipsFor } from './tips.js';
import { fitFace } from '../../shared/faces.js';
import guardian from '../../shared/cutins/guardian-attack.webp';
import guardianDone from '../../shared/cutins/guardian-win.webp';
import luddite from '../../shared/cutins/luddite-attack.webp';
import ludditeDone from '../../shared/cutins/luddite-win.webp';
// The screen before the game. Whoever comes in waits here with the rest of the class; while the classroom TV plays the
// film for everybody it only points there. Nobody knows the own side yet: both stand there in the dark. The film of the
// side begins with telling it.
// Then the team opening video. When the teacher starts the opening, every student plays their own
// team's film full screen; when it ends the server is told, and the student waits until the
// teacher starts the game. The lesson timer does not run during this phase.
// The film is downloaded in the background as soon as the student is in a room, so the
// opening usually starts instantly; otherwise a progress bar shows the download.
const WHO = { blue: [[guardian, 'cut/guardian-attack'], [guardianDone, 'cut/guardian-win']], red: [[luddite, 'cut/luddite-attack'], [ludditeDone, 'cut/luddite-win']] };  // Before the film, and when all is done.
const TIP_MS = 7000;
const CARD_MS = 1500;                    // The side with its name stands this long at least before the film,
const TOLD_MS = 3200;                    // longer when the student learns it now,
const START_MS = 2600;                   // and this long when the game begins without any film.
const BACK_S = { blue: 2.4, red: 1.8 };  // So long before its end the view leaves the film: the guardians' ends in white.
const BACK_MS = 2200;                    // The way out with a moment of the dark screen; then the tutorial.
const MIRROR_MS = 80;                    // How often the floor shows a new picture of the lit screen.
const VIDEO = { blue: 'openings/guardian', red: 'openings/luddite' };
// H.264 MP4 plays almost everywhere; WebM (VP9) covers browsers built without it.
const probe = document.createElement('video');
const EXT = probe.canPlayType('video/mp4; codecs="avc1.640028"') || !probe.canPlayType('video/webm; codecs="vp9"') ? 'mp4' : 'webm';
const fileFor = team => new URL(`${VIDEO[team]}.${EXT}`, document.baseURI).href;

// One background download per file: { pct, url (object URL when complete), listeners }.
const downloads = new Map();
function download(file) {
  if (downloads.has(file)) return downloads.get(file);
  const job = { pct: 0, url: null, failed: false, listeners: new Set() };
  const notify = () => { for (const fn of job.listeners) fn(job); };
  downloads.set(file, job);
  (async () => {
    try {
      const response = await fetch(file);
      if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
      const total = Number(response.headers.get('Content-Length')) || 0;
      const reader = response.body.getReader(), chunks = [];
      let loaded = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value); loaded += value.length;
        const pct = total ? Math.min(99, Math.floor((loaded / total) * 100)) : 0;
        if (pct !== job.pct) { job.pct = pct; notify(); }
      }
      job.url = URL.createObjectURL(new Blob(chunks, { type: EXT === 'mp4' ? 'video/mp4' : 'video/webm' }));
      job.pct = 100;
    } catch {
      // Fall back to streaming straight from the server.
      job.failed = true; job.url = file;
    }
    notify();
  })();
  return job;
}

export function bindOpening(state, tutorial) {
  const $ = selector => document.querySelector(selector);
  const root = $('#opening'), figure = root.querySelector('.film-side .film-who'), video = $('#opening-video'), act = $('#opening-act'), note = $('.film-note'), tip = $('.film-tip span'), floor = $('.film-floor');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let source = '', job = null, reported = '', tutorialId = null, team = null;
  let learning = false, on = false, told = false, leaving = 0, telling = 0, tipTimer = 0, cardTimer = 0, mirror = 0, since = 0, tipAt = Math.floor(Math.random() * 9);
  // Tell the teacher what this student is doing (loading %, waiting for a click, watching).
  const report = (status, pct) => {
    const key = `${status}:${pct ?? ''}`;
    if (key === reported || state.openingWatched) return;
    reported = key; state.send({ type: 'opening-status', status, ...(pct != null ? { pct } : {}) });
  };
  // ---- what is seen (opening.css): lobby, tv; card, load, click, error, wait; film, back; '' under the tutorial ----
  const TAG = { tv: '공통 오프닝', card: '오프닝 영상', load: '오프닝 영상', click: '오프닝 영상', error: '영상 재생 불가' };
  const inside = what => what === 'film' || what === 'back', secret = what => what === 'lobby' || what === 'tv';
  const picture = (node, [src, name]) => { node.src = src; fitFace(node, name); };
  for (const half of ['blue', 'red']) picture(root.querySelector(`.film-half.${half} .film-who`), WHO[half][0]);
  function show(what) {
    const shown = root.dataset.show;
    if (shown === what) return;
    root.dataset.show = what;
    if (what === 'card' || what === 'back' || !shown) since = performance.now();
    clearInterval(mirror);
    if (inside(what) && !still.matches) { mirror = setInterval(reflect, MIRROR_MS); setTimeout(() => { if (root.dataset.show === what) clearInterval(mirror); }, 3000); }
    if (inside(what) || !what) return;
    if (what === 'card') { root.toggleAttribute('data-told', !told); if (!told) state.emit('told'); }
    if (!shown || what === 'card' || secret(what) !== secret(shown)) nextTip();
    $('.film-tag').textContent = what === 'card' && !told ? '진영 공개' : TAG[what] ?? teamName(team);
    $('.film-words h2').textContent = { tv: '교실 TV 주목', wait: '준비 완료' }[what] ?? teamName(team);
    if (what === 'tv') note.textContent = 'TV에서 영상 재생 중';
    if (!secret(what)) picture(figure, WHO[team][what === 'wait' ? 1 : 0]);
    if (what === 'click') { act.textContent = '영상 보기'; tellLength(); }
    if (what === 'error') { act.textContent = '건너뛰기'; note.textContent = '조작 연습으로 바로 이동'; }
    if (what === 'click' || what === 'error') act.focus({ preventScroll: true });
  }
  // The lit screen on the wet floor, small and blurred.
  function reflect() { if (video.readyState > 1) floor.getContext('2d').drawImage(video, 0, 0, floor.width, floor.height); }
  function tellLength() {
    const seconds = Math.round(video.duration), length = Number.isFinite(seconds) ? ` · ${Math.floor(seconds / 60)}분 ${seconds % 60}초` : '';
    if (root.dataset.show === 'click') note.textContent = `소리 포함${length}`;
  }
  function nextTip() {
    const tips = tipsFor(secret(root.dataset.show) ? null : team); tip.textContent = tips[tipAt++ % tips.length];
    tip.animate?.([{ opacity: 0 }, { opacity: 1 }], 350);
  }
  function enter() {
    clearTimeout(leaving); leaving = 0; root.classList.remove('gone');
    if (on) return;
    on = true; root.hidden = false; tipTimer = setInterval(nextTip, TIP_MS);
  }
  // The game comes in under it.
  function leave() {
    if (!on) return;
    on = false; clearInterval(tipTimer); clearTimeout(cardTimer); clearTimeout(telling); telling = 0;
    const gone = () => { leaving = 0; root.hidden = true; root.classList.remove('gone'); show(''); };
    if (still.matches) gone(); else { root.classList.add('gone'); leaving = setTimeout(gone, 350); }
  }
  function showClass({ done = 0, total = 0, ready = false } = {}) {
    count(done, total, '명 준비', ready, ready ? '곧 게임 시작' : '전원 준비 후 게임 시작');
  }
  // Only a class list says how many are still to come. After the film for everybody the sides are next.
  function showEntry({ seats = 0, prologue }) {
    const here = state.players.size, all = seats > 0 && here >= seats;
    $('.film-tag').textContent = state.name; $('.film-words h2').textContent = prologue ? '진영 공개' : '입장 완료';
    count(here, seats, '명 입장', all, prologue ? '곧 공개' : all ? '전원 입장' : '시작 대기');
  }
  function count(done, total, unit, ready, say) {
    root.toggleAttribute('data-ready', ready);
    $('.film-class b').textContent = done; $('.film-of').textContent = total ? `/ ${total}${unit}` : unit;
    $('.film-class .film-say').textContent = say;
    const pips = $('.film-pips');
    if (pips.childElementCount !== total) pips.replaceChildren(...Array.from({ length: total }, () => document.createElement('span')));
    [...pips.children].forEach((pip, i) => pip.classList.toggle('on', i < done));
  }
  // ---- the film -------------------------------------------------------------------------
  const finish = () => {
    if (learning || state.openingWatched || state.lesson?.phase !== 'opening') return;
    video.pause(); learning = true; tutorialId = state.lesson.opening?.id;
    video.hidden = true; show('');
    report('tutorial');
    tutorial.start(() => { learning = false; state.finishOpening(); });
  };
  const watching = () => on && state.lesson?.phase === 'opening' && !learning && !state.openingWatched;
  async function play() {
    try { await video.play(); }
    catch (error) {
      if (!watching()) return;
      // A file that cannot play must not block the class: offer to skip instead.
      if (video.error || error?.name === 'NotSupportedError') { show('error'); report('error'); return; }
      // Autoplay with sound needs a click on this page (e.g. after a reload): ask for one.
      if (error?.name !== 'AbortError') { show('click'); report('click'); }
    }
  }
  // How long the card has still to stand.
  const cardLeft = () => (root.dataset.show !== 'card' ? 0 : Math.max(0, (!told ? TOLD_MS : still.matches ? 0 : CARD_MS) - (performance.now() - since)));
  function gauge() { root.style.setProperty('--done', job.pct / 100); $('.film-load b').textContent = job.pct; }
  function showProgress() {
    if (!watching() || !job) return;
    if (job.url) {
      if (source !== job.url) {
        source = job.url; video.src = job.url; video.currentTime = 0;
        // Behind the gate of the full screen the film waits: the way back starts it (bindFocus.js).
        clearTimeout(cardTimer); cardTimer = setTimeout(() => { told = true; if (watching() && source && !state.gated) play(); }, cardLeft());
      }
      if (root.dataset.show === 'load') gauge();
      return;
    }
    report('loading', Math.floor(job.pct / 10) * 10);
    // Still on its way: the side first, then how far it is.
    if (root.dataset.show === 'card' && cardLeft()) { clearTimeout(cardTimer); cardTimer = setTimeout(showProgress, cardLeft()); return; }
    told = true; show('load'); gauge();
  }
  // The colours of a side; of none, as long as it is a secret.
  function paint(known) { for (const side of ['blue', 'red']) root.classList.toggle(side, known === side); }
  function render() {
    const lesson = state.online ? state.lesson : null, mine = state.online && state.connected ? state.me?.team : null;
    // Start downloading as soon as the team is known, long before the teacher presses play.
    if (VIDEO[mine]) {
      const next = download(fileFor(mine));
      if (next !== job) { job?.listeners.delete(showProgress); job = next; job.listeners.add(showProgress); }
    }
    // A line that drops for a moment must not show the game, which tells the side.
    if (on && lesson?.phase === 'lobby' && !state.connected) { $('.film-class .film-say').textContent = '재접속 중'; return; }
    const active = lesson?.phase === 'opening' && Boolean(VIDEO[mine]), lobby = lesson?.phase === 'lobby' && Boolean(VIDEO[mine]);
    if (learning && (!active || tutorialId !== lesson?.opening?.id)) { learning = false; source = ''; tutorial.cancel(); }
    if (!active) { if (!video.paused) video.pause(); source = ''; reported = ''; }
    if (!active && !lobby) {
      // The game begins and nobody has told the student the side: a moment for that, over the game.
      if (on && !telling && !told && lesson?.phase === 'playing' && VIDEO[mine]) { video.hidden = true; paint(team); show('card'); told = true; telling = setTimeout(leave, START_MS); }
      if (!telling) leave();
      return;
    }
    clearTimeout(telling); telling = 0;
    if (lobby) {
      told = false; team = mine; paint(null); video.hidden = true;
      show(lesson.prologue?.on ? 'tv' : 'lobby'); enter();
      if (!lesson.prologue?.on) showEntry(lesson);
      return;
    }
    team = mine; paint(team); enter();
    if (learning) return;
    video.hidden = Boolean(state.openingWatched);
    if (!state.openingWatched) {
      if (!source && (!told || job.url)) show('card');
      showProgress();
    } else {
      // Clearing the source lets a replay from the teacher start the film again.
      if (source) { source = ''; video.pause(); }
      told = true; reported = ''; show('wait'); showClass(lesson.opening);
    }
  }
  // However it was started: by itself, with the button, or by the way back to full screen (bindFocus.js).
  video.addEventListener('playing', () => { if (watching()) { if (root.dataset.show !== 'back') show('film'); report('playing'); } });
  video.addEventListener('timeupdate', () => { if (watching() && root.dataset.show === 'film' && video.duration - video.currentTime < BACK_S[team]) show('back'); });
  video.addEventListener('loadedmetadata', tellLength);
  video.addEventListener('ended', () => setTimeout(finish, root.dataset.show === 'back' && !still.matches ? Math.max(0, BACK_MS - (performance.now() - since)) : 0));
  video.addEventListener('error', () => { if (watching() && source) { show('error'); report('error'); } });
  // A wrong name is corrected at the door.
  $('#opening-door').addEventListener('click', () => $('#open-join').click());
  act.addEventListener('click', () => { if (root.dataset.show === 'error') finish(); else play(); });
  state.events.addEventListener('lesson', render);
  state.subscribeSession(render);
}
