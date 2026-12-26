// The game's own small pictures. Emoji look different on every device, and some have none for these.
// Flat, two or three colours, drawn to be read at 18 pixels on a dark ground.
const line = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="square"/>`;
const SHAPES = {
  bolt: '<path d="M13.5 1 4 13.6h6L8.2 23 20 9.4h-6.8z" fill="#ffb14a"/>',
  barricade: '<path d="M5 13h2v8H5zm12 0h2v8h-2zM3 20h6v1.6H3zm12 0h6v1.6h-6z" fill="#9fb0bf"/><path d="M2 6h20v7H2z" fill="#f2b632"/><path d="M5 6h4l-4 7H2v-2zM13 6h4l-4 7H9zM21 6h1v5l-1 2h-4z" fill="#1c222b"/>',
  broken: '<path d="M2.5 3h19v13h-19z" fill="#9fb0bf"/><path d="M4.5 5h15v9h-15z" fill="#17212c"/><path d="M9.5 16h5v3h3v2h-11v-2h3z" fill="#6f8496"/><path d="m13.5 3-3.7 5.6 3 1.2L8.8 16h2.1l5.1-6.9-3.2-1.3L16 3z" fill="#ff6a4a"/>',
  // The disc of the room's picture (trap.webp) and of the Guardians' cut-in.
  trap: '<circle cx="12" cy="12" r="10.5" fill="#8fa1b0"/><path d="M12 1.5v21M1.5 12h21M4.6 4.6l14.8 14.8M19.4 4.6 4.6 19.4" stroke="#3c4a57" stroke-width="1.3"/><circle cx="12" cy="12" r="7" fill="#14202b"/><circle cx="12" cy="12" r="4.8" fill="none" stroke="#5ccfff" stroke-width="1.7"/><circle cx="12" cy="12" r="1.7" fill="#5ccfff"/>',
  record: '<path d="M5 2h10l4 4v16H5z" fill="#ffd46b"/><path d="M8 9h8v1.7H8zm0 4h8v1.7H8zm0 4h5v1.7H8z" fill="#4a3510"/>',
  flawless: '<path d="M12 1.5 21.5 11 12 22.5 2.5 11z" fill="#ffd46b"/><path d="m7.5 11 3.3 3.6 5.9-6.3" fill="none" stroke="#4a3510" stroke-width="2.2"/>',
  // A pennant: the first time in an era.
  flag: '<path d="M5 1.5h2.2v21H5z" fill="#c9d5de"/><path d="M7.2 3 21 7.6 7.2 13z" fill="#ffd46b"/>',
  taint: '<path d="M12 2c4 5 6.5 8.3 6.5 12a6.5 6.5 0 0 1-13 0C5.5 10.3 8 7 12 2z" fill="#b98cf0"/><path d="M9 14.5a3 3 0 0 0 3 3" fill="none" stroke="#2a1440" stroke-width="1.8"/>',
  lock: '<path d="M7 11V7.5a5 5 0 0 1 10 0V11" fill="none" stroke="#9fb0bf" stroke-width="2.2"/><path d="M4.5 10.5h15V21h-15z" fill="#f0c65d"/><path d="M11 14h2v4h-2z" fill="#2b2205"/>',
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
  pad: line('M3 7h18v11H3zM8 10v5M5.6 12.5h4.8M16 11v.1M18 14v.1'),
};
export const icon = (name, size = 20) => `<svg class="g-icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${SHAPES[name]}</svg>`;
export function iconNode(name, size) {
  const holder = document.createElement('template');
  holder.innerHTML = icon(name, size);
  return holder.content.firstChild;
}
