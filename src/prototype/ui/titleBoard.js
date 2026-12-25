import lampsUrl from '../../shared/title/board.png';

// The title of the entry screen: a board of lamps with 2030 현대문학사, and below it the large letters.
// At rest the title is untouched. Now and then the Luddites get into the line: first there is noise on it, then the letters
// are torn open, turn red and fall to pieces, and the keepers draw them anew (the five pictures of cuts-wide.webp and
// cuts-tall.webp). The board is disturbed at the same time.
// It is rare, short and no more than two changes from light to dark in a second, for the sake of everybody's eyes.
const EDGE = 7, NUMBER = 41; // Dark lamps left and right of the text; the columns that belong to 2030.
const YEAR = [64, 232, 255], NAME = [240, 252, 255], ALARM = [255, 64, 84], OFF = [20, 38, 45], GROUND = '#04090c';
const [CLEAN, NOISE, TORN, TAKEN, PIECES, ANEW] = [0, 1, 2, 3, 4, 5];
const OPENING = [[PIECES, 170], [ANEW, 300]], REST = 11000; // [picture, milliseconds]
const DISTURBED = [[NOISE, 130], [CLEAN, 320], [NOISE, 560], [TORN, 190], [TAKEN, 260], [PIECES, 180], [ANEW, 320]];
const chance = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

export async function titleBoard(dialog) {
  const title = dialog.querySelector('h2'), canvas = title.querySelector('canvas'), x = canvas.getContext('2d');
  const image = new Image();
  image.src = lampsUrl;
  await image.decode();
  const rows = image.height, long = image.width, wide = long + 2 * EDGE;
  const read = document.createElement('canvas').getContext('2d');
  read.canvas.width = long; read.canvas.height = rows;
  read.drawImage(image, 0, 0);
  const data = read.getImageData(0, 0, long, rows).data, text = Uint8Array.from({ length: long * rows }, (_, i) => data[i * 4]);
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let step = 3, timer = 0, frame = 0, picture = CLEAN, lit = 1;

  // A whole number of the screen's own dots for every lamp, or the board would shimmer.
  const measure = () => {
    const dots = devicePixelRatio || 1, upright = innerHeight > innerWidth;
    const room = upright ? Math.min(innerHeight * .05, innerWidth * .093) : innerHeight * .082;
    step = Math.max(2, Math.floor(room * dots / rows + .15));
    canvas.width = wide * step; canvas.height = rows * step;
    canvas.style.width = `${canvas.width / dots}px`;
  };
  const draw = () => {
    const size = step < 3 ? step : Math.round(step * .74);
    x.fillStyle = GROUND; x.fillRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < rows; row++) {
      const torn = picture > NOISE && (row >> 1) % 3 === (picture - 1) % 3, slipped = picture === NOISE && (row === 6 || row === 13);
      const aside = torn ? (row >> 1) % 2 ? 4 : -3 : slipped ? 2 : 0;
      for (let column = 0; column < wide; column++) {
        const at = column - EDGE - aside, dice = chance(column, row + picture * 50);
        let light = at >= 0 && at < long ? text[row * long + at] / 255 : 0, colour = at < NUMBER ? YEAR : NAME;
        if (dice > lit) light = 0;
        if (picture === TORN && torn || picture === TAKEN) colour = ALARM;
        if (picture === PIECES && dice < .45) light = 0;
        if (picture === ANEW) { colour = YEAR; if (column > wide * .45) light *= .4; }
        if (picture && picture < ANEW && !light && dice > (picture === NOISE ? .985 : .965)) light = .8;
        const paint = share => `rgb(${OFF.map((dark, i) => Math.round(dark + (colour[i] - dark) * share))})`;
        if (light) { x.fillStyle = paint(light * .34); x.fillRect(column * step, row * step, step, step); } // Light on the board round the lamp
        x.fillStyle = paint(light); x.fillRect(column * step, row * step, size, size);
      }
    }
    if (step < 3) { x.fillStyle = 'rgba(4,9,12,.4)'; for (let i = 1; i < canvas.width; i += step) x.fillRect(i, 0, 1, canvas.height); for (let i = 1; i < canvas.height; i += step) x.fillRect(0, i, canvas.width, 1); }
  };
  const show = number => { picture = number; title.dataset.cut = number; draw(); };
  const play = ([now, ...later]) => {
    if (!now) { show(CLEAN); timer = setTimeout(play, REST, DISTURBED); return; }
    show(now[0]);
    timer = setTimeout(play, now[1], later);
  };
  // The lamps come on, in no order, within half a second.
  const light = begun => { lit = Math.min(1, (performance.now() - begun) / 500); draw(); if (lit < 1) frame = requestAnimationFrame(() => light(begun)); };
  const stop = () => { clearTimeout(timer); cancelAnimationFrame(frame); picture = CLEAN; lit = 1; title.dataset.cut = CLEAN; };
  const start = async () => {
    stop(); measure(); draw();
    if (still.matches) return;
    light(performance.now());
    // The pictures have to be there before the first one is shown.
    const sheet = new Image();
    sheet.src = getComputedStyle(title.querySelector('.entry-cuts')).backgroundImage.slice(5, -2);
    const quick = performance.now();
    await sheet.decode().catch(() => null);
    if (!dialog.open || !sheet.naturalWidth) return;
    clearTimeout(timer);
    play(performance.now() - quick < 400 ? OPENING : []);
  };
  addEventListener('resize', () => { if (dialog.open) { measure(); draw(); } });
  dialog.addEventListener('close', stop);
  return { start, stop, show };
}
