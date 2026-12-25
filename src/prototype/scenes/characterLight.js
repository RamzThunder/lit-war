import Phaser from 'phaser';

// Everything that ties a figure to the ground: its shadows, the team light it stands in, the
// scuff of a step, and the lightning of a shock. The lamp hangs to the upper left, so shadows
// fall to the right, the same way the walls throw theirs in drawArchive.js.
export const FLOOR_LIGHT = -1;
const FLOOR_SHADOW = -.5;
const FEET = 16;            // World units from the network position down to the soles.
const TEAM_LIGHT = { blue: 0x5aa8ff, red: 0xff6a4a };
const SPARK = 0x7ff3ff;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Tints need WebGL. A canvas-only device keeps the plain shadow under the feet.
const tints = scene => scene.renderer.type === Phaser.WEBGL;

// Small lettering is drawn larger than it is shown. Blend it down, or thin strokes drop out.
export function smoothText(text) {
  text.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  return text;
}

export function createLightTextures(scene) {
  const paint = (key, width, height, draw) => {
    if (scene.textures.exists(key)) return;
    const texture = scene.textures.createCanvas(key, width, height);
    draw(texture.context);
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  };
  const fade = (gradient, stops, colour) => {
    for (const [at, alpha] of stops) gradient.addColorStop(at, `rgba(${colour},${alpha})`);
    return gradient;
  };
  const round = (colour, middle) => ctx => {
    ctx.fillStyle = fade(ctx.createRadialGradient(64, 64, 0, 64, 64, 64), [[0, 1], [.4, middle], [1, 0]], colour);
    ctx.fillRect(0, 0, 128, 128);
  };
  paint('light-pool', 128, 128, round('255,255,255', .5));
  paint('shade-pool', 128, 128, round('4,8,12', .72));
  paint('shade-edge', 8, 64, ctx => {
    ctx.fillStyle = fade(ctx.createLinearGradient(0, 0, 0, 64), [[0, 1], [.4, .42], [1, 0]], '4,8,12');
    ctx.fillRect(0, 0, 8, 64);
  });
}

// Where the shoes touch the floor in every frame of a character sheet: spans of x from the middle
// of the frame. A frame with both feet in the air has none.
const FRAME = { width: 144, height: 192, soles: 189 };
const footing = new Map();
function touches(scene, key, frame) {
  if (!footing.has(key)) {
    const image = scene.textures.get(key).getSourceImage(), spans = [];
    const canvas = document.createElement('canvas');
    canvas.width = image.width; canvas.height = 7;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    for (let top = 0; top < image.height; top += FRAME.height) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, top + FRAME.soles - 6, image.width, 7, 0, 0, image.width, 7);
      const { data } = ctx.getImageData(0, 0, image.width, 7);
      const inked = x => { for (let y = 0; y < 7; y++) if (data[(y * image.width + x) * 4 + 3] > 200) return true; return false; };
      for (let left = 0; left < image.width; left += FRAME.width) {
        const found = [];
        for (let x = 0; x < FRAME.width; x++) {
          if (!inked(left + x)) continue;
          const last = found.at(-1);
          if (last && x - last[1] < 6) last[1] = x; else found.push([x, x]);
        }
        spans.push(found.filter(([from, to]) => to - from > 5).map(([from, to]) => [from - FRAME.width / 2, to - FRAME.width / 2]));
      }
    }
    footing.set(key, spans);
  }
  return footing.get(key)[Number(frame)] ?? [];
}

// The shadow is the same pose laid on the floor: every point moves right and toward the viewer by
// its height, so the feet stay where they are. A sprite cannot be sheared, but a turn, a stretch
// and another turn add up to the same thing.
const CAST = { along: .62, down: .3 };
const SHEAR = (() => {
  const e = (1 + CAST.down) / 2, f = (1 - CAST.down) / 2, g = CAST.along / 2;
  const q = Math.hypot(e, g), r = Math.hypot(f, g), first = Math.atan2(g, f), second = Math.atan2(-g, e);
  return { outer: (second + first) / 2, inner: (second - first) / 2, x: q + r, y: q - r };
})();

