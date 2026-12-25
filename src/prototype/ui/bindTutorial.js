import './tutorial.css';
export function bindTutorial(state) {
  const frame = document.createElement('iframe');
  frame.title = '기록실 조작 연습';
  const host = document.createElement('dialog');
  host.className = 'training-host';
  host.append(frame);
  document.body.append(host);
  let done;
  function close() {
    if (!host.open) return;
    host.close();
    frame.removeAttribute('src');
    done = null;
    document.querySelector('#game').focus();
  }
  function start(onComplete) {
    done = onComplete;
    frame.src = './?training=1&team=' + (state.me?.team || 'blue') + (done ? '&required=1' : '');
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
  const help = document.createElement('button');
  help.textContent = '조작 안내'; help.className = 's-join';
  document.querySelector('.s-net').prepend(help);
  help.onclick = () => { if (!state.raid) start(); };

  state.events.addEventListener('raid', close);
  return { start, cancel: () => close(), get active() { return host.open; } };
}
