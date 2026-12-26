import { icon } from '../../shared/icons.js';
import { MAX_PLAYERS } from '../../shared/rules.js';
import { teamShort } from '../teams.js';
// The ≡ panel: everything that is about the browser or the room and not about the match.
export function bindMenu(state) {
  const $ = selector => document.querySelector(selector);
  const menu = $('#menu'), items = $('#menu-items'), back = () => $('#game').focus({ preventScroll: true });
  $('#open-menu').innerHTML = icon('menu', 22); $('#close-menu').innerHTML = icon('close', 22);
  const face = (item, picture, words) => { item.innerHTML = `${icon(picture, 22)}<span></span>`; item.querySelector('span').textContent = words; return item; };
  face($('#menu-minigames'), 'pad', '미니게임 연습');
  $('#open-menu').addEventListener('click', () => menu.showModal());
  $('#close-menu').addEventListener('click', () => menu.close());
  // Every item leads somewhere else, and so does a click beside the panel. A switch does not.
  menu.addEventListener('click', event => { if (event.target === menu || event.target.closest('.menu-item:not([aria-pressed])')) menu.close(); });
  menu.addEventListener('close', back);
  // Nothing may keep a student in here while the match goes on.
  for (const type of ['raid', 'lesson']) state.events.addEventListener(type, () => { if (menu.open) menu.close(); });
  let shown = '';
  state.subscribeSession(({ online, connected, room, players, status }) => {
    const count = team => [...players.values()].filter(player => player.team === team).length;
    const rows = online ? [['방 코드', room], ['접속', `${players.size} / ${MAX_PLAYERS}명`], [`${teamShort('blue')} · ${teamShort('red')}`, `${count('blue')} : ${count('red')}`], ['연결', connected ? '정상' : status]] : [['방', '혼자 연습']];
    const key = JSON.stringify(rows);
    if (key === shown) return;
    shown = key;
    face($('#open-join'), 'home', online ? '접속 관리' : '교실 입장');
    $('#solo-join').hidden = online; $('#menu-minigames').hidden = online;
    $('#menu-room').replaceChildren(...rows.map(([name, value]) => {
      const row = document.createElement('div');
      row.append(Object.assign(document.createElement('dt'), { textContent: name }), Object.assign(document.createElement('dd'), { textContent: value }));
      return row;
    }));
  });
  return {
    // Something that is on or off, at the end of the list. `set` is told of every change.
    toggle([on, off], words, isOn, set) {
      const item = Object.assign(document.createElement('button'), { type: 'button', className: 'menu-item' }), state = document.createElement('em');
      const draw = () => { const now = isOn(); face(item, now ? on : off, words); state.textContent = now ? '켜짐' : '꺼짐'; item.append(state); item.setAttribute('aria-pressed', String(now)); };
      item.addEventListener('click', () => { set(!isOn()); draw(); });
      draw(); items.append(item);
    },
    // One more line of the panel, after the one for the full screen.
    add(picture, words, act) {
      const item = face(Object.assign(document.createElement('button'), { type: 'button', className: 'menu-item' }), picture, words);
      item.addEventListener('click', act);
      items.children[0].after(item);
    },
  };
}
