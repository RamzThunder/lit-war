import './touch.css';
import { iconNode } from '../../shared/icons.js';
import { raidDials } from '../../shared/raidDials.js';
import { touchAct } from './touchAct.js';
// On-screen controls for phones and tablets: a joystick (left) and one button (right) that does what can be done here.
// Shown on coarse pointers, or as soon as the game area is touched.
const DEAD = .2;      // Of the radius: a resting thumb does not drift.
const TRAVEL = .62;   // How far the stick goes, of the radius.
export function bindTouch() {
  const $ = selector => document.querySelector(selector);
  const root = $('#touch-controls'), zone = $('#stick-zone'), pad = $('#joystick'), base = $('.stick-base'), aim = $('.stick-aim'), stick = $('#stick'), button = $('#touch-action');
  const input = { x: 0, y: 0, onAction: null, update };
  const show = () => { root.hidden = false; document.body.classList.add('touch'); };
  if (matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch')) show();
  $('#game').addEventListener('touchstart', show, { passive: true });

  let active = null, centre = null;
  const move = event => {
    const radius = pad.clientWidth / 2;
    let x = (event.clientX - centre.x) / radius, y = (event.clientY - centre.y) / radius;
    const length = Math.hypot(x, y), going = length >= DEAD;
    if (length > 1) { x /= length; y /= length; }
    input.x = going ? x : 0; input.y = going ? y : 0;
    stick.style.transform = `translate(${x * radius * TRAVEL}px, ${y * radius * TRAVEL}px)`;
    if (going) aim.style.transform = `rotate(${Math.atan2(x, -y)}rad)`;
    pad.classList.toggle('going', going);
  };
  const letGo = () => { active = null; input.x = 0; input.y = 0; stick.style.transform = ''; base.style.translate = ''; pad.classList.remove('held', 'going'); };
  const release = event => { if (event.pointerId === active) letGo(); };
  const take = event => {
    if (active !== null) return;
    event.preventDefault(); active = event.pointerId; event.currentTarget.setPointerCapture(active);
    const box = pad.getBoundingClientRect(), area = root.parentElement.getBoundingClientRect(), radius = box.width / 2;
    const home = { x: box.left + radius, y: box.top + radius };
    // On the ring it stays where it is, and a press on its edge walks at once. Beside it, it comes to the thumb.
    centre = Math.hypot(event.clientX - home.x, event.clientY - home.y) <= radius ? home : { x: Math.max(area.left + radius + 6, event.clientX), y: Math.min(area.bottom - radius - 6, event.clientY) };
    base.style.translate = `${centre.x - home.x}px ${centre.y - home.y}px`;
    pad.classList.add('held'); move(event);
  };
  for (const place of [zone, pad]) {
    place.addEventListener('pointerdown', take);
    place.addEventListener('pointermove', event => { if (event.pointerId === active) move(event); });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) place.addEventListener(type, release);
  }
  window.addEventListener('blur', letGo);

  button.addEventListener('pointerdown', event => { event.preventDefault(); button.classList.add('down'); input.onAction?.(); });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, () => button.classList.remove('down'));
  const icon = $('.act-icon'), word = $('.act-word'), wait = $('.act-wait');
  let last = null, picture = '';
  function update(context) {
    const now = performance.now(), [label, name, look] = touchAct(context, now), key = `${label}:${name}:${look}`;
    if (look === 'wait') {
      const { left } = raidDials(context.raid, now).peer, seconds = `${Math.ceil((context.raid.protectedUntil - now) / 1000)}`;
      wait.style.setProperty('--left', left.toFixed(3)); if (wait.textContent !== seconds) wait.textContent = seconds;
    }
    if (key === last) return;
    const fresh = last !== null && !['', 'none', 'idle', 'wait'].includes(look);
    last = key;
    if (name !== picture) { picture = name; icon.replaceChildren(iconNode(name, 42)); }
    word.textContent = label; button.setAttribute('aria-label', label || '접속·수리·감전');
    button.className = [look, button.classList.contains('down') && 'down'].filter(Boolean).join(' ');
    if (fresh) { void button.offsetWidth; button.classList.add('pop'); }
    button.disabled = !label;
  }
  return input;
}
