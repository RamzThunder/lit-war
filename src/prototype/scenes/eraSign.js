import { canvasArt, font, lettered, wordPlate } from './lettering.js';
import { FIRST_VISIT_POINTS } from '../../shared/rules.js';
import { tints } from './characterLight.js';
// The sign of an era on the wall beside its door: a steel plate with lit figures, and a lamp in the colour of the
// team that holds the era, half and half in a tie. While the student has not been there, what the first visit pays hangs on it.
const DOTS = 5, W = 48, H = 17, LAMP = { x: 4.1, top: 3, height: 11, width: 2.2 };
const OFF = 0x35414b;
const COLOUR = { blue: 0x2a62ff, red: 0xff5038, none: 0x5fe0c4 };

const chamfer = (x, y, w, h, c) => { const p = new Path2D(); p.moveTo(x + c, y); p.lineTo(x + w - c, y); p.lineTo(x + w, y + c); p.lineTo(x + w, y + h - c); p.lineTo(x + w - c, y + h); p.lineTo(x + c, y + h); p.lineTo(x, y + h - c); p.lineTo(x, y + c); p.closePath(); return p; };

// `side`: 1 when the wall goes on to the right of the sign, -1 to the left.
export function createEraSign(scene, era, x, y, depth, side) {
  const key = `era-sign-${era}`, art = canvasArt(scene, key, W, H, DOTS);
  lettered('0123456789년대', () => { if (scene.textures.exists(key)) art.paint(ctx => {
    // Its shadow on the wall, the plate, and the edge that catches the lamp from the upper left
    ctx.fillStyle = '#04070ab0'; ctx.fill(chamfer(1.4, 1.6, W - 1.4, H - 1.6, 2.4));
    const steel = ctx.createLinearGradient(0, 0, 0, H); steel.addColorStop(0, '#59646c'); steel.addColorStop(.2, '#3a444b'); steel.addColorStop(1, '#1d2429');
    ctx.fillStyle = '#0a0e12'; ctx.fill(chamfer(0, 0, W - 1, H - 1, 2.4)); ctx.fillStyle = steel; ctx.fill(chamfer(.6, .6, W - 2.2, H - 2.2, 2));
    ctx.strokeStyle = '#8d9aa180'; ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(1, H - 4); ctx.lineTo(1, 2.6); ctx.lineTo(2.6, 1); ctx.lineTo(W - 4, 1); ctx.stroke();
    // The slot of the lamp and the dark glass
    ctx.fillStyle = '#080b0e'; ctx.fillRect(LAMP.x - LAMP.width / 2 - .5, LAMP.top - .5, LAMP.width + 1, LAMP.height + 1);
    const glass = ctx.createLinearGradient(0, 2, 0, H - 3); glass.addColorStop(0, '#0a1015'); glass.addColorStop(1, '#131c22');
    ctx.fillStyle = '#05080b'; ctx.fill(chamfer(7.2, 2.1, W - 10.2, H - 5.2, 1)); ctx.fillStyle = glass; ctx.fill(chamfer(7.6, 2.5, W - 11, H - 6, .8));
    ctx.fillStyle = '#ffffff0b'; ctx.beginPath(); ctx.moveTo(24, 2.5); ctx.lineTo(31, 2.5); ctx.lineTo(26, H - 3.5); ctx.lineTo(19, H - 3.5); ctx.fill();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = font(10.4);
    const wide = ctx.measureText(era).width, from = 7.6 + (W - 11 - wide - 9.6) / 2;
    ctx.shadowColor = '#9fd9ff70'; ctx.shadowBlur = 1.6 * DOTS; ctx.fillStyle = '#eef6fa'; ctx.fillText(era, from, H / 2 - .2);
    ctx.shadowBlur = 0; ctx.fillStyle = '#9fb0ba'; ctx.font = font(5.2); ctx.fillText('년대', from + wide + .9, H / 2 + 1.5);
    for (const [bx, by] of [[W - 2.6, 2.4], [W - 2.6, H - 3.6]]) { ctx.fillStyle = '#12181c'; ctx.beginPath(); ctx.arc(bx, by, .75, 0, 7); ctx.fill(); ctx.fillStyle = '#7d8a92'; ctx.beginPath(); ctx.arc(bx - .12, by - .12, .42, 0, 7); ctx.fill(); }
  }); });
  scene.add.image(x, y, key).setScale(1 / DOTS).setDepth(depth);
  const left = x - W / 2 + LAMP.x, top = y - H / 2 + LAMP.top, half = LAMP.height / 2;
  const lamps = [0, 1].map(i => scene.add.rectangle(left, top + half * (i + .5), LAMP.width, half, OFF).setDepth(depth));
  const glows = tints(scene) ? [0, 1].map(i => scene.add.image(left, top + half * (i + .5), 'light-pool').setDisplaySize(17, 17).setBlendMode('ADD').setDepth(depth).setVisible(false)) : [];
  const bonus = wordPlate(scene, 'plate-first', `+${FIRST_VISIT_POINTS}`, { ground: '#ffd46b', size: 9 }).setDepth(depth).setVisible(false);
  bonus.setPosition(x + side * (W / 2 + bonus.displayWidth / 2 - 1), y);
  // `owner`: blue, red or tie; `on` for a room without teams, or nothing. `first`: nothing finished here yet.
  return (owner, first) => {
    bonus.setVisible(Boolean(first));
    const colours = { blue: [COLOUR.blue, COLOUR.blue], red: [COLOUR.red, COLOUR.red], tie: [COLOUR.blue, COLOUR.red], on: [COLOUR.none, COLOUR.none] }[owner];
    lamps.forEach((lamp, i) => lamp.setFillStyle(colours?.[i] ?? OFF));
    glows.forEach((glow, i) => glow.setVisible(Boolean(colours)).setTint(colours?.[i] ?? OFF).setAlpha(.5));
  };
}
