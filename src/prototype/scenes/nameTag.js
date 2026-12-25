import { DARK, TEAM, canvasArt, font, lettered } from './lettering.js';
import { density } from './sharpCanvas.js';
import { NAME_HEIGHT } from '../assets/createTextures.js';
import markBlue from '../assets/mark-guardian.webp';
import markRed from '../assets/mark-luddite.webp';
// The name over a figure's head: the team's sign and the name, no box. Move it after the figure has moved.
const DOTS = 5, SIZE = 7.4, BOX = { width: 128, height: 15 }, SIGN = 5.4;
let count = 0;

export function preloadNameTags(scene) { scene.load.image('mark-blue', markBlue); scene.load.image('mark-red', markRed); }

const hexagon = (x, y, r) => { const p = new Path2D(); [[0, -1], [.9, -.5], [.9, .5], [0, 1], [-.9, .5], [-.9, -.5]].forEach(([dx, dy], i) => p[i ? 'lineTo' : 'moveTo'](x + dx * r, y + dy * r)); p.closePath(); return p; };

export function createNameTag(scene, { own = false, least = 1.9 } = {}) {
  const art = canvasArt(scene, `name-tag-${++count}`, BOX.width, BOX.height, DOTS), image = scene.add.image(0, 0, art.key).setDepth(20).setVisible(false);
  let shown = '';
  const paint = (name, team) => art.paint(ctx => {
    const c = TEAM[team], sign = scene.textures.exists(`mark-${team}`) && scene.textures.get(`mark-${team}`).getSourceImage();
    ctx.font = font(SIZE); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const left = (BOX.width - (SIGN * 1.8 + 2 + ctx.measureText(name).width)) / 2, x = left + SIGN * .9, y = BOX.height / 2, at = left + SIGN * 1.8 + 2;
    // A soft dark rim instead of a box: the name stays readable over lamps and signs.
    ctx.shadowColor = '#05080ccc'; ctx.shadowBlur = 2.4 * DOTS;
    ctx.strokeStyle = DARK; ctx.lineWidth = 2.2; ctx.strokeText(name, at, y + .3);
    ctx.fillStyle = DARK; ctx.fill(hexagon(x, y, SIGN + .9)); ctx.shadowColor = 'transparent';
    const fill = ctx.createLinearGradient(0, y - SIGN, 0, y + SIGN); fill.addColorStop(0, c.light); fill.addColorStop(1, c.deep);
    ctx.fillStyle = fill; ctx.fill(hexagon(x, y, SIGN));
    if (sign) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; const k = SIGN * (team === 'red' ? 1.42 : 1.16) / Math.max(sign.width, sign.height); ctx.drawImage(sign, x - sign.width * k / 2, y - sign.height * k / 2, sign.width * k, sign.height * k); }
    ctx.fillStyle = own ? '#fff' : c.ink; ctx.fillText(name, at, y + .3);
  });
  return {
    image,
    show(name, team) {
      const side = team === 'red' || team === 'blue' ? team : 'none', key = `${side} ${name}`;
      if (key !== shown) { shown = key; lettered(name, () => { if (key === shown && image.active) paint(name, side); }); }
      return this;
    },
    // Where the room is shown smaller than `least` times, the name keeps its size. `below`: under the feet, clear of a
    // terminal.
    put(figure, { below = false } = {}) {
      const size = Math.max(1, least / (scene.cameras.main.zoom / density(scene)));
      image.setVisible(Boolean(figure?.visible)); if (!image.visible) return;
      image.setScale(size / DOTS).setPosition(figure.x, figure.y + (below ? 30 : -NAME_HEIGHT - (size - 1) * 5));
    },
    hide() { image.setVisible(false); },
    destroy() { image.destroy(); scene.textures.remove(art.key); },
  };
}
