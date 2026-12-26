import './tutorial.css';
export function bindTutorial(state, menu) {
  const frame = document.createElement('iframe');
  frame.title = '기록실 조작 연습';
  const host = document.createElement('dialog');
  host.className = 'training-host';
  host.append(frame);
  document.body.append(host);
  let done;
  frame.addEventListener('load', () => { if (host.open && frame.src) frame.classList.add('here'); });
  function close() {
    if (!host.open) return;
    host.close();
    frame.removeAttribute('src'); frame.classList.remove('here');
    done = null;
    document.querySelector('#game').focus();
  }
  function start(onComplete) {
    done = onComplete;
    frame.dataset.who = state.online ? state.name : '';
    frame.src = './?training=1&team=' + (state.me?.team || 'blue') + (done ? '&required=1' : '') + (state.closed.length ? '&closed=' + state.closed.join() : '');
    host.showModal();
    frame.focus();
  }
  host.addEventListener('cancel', event => { if (done) event.preventDefault(); else close(); });
  window.addEventListener('message', event => {
    if (!host.open || event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data === 'training-finished' || (!done && event.data === 'training-exit')) {
      const callback = done; close(); callback?.();
    }
  });
  menu.add('help', '조작 안내', () => { if (!state.raid) start(); });

  state.events.addEventListener('raid', close);
  return { start, cancel: () => close(), get active() { return host.open; } };
}
