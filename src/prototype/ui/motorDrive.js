// Both wheels use the pixels of the painted motor so the axles stay registered
// even when the instrument window crops the picture on narrow screens. The painter
// saw the machine from a little to the left, so each axle sits right of its rim's middle.
const svgNS = 'http://www.w3.org/2000/svg';
const motor = new URL('../assets/instruments/motor-hd.webp', import.meta.url).href;
// Cut out by scripts/instruments/motor.py: the gear tooth by tooth, and what its gaps look onto.
const gear = new URL('../assets/instruments/motor-gear.webp', import.meta.url).href;
const behind = new URL('../assets/instruments/motor-behind.webp', import.meta.url).href;
const WHEEL = [413.5, 430.5, 382, 391];
const GEAR = [715.5, 725, 130.5, 135.5];

const ellipse = ([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
// Turning happens on a unit circle, so a rim seen at an angle keeps its outline.
const round = ([x, y, rx, ry], turning) => `<g transform="translate(${x} ${y}) scale(${rx} ${ry})">${turning(`<g transform="scale(${1 / rx} ${1 / ry}) translate(${-x} ${-y})">`)}</g>`;
const turned = (part, degrees) => round(part, open => `<g transform="rotate(${degrees})">${open}<use href="#motor-paint"/></g></g>`);

export function motorDrive(scene) {
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 1536 1024');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('motor-drive');
  // The gear hides a piece of the wheel: it is filled from the matching piece elsewhere on the
  // rim. The hub is laid on a little larger, over the one that circles with the rim.
  svg.innerHTML = `<defs>
    <image id="motor-paint" href="${motor}" width="1536" height="1024"/>
    <clipPath id="flywheel-face">${ellipse(WHEEL)}</clipPath>
    <clipPath id="flywheel-hub"><circle cx="420.5" cy="429.5" r="90"/></clipPath>
    <radialGradient id="soft-edge"><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="hidden-rim" maskUnits="userSpaceOnUse" x="540" y="560" width="360" height="340"><ellipse cx="${GEAR[0]}" cy="${GEAR[1]}" rx="158" ry="163" fill="url(#soft-edge)"/></mask>
    <radialGradient id="gear-shade"><stop offset=".84" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <clipPath id="pinion-axle"><circle cx="721" cy="725" r="37"/></clipPath>
    <clipPath id="motor-bracket"><path d="M676 730 A45 45 0 0 0 764 730 L791 744 L788 764 L768 776 L768 868 L800 868 L800 940 L590 940 L590 874 L668 874 L676 862 L676 778 L650 766 L645 745Z"/></clipPath>
  </defs>
  <image href="${behind}" x="565" y="572" width="302" height="306"/>
  <g clip-path="url(#flywheel-face)">${round(WHEEL, open => `<g class="flywheel">${open}
    <use href="#motor-paint"/><g mask="url(#hidden-rim)">${turned(WHEEL, 283.8)}</g></g></g>`)}</g>
  <g transform="translate(420.5 429.5)"><g class="flywheel"><use href="#motor-paint" transform="scale(1.1) translate(-420.5 -429.5)" clip-path="url(#flywheel-hub)"/></g></g>
  <ellipse cx="${GEAR[0]}" cy="${GEAR[1] + 3}" rx="${GEAR[2] * 1.13}" ry="${GEAR[3] * 1.13}" fill="url(#gear-shade)"/>
  <g transform="translate(${GEAR[0]} ${GEAR[1]}) scale(${GEAR[2]} ${GEAR[3]})"><g class="pinion"><image href="${gear}" x="-1.04" y="-1.04" width="2.08" height="2.08"/></g></g>
  <use href="#motor-paint" clip-path="url(#pinion-axle)"/>
  <use href="#motor-paint" clip-path="url(#motor-bracket)"/>`;
  scene.prepend(svg);
  return steps => {
    svg.style.setProperty('--wheel-turn', steps * 18 + 'deg');
    svg.style.setProperty('--pinion-turn', steps * -51 + 'deg');
  };
}
