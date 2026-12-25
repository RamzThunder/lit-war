// What a character does when its student leaves it standing: now and then a small motion.
const FIRST_AFTER = 8000;
const SOON = 5000;
// So long before a motion: past the side, then to the viewer. And so long on the side on the way back.
const TURN = { side: 950, front: 800, back: 150 };
const PAUSE = { from: 8000, to: 15000 };

export class IdleMotions {
  constructor(random = Math.random) { this.random = random; this.motion = null; this.last = null; this.at = null; this.from = null; this.ended = null; }
  // Time to fetch the drawings: a student who only passes by never needs them.
  soon(time) { return this.at !== null && time >= this.at - SOON; }
  // The way to look: the motions are seen from the front, so a character that looks away turns round before
  // one and back again after it.
  facing(time, direction, moving = false) {
    if (moving) this.from = null;
    if (moving || this.motion) return direction;
    const left = this.at === null ? Infinity : this.at - time;
    if (left <= TURN.side) {
      this.from ??= direction;
      if (left <= TURN.front) return 'down';
      return this.from === 'up' ? 'left' : this.from;
    }
    if (!this.from) return direction;
    if (this.from === 'up' && this.at !== null && time - this.ended < TURN.back) return 'left';
    const before = this.from;
    this.from = null;
    return before;
  }
  // The motion to show now, or null. `resting` ends it at once; `done` says that it has played to its end.
  update(time, resting, motions, done) {
    if (!resting) { this.motion = null; this.at = null; return null; }
    this.at ??= time + FIRST_AFTER;
    if (this.motion) {
      if (!done) return this.motion;
      this.motion = null;
      this.ended = time;
      this.at = time + PAUSE.from + this.random() * (PAUSE.to - PAUSE.from);
    } else if (time >= this.at && motions.length) {
      const others = motions.filter(name => name !== this.last);
      this.motion = this.last = others[Math.floor(this.random() * others.length)];
    }
    return this.motion;
  }
}
