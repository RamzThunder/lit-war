// The board of 배선 복원 as a telephone switchboard: cloth cords hang between brass sockets.
// Everything is measured from the sockets on the screen, so the cords fit any size of window.
const svgNS = 'http://www.w3.org/2000/svg';
const plugged = new URL('../assets/instruments/board/plugged.webp', import.meta.url).href;
const plug = new URL('../assets/instruments/board/plug.webp', import.meta.url).href;
// Cloth, weave and light of the cord that belongs to each author.
const CLOTH = [['#8f302b', '#4d1413', '#d97a68'], ['#2f4871', '#121f36', '#86a6d6'], ['#c4b189', '#6f5d3c', '#fff2cf']];

const draw = (tag, attributes, parent) => {
  const element = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  parent.append(element);
  return element;
};

export function switchboard(board) {
  const svg = board.querySelector('svg');
  // What is connected stays as it is drawn while a free plug moves above it.
  const fixed = draw('g', {}, svg), free = draw('g', {}, svg);
  let state = { pairs: [], selected: null }, held = null, drawn = '', layer = fixed;

  // The middle of a port's socket, its size, and the side the cord leaves to.
  const socket = port => {
    const box = board.getBoundingClientRect(), hole = port.querySelector('.socket').getBoundingClientRect(), k = board.clientWidth / box.width || 1;
    return { x: (hole.left + hole.width / 2 - box.left) * k, y: (hole.top + hole.height / 2 - box.top) * k, size: hole.width * k, side: port.dataset.author ? 1 : -1 };
  };
  const tail = ({ x, y, size, side }) => [x + side * size * .34, y + size * .29];

  const cord = (from, to, lean, size, cloth) => {
    const slack = Math.hypot(to[0] - from[0], to[1] - from[1]) * .36 + size * .3, width = size * .235, [body, weave, light] = CLOTH[cloth];
    const bend = [from, ...lean.map(([x, y], i) => [[from, to][i][0] + x * slack, [from, to][i][1] + y * slack]), to];
    const line = (d, stroke, wide, more = {}) => draw('path', { d, stroke, 'stroke-width': wide, fill: 'none', 'stroke-linejoin': 'round', ...more }, layer);
    const d = `M${bend[0]}C${bend.slice(1).join(' ')}`, under = { transform: `translate(${width * .35} ${width * .8})` };
    line(d, '#000', width * 1.7, { ...under, opacity: .22, 'stroke-linecap': 'round' }); line(d, '#000', width * 1.15, { ...under, opacity: .3, 'stroke-linecap': 'round' });
    line(d, '#120b08', width + 2.5); line(d, body, width);
    // Threads wind round the cord and cross; the upper side catches the light.
    const threads = ['', '', '', ''], steps = Math.ceil(slack * 14 / width);
    let gone = 0, last = bend[0], glow = '';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t, at = n => u * u * u * bend[0][n] + 3 * u * u * t * bend[1][n] + 3 * u * t * t * bend[2][n] + t * t * t * bend[3][n];
      const way = n => u * u * (bend[1][n] - bend[0][n]) + 2 * u * t * (bend[2][n] - bend[1][n]) + t * t * (bend[3][n] - bend[2][n]);
      const x = at(0), y = at(1), dx = way(0), dy = way(1), long = Math.hypot(dx, dy) || 1, out = [-dy / long, dx / long], up = out[1] > 0 ? -1 : 1;
      gone += Math.hypot(x - last[0], y - last[1]); last = [x, y];
      threads.forEach((_, side) => { const swing = Math.sin(gone / width * 5.5 + side * Math.PI / 2) * width * .46; threads[side] += `${i ? 'L' : 'M'}${(x + out[0] * swing).toFixed(1)} ${(y + out[1] * swing).toFixed(1)}`; });
      glow += `${i ? 'L' : 'M'}${(x + out[0] * up * width * .2).toFixed(1)} ${(y + out[1] * up * width * .2).toFixed(1)}`;
    }
    line(glow, light, width * .3, { opacity: .5 });
    for (const thread of threads) line(thread, weave, width * .1, { opacity: .7 });
    line(d, '#000', width * .3, { opacity: .22, transform: `translate(0 ${width * .34})` });
  };
  const plugIn = ({ x, y, size, side }) => draw('image', { href: plugged, x: -size * .523, y: -size * .523, width: size * 1.046, height: size * 1.046, transform: `translate(${x} ${y}) scale(${side} 1)` }, layer);

  // A cord with one end in the board and the other plug free, its tip at (x, y).
  const loose = (port, x, y, way) => {
    const from = socket(port), start = tail(from), { size, side } = from, long = size * 1.36;
    way ??= Math.atan2(y - start[1], x - start[0]);
    const end = [x - Math.cos(way) * long * .96, y - Math.sin(way) * long * .96];
    plugIn(from);
    cord(start, end, [[side * .77, .64], [-Math.cos(way) * .8, -Math.sin(way) * .8]], size, clothOf(port));
    draw('image', { href: plug, x: -size * .215, y: 0, width: size * .43, height: long, transform: `translate(${x} ${y}) rotate(${way * 180 / Math.PI + 90})` }, layer);
  };
  const clothOf = port => [...port.parentElement.children].indexOf(port) % CLOTH.length;
  const waiting = port => {
    const { x, y, size, side } = socket(port), middle = board.clientWidth / 2;
    // Wide boards show the plug pointing at the works; on narrow ones it hangs between the rows.
    if (Math.abs(middle - x) > size * 1.6) loose(port, middle + side * size * .75, y + size * .42, side > 0 ? -.12 : Math.PI + .12);
    else loose(port, middle, y + size * 2, Math.PI / 2);
  };

  const renderFree = () => {
    layer = free;
    free.replaceChildren();
    if (!board.clientWidth) return;
    if (held) loose(held.port, held.x, held.y);
    else if (state.selected) waiting(state.selected);
  };
  const render = () => {
    const { clientWidth: width, clientHeight: height } = board;
    fixed.replaceChildren();
    if (width) {
      layer = fixed;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      for (const [author, work] of state.pairs) {
        const a = socket(author), b = socket(work);
        plugIn(a); plugIn(b);
        cord(tail(a), tail(b), [[.77, .64], [-.77, .64]], a.size, clothOf(author));
      }
    }
    renderFree();
  };
  new ResizeObserver(render).observe(board);

  return {
    /** The connected pairs of ports and the port whose cord waits for its other end. */
    show(pairs, selected) {
      const key = [...pairs.flat(), selected].map(port => port?.dataset.author ?? port?.dataset.work).join();
      state = { pairs, selected };
      if (key === drawn) return;
      drawn = key;
      render();
    },
    /** The free plug follows the pointer. */
    follow(port, clientX, clientY) {
      const box = board.getBoundingClientRect(), k = board.clientWidth / box.width || 1;
      held = { port, x: (clientX - box.left) * k, y: (clientY - box.top) * k };
      renderFree();
    },
    release() { if (held) { held = null; renderFree(); } },
  };
}
