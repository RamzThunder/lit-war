// Dev only: /?film=lobby|tv|next|told|start|load|click|error|wait|film shows the screens around the opening film (not in production builds).
const SHOWS = { lobby: '입장 대기', tv: 'TV 주목', next: '공통 오프닝 뒤', told: '진영 공개', start: '영상 없이 시작', load: '불러오는 중', click: '눌러서 보기', error: '재생 불가', wait: '모두 기다리는 중', film: '영상 재생' };
export function previewFilm(state, preview) {
  const show = preview.get('film') || 'load', team = preview.get('team') === 'red' ? 'red' : 'blue', total = 30;
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => document.body });
  const real = window.fetch;
  window.fetch = async (url, ...rest) => {
    if (!String(url).includes('/openings/')) return real(url, ...rest);
    if (show === 'error') return new Response(null, { status: 404 });
    if (show !== 'load') return real(url, ...rest);
    let sent = 0; // A slow line: a hundredth every quarter of a second.
    return new Response(new ReadableStream({ async pull(c) { await new Promise(r => setTimeout(r, 250)); c.enqueue(new Uint8Array(1000)); if (++sent >= 98) await new Promise(() => {}); } }), { headers: { 'Content-Length': '100000' } });
  };
  const play = HTMLMediaElement.prototype.play; let clicked = false;
  addEventListener('click', () => { clicked = true; }, true);
  if (show === 'click') HTMLMediaElement.prototype.play = function () { return clicked ? play.call(this) : Promise.reject(new DOMException('', 'NotAllowedError')); };
  if (show === 'error') HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('', 'NotSupportedError'));
  const opening = { id: 1, done: Number(preview.get('done') ?? 11), total, ready: false };
  Object.assign(state, { online: true, connected: true, name: '기록원', room: '연습', me: { ...state.me, team }, openingWatched: show === 'wait', openingId: 1, send() {}, lesson: { phase: 'opening', left: null, opening } });
  if (['lobby', 'tv', 'next', 'told', 'start'].includes(show)) {
    const seats = Number(preview.get('seats') ?? 28), come = () => state.players.set(state.players.size, {});
    state.name = preview.get('name') ?? '김하늘'; state.lesson = { phase: 'lobby', left: null, opening: null, ...(seats ? { seats } : {}), ...(show === 'lobby' ? {} : { prologue: { at: 1, on: show === 'tv' } }) };
    for (let i = 0; i < Number(preview.get('here') ?? 12); i++) come();
    setInterval(() => { if (state.players.size < (seats || 35)) { come(); state.sessionChanged(); } }, 1500);
    // The moment the side is told: 1.5 s after the page has opened.
    if (show === 'told' || show === 'start') setTimeout(() => { state.lesson = show === 'told' ? { phase: 'opening', left: null, opening } : { phase: 'playing', left: 5e5, endsAt: performance.now() + 5e5 }; state.sessionChanged(); }, 1500);
  }
  state.finishOpening = () => { state.openingWatched = true; state.sessionChanged(); };
  state.sessionChanged();
  if (show === 'wait') setInterval(() => { if (opening.done < total) opening.done++; opening.ready = opening.done === total; state.sessionChanged(); }, 1200);
  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;z-index:60;right:12px;top:12px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:min(560px,90vw);font-size:13px';
  const link = (label, query) => { const a = Object.assign(document.createElement('a'), { textContent: label, href: `?${query}` }); a.style.cssText = 'padding:6px 10px;border-radius:6px;background:#22303ce0;color:#fff;text-decoration:none'; panel.append(a); };
  for (const [key, label] of Object.entries(SHOWS)) link(label, `film=${key}&team=${team}`);
  link(team === 'red' ? '보존관으로' : '러다이트로', `film=${show}&team=${team === 'red' ? 'blue' : 'red'}`);
  if (!preview.has('bare')) document.body.append(panel);
}