// Called once for each figure. Follows the sprite until it is destroyed.
export function groundCharacter(sprite) {
  const { scene } = sprite;
  const soft = scene.add.image(0, 0, 'shade-pool');
  const feet = [0, 1].map(() => scene.add.image(0, 0, 'shade-pool'));
  let cast = null, pose = null, pool = null;
  if (tints(scene)) {
    pool = scene.add.image(0, 0, 'light-pool').setDisplaySize(92, 52).setBlendMode(Phaser.BlendModes.ADD).setDepth(FLOOR_LIGHT);
    pose = scene.make.image({ key: sprite.texture.key, add: false }).setTintFill(0x04080c).setOrigin(.5, FRAME.soles / FRAME.height)
      .setScale(sprite.scaleX, -sprite.scaleY).setRotation(SHEAR.inner);
    cast = scene.add.container(0, 0, [pose]).setRotation(SHEAR.outer).setScale(SHEAR.x, SHEAR.y).setDepth(FLOOR_SHADOW);
  }
  const parts = [soft, ...feet, ...(cast ? [pool, cast] : [])];
  const scuffs = calm() ? [] : Array.from({ length: 4 }, () => scene.add.image(0, 0, 'light-pool').setVisible(false));
  let next = 0;
  sprite.on('animationupdate', (animation, frame) => {
    // The two frames of the walk where a heel comes down.
    if (!scuffs.length || !sprite.visible || !animation.key.includes('-walk-') || ![2, 6].includes(frame.textureFrame % 10)) return;
    const scuff = scuffs[next++ % scuffs.length];
    scene.tweens.killTweensOf(scuff);
    scuff.setPosition(sprite.x, sprite.y + FEET).setDisplaySize(9, 4).setAlpha(.24).setDepth(sprite.depth - .0002).setVisible(true);
    scene.tweens.add({ targets: scuff, displayWidth: 26, displayHeight: 9, alpha: 0, duration: 380, ease: 'Quad.easeOut', onComplete: () => scuff.setVisible(false) });
  });
  const follow = () => {
    const scale = sprite.scaleX, x = sprite.x, y = sprite.y + FEET - (FRAME.height - FRAME.soles) * scale;
    for (const part of parts) part.setVisible(sprite.visible);
    // Dark right under each shoe and hardly below it: a shadow that shows under the soles lifts the figure.
    const spans = touches(scene, sprite.texture.key, sprite.frame.name);
    feet.forEach((foot, i) => {
      const span = spans[i];
      if (!span) return foot.setVisible(false);
      const middle = (span[0] + span[1]) / 2 * scale * (sprite.flipX ? -1 : 1);
      foot.setPosition(x + middle, y - .7).setDisplaySize((span[1] - span[0]) * scale + 5, 4.6).setAlpha(sprite.alpha).setDepth(sprite.depth - .0001);
    });
    soft.setPosition(x + 1, y - 1).setDisplaySize(25, 7).setAlpha((spans.length ? .6 : .4) * sprite.alpha).setDepth(sprite.depth - .0002);
    // A student's figure exists before the class gives it a team, so ask every time.
    pool?.setPosition(x, y - 6).setAlpha(.13 * sprite.alpha).setTint(TEAM_LIGHT[sprite.texture.key.startsWith('red') ? 'red' : 'blue']);
    pose?.setTexture(sprite.texture.key, sprite.frame.name).setFlipX(sprite.flipX);
    cast?.setPosition(x, y).setAlpha(.42 * sprite.alpha);
  };
  scene.events.on('postupdate', follow);
  sprite.once('destroy', () => {
    scene.events.off('postupdate', follow);
    for (const part of [...parts, ...scuffs]) { scene.tweens?.killTweensOf(part); part.destroy(); }
  });
  return sprite;
}

// One shock, the same from every side: a bolt from the attacker's hand, then sparks that cling
// to whoever was hit. It only redraws its shape; it never blinks the screen.
export function strike(scene, attacker, victim) {
  if (!victim) return;
  const bolts = scene.add.graphics().setDepth(29).setBlendMode(Phaser.BlendModes.ADD);
  const glow = scene.add.image(victim.x, victim.y, 'light-pool').setDisplaySize(84, 84).setDepth(28).setAlpha(.5).setBlendMode(Phaser.BlendModes.ADD);
  if (tints(scene)) glow.setTint(SPARK);
  const between = Phaser.Math.FloatBetween;
  const jagged = (from, to, joints, sway, weight = 1) => {
    const points = Array.from({ length: joints + 1 }, (_, i) => {
      const end = i === 0 || i === joints ? 0 : sway;
      return { x: from.x + (to.x - from.x) * i / joints + between(-end, end), y: from.y + (to.y - from.y) * i / joints + between(-end, end) };
    });
    for (const [width, colour, alpha] of [[2.4 * weight, SPARK, .26], [.7 * weight, 0xeaffff, .95]]) bolts.lineStyle(width, colour, alpha).strokePoints(points);
  };
  const STEPS = 13;
  let step = 0;
  const draw = () => {
    if (step++ >= STEPS || !victim.active) { timer.remove(); bolts.destroy(); glow.destroy(); return; }
    bolts.clear();
    const chest = { x: victim.x, y: victim.y - 6 };
    glow.setPosition(chest.x, chest.y).setAlpha(.5 * (1 - step / (STEPS + 1)));
    if (step <= 5 && attacker?.active) {
      const angle = Math.atan2(chest.y - attacker.y, chest.x - attacker.x);
      const hand = { x: attacker.x + Math.cos(angle) * 13, y: attacker.y - 9 + Math.sin(angle) * 8 };
      jagged(hand, chest, 7, 3.4, 1.25);
      jagged(hand, chest, 6, 6, .7);
    }
    for (let i = 0; i < (step < 9 ? 4 : 2); i++) {
      const from = { x: victim.x + between(-13, 13), y: victim.y + between(-26, 12) };
      jagged(from, { x: from.x + between(-9, 9), y: from.y + between(-11, 11) }, 4, 2.4, .8);
    }
  };
  const timer = scene.time.addEvent({ delay: 65, repeat: STEPS, callback: draw });
  draw();
}
