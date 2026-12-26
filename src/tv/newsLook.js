// The log's lines come with emoji, which look different on every TV. The first one names our own picture, all of them go.
const ICONS = { '⚡': 'bolt', '🪤': 'trap', '🧪': 'taint', '✨': 'flawless', '💥': 'broken', '🚧': 'barricade', '🔒': 'lock', '🏁': 'bolt', '🛠': 'broken' };
const EMOJI = /[\p{Extended_Pictographic}■↺]\uFE0F?\s*/gu;
export function newsLook(text) {
  const first = text.match(EMOJI)?.[0].replace(/[\uFE0F\s]/g, '');
  return { icon: ICONS[first] ?? null, text: text.replace(EMOJI, '').trim() };
}
