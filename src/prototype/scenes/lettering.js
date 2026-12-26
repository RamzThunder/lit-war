import Phaser from 'phaser';
import '../../shared/cutnote.css';
// Words in the game's picture: painted with the faces and the slanted plates of the HUD (ui/hud.css).
export const FACE = "CutNote,'Pretendard Variable',Pretendard,sans-serif";
export const PLAIN = "PlainText,'Pretendard Variable',Pretendard,sans-serif";  // Upright (shared/plain.css): what stands written on the building.
export const DARK = '#0a1018';
// The teams, in the picture as on the HUD. `ink`: for words on the dark room.
export const TEAM = {
  blue: { light: '#5fb0ff', deep: '#1c5fb4', ink: '#b4d9ff', tint: 0x6ab8ff },
  red: { light: '#ff7a5e', deep: '#a82a1c', ink: '#ffb9ab', tint: 0xff7a60 },
  none: { light: '#8fa3b5', deep: '#46535f', ink: '#d5dfe8', tint: 0x8fa3b5 },
};
export const slanted = (x, y, w, h, cut = 3) => { const p = new Path2D(); p.moveTo(x + cut, y); p.lineTo(x + w, y); p.lineTo(x + w - cut, y + h); p.lineTo(x, y + h); p.closePath(); return p; };
export const font = size => `800 ${size}px ${FACE}`;

// A picture of `width` × `height` units of the world to paint on, `dots` dots for each of them.
export function canvasArt(scene, key, width, height, dots) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const texture = scene.textures.createCanvas(key, Math.ceil(width * dots), Math.ceil(height * dots));
  texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  return {
    key, width, height,
    paint(draw) { const ctx = texture.context; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, texture.width, texture.height); ctx.scale(dots, dots); draw(ctx); texture.refresh(); },
  };
}
// Paint now, and once more when the face has arrived.
export function lettered(words, paint, face = '800 20px CutNote') { paint(); document.fonts?.load(face, words).then(paint, () => {}); }

// A short word on a slanted plate, as an image `size` units high.
export function wordPlate(scene, key, word, { ground, ink = '#0b0f16', edge = DARK, size = 11 }) {
  const dots = 5;
  if (!scene.textures.exists(key)) {
    const art = canvasArt(scene, key, word.length * size * .62 + size * 1.5, size + 2, dots);
    lettered(word, () => { if (scene.textures.exists(key)) art.paint(ctx => {
      ctx.fillStyle = edge; ctx.fill(slanted(0, 0, art.width, art.height, 4)); ctx.fillStyle = ground; ctx.fill(slanted(1.3, 1, art.width - 2.6, size, 3.4));
      ctx.fillStyle = ink; ctx.font = font(size * .66); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(word, art.width / 2, art.height / 2 + .3);
    }); });
  }
  return scene.add.image(0, 0, key).setScale(1 / dots);
}
