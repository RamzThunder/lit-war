import './opening.css';
import { teamName } from '../teams.js';
import { tipsFor } from './tips.js';
import guardian from '../../shared/cutins/guardian-attack.webp';
import guardianDone from '../../shared/cutins/guardian-win.webp';
import luddite from '../../shared/cutins/luddite-attack.webp';
import ludditeDone from '../../shared/cutins/luddite-win.webp';
// Team opening video. When the teacher starts the opening, every student plays their own
// team's film full screen; when it ends the server is told, and the student waits until the
// teacher starts the game. The lesson timer does not run during this phase.
// The film is downloaded in the background as soon as the student is in a room, so the
// opening usually starts instantly; otherwise a progress bar shows the download.
const WHO = { blue: [guardian, guardianDone], red: [luddite, ludditeDone] };  // Before the film, and when all is done.
const TIP_MS = 7000;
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
  const root = $('#opening'), video = $('#opening-video'), act = $('#opening-act'), note = $('.film-note'), tip = $('.film-tip span');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let source = '', job = null, reported = '', tutorialId = null, team = null;
  let learning = false, on = false, leaving = 0, tipTimer = 0, tipAt = Math.floor(Math.random() * 9);
  // Tell the teacher what this student is doing (loading %, waiting for a click, watching).
  const report = (status, pct) => {
    const key = `${status}:${pct ?? ''}`;
    if (key === reported || state.openingWatched) return;
    reported = key; state.send({ type: 'opening-status', status, ...(pct != null ? { pct } : {}) });
  };
  // ---- the screen beside the film: load, click, error, wait; '' while the tutorial covers it ----
  const TAG = { load: '오프닝 영상', click: '오프닝 영상', error: '영상 재생 불가' };
  function show(what) {
    const shown = root.dataset.show;
    if (shown === what) return;
    root.dataset.show = what;
    if (what === 'film' || !what) return;
    const done = what === 'wait';
    $('.film-tag').textContent = done ? teamName(team) : TAG[what];
    $('.film-words h2').textContent = done ? '준비 완료' : teamName(team);
    $('.film-who').src = WHO[team][done ? 1 : 0];
    if (what === 'click') { act.textContent = '영상 보기'; tellLength(); }
    if (what === 'error') { act.textContent = '건너뛰기'; note.textContent = '조작 연습으로 바로 이동'; }
    if (what === 'click' || what === 'error') act.focus({ preventScroll: true });
  }
  function tellLength() {
    const seconds = Math.round(video.duration), length = Number.isFinite(seconds) ? ` · ${Math.floor(seconds / 60)}분 ${seconds % 60}초` : '';
    if (root.dataset.show === 'click') note.textContent = `소리 포함${length}`;
  }
  function nextTip() {
    const tips = tipsFor(team); tip.textContent = tips[tipAt++ % tips.length];
    tip.animate?.([{ opacity: 0 }, { opacity: 1 }], 350);
  }
  function enter() {
    clearTimeout(leaving); leaving = 0; root.classList.remove('gone');
    if (on) return;
    on = true; root.hidden = false; nextTip(); tipTimer = setInterval(nextTip, TIP_MS);
  }
  // The game comes in under it.
  function leave() {
    if (!on) return;
    on = false; clearInterval(tipTimer);
    const gone = () => { leaving = 0; root.hidden = true; root.classList.remove('gone'); show(''); };
    if (still.matches) gone(); else { root.classList.add('gone'); leaving = setTimeout(gone, 350); }
  }
  function showClass({ done = 0, total = 0, ready = false } = {}) {
    root.toggleAttribute('data-ready', ready);
    $('.film-class b').textContent = done; $('.film-of').textContent = `/ ${total}명 준비`;
    $('.film-class .film-say').textContent = ready ? '곧 게임 시작' : '전원 준비 후 게임 시작';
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
  const watching = () => on && !learning && !state.openingWatched;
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
  function showProgress() {
    if (!watching() || !job) return;
    if (job.url) {
      if (source !== job.url) { source = job.url; video.src = job.url; video.currentTime = 0; play(); }
      return;
    }
    show('load');
    root.style.setProperty('--done', job.pct / 100); $('.film-load b').textContent = job.pct;
    report('loading', Math.floor(job.pct / 10) * 10);
  }
  function render() {
    const lesson = state.online ? state.lesson : null, side = state.online && state.connected ? state.me?.team : null;
    // Start downloading as soon as the team is known, long before the teacher presses play.
    if (VIDEO[side]) {
      const next = download(fileFor(side));
      if (next !== job) { job?.listeners.delete(showProgress); job = next; job.listeners.add(showProgress); }
    }
    const active = lesson?.phase === 'opening' && Boolean(VIDEO[side]);
    if (learning && (!active || tutorialId !== lesson?.opening?.id)) { learning = false; source = ''; tutorial.cancel(); }
    if (!active) { if (!video.paused) video.pause(); source = ''; reported = ''; leave(); return; }
    team = side; root.classList.toggle('blue', team === 'blue'); root.classList.toggle('red', team === 'red');
    enter();
    if (learning) return;
    video.hidden = Boolean(state.openingWatched);
    if (!state.openingWatched) {
      // With the film already here the screen stands for the moment until its first picture.
      if (!source) { root.style.setProperty('--done', (job.pct ?? 0) / 100); $('.film-load b').textContent = job.pct; show('load'); }
      showProgress();
    } else {
      // Clearing the source lets a replay from the teacher start the film again.
      if (source) { source = ''; video.pause(); }
      reported = ''; show('wait'); showClass(lesson.opening);
    }
  }
  // However it was started: by itself, with the button, or by the way back to full screen (bindFocus.js).
  video.addEventListener('playing', () => { if (watching()) { show('film'); report('playing'); } });
  video.addEventListener('loadedmetadata', tellLength);
  video.addEventListener('ended', finish);
  video.addEventListener('error', () => { if (watching() && source) { show('error'); report('error'); } });
  act.addEventListener('click', () => { if (root.dataset.show === 'error') finish(); else play(); });
  state.events.addEventListener('lesson', render);
  state.subscribeSession(render);
}
