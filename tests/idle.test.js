import test from 'node:test';
import assert from 'node:assert/strict';
import { IdleMotions } from '../src/prototype/scenes/idleMotions.js';

const NAMES = ['a', 'b', 'c'];

test('a motion begins after eight quiet seconds and plays to its end', () => {
  const idle = new IdleMotions(() => 0);
  assert.equal(idle.update(1000, true, NAMES, false), null);
  assert.equal(idle.update(8999, true, NAMES, false), null);
  assert.equal(idle.update(9000, true, NAMES, false), 'a');
  assert.equal(idle.update(11000, true, NAMES, false), 'a');
  assert.equal(idle.update(12000, true, NAMES, true), null);
  assert.equal(idle.update(19999, true, NAMES, true), null, 'the next one waits at least eight seconds');
  assert.equal(idle.update(20000, true, NAMES, true), 'b', 'and is never the same again');
});

test('moving or opening anything ends a motion and starts the wait again', () => {
  const idle = new IdleMotions(() => .99);
  idle.update(0, true, NAMES, false);
  assert.equal(idle.update(8000, true, NAMES, false), 'c');
  assert.equal(idle.update(8016, false, NAMES, false), null);
  assert.equal(idle.update(8032, true, NAMES, false), null);
  assert.equal(idle.update(16031, true, NAMES, false), null);
  assert.equal(idle.update(16032, true, NAMES, false), 'b');
});

test('the pause between motions stays between eight and fifteen seconds, and no motion repeats', () => {
  const idle = new IdleMotions(), seen = new Set();
  let last = null, ended = null, playing = null;
  for (let time = 0; time < 3_600_000; time += 100) {
    const now = idle.update(time, true, NAMES, Boolean(playing));  // Every motion ends one step after it began.
    if (now && !playing) {
      if (ended !== null) assert.ok(time - ended >= 8000 && time - ended <= 15100, `pause of ${time - ended} ms`);
      assert.notEqual(now, last);
      last = now; seen.add(now);
    }
    if (!now && playing) ended = time;
    playing = now;
  }
  assert.deepEqual([...seen].sort(), NAMES);
});

test('without any motion to play the character keeps standing until there is one', () => {
  const idle = new IdleMotions(() => 0);
  idle.update(0, true, [], false);
  assert.equal(idle.update(20000, true, [], false), null);
  assert.equal(idle.update(20016, true, NAMES, false), 'a');
});

test('the drawings are asked for after three quiet seconds', () => {
  const idle = new IdleMotions(() => 0);
  assert.equal(idle.soon(0), false);
  idle.update(1000, true, [], false);
  assert.equal(idle.soon(3999), false);
  assert.equal(idle.soon(4000), true);
  idle.update(4016, false, [], false);
  assert.equal(idle.soon(4016), false);
});

test('a character that looks away turns past its side to the viewer before a motion, and back after it', () => {
  const idle = new IdleMotions(() => 0);
  let way = 'up';
  const step = (time, done = false) => { idle.update(time, true, NAMES, done); return way = idle.facing(time, way); };
  assert.equal(step(0), 'up');
  assert.equal(step(7000), 'up');
  assert.equal(step(7100), 'left');
  assert.equal(step(7200), 'down');
  assert.equal(step(8000), 'down');
  assert.equal(step(12000), 'down');
  assert.equal(step(12500, true), 'left');
  assert.equal(step(12640), 'left');
  assert.equal(step(12660), 'up');
  assert.equal(step(19000), 'up');
  assert.equal(step(19600), 'left', 'and the same for the next one');
});

test('from the side there is no step between, and walking or opening something ends the turn', () => {
  const idle = new IdleMotions(() => 0);
  idle.update(0, true, NAMES, false);
  assert.equal(idle.facing(7100, 'right'), 'right');
  assert.equal(idle.facing(7200, 'right'), 'down');
  idle.update(8000, true, NAMES, false); idle.facing(8000, 'down');
  idle.update(12000, true, NAMES, true);
  assert.equal(idle.facing(12000, 'down'), 'right');
  idle.update(19500, true, NAMES, false);
  assert.equal(idle.facing(19500, 'up'), 'down');
  idle.update(19516, false, NAMES, false);
  assert.equal(idle.facing(19516, 'down'), 'up', 'a terminal opened: as it stood before');
  idle.update(20000, true, NAMES, false); idle.update(27500, true, NAMES, false);
  assert.equal(idle.facing(27500, 'up'), 'down');
  idle.update(27516, false, NAMES, false);
  assert.equal(idle.facing(27516, 'down', true), 'down', 'walking down is not turned');
  assert.equal(idle.facing(27532, 'down'), 'down');
});
