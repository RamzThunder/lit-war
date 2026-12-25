import Phaser from 'phaser';

// Phaser counts a canvas in CSS pixels, so a Retina screen or a zoomed browser would show every dot of the
// game two by two. Here the canvas has as many dots as the screen really has under it. Scenes read
// `density(scene)`, the dots of one CSS pixel, and multiply the zoom of their camera by it.
const MOST = 2;  // Phones have three, which nobody can see and their graphics chip would have to paint.
const CHECK_EVERY = 250;

export const density = scene => 1 / scene.scale.zoom;

export function createSharpGame({ parent, ...config }) {
  const measure = () => {
    const dots = Math.min(MOST, Math.max(1, window.devicePixelRatio || 1)), box = parent.getBoundingClientRect();
    return { dots, width: Math.max(1, Math.round(box.width * dots)), height: Math.max(1, Math.round(box.height * dots)) };
  };
  let now = measure(), checked = 0;
  const game = new Phaser.Game({
    ...config, parent, type: Phaser.AUTO, antialias: true, antialiasGL: false, roundPixels: false,
    scale: { mode: Phaser.Scale.NONE, width: now.width, height: now.height, zoom: 1 / now.dots },
  });
  const fit = () => {
    const next = measure();
    if (next.dots === now.dots && next.width === now.width && next.height === now.height) return;
    now = next;
    if (game.scale.zoom !== 1 / now.dots) game.scale.setZoom(1 / now.dots);
    game.scale.resize(now.width, now.height);
    game.canvas.style.width = `${now.width / now.dots}px`;
    game.canvas.style.height = `${now.height / now.dots}px`;
  };
  game.events.on('step', time => { if (time - checked >= CHECK_EVERY) { checked = time; fit(); } });
  return game;
}
