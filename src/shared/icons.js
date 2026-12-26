// The game's own small pictures. Emoji look different on every device, and some have none for these.
// Flat, two or three colours, drawn to be read at 18 pixels on a dark ground.
const line = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="square"/>`;
const SHAPES = {
  // The four rights: the steel signs of the painted tiles (tiles.js), for places too small for a tile.
  bolt: '<path d="M15 .9 4.8 13.2h5.7L8.7 23.1l10.5-12.6h-6z" fill="#dfe5ea"/><path d="M8.7 23.1l10.5-12.6h-3.4z" fill="#93a3b1"/>',
  barricade: '<path d="M4.5 14h3.5v5H4.5zM16 14h3.5v5H16z" fill="#93a3b1"/><path d="M2.5 18h7.5v3H2.5zM14 18h7.5v3H14zM.8 3.5h22.4v11H.8zM5.2 5.6 2.6 12.4h3.2l2.6-6.8zm7 0-2.6 6.8h3.2l2.6-6.8zm7 0-2.6 6.8h3.2l1.4-3.7V5.6z" fill="#dfe5ea" fill-rule="evenodd"/>',
  trap: '<path d="M.8 10.8v3.4c0 4.2 5 7 11.2 7s11.2-2.8 11.2-7v-3.4z" fill="#93a3b1"/><path d="M12 3.6c6.2 0 11.2 3.2 11.2 7.2S18.2 18 12 18 .8 14.8.8 10.8 5.8 3.6 12 3.6zm0 2.9c-4.5 0-7.8 1.9-7.8 4.3s3.3 4.3 7.8 4.3 7.8-1.9 7.8-4.3-3.3-4.3-7.8-4.3z" fill="#dfe5ea" fill-rule="evenodd"/><ellipse cx="12" cy="10.8" rx="4" ry="2.2" fill="#dfe5ea"/>',
  broken: '<path d="M10 16h4v3h-4z" fill="#93a3b1"/><path d="M6 18.7h12v2.6H6zM1.2 2.5h21.6v14H1.2zM12.6 5l-1.4 2.7-5.4-.4 4 2.6-3.5 3 4.9-1.2 1.2 2.5 1.9-2.2 4 1.7-2-3.2 3.7-1.3-3.9-.9 1.6-2.9-3.7 1.7z" fill="#dfe5ea" fill-rule="evenodd"/>',
  record: '<path d="M5 2h10l4 4v16H5z" fill="#ffd46b"/><path d="M8 9h8v1.7H8zm0 4h8v1.7H8zm0 4h5v1.7H8z" fill="#4a3510"/>',
  flawless: '<path d="M12 1.5 21.5 11 12 22.5 2.5 11z" fill="#ffd46b"/><path d="m7.5 11 3.3 3.6 5.9-6.3" fill="none" stroke="#4a3510" stroke-width="2.2"/>',
  // A pennant: the first time in an era.
  flag: '<path d="M5 1.5h2.2v21H5z" fill="#c9d5de"/><path d="M7.2 3 21 7.6 7.2 13z" fill="#ffd46b"/>',
  taint: '<path d="M12 2c4 5 6.5 8.3 6.5 12a6.5 6.5 0 0 1-13 0C5.5 10.3 8 7 12 2z" fill="#b98cf0"/><path d="M9 14.5a3 3 0 0 0 3 3" fill="none" stroke="#2a1440" stroke-width="1.8"/>',
  // Over scores that are kept secret. One colour, like the emblems beside it.
  lock: '<path d="M5.7 10V8.7a6.3 6.3 0 0 1 12.6 0V10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M4 8.7h16l3.2 3v8.9l-3.2 3H4l-3.2-3v-8.9zm8 2.5a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8z" fill="currentColor" fill-rule="evenodd"/><path d="M12 12.15a3.95 3.95 0 1 1 0 7.9 3.95 3.95 0 0 1 0-7.9zm0 1.4a1.6 1.6 0 0 0-.85 2.95l-.45 2.25h2.6l-.45-2.25a1.6 1.6 0 0 0-.85-2.95z" fill="currentColor" fill-rule="evenodd"/>',
  // Buttons: one line in the colour of the text.
  full: line('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'),
  menu: line('M4 6h16M4 12h16M4 18h16'),
  close: line('m5 5 14 14M19 5 5 19'),
  help: line('M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3M12 18.5v.2'),
  home: line('M4 20V9l8-5 8 5v11h-5v-6H9v6z'),
  // The round of things the button of a phone does.
  terminal: line('M3 4h18v12H3zM8.5 20.5h7M12 16v4.5M7 8.2h10M7 11.8h6'),
  wrench: '<path d="M21.4 6.6a5.6 5.6 0 0 1-7.7 5.1l-7.4 7.6a2.3 2.3 0 0 1-3.3-3.3l7.6-7.4A5.6 5.6 0 0 1 17.3 1.7l-3.4 3.4 1 3 3 1z" fill="currentColor"/>',
  drop: '<path d="M12 1.5c4.3 5.2 7 8.7 7 12.6a7 7 0 0 1-14 0C5 10.2 7.7 6.7 12 1.5z" fill="currentColor"/><path d="m8.7 14 2.5 2.6 4.3-4.7" fill="none" stroke="#5a3098" stroke-width="2.2"/>',
  medal: '<path d="M5 1h5.5l3 6.2-4.6 1.6zM19 1h-5.5L12 4.2l2.6 4.9z" fill="currentColor" opacity=".6"/><path d="M12 8.4a7.2 7.2 0 1 1 0 14.4 7.2 7.2 0 0 1 0-14.4zm0 2.9-1.3 2.8-3 .3 2.3 2-.7 3 2.7-1.6 2.7 1.6-.7-3 2.3-2-3-.3z" fill="currentColor" fill-rule="evenodd"/>',
  zap: '<path d="M13.8.8 3.6 13.7h6.3L8 23.2 20.5 9.3h-7.2z" fill="currentColor"/>',
  // The teacher's buttons.
  play: '<path d="M6 3.5 20 12 6 20.5z" fill="currentColor"/>',
  skip: '<path d="M4 4.5 13 12l-9 7.5zM13 4.5 22 12l-9 7.5z" fill="currentColor"/>',
  pause: '<path d="M5.5 4h4.6v16H5.5zM13.9 4h4.6v16h-4.6z" fill="currentColor"/>',
  stop: '<path d="M5 5h14v14H5z" fill="currentColor"/>',
  reset: line('M5.2 9.2A7.6 7.6 0 1 1 4.6 14M4.4 3.6v5.8h5.8'),
  film: '<path d="M2.5 5h19v14h-19z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m9.7 8.4 6 3.6-6 3.6z" fill="currentColor"/>',
  chart: '<path d="M3.5 12.5h4.4V21H3.5zM9.8 3h4.4v18H9.8zM16.1 8.5h4.4V21h-4.4z" fill="currentColor"/>',
  alert: '<path d="M12 2 23 21.5H1zM10.8 9v6h2.4V9zm0 7.6V19h2.4v-2.4z" fill="currentColor" fill-rule="evenodd"/>',
  exit: line('M10 4H4v16h6M9.5 12h10M15.5 7.5 20 12l-4.5 4.5'),
  tv: line('M2.5 4.5h19V17h-19zM8 20.5h8'),
  list: line('M9 6h12M9 12h12M9 18h12M4 6v.1M4 12v.1M4 18v.1'),
  more: '<path d="M10.4 3.5h3.2v3.2h-3.2zM10.4 10.4h3.2v3.2h-3.2zM10.4 17.3h3.2v3.2h-3.2z" fill="currentColor"/>',
  sound: line('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.2a8.2 8.2 0 0 1 0 11.6'),
  mute: line('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5'),
  pad: line('M3 7h18v11H3zM8 10v5M5.6 12.5h4.8M16 11v.1M18 14v.1'),
};
export const icon = (name, size = 20) => `<svg class="g-icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${SHAPES[name]}</svg>`;
export function iconNode(name, size) {
  const holder = document.createElement('template');
  holder.innerHTML = icon(name, size);
  return holder.content.firstChild;
}
