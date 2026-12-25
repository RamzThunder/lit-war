// The class list of a room. The teacher pastes it on the console; the room keeps it and then lets only these names in.
// Names of real students: they live in the room's storage alone, never in this public repository.
export const MAX_NAMES = 40, MAX_LETTERS = 12;
const VALID = /^[\p{L}\p{N}_ -]{1,12}$/u, HANGUL = /^\p{Script=Hangul}+$/u;
// What counts as the same name: spaces, signs, capitals and a number in front (30101 김민준) make no difference.
export const nameKey = name => String(name).normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '').replace(/^\d+/, '').toLowerCase();
export const findName = (names, typed) => { const key = nameKey(typed); return key ? names.find(name => nameKey(name) === key) ?? null : null; };
// Two students of one name are told apart by a letter or number behind it (김민준A, 김민준B).
export const twinsOf = (names, typed) => { const key = nameKey(typed); return key.length < 2 ? [] : names.filter(name => { const full = nameKey(name); return full.length === key.length + 1 && full.startsWith(key) && /[a-z0-9]$/.test(full); }); };
// What the server takes: a clean list, or null.
export function checkNames(list) {
  if (!Array.isArray(list) || list.length > MAX_NAMES) return null;
  const names = list.map(name => String(name).normalize('NFC').trim()), keys = new Set(names.map(nameKey));
  return names.every(name => VALID.test(name) && nameKey(name)) && keys.size === names.length ? names : null;
}
const HEADINGS = new Set(['번호', '번', '연번', '순번', '학번', '학년', '반', '학년반', '이름', '성명', '학생명', '성별', '비고', '남자', '여자']);
// Reads what is copied from a spreadsheet or typed by hand: numbers, headings and 남/여 are left out, "이 훈" becomes 이훈.
export function readNames(text) {
  const names = [];
  for (const cell of String(text).normalize('NFC').split(/[\n\r\t,;/|]+/)) {
    const words = cell.replace(/\([^)]*\)/g, ' ').replace(/[^\p{L}\p{N}_ -]+/gu, ' ').trim().split(/\s+/)
      .map(word => word.replace(/^[\d_-]+/, '')).filter(word => /\p{L}/u.test(word) && !HEADINGS.has(word))
      .filter((word, i, all) => !/^[남여]$/.test(word) || (i === 0 && all.length > 1));
    const found = []; let start = '', latin = false;
    for (const word of words) {
      const hangul = HANGUL.test(word);
      if (!hangul && !start && latin) found[found.length - 1] += ` ${word}`;
      else if (hangul && word.length === 1 && !start) start = word;
      else { found.push(start + word); start = ''; }
      latin = !hangul;
    }
    if (start) { if (found.length) found[found.length - 1] += start; else found.push(start); }
    names.push(...found);
  }
  const count = new Map(); for (const name of names) count.set(nameKey(name), (count.get(nameKey(name)) ?? 0) + 1);
  return { names, same: [...new Set(names.filter(name => count.get(nameKey(name)) > 1))], long: names.filter(name => name.length > MAX_LETTERS) };
}
