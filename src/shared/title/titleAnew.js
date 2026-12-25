// The keepers draw the title anew: over the last picture of the disturbance (cyan lines, only the first letters finished)
// the untouched letters are laid tile by tile, from the left, each tile with a short cyan light. When the last one lies,
// the picture is the title at rest, so that nothing jumps when that one takes over.
const TIME = 820, LIGHT = 170, UNEVEN = .16; // Milliseconds; the share of the way by which a tile may be late.
const SPLIT = .4905; // Side by side, the two words are drawn at the same time: here is the middle of the space between them.
const chance = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

export function titleAnew(title) {
  const canvas = title.querySelector('.title-anew'), x = canvas.getContext('2d');
  const before = document.createElement('canvas'), after = document.createElement('canvas');
  let tiles = [], size = 0, frame = 0;

  const cancel = () => { cancelAnimationFrame(frame); title.classList.remove('drawing'); };
  // Both pictures in the dots of the screen, made beforehand: while it runs only squares are copied.
  const prepare = sheet => {
    cancel(); tiles = [];
    const tall = title.querySelector('.tall'), upright = Boolean(tall?.offsetWidth), letters = upright ? tall : title.querySelector('.wide');
    const all = canvas.getBoundingClientRect(), own = letters.getBoundingClientRect(), dots = Math.min(2, devicePixelRatio || 1);
    if (!all.width || !own.width || !letters.complete || !letters.naturalWidth) return;
    for (const one of [canvas, before, after]) { one.width = Math.round(all.width * dots); one.height = Math.round(all.height * dots); }
    const high = sheet.naturalHeight / 5, old = before.getContext('2d'), fresh = after.getContext('2d');
    old.imageSmoothingQuality = fresh.imageSmoothingQuality = 'high';
    old.drawImage(sheet, 0, high * 4, sheet.naturalWidth, high, 0, 0, before.width, before.height);
    const left = (own.left - all.left) * dots, wide = own.width * dots;
    fresh.drawImage(letters, left, (own.top - all.top) * dots, wide, own.height * dots);
    size = Math.max(4, Math.round(own.height * dots / (upright ? 28 : 15)));
    for (let row = 0; row * size < canvas.height; row++) for (let column = 0; column * size < canvas.width; column++) {
      const at = ((column + .5) * size - left) / wide, word = upright ? at : at < SPLIT ? at / SPLIT : (at - SPLIT) / (1 - SPLIT);
      tiles.push([column * size, row * size, (Math.max(0, Math.min(1, word)) * (1 - UNEVEN) + chance(column, row) * UNEVEN) * TIME]);
    }
  };
  // Tells how far it has come, from 0 to 1. Without the pictures the still one stays.
  const run = told => {
    cancel();
    if (!tiles.length) return;
    x.globalCompositeOperation = 'copy'; x.drawImage(before, 0, 0);
    title.classList.add('drawing');
    let left = tiles, begun = 0;
    const step = now => {
      begun ||= now;
      const gone = now - begun;
      left = left.filter(([a, b, start]) => {
        if (gone < start) return true;
        const light = 1 - (gone - start) / LIGHT;
        x.globalCompositeOperation = 'source-over'; x.clearRect(a, b, size, size); x.drawImage(after, a, b, size, size, a, b, size, size);
        // Only on the letters themselves, not on the empty ground
        if (light > 0) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(70,232,255,${light * .9})`; x.fillRect(a, b, size, size); }
        return light > 0;
      });
      told(Math.min(1, gone / TIME));
      if (left.length) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  return { prepare, run, cancel };
}
