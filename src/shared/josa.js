// The particle that fits a name: josa('바다', '이/가') gives 바다가, josa('구름', '이/가') gives 구름이.
// Digits go by how they are read (3 is 삼), Latin letters by a rough guess; closing brackets are passed over.
export function josa(word, pair) {
  const [closed, open] = pair.split('/');
  const last = [...String(word)].filter(c => /[\p{L}\p{N}]/u.test(c)).at(-1) ?? '';
  const syllable = last.charCodeAt(0) - 0xac00;
  const final = syllable >= 0 && syllable < 11172 ? syllable % 28 > 0 : /[013678lmn]/i.test(last) || /ng$/i.test(word);
  return `${word}${final ? closed : open}`;
}
