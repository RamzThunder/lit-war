// Remaining lesson and alert time as every student screen shows it, so the HUD and the strip
// in the mission window never disagree. `lesson` carries local deadlines (see setLesson).
export function lessonClock(lesson, now = performance.now()) {
  const until = endsAt => Math.max(0, Math.ceil((endsAt - now) / 1000));
  const seconds = lesson?.endsAt ? until(lesson.endsAt) : lesson?.left != null ? Math.ceil(lesson.left / 1000) : null;
  const two = value => String(value).padStart(2, '0');
  return {
    seconds,
    text: seconds == null ? '--:--' : `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`,
    alertLeft: lesson?.event ? until(lesson.event.endsAt) : null,
  };
}
