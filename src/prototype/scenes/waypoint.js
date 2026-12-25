import Phaser from 'phaser';
import { density } from './sharpCanvas.js';
import { terminalFor, map } from '../map.js';
// The mark over the terminal where the next mission helps most: a pin with a sign for what to do there, and a plate
// with that in a word and the era. Out of sight it waits at the edge of the screen, points there and says how far.
const COLOURS = { blue: { light: '#5fb0ff', deep: '#1c5fb4', tint: 0x6ab8ff }, red: { light: '#ff7a5e', deep: '#a82a1c', tint: 0xff7a60 } };
const DOTS = 7;            // Dots of the painted pictures for one unit of the world.
const UNITS_PER_METRE = 28; // A figure is 45 units high.
const PIN = { width: 24, height: 30, middle: 13 }, PLATE = { width: 76, height: 16 }, BOX = { width: 84, height: 56 };

const line = (ctx, colour, width, points) => { ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
// The signs, in a box of 24 × 24. `ground` parts what crosses.
const SIGNS = {
  attack(ctx, ink, ground) {
    for (const flip of [false, true]) {
      ctx.save(); if (flip) { ctx.translate(24, 0); ctx.scale(-1, 1); }
      ctx.lineCap = 'butt';
      if (flip) line(ctx, ground, 5.4, [[3, 3], [16, 16]]);
      line(ctx, ink, 2.9, [[5, 5], [15.6, 15.6]]);
      ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(2.4, 2.4); ctx.lineTo(7.2, 4.6); ctx.lineTo(4.6, 7.2); ctx.fill();
      line(ctx, ink, 2.3, [[12, 18.4], [18.4, 12]]); line(ctx, ink, 2.9, [[16.4, 16.4], [20.6, 20.6]]);
      ctx.restore();
    }
  },
  defend(ctx, ink) {
    ctx.fillStyle = ink; ctx.fill(new Path2D('M12 1.8 20.5 5v6.2c0 5.4-3.5 9-8.5 11-5-2-8.5-5.6-8.5-11V5z'));
    ctx.globalAlpha = .28; ctx.fillStyle = '#000'; ctx.fill(new Path2D('M12 4.6 18 6.9v4.3c0 3.9-2.4 6.5-6 8.2z')); ctx.globalAlpha = 1;
  },
  take(ctx, ink) { ctx.fillStyle = ink; ctx.fill(new Path2D('M4.5 2h2.6v20H4.5zM8.3 3.2h12.2l-3.6 4.7 3.6 4.7H8.3z')); },
};
const hexagon = (cx, cy, r, tip = 0) => { const w = r * .9, p = new Path2D(); p.moveTo(cx, cy - r); p.lineTo(cx + w, cy - r * .5); p.lineTo(cx + w, cy + r * .5); p.lineTo(cx + (tip ? 4 : 0), cy + (tip ? r * .82 : r)); if (tip) { p.lineTo(cx, cy + r + tip); p.lineTo(cx - 4, cy + r * .82); } p.lineTo(cx - w, cy + r * .5); p.lineTo(cx - w, cy - r * .5); p.closePath(); return p; };
const slanted = (x, y, w, h, cut = 3) => { const p = new Path2D(); p.moveTo(x + cut, y); p.lineTo(x + w, y); p.lineTo(x + w - cut, y + h); p.lineTo(x, y + h); p.closePath(); return p; };

export function createWaypoint(scene) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = (key, width, height) => {
    scene.textures.remove(key);
    const texture = scene.textures.createCanvas(key, Math.ceil(width * DOTS), Math.ceil(height * DOTS));
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    return { width, height, paint(draw) { const ctx = texture.context; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, texture.width, texture.height); ctx.scale(DOTS, DOTS); draw(ctx); texture.refresh(); } };
  };
  const pinArt = canvas('waypoint-pin', PIN.width, PIN.height), plateArt = canvas('waypoint-plate', PLATE.width, PLATE.height);
  canvas('waypoint-box', BOX.width, BOX.height).paint(ctx => {
    ctx.lineJoin = 'miter';
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const cx = x ? BOX.width - 2 : 2, cy = y ? BOX.height - 2 : 2, dx = x ? -13 : 13, dy = y ? -11 : 11;
      line(ctx, '#0009', 3, [[cx + dx, cy], [cx, cy], [cx, cy + dy]]); line(ctx, '#fff', 1.6, [[cx + dx, cy], [cx, cy], [cx, cy + dy]]);
    }
  });
  canvas('waypoint-beam', 46, 64).paint(ctx => {
    const up = ctx.createLinearGradient(0, 64, 0, 0); up.addColorStop(0, '#fff'); up.addColorStop(.35, '#ffffff70'); up.addColorStop(1, '#fff0');
    ctx.fillStyle = up; ctx.beginPath(); ctx.moveTo(5, 64); ctx.lineTo(41, 64); ctx.lineTo(46, 0); ctx.lineTo(0, 0); ctx.fill();
    // Soft at its sides
    ctx.globalCompositeOperation = 'destination-in'; const across = ctx.createLinearGradient(0, 0, 46, 0); across.addColorStop(0, '#fff0'); across.addColorStop(.3, '#fff'); across.addColorStop(.7, '#fff'); across.addColorStop(1, '#fff0');
    ctx.fillStyle = across; ctx.fillRect(0, 0, 46, 64); ctx.globalCompositeOperation = 'source-over';
  });
  canvas('waypoint-arrow', 12, 12).paint(ctx => { const p = new Path2D('M11 6 2 11l2.2-5L2 1z'); ctx.lineJoin = 'round'; ctx.strokeStyle = '#0a1018'; ctx.lineWidth = 2; ctx.stroke(p); ctx.fillStyle = '#fff'; ctx.fill(p); });
  const image = (key, depth) => scene.add.image(0, 0, key).setScale(1 / DOTS).setDepth(depth).setVisible(false);
  const beam = image('waypoint-beam', 4).setOrigin(.5, 1).setBlendMode(Phaser.BlendModes.ADD), box = image('waypoint-box', 5), wave = image('waypoint-box', 5);
  const plate = image('waypoint-plate', 1001), arrow = image('waypoint-arrow', 1002), pin = image('waypoint-pin', 1003).setOrigin(.5, PIN.middle / PIN.height);
  const all = [beam, box, wave, plate, arrow, pin];
  let pinKey = '', plateKey = '', plateWidth = 0, era = null, since = 0, mix = null, last = 0;
  // The news stands at the top of the middle (ui/hud.css). Half its width and its lower edge, in CSS pixels from the
  // top of the picture; looked up a few times a second, for the page has to be measured.
  const news = document.querySelector('.top-news'), stick = document.querySelector('#joystick'), knob = document.querySelector('#touch-action'), slide = { x: 0, y: 0 };
  let taken = null, thumbs = null, measured = 0;
  const measure = time => {
    if (time - measured < 150) return taken; measured = time;
    const boxes = [...news?.children ?? []].map(child => child.getBoundingClientRect()).filter(b => b.width && b.height), from = news?.parentElement.getBoundingClientRect();
    thumbs = stick?.offsetParent ? { left: stick.getBoundingClientRect().right - from.left + 8, right: from.right - knob.getBoundingClientRect().left + 8, top: stick.getBoundingClientRect().top - from.top } : null;
    return taken = boxes.length ? { half: Math.max(...boxes.map(b => b.width)) / 2, bottom: Math.max(...boxes.map(b => b.bottom)) - from.top } : null;
  };
  document.fonts?.load('800 20px CutNote', '역전 1950m').then(() => { plateKey = ''; }, () => {});

  const paintPin = (act, team, tip) => {
    const key = [act, team, tip].join(); if (key === pinKey) return; pinKey = key;
    const c = COLOURS[team], cx = PIN.width / 2, cy = PIN.middle;
    pinArt.paint(ctx => {
      ctx.shadowColor = '#000b'; ctx.shadowBlur = 1.6 * DOTS; ctx.shadowOffsetY = .6 * DOTS;
      ctx.fillStyle = '#0a1018'; ctx.fill(hexagon(cx, cy, 11.4, tip ? 4.6 : 0)); ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#fff'; ctx.fill(hexagon(cx, cy, 10.5, tip ? 3.6 : 0));
      const fill = ctx.createLinearGradient(0, cy - 9.3, 0, cy + 9.3); fill.addColorStop(0, c.light); fill.addColorStop(1, c.deep);
      ctx.fillStyle = fill; ctx.fill(hexagon(cx, cy, 9.3));
      ctx.save(); ctx.clip(hexagon(cx, cy, 9.3)); ctx.fillStyle = '#ffffff30'; ctx.beginPath(); ctx.moveTo(cx - 12, cy - 12); ctx.lineTo(cx + 5, cy - 12); ctx.lineTo(cx - 6, cy + 12); ctx.lineTo(cx - 12, cy + 12); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(cx - 6.1, cy - 6.1); ctx.scale(12.2 / 24, 12.2 / 24);
      SIGNS[act](ctx, '#fff', c.deep);
      ctx.restore();
    });
  };
  const paintPlate = (team, word, name, far, side) => {
    const key = [team, word, name, far, side].join(); if (key === plateKey) return; plateKey = key;
    const c = COLOURS[team];
    plateArt.paint(ctx => {
      const font = size => `800 ${size}px CutNote,'Pretendard Variable',Pretendard,sans-serif`, wide = (text, size) => { ctx.font = font(size); return ctx.measureText(text).width; };
      const tag = wide(word, 7.2) + 7, body = wide(name, 9.6) + (far ? wide(far, 6.4) + 3 : 0) + 9, room = 9; // `room`: what lies under the pin.
      plateWidth = room + tag + body;
      const x0 = side > 0 ? 0 : PLATE.width - plateWidth, h = 13.5, y = 1.2;
      ctx.fillStyle = '#0a1018f0'; ctx.fill(slanted(x0, y, plateWidth, h)); ctx.fillStyle = c.light; ctx.fill(slanted(x0 + 1, y + h - 1.2, plateWidth - 2.2, 1.2, .3));
      const at = side > 0 ? x0 + room - 1 : x0 + body;
      ctx.fillStyle = c.deep; ctx.fill(slanted(at, y, tag, h));
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillStyle = '#fff'; ctx.font = font(7.2); ctx.fillText(word, at + 3.6, y + h / 2 + .2);
      let x = side > 0 ? at + tag + 3 : x0 + 5;
      ctx.fillStyle = '#fff'; ctx.font = font(9.6); ctx.fillText(name, x, y + h / 2 + .2); x += wide(name, 9.6) + 3;
      if (far) { ctx.fillStyle = '#b9c7d3'; ctx.font = font(6.4); ctx.fillText(far, x, y + h / 2 + .9); }
    });
  };
  const hide = () => { for (const part of all) part.setVisible(false); era = null; mix = null; };
  return {
    hide,
    // `hud`: the units taken by the HUD above and below. `reach`: the era of the terminal in reach, if any.
    update({ recommend, team, player, hud, reach }, time) {
      if (!recommend || !COLOURS[team]) return hide();
      const camera = scene.cameras.main, view = camera.worldView, t = terminalFor(recommend.era);
      const size = Math.max(1, 2 / (camera.zoom / density(scene)));   // Phones show the room smaller; the mark keeps its size.
      const side = t.x < map.width / 2 ? 1 : -1;                       // The plate is on the side of the hall.
      if (era !== recommend.era) { era = recommend.era; since = time; mix = null; }
      const [top, bottom] = hud, goal = { x: t.x, y: t.y - 8 }, margin = 21 * size;
      const area = new Phaser.Geom.Rectangle(view.x + margin, view.y + top + 26 * size, view.width - margin * 2, view.height - top - bottom - 56 * size);
      const near = goal.x > view.x + 14 && goal.x < view.right - 14 && goal.y > view.y + top + 14 && goal.y < view.bottom - bottom;
      if (reach && !near) return hide();                               // Something is right here: nothing points away from it.
      const mixed = mix != null, before = last;
      mix = mix == null || still ? Number(near) : Phaser.Math.Clamp(mix + (near ? 1 : -1) * (time - last) / 220, 0, 1); last = time;
      const eased = mix * mix * (3 - 2 * mix);
      // At the edge, on the straight way there …
      const cx = view.centerX, cy = view.centerY, dx = goal.x - cx, dy = goal.y - cy;
      const scale = Math.min(1, area.width / 2 / Math.abs(dx || 1e-6), (dy < 0 ? cy - area.top : area.bottom - cy) / Math.abs(dy || 1e-6));
      // … or over the terminal, clear of the key's sign and under the HUD.
      const over = Math.max(t.y - 40 - 14 * size, Math.min(view.y + top + 15 * size, t.y - 26 - 10 * size)) + (still ? 0 : Math.sin(time / 420) * 1.3);
      if (reach && over > t.y - 38 - 14 * size) return hide();
      const edge = { x: cx + dx * scale, y: cy + dy * scale }, unit = density(scene) / camera.zoom, busy = measure(time), aside = { x: 0, y: 0 };
      if (busy && edge.y - 28 * size < view.y + busy.bottom * unit) {
        // Beside the news if there is room for the plate, or else under it.
        const clear = cx - side * (busy.half * unit + (plateWidth + 5) * size);
        if (Math.abs(edge.x - cx) < Math.abs(clear - cx)) {
          if (clear > area.left && clear < area.right) aside.x = clear - edge.x; else aside.y = Math.max(0, view.y + busy.bottom * unit + 27 * size - edge.y);
        }
      }
      // Clear of the joystick and the button: towards the middle on a wide screen, or else above them.
      const under = thumbs && edge.y + 22 * size > view.y + thumbs.top * unit;
      if (under && view.width / unit < 600) aside.y = view.y + thumbs.top * unit - 24 * size - edge.y;
      else if (under) aside.x = Phaser.Math.Clamp(edge.x, view.x + thumbs.left * unit + (side < 0 ? plateWidth : 14) * size, view.right - thumbs.right * unit - (side > 0 ? plateWidth : 14) * size) - edge.x;
      const follow = still || !mixed ? 1 : 1 - Math.exp(-(time - before) / 90);
      slide.x += (aside.x - slide.x) * follow; slide.y += (aside.y - slide.y) * follow;
      const x = Phaser.Math.Linear(edge.x + slide.x, t.x, eased), y = Phaser.Math.Linear(edge.y + slide.y, over, eased);
      const pop = still ? 1 : Phaser.Math.Easing.Back.Out(Phaser.Math.Clamp((time - since) / 260, 0, 1)), full = size * pop / DOTS;
      const at = mix > .5, far = at || view.width / unit < 600 ? '' : `${Math.max(1, Math.round(Math.hypot(player.x - t.x, player.y - t.y) / UNITS_PER_METRE))}m`;
      // Whoever has arrived needs no plate, and it would lie on their name.
      paintPin(recommend.act, team, at); paintPlate(team, recommend.word, recommend.era, far, side);
      pin.setVisible(true).setPosition(x, y).setScale(full);
      plate.setVisible(!reach).setPosition(x, y - .4).setOrigin(side > 0 ? 0 : 1, .5).setScale(full);
      const angle = Math.atan2(goal.y - y, goal.x - x);
      arrow.setVisible(!at).setPosition(x + Math.cos(angle) * 16.5 * size, y + Math.sin(angle) * 16.5 * size).setRotation(angle).setScale(full);
      const tint = COLOURS[team].tint;
      box.setVisible(true).setPosition(t.x, t.y - 2).setTint(tint).setAlpha(.95);
      beam.setVisible(true).setPosition(t.x, t.y + 6).setTint(tint).setAlpha(.34);
      const beat = still ? 1 : (time - since) % 2400 / 1100;
      wave.setVisible(beat < 1).setPosition(t.x, t.y - 2).setTint(tint).setAlpha(.6 * (1 - beat)).setScale((1 + beat * .28) / DOTS);
    },
  };
}
