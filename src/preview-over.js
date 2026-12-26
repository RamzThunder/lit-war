// Dev only: /?over=wait|reveal|win|lose|draw shows the end of the game on a student's screen (not in production builds).
import { buildResults, newStats, personalResult } from '../server/results.js';
import { ERAS } from './prototype/minigames/wiring.js';
const SHOWS = { wait: '결과 대기', reveal: '공개되는 순간', win: '승리', lose: '패배', draw: '접전' };
export function previewOver(state, preview) {
  const show = preview.get('over') || 'wait', team = preview.get('team') === 'red' ? 'red' : 'blue', other = team === 'red' ? 'blue' : 'red';
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => document.body });
  const held = { win: 5, lose: 2, draw: 4 }[show] ?? 5, full = preview.has('full');
  const scores = Object.fromEntries(ERAS.map((era, i) => [era, { [team]: i < held ? 60 : 20, [other]: i < held ? 25 : 45 }]));
  const did = full ? { flawless: 11, stolen: 25, escapes: 2, sabotages: 3, repairs: 4, clutch: 3, ...(team === 'blue' ? { cleansed: 2, traps: 1 } : { baits: 3 }) } : show === 'lose' ? { flawless: 3, repairs: 1 } : { flawless: 9, stolen: 15, escapes: 1, sabotages: 2 };
  const person = (name, side, missions, stats) => ({ name, team: side, game: { missions }, stats: { ...newStats(), ...stats } });
  const profiles = new Map([['me', person('기록원', team, show === 'lose' && !full ? 6 : 14, did)], ['b', person('별헤는밤', other, full ? 5 : 11, { flawless: 7, escapes: full ? 0 : 3, repairs: full ? 0 : 5, sabotages: full ? 0 : 4 })]]);
  const { results, awardTokens } = buildResults({ scores, eras: ERAS, profiles, highlight: null, film: 'draw', at: 1 });
  Object.assign(state, { online: true, connected: true, name: '기록원', room: '연습', me: { ...state.me, team }, send() {}, lesson: { phase: 'ended', left: null } });
  const reveal = () => { Object.assign(state, { results, mine: personalResult(results, awardTokens, profiles.get('me'), 'me') }); state.sessionChanged(); };
  if (show === 'wait' || show === 'reveal') state.sessionChanged(); else reveal();
  if (show === 'reveal') setTimeout(reveal, 2500);
  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;z-index:60;right:12px;top:12px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;font-size:13px';
  const link = (label, query) => { const a = Object.assign(document.createElement('a'), { textContent: label, href: `?${query}` }); a.style.cssText = 'padding:6px 10px;border-radius:6px;background:#22303ce0;color:#fff;text-decoration:none'; panel.append(a); };
  for (const [key, label] of Object.entries(SHOWS)) link(label, `over=${key}&team=${team}`);
  link('기록이 많을 때', `over=win&team=${team}&full`); link(`${team === 'red' ? '보존관' : '러다이트'}으로`.replace('트으', '트'), `over=${show}&team=${other}`);
  if (!preview.has('bare')) document.querySelector('#game-over').append(panel); // The dialog lies above the page.
}
