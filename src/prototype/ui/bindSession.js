import { titleBoard } from '../../shared/title/titleBoard.js';

export function bindSession(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#join-room'), code = $('#room-code'), nickname = $('#nickname'), feedback = $('#join-feedback');
  const say = (text, busy = false) => { feedback.textContent = text; feedback.classList.toggle('busy', busy); };
  // A long code is made as small as the door needs, a long name one size smaller; its plate grows with what is typed.
  const fit = () => {
    code.style.setProperty('--fit', 1);
    if (code.value && code.scrollWidth > code.clientWidth) code.style.setProperty('--fit', (code.clientWidth / code.scrollWidth * .96).toFixed(3));
    dialog.querySelector('.entry-name').classList.toggle('long', nickname.value.length > 8);
    dialog.querySelector('.entry-fit b').textContent = nickname.value || nickname.placeholder;
  };
  const board = titleBoard($('#join-title'), { showing: () => dialog.open, room: () => innerHeight > innerWidth ? Math.min(innerHeight * .05, innerWidth * .093) : innerHeight * .082 });
  dialog.addEventListener('close', () => board.then(lamps => lamps.stop()));
  // Straight to what is still to be typed. With touch only the code from a link does that: a keyboard that opens by
  // itself would cover the screen.
  const open = () => {
    const linked = Boolean(code.value) && !nickname.value;
    dialog.showModal(); fit(); document.fonts?.ready.then(fit); board.then(lamps => { if (dialog.open) lamps.start(); });
    (linked ? nickname : matchMedia('(hover:none)').matches ? $('#join-title') : code).focus();
  };
  // From the menu, and for whoever practises alone straight from the screen.
  for (const button of ['#open-join', '#solo-join']) $(button).addEventListener('click', open);
  $('#cancel-join').addEventListener('click', () => dialog.close());
  $('#leave-room').addEventListener('click', () => { state.leave(); dialog.close(); });
  for (const field of [code, nickname]) field.addEventListener('input', fit);
  document.fonts?.addEventListener('loadingdone', fit); // The faces come late from the font server.
  $('#join-form').addEventListener('submit', event => {
    event.preventDefault();
    const room = code.value.trim().toUpperCase(), name = nickname.value.trim();
    if (!/^[A-Z0-9]{4,12}$/.test(room)) { say('방 코드 확인 · 영문·숫자 4~12자'); code.focus(); return; }
    if (!/^[\p{L}\p{N}_ -]{1,12}$/u.test(name)) { say('이름 확인 · 한글·영문·숫자만'); nickname.focus(); return; }
    state.join(room, name);
  });
  const TEAM = { blue: '인류유산 보존관', red: '러다이트' };
  // The side is given: the name goes over to its figure, then the door opens. Only while the class waits for the start;
  // whoever comes in later goes straight to the game.
  const waiting = () => state.lesson?.phase === 'lobby';
  let steps = [];
  const close = () => { if (dialog.open) dialog.close(); };
  const enter = team => {
    const plate = dialog.querySelector('.entry-name'), figure = dialog.querySelector(`.entry-who.${team}`);
    if (!waiting() || !figure) return close();
    const from = plate.getBoundingClientRect(), head = figure.getBoundingClientRect(), centre = head.left + head.width / 2 - from.left - from.width / 2;
    const x = Math.max(8 - from.left, Math.min(dialog.clientWidth - 8 - from.right, centre));
    document.activeElement?.blur(); // The keyboard of a phone goes away.
    dialog.querySelector('.entry-team').textContent = TEAM[team];
    dialog.classList.add('won', `won-${team}`);
    plate.style.translate = `calc(-50% + ${x}px) calc(-50% + ${head.top - from.bottom + 4}px)`;
    steps = [setTimeout(() => dialog.classList.add('go'), 1500), setTimeout(close, 2480)];
  };
  const settle = () => { steps.forEach(clearTimeout); steps = []; dialog.classList.remove('won', 'won-blue', 'won-red', 'go'); dialog.querySelector('.entry-name').style.translate = ''; dialog.querySelector('.entry-team').textContent = ''; };
  dialog.addEventListener('close', settle);
  let wasConnected = false, wasRefused = false;
  state.subscribeSession(session => {
    const inside = session.online && Boolean(session.me);
    $('#leave-room').hidden = !inside; $('#join-submit').textContent = inside ? '다시 입장' : '입장';
    $('#join-side').textContent = inside ? TEAM[session.me.team] : '진영 자동 배정';
    say(session.online ? session.status : '', session.connected || /…$/.test(session.status));
    // Sent out by the teacher, or by a new class list: back to the door, with the reason and the name to correct.
    if (session.refused && !wasRefused && wasConnected) { settle(); if (!dialog.open) open(); nickname.select(); }
    wasRefused = Boolean(session.refused);
    if (session.connected && !wasConnected && dialog.open) enter(session.me?.team);
    else if (steps.length && !(session.connected && waiting())) close();
    wasConnected = session.connected;
  });
  dialog.addEventListener('close', () => $('#game').focus({ preventScroll: true }));
  // The address on the classroom TV (/CODE, or the older /?room=CODE) opens the dialog with the
  // code filled in; gugeo.party's 학생 입장 button (/?join) opens it empty.
  const params = new URLSearchParams(location.search);
  const linked = (params.get('room') ?? location.pathname.slice(1)).trim().toUpperCase();
  if (/^[A-Z0-9]{4,12}$/.test(linked)) {
    code.value = linked;
    open();
  } else if (params.has('join')) open();
}
