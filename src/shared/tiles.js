// The rights a student can use, painted as the tiles of the slots (docs/archive/art-orders/ART-ORDER-SLOTS.md).
// The attack comes in the colours of whoever may use it; the other three belong to one side.
const TILES = {
  barricade: new URL('./tiles/barricade.webp', import.meta.url).href, trap: new URL('./tiles/trap.webp', import.meta.url).href, broken: new URL('./tiles/broken.webp', import.meta.url).href,
  'bolt-blue': new URL('./tiles/bolt-blue.webp', import.meta.url).href, 'bolt-red': new URL('./tiles/bolt-red.webp', import.meta.url).href,
};
export const tile = (name, team, size) => `<img class="g-tile" src="${TILES[name] ?? TILES[`${name}-${team === 'red' ? 'red' : 'blue'}`]}" width="${size}" height="${size}" alt="" draggable="false">`;
