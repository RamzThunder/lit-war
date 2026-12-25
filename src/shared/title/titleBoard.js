import './title.css';
import lampsUrl from './board.png';
import wideUrl from './title-wide.webp';
import tallUrl from './title-tall.webp';
import { titleAnew } from './titleAnew.js';

// The title of the game: a board of lamps with 2030 현대문학사, and below it the large letters.
// At rest the title is untouched, with a signal running through its tracks (title.css). But the Luddites are at the line:
// the noise leaks through in a row or two, then more of it, until there is noise on all of the letters; then the letters
// are torn open, turn red and fall to pieces, and the keepers draw them anew (the five pictures of cuts-wide.webp and
// cuts-tall.webp; titleAnew.js leads from the last one back to the title at rest). The board is disturbed at the same time.
// It is rare, short and no more than two changes from light to dark in a second, for the sake of everybody's eyes.
const EDGE = 7, NUMBER = 41; // Dark lamps left and right of the text; the columns that belong to 2030.
const YEAR = [64, 232, 255], NAME = [240, 252, 255], ALARM = [255, 64, 84], OFF = [20, 38, 45], GROUND = '#04090c';
const [CLEAN, NOISE, TORN, TAKEN, PIECES, ANEW, HIGH, LOW, BOTH] = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // The last three are leaks.
const OPENING = [[PIECES, 170], [ANEW, 1080]]; // [picture, milliseconds]
const ROUND = [[CLEAN, 3300], [HIGH, 110], [CLEAN, 2600], [LOW, 90], [CLEAN, 170], [BOTH, 130], [CLEAN, 2300],
  [NOISE, 130], [CLEAN, 320], [NOISE, 560], [TORN, 190], [TAKEN, 260], [PIECES, 220], [ANEW, 1080]];
const chance = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

// `showing` tells whether the title is on the screen, `room` how high the board may be. A page that is scaled as a whole
// says by how much; `calm` makes the quiet times longer.
export async function titleBoard(title, { showing, room, scale = () => 1, calm = 1 }) {
  title.innerHTML = `<span class="title-still"><span class="title-board"><canvas></canvas></span><img class="wide" src="${wideUrl}" alt="">${title.classList.contains('flat') ? '' : `<img class="tall" src="${tallUrl}" alt="">`}<span class="title-cuts"></span><canvas class="title-anew"></canvas></span><span class="title-live"><span class="title-flow"></span><span class="title-sweep"></span></span>`;
  const round = ROUND.map(([number, time]) => [number, number === CLEAN && time > 1000 ? time * calm : time]);
  const canvas = title.querySelector('canvas'), x = canvas.getContext('2d');
  const image = new Image();
  image.src = lampsUrl;
  await image.decode();
  const rows = image.height, long = image.width, wide = long + 2 * EDGE;
  const read = document.createElement('canvas').getContext('2d');
  read.canvas.width = long; read.canvas.height = rows;
  read.drawImage(image, 0, 0);
  const data = read.getImageData(0, 0, long, rows).data, text = Uint8Array.from({ length: long * rows }, (_, i) => data[i * 4]);
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const anew = titleAnew(title);
  let step = 3, timer = 0, frame = 0, picture = CLEAN, lit = 1, drawn = 0, sheet = null;

  // A whole number of the screen's own dots for every lamp, or the board would shimmer.
  const measure = () => {
    const dots = (devicePixelRatio || 1) * scale();
    step = Math.max(2, Math.floor(room() * dots / rows + .15));
    canvas.width = wide * step; canvas.height = rows * step;
    canvas.style.width = `${canvas.width / dots}px`;
  };
  const draw = () => {
    const size = step < 3 ? step : Math.round(step * .74);
    x.fillStyle = GROUND; x.fillRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < rows; row++) {
      const broken = picture > NOISE && picture <= ANEW && (row >> 1) % 3 === (picture - 1) % 3, slipped = (picture === NOISE || picture >= HIGH) && (row === 6 && picture !== LOW || row === 13 && picture !== HIGH);
      for (let column = 0; column < wide; column++) {
        // Drawn anew from the left, like the letters
        const mended = picture === ANEW && column < drawn * (wide + 4) - chance(row, 7) * 4, torn = broken && !mended;
        const aside = torn ? (row >> 1) % 2 ? 4 : -3 : slipped ? 2 : 0, at = column - EDGE - aside, dice = chance(column, row + picture * 50);
        let light = at >= 0 && at < long ? text[row * long + at] / 255 : 0, colour = at < NUMBER ? YEAR : NAME;
        if (dice > lit) light = 0;
        if (picture === TORN && torn || picture === TAKEN) colour = ALARM;
        if (picture === PIECES && dice < .45) light = 0;
        if (picture === ANEW && !mended) { colour = YEAR; light *= .4; }
        if (picture && picture < ANEW && !light && dice > (picture === NOISE ? .985 : .965)) light = .8;
        const paint = share => `rgb(${OFF.map((dark, i) => Math.round(dark + (colour[i] - dark) * share))})`;
        if (light) { x.fillStyle = paint(light * .34); x.fillRect(column * step, row * step, step, step); } // Light on the board round the lamp
        x.fillStyle = paint(light); x.fillRect(column * step, row * step, size, size);
      }
    }
    if (step < 3) { x.fillStyle = 'rgba(4,9,12,.4)'; for (let i = 1; i < canvas.width; i += step) x.fillRect(i, 0, 1, canvas.height); for (let i = 1; i < canvas.height; i += step) x.fillRect(0, i, canvas.width, 1); }
  };
  const show = number => {
    picture = number; drawn = 0; title.dataset.cut = number; anew.cancel(); draw();
    if (number === ANEW) anew.run(share => { drawn = share; draw(); });
  };
  const play = ([now, ...later]) => {
    if (!now) return play(round);
    show(now[0]);
    timer = setTimeout(play, now[1], later);
  };
  // The lamps come on, in no order, within half a second.
  const light = begun => { lit = Math.min(1, (performance.now() - begun) / 500); draw(); if (lit < 1) frame = requestAnimationFrame(() => light(begun)); };
  const stop = () => { clearTimeout(timer); cancelAnimationFrame(frame); anew.cancel(); picture = CLEAN; lit = 1; title.dataset.cut = CLEAN; };
  // The pictures of the disturbance for this window, upright or not
  const load = async () => {
    const next = new Image();
    next.src = getComputedStyle(title.querySelector('.title-cuts')).backgroundImage.slice(5, -2);
    await Promise.all([next, ...title.querySelectorAll('img')].map(one => one.decode().catch(() => null)));
    if (!showing() || !next.naturalWidth) return false;
    sheet = next; anew.prepare(sheet);
    return true;
  };
  const start = async () => {
    stop(); measure(); draw();
    if (still.matches) return;
    light(performance.now());
    // The pictures have to be there before the first one is shown.
    const quick = performance.now();
    if (!await load()) return;
    clearTimeout(timer);
    play(performance.now() - quick < 400 ? OPENING : []);
  };
  addEventListener('resize', () => { if (showing()) { measure(); draw(); if (sheet) load(); } });
  return { start, stop, show };
}
