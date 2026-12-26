// The shadow of a figure lies on the floor to the right and toward the viewer: `along` and `down` for each unit of height.
export const CAST = { along: .62, down: .3 };
const REACH = 90;        // Taller than any figure, so that nothing of its shadow is left behind a wall.
const STANCE = 6;        // Half the width of the feet, a little less than what keeps them off the walls (footBox).

// What the lamp cannot reach because something stands in the way of the shadow: for each box that it meets, the box and
// all the floor behind it. `x`, `y`: where the feet are. Boxes behind the figure do not count.
export function shadeCuts(x, y, boxes) {
  const right = CAST.along * REACH, down = CAST.down * REACH;
  return boxes.filter(box => {
    const from = Math.max(0, (box.y - y) / CAST.down, (box.x - x - STANCE) / CAST.along);
    const to = Math.min(REACH, (box.y + box.height - y) / CAST.down, (box.x + box.width - x + STANCE) / CAST.along);
    return from < to;
  }).map(({ x: left, y: top, width, height }) => [
    [left, top], [left + width, top], [left + width + right, top + down],
    [left + width + right, top + height + down], [left + right, top + height + down], [left, top + height],
  ].map(([px, py]) => ({ x: px, y: py })));
}
