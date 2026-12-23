// The line under a mission that answers the student.
export function showHint(line, text = '') {
  line.textContent = text;
  line.classList.remove('wrong', 'shake');
}
// It moves every time, because the same mistake twice in a row keeps the same words.
export function showWrong(line, text, shaken = line) {
  line.textContent = text;
  line.classList.add('wrong');
  shaken.classList.remove('shake'); void shaken.offsetWidth; shaken.classList.add('shake');
}
