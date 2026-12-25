import { ERAS, eraLabel } from '../minigames/wiring.js';
import { CLEANSE_POINTS, MAX_TRAP_ERAS } from '../../shared/rules.js';
import { josa } from '../../shared/josa.js';
import { SETTLE_MS } from './bindMistakes.js';
// Contamination alert (bait for Luddites, cleansing for Guardians) and the Guardian trap picker.
// Every outcome ends on the true record, so a fake is never the last thing a student sees.
export function bindContam(state) {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#contam');
  let mode = null, current = null, locked = false;
  const label = (field, value) => (field === 'era' ? eraLabel(value) : value);
  const truthCard = truth => {
    const card = document.createElement('div');
    card.className = 'contam-card truth';
    card.innerHTML = '진짜 기록 · <b></b>';
    card.querySelector('b').textContent = `「${truth.title}」 ${truth.author} · ${eraLabel(truth.era)}`;
    return card;
  };
  const choices = (options, field, onPick) => {
    $('#contam-options').replaceChildren(...options.map(value => {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = label(field, value);
      button.addEventListener('click', () => {
        if (locked) return;
        locked = true; button.classList.add('picked');
        $('#contam-options').querySelectorAll('button').forEach(b => { b.disabled = true; });
        $('#contam-feedback').textContent = '판정 중…';
        onPick(value);
      });
      return button;
    }));
  };
  // The offer opens right where the last answer was pressed: a double press must not choose a fake unread.
  const open = () => { locked = true; setTimeout(() => { locked = false; }, SETTLE_MS); $('#contam-done').hidden = true; $('#contam-feedback').textContent = ''; if (!dialog.open) dialog.showModal(); };
  const finish = (message, truth) => {
    $('#contam-feedback').textContent = message;
    $('#contam-options').replaceChildren(truthCard(truth));
    $('#contam-done').hidden = false; $('#close-contam').hidden = false;
  };
  const close = () => { if (dialog.open) dialog.close(); mode = null; current = null; };
  $('#contam-done').addEventListener('click', close);
  $('#close-contam').addEventListener('click', () => { if (mode !== 'bait' || !$('#contam-done').hidden) close(); });
  // The bait offer cannot be dismissed without a choice (it is one minute only).
  dialog.addEventListener('cancel', event => { if (mode === 'bait' && $('#contam-done').hidden) event.preventDefault(); else mode = null; });
  dialog.addEventListener('close', () => $('#game').focus({ preventScroll: true }));

  // Luddite: one bait per mission during the alert.
  state.events.addEventListener('bait-offer', ({ detail: offer }) => {
    mode = 'bait'; current = offer;
    $('#contam-top').textContent = '러다이트 · 오염 경보';
    $('#contam-eyebrow').textContent = `성공 시 +${offer.points}`;
    $('#contam-title').textContent = '미끼 심기';
    $('#contam-desc').textContent = offer.field === 'era'
      ? '이 기록을 다른 시대의 것처럼 바꿔 HUMAN의 아카이브에 심어라. 진짜 시대를 고르면 실패하고 기회가 사라진다.'
      : '이 작품을 다른 작가의 것처럼 바꿔 심어라. 진짜 작가를 고르면 실패하고 기회가 사라진다.';
    const card = $('#contam-card');
    card.className = 'contam-card';
    card.innerHTML = offer.field === 'era' ? '「<b></b>」 <span class="a"></span> · <span class="unknown">시대 ?</span>' : '「<b></b>」 <span class="unknown">작가 ?</span> · <span class="e"></span>';
    card.querySelector('b').textContent = offer.card.title;
    if (offer.field === 'era') card.querySelector('.a').textContent = offer.card.author;
    else card.querySelector('.e').textContent = eraLabel(offer.card.era);
    $('#close-contam').hidden = true;
    choices(offer.options, offer.field, value => state.plantBait(value));
    open();
  });
  state.events.addEventListener('bait-result', ({ detail }) => {
    if (mode !== 'bait') return;
    if (detail.truth) finish(detail.message, detail.truth);
    else { $('#contam-feedback').textContent = detail.message; $('#contam-done').hidden = false; $('#close-contam').hidden = false; }
  });

  // Guardian: cleanse a contaminated terminal, one try.
  state.events.addEventListener('cleanse-open', ({ detail: { item, at } }) => {
    mode = 'cleanse'; current = item;
    $('#contam-top').textContent = '보존관 · 오염 경보';
    $('#contam-eyebrow').textContent = `기회는 한 번 · 정화 성공 시 +${CLEANSE_POINTS}`;
    $('#contam-title').textContent = '오염된 기록 정화';
    $('#contam-desc').textContent = `${josa(item.by, '이/가')} 심은 가짜 기록이다. ${item.field === 'era' ? '시대' : '작가'} 칸이 변조됐다. 바른 ${item.field === 'era' ? '시대' : '작가'}를 골라라.`;
    const card = $('#contam-card');
    card.className = 'contam-card';
    card.innerHTML = '「<b></b>」 <span class="a"></span> · <span class="e"></span> <span class="tag">변조됨</span>';
    card.querySelector('b').textContent = item.card.title;
    card.querySelector('.a').textContent = item.card.author;
    card.querySelector('.e').textContent = eraLabel(item.card.era);
    card.querySelector(item.field === 'era' ? '.e' : '.a').className = 'fake';
    $('#close-contam').hidden = false;
    choices(item.options, item.field, value => state.cleanse(item.id, value, at));
    open();
  });
  state.events.addEventListener('cleanse-result', ({ detail }) => {
    if (mode !== 'cleanse') return;
    finish(detail.correct ? `정화 성공 +${detail.points}` : '틀렸다. 오염은 지워졌지만 점수는 없다. 진짜 기록을 확인하라.', detail.truth);
  });
  state.events.addEventListener('raid', close);

  // Guardian trap picker. The server decides (another Guardian may take the era or the last
  // place first), so the message follows its answer instead of the click.
  const trapDialog = $('#trap');
  let asked;
  const ask = era => { asked = era; $('#trap-feedback').textContent = '확인 중…'; state.setTrap(era); };
  $('#trap-eras').replaceChildren(...ERAS.map(era => {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.era = era;
    button.append(eraLabel(era), document.createElement('small'));
    button.addEventListener('click', () => ask(era));
    return button;
  }));
  $('#trap-clear').addEventListener('click', () => ask(null));
  $('#close-trap').addEventListener('click', () => trapDialog.close());
  trapDialog.addEventListener('close', () => $('#game').focus({ preventScroll: true }));
  $('#use-trap').addEventListener('click', () => { asked = undefined; $('#trap-feedback').textContent = ''; trapDialog.showModal(); });
  state.events.addEventListener('notice', ({ detail }) => { if (trapDialog.open && asked !== undefined && detail.tone === 'warn') { asked = undefined; $('#trap-feedback').textContent = detail.message; } });
  state.events.addEventListener('raid', () => { if (trapDialog.open) trapDialog.close(); });
  state.subscribeSession(() => {
    const trap = state.me?.trap ?? null, traps = state.me?.traps ?? [];
    const full = !trap && traps.length >= MAX_TRAP_ERAS;
    trapDialog.querySelectorAll('[data-era]').forEach(b => {
      const mine = b.dataset.era === trap, set = traps.find(t => t.era === b.dataset.era);
      b.setAttribute('aria-pressed', String(mine));
      b.disabled = !mine && (Boolean(set) || full);
      b.querySelector('small').textContent = mine ? '내 함정' : set ? `함정 · ${set.by}` : '';
    });
    $('#trap-count').textContent = `우리 팀 함정 ${traps.length} / ${MAX_TRAP_ERAS}${full ? ' · 하나가 터지면 다시 놓을 수 있다' : ''}`;
    $('#trap-clear').disabled = !trap;
    if (asked !== undefined && asked === trap) { $('#trap-feedback').textContent = trap ? `${eraLabel(trap)}에 함정을 놓았다. 우리 팀 모두의 ${eraLabel(trap)} 단말기를 지킨다.` : '함정을 거뒀다.'; asked = undefined; }
  });
}
