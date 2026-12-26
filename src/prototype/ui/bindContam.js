import { eraLabel } from '../minigames/wiring.js';
import { CLEANSE_POINTS } from '../../shared/rules.js';
import { pictureOf } from '../../shared/cutin.js';
import { lessonClock } from './lessonClock.js';
import { SETTLE_MS } from './bindMistakes.js';
const FIELD = { era: '시대', author: '작가' };
const LONG_TITLE = 12;
// Whose window it is, and that student's face before the choice and after it (cutin.js).
const FACES = {
  bait: { team: 'red', open: 'taint', won: 'taintwon', lost: 'taintlost' },
  cleanse: { team: 'blue', open: 'taint', won: 'taintwon', lost: 'taintlost' },
};

// Contamination alert: bait for Luddites, cleansing for Guardians.
// Every outcome ends on the true record, so a fake is never the last thing a student sees.
export function bindContam(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#contam');
  const actor = Object.assign(new Image(), { className: 'aim-actor', alt: '' });
  dialog.append(actor);
  let mode = null, settledAt = 0, picked = false, done = false, timer = null;
  const label = (field, value) => (field === 'era' ? eraLabel(value) : value);

  // The record on the screen. `aimed` is the field all of this is about; `look` is empty, fake or true.
  const showRecord = (record, aimed, look, kind) => {
    const card = $('#contam-card'), list = document.createElement('dl');
    card.className = `ct-card ${look === 'true' ? 'true' : ''}`;
    card.innerHTML = '<p class="ct-kind"></p><p class="ct-title"></p>';
    card.querySelector('.ct-kind').textContent = kind;
    const title = card.querySelector('.ct-title');
    title.textContent = `「${record.title}」`; title.classList.toggle('long', record.title.length > LONG_TITLE);
    list.className = 'ct-fields';
    for (const field of ['author', 'era']) {
      const cell = document.createElement('div'), value = record[field];
      cell.className = field === aimed ? `aimed ${look}` : '';
      cell.innerHTML = '<dt></dt><dd></dd>';
      cell.querySelector('dt').textContent = FIELD[field];
      cell.querySelector('dd').textContent = field === aimed && look === 'empty' ? '?' : label(field, value);
      list.append(cell);
    }
    card.append(list);
  };
  const choices = (options, field, onPick) => {
    const box = $('#contam-options');
    box.classList.toggle('three', options.length === 3);
    box.replaceChildren(...options.map(value => {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = label(field, value);
      button.addEventListener('click', () => {
        if (picked || performance.now() < settledAt) return;
        picked = true; button.classList.add('picked');
        for (const other of box.children) other.disabled = true;
        onPick(value);
      });
      return button;
    }));
  };
  const drawClock = () => {
    if (mode !== 'bait' || done) return;
    const { alertLeft } = lessonClock(state.lesson);
    // The alert ran out before anything was chosen: the server has taken the offer back.
    if (alertLeft == null && state.lesson && !picked) finish({ won: false, title: '미끼 실패', note: '오염 경보 종료' });
    else $('#contam-top').textContent = `남은 시간 ${alertLeft ?? 0}초`;
  };
  const show = when => { const { team, [when]: face } = FACES[mode]; actor.dataset.face = face; actor.src = pictureOf(team, face); };
  // The window opens at once: its pictures are fetched as soon as the alert is on.
  let fetched = null;
  state.events.addEventListener('lesson', ({ detail }) => {
    const { team, ...faces } = Object.values(FACES).find(entry => entry.team === state.me?.team) ?? {};
    if (detail?.event && team) fetched ??= Object.values(faces).map(face => Object.assign(new Image(), { src: pictureOf(team, face) }));
  });
  // The offer opens right where the last answer was pressed: a double press must not choose a fake unread.
  const open = (next, { tag, top, title, rules, ask }) => {
    mode = next; picked = false; done = false; settledAt = performance.now() + SETTLE_MS;
    $('#contam-tag').textContent = tag; $('#contam-top').textContent = top; $('#contam-title').textContent = title;
    // Under the title, or above the record where the figure needs that place (contam.css).
    for (const list of dialog.querySelectorAll('.aim-rules')) list.replaceChildren(...rules.map(text => Object.assign(document.createElement('li'), { textContent: text })));
    $('#contam-desc').innerHTML = ask;
    $('#contam-top').parentElement.hidden = false;
    $('#contam-ask').hidden = false; $('#contam-end').hidden = true; $('#contam-end').replaceChildren();
    // The bait offer cannot be dismissed without a choice (it is one minute only).
    $('#close-contam').hidden = mode === 'bait';
    show('open');
    clearInterval(timer); timer = setInterval(drawClock, 250); drawClock();
    if (!dialog.open) dialog.showModal();
    dialog.focus({ preventScroll: true });
  };
  function finish({ won, title, points, note }) {
    done = true; settledAt = performance.now() + SETTLE_MS;
    const end = $('#contam-end'), verdict = document.createElement('p'), line = document.createElement('p'), button = document.createElement('button');
    verdict.className = `ct-verdict ${won ? 'won' : ''}`; verdict.textContent = title;
    if (points) verdict.append(Object.assign(document.createElement('b'), { textContent: `+${points}` }));
    line.className = 'ct-note'; line.textContent = note;
    button.id = 'contam-done'; button.type = 'button'; button.textContent = '확인';
    // It comes up where the choice was pressed: a double press must not close the true record unseen.
    button.addEventListener('click', () => { if (performance.now() >= settledAt) close(); });
    // A clock that no longer runs says nothing.
    $('#contam-top').parentElement.hidden = mode === 'bait';
    $('#contam-ask').hidden = true; end.hidden = false; end.replaceChildren(verdict, line, button);
    show(won ? 'won' : 'lost');
    $('#close-contam').hidden = false;
    dialog.focus({ preventScroll: true });
  }
  const close = () => { if (dialog.open) dialog.close(); };
  $('#close-contam').addEventListener('click', close);
  dialog.addEventListener('cancel', event => { if (mode === 'bait' && !done) event.preventDefault(); });
  dialog.addEventListener('close', () => { mode = null; clearInterval(timer); $('#game').focus({ preventScroll: true }); });

  // Luddite: one bait per mission during the alert.
  let offer = null;
  state.events.addEventListener('bait-offer', ({ detail }) => {
    offer = detail;
    const what = FIELD[offer.field];
    showRecord(offer.card, offer.field, 'empty', '변조할 기록');
    choices(offer.options, offer.field, value => state.plantBait(value));
    open('bait', {
      tag: '오염 경보', top: '', title: '미끼 심기', ask: `<em>가짜 ${what}</em> 선택`,
      rules: [`${what}를 바꿔 보존관 단말기에 설치`, `성공 시 +${offer.points}`, `진짜 ${what} 선택 시 실패 · 기회 소멸`],
    });
  });
  state.events.addEventListener('bait-result', ({ detail }) => {
    if (mode !== 'bait' || done) return;
    if (detail.truth) showRecord(detail.truth, offer.field, 'true', '진짜 기록');
    if (detail.ok) finish({ won: true, title: '미끼 성공', points: offer.points, note: `가짜 ${FIELD[offer.field]} ${label(offer.field, detail.fake[offer.field])} · ${detail.name}의 기록실에 설치` });
    else finish({ won: false, title: '미끼 실패', note: detail.message });
  });

  // Guardian: cleanse a contaminated terminal, one try.
  state.events.addEventListener('cleanse-open', ({ detail: { item, at } }) => {
    const what = FIELD[item.field];
    showRecord(item.card, item.field, 'fake', '오염된 기록');
    choices(item.options, item.field, value => state.cleanse(item.id, value, at));
    open('cleanse', {
      tag: '기록 오염', top: `범인 ${item.by}`, title: '기록 정화', ask: `<em>진짜 ${what}</em> 선택`,
      rules: [`변조된 칸 · ${what}`, `정화 성공 시 +${CLEANSE_POINTS}`, '기회 한 번 · 오답이면 점수 없음'],
    });
  });
  state.events.addEventListener('cleanse-result', ({ detail }) => {
    if (mode !== 'cleanse' || done) return;
    showRecord(detail.truth, detail.field, 'true', '진짜 기록');
    finish(detail.correct ? { won: true, title: '정화 성공', points: detail.points, note: '기록 복원 · 단말기 정상' } : { won: false, title: '정화 실패', note: '오염 제거 · 점수 없음' });
  });
  state.events.addEventListener('raid', close);
}
