export function bindSession(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#join-room'), code = $('#room-code'), nickname = $('#nickname'), feedback = $('#join-feedback');
  const say = (text, busy = false) => { feedback.textContent = text; feedback.classList.toggle('busy', busy); };
  const fitCode = () => code.classList.toggle('long', code.value.length > 6);
  // Straight to what is still to be typed. With touch only the code from a link does that: a keyboard that opens by
  // itself would cover the screen.
  const open = () => {
    const linked = Boolean(code.value) && !nickname.value;
    fitCode(); dialog.showModal();
    (linked ? nickname : matchMedia('(hover:none)').matches ? $('#join-title') : code).focus();
  };
  // From the menu, and for whoever practises alone straight from the screen.
  for (const button of ['#open-join', '#solo-join']) $(button).addEventListener('click', open);
  $('#cancel-join').addEventListener('click', () => dialog.close());
  $('#leave-room').addEventListener('click', () => { state.leave(); dialog.close(); });
  code.addEventListener('input', fitCode);
  $('#join-form').addEventListener('submit', event => {
    event.preventDefault();
    const room = code.value.trim().toUpperCase(), name = nickname.value.trim();
    if (!/^[A-Z0-9]{4,12}$/.test(room)) { say('방 코드 확인 · 영문·숫자 4~12자'); code.focus(); return; }
    if (!/^[\p{L}\p{N}_ -]{1,12}$/u.test(name)) { say('이름 확인 · 한글·영문·숫자만'); nickname.focus(); return; }
    state.join(room, name);
  });
  let wasConnected = false;
  state.subscribeSession(session => {
    const inside = session.online && Boolean(session.me);
    $('#leave-room').hidden = !inside; $('#join-submit').textContent = inside ? '다시 입장' : '입장';
    $('#join-side').textContent = inside ? { blue: '인류유산 보존관', red: '러다이트' }[session.me.team] : '진영 자동 배정';
    say(session.online ? session.status : '', session.connected || /…$/.test(session.status));
    if (session.connected && !wasConnected && dialog.open) dialog.close();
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
