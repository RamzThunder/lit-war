import Phaser from 'phaser';
import { FLOOR_LIGHT, calm, smoothText, tints } from './characterLight.js';

// One shock, the same on every screen: the hand is out and the lightning through, everything stands still for a
// moment, then the blow lets go. The victim is thrown back in a ring of light and a spray of sparks, and the points
// it cost fly over to whoever struck. The screen is jolted once and never blinks: the figure turns white one time.
const SIDES = { blue: { core: 0xf0fcff, light: 0x4fc3ff }, red: { core: 0xfff4e6, light: 0xff7a3c } };
const POINTS = 0xffd46b;
const STOP = 90, WHITE = 65, ARCS = 640, END = 1300;   // Milliseconds. STOP: how long the blow holds.
const CHEST = 18, FLOOR = 14;                          // World units above and below the network position.
const FONT = "CutNote, 'Pretendard Variable', Pretendard, sans-serif";
// Where the open hand is in the drawing of the blow, seen from each side.
const HAND = { side: [21, -28], down: [-5, -27], up: [21, -28] };
const between = Phaser.Math.FloatBetween;
const out = t => 1 - (1 - t) ** 3;
const part = (age, from, length) => Phaser.Math.Clamp((age - from) / length, 0, 1);

// team: the side that strikes. last: the last shock a raid allows, a heavier one.
// kick: how hard this screen feels it, 1 for the student who is hit.
export const holdOf = last => (calm() ? 0 : STOP * (last ? 1.7 : 1));
export function strike(scene, attacker, victim, { team, stolen = 0, last = false, kick = 1 } = {}) {
  if (!victim?.active) return;
  const still = calm(), { core, light } = SIDES[team === 'red' ? 'red' : 'blue'];
  const heavy = last ? 1.4 : 1, stop = holdOf(last);
  const source = attacker?.active ? attacker : { x: victim.x - 30, y: victim.y };
  const angle = Math.atan2(victim.y - source.y, victim.x - source.x), dir = { x: Math.cos(angle), y: Math.sin(angle) };
  const figures = [attacker, victim].filter(figure => figure?.active);

  const lit = (depth, colour, texture = 'light-pool') => {
    const image = scene.add.image(victim.x, victim.y, texture).setDepth(depth).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    return tints(scene) ? image.setTint(colour) : image;
  };
  const flash = lit(28, light), pool = lit(FLOOR_LIGHT, light);
  const rings = (last ? [stop * .5, stop + 110] : [stop * .5]).map(from => ({ image: lit(FLOOR_LIGHT, light, 'light-ring'), from }));
  // Lines of light, taken from a stock that grows as needed: each frame lays them out anew.
  const stock = [];
  let used = 0;
  const line = (x, y, toX, toY, width, colour, alpha, texture = 'streak') => {
    const image = stock[used] ?? (stock[used] = lit(29, colour, texture));
    used++;
    if (image.texture.key !== texture) image.setTexture(texture);
    if (tints(scene)) image.setTint(colour);
    image.setPosition((x + toX) / 2, (y + toY) / 2).setRotation(Math.atan2(toY - y, toX - x)).setDisplaySize(Math.hypot(toX - x, toY - y) + width * .5, width).setAlpha(alpha);
  };
  const motes = Array.from({ length: still ? 0 : Math.min(stolen, 8) }, (_, i) => ({ image: lit(29, POINTS), heart: lit(30, 0xfffbe8), from: stop + 130 + i * 45, bend: (i % 2 ? 1 : -1) * (10 + i * 4) }));
  const sparks = Array.from({ length: still ? 0 : Math.round(15 * heavy) }, () => {
    const way = angle + between(-1, 1), speed = between(70, 250) * heavy;
    return { x: 0, y: 0, vx: Math.cos(way) * speed, vy: Math.sin(way) * speed * .8 - 45, life: between(230, 520), width: between(2.6, 4.6) };
  });
  const texts = [];
  const pop = (text, at, colour, from) => {
    const label = smoothText(scene.add.text(at.x, at.y, text, { fontFamily: FONT, fontSize: `${last ? 19 : 15}px`, fontStyle: '800', resolution: 5, color: colour, stroke: '#0a0f16', strokeThickness: 3, padding: { x: 5, y: 3 } }))
      .setOrigin(.5).setDepth(31).setVisible(false);
    texts.push({ label, at, from });
  };
  const aside = Math.abs(dir.x) > .35 ? Math.sign(dir.x) : 1;
  pop(stolen ? `-${stolen}` : '감전', { x: victim.x + aside * 38, y: victim.y - 30 }, '#ffffff', stop);
  if (stolen && attacker?.active) pop(`+${stolen}`, { x: attacker.x - aside * 21, y: attacker.y - 28 }, '#ffd46b', still ? 0 : stop + 130 + 400);

  // Lightning keeps a shape for a few frames, then takes another.
  let bolts = [], shaped = -99;
  const jagged = (from, to, sway, width) => {
    const joints = Math.max(3, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 5)), nx = -(to.y - from.y), ny = to.x - from.x, length = Math.hypot(nx, ny) || 1;
    bolts.push({ width, points: Array.from({ length: joints + 1 }, (_, i) => {
      const off = i === 0 || i === joints ? 0 : between(-sway, sway);
      return { x: from.x + (to.x - from.x) * i / joints + nx / length * off, y: from.y + (to.y - from.y) * i / joints + ny / length * off };
    }) });
  };
  const shape = age => {
    bolts = [];
    const chest = { x: victim.x, y: victim.y - CHEST };
    if (age < stop + 150 && attacker?.active) {
      const [x, y] = HAND[attacker.anims.currentAnim?.key.split('-')[1]] ?? HAND.side;
      const hand = { x: attacker.x + (attacker.flipX ? -x : x), y: attacker.y + y };
      const earth = { x: victim.x + dir.x * 26 + between(-5, 5), y: victim.y + FLOOR + dir.y * 9 };
      jagged(hand, chest, 3.5, 1.7 * heavy); jagged(chest, earth, 4.5, 1.2 * heavy);
      jagged(hand, { x: chest.x + between(-5, 5), y: chest.y + between(-14, 14) }, 6, .7);
    }
    for (let i = 0; i < (age < 380 ? 4 : 2); i++) {
      // Along the outline of the body, from one side of it to another.
      const turn = between(0, Math.PI * 2), on = a => ({ x: victim.x + Math.cos(a) * 12, y: victim.y - 13 + Math.sin(a) * 23 });
      jagged(on(turn), on(turn + between(.5, 1.1)), 2.6, .75);
    }
  };

  let age = 0, white = 0;
  const camera = scene.cameras.main;
  const tick = (_, passed) => {
    const delta = passed * scene.anims.globalTimeScale;   // A replay slows down around a shock.
    age += delta;
    if (age > END || !victim.active) return end();
    if (!still) for (const figure of figures) if (figure.active) figure.anims.timeScale = age < stop ? 0 : 1;
    if (white === 0 && tints(scene)) { victim.setTintFill(core); white = 1; }
    if (white === 1 && age > WHITE * heavy) { victim.clearTint(); white = 2; }

    // Thrown back, the hand after them; before that both tremble in the grip of the current.
    const tremble = (Math.floor(age / 28) % 2 ? 1 : -1) * 1.3 * heavy, back = age - stop;
    const thrown = still ? 0 : age < stop ? 0 : 9 * heavy * (back < 70 ? out(back / 70) : 1 - out(part(back, 110, 300)));
    victim.nudge = { x: dir.x * thrown + (age < stop ? tremble : 0), y: dir.y * thrown * .7 };
    if (attacker?.active) { const lunge = still ? 0 : 4 * (1 - out(part(age, stop + 40, 220))); attacker.nudge = { x: dir.x * lunge, y: dir.y * lunge * .7 }; }

    const at = { x: victim.x + victim.nudge.x, y: victim.y + victim.nudge.y };
    const burst = part(age, 0, 190);
    flash.setPosition(at.x, at.y - CHEST).setDisplaySize((50 + 75 * out(burst)) * heavy, (50 + 75 * out(burst)) * heavy).setAlpha(.85 * (1 - burst));
    const charged = 1 - part(age, 120, ARCS - 120);
    pool.setPosition(at.x, at.y + FLOOR).setDisplaySize(120 * heavy, 58 * heavy).setAlpha(.6 * charged * (shaped % 2 ? 1 : .82));

    used = 0;
    for (const { image, from } of rings) {
      const ring = part(age, from, 360);
      image.setPosition(at.x, at.y + FLOOR).setDisplaySize((16 + 100 * out(ring)) * heavy, (7 + 46 * out(ring)) * heavy).setAlpha(ring > 0 ? (1 - ring) ** 1.3 : 0);
    }
    if (age < ARCS) {
      const step = Math.floor(age / 48);
      if (step !== shaped) { shaped = step; shape(age); }
      const strength = age < stop + 150 ? 1 : 1 - part(age, stop + 150, ARCS - stop - 150) * .7;
      for (const { width, points } of bolts) for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        line(a.x, a.y, b.x, b.y, width * 9, light, .55 * strength); line(a.x, a.y, b.x, b.y, width * 3.4, core, strength);
      }
    }
    for (const spark of sparks) {
      const flown = age - stop * .6;
      if (flown < 0 || flown > spark.life) continue;
      const s = delta / 1000, drag = Math.exp(-4.2 * s);
      spark.vx *= drag; spark.vy = spark.vy * drag + 260 * s; spark.x += spark.vx * s; spark.y += spark.vy * s;
      const x = victim.x + spark.x, y = victim.y - CHEST + spark.y, left = 1 - flown / spark.life;
      const pace = Math.hypot(spark.vx, spark.vy) || 1, tail = Math.max(pace * .075, spark.width * 3.2) / pace;
      line(x - spark.vx * tail, y - spark.vy * tail, x, y, spark.width * 1.7, light, .7 * left, 'spark'); line(x - spark.vx * tail * .7, y - spark.vy * tail * .7, x, y, spark.width * .85, core, left, 'spark');
    }
    for (let i = used; i < stock.length; i++) stock[i].setAlpha(0);
    for (const { image, heart, from, bend } of motes) {
      const t = part(age, from, 380), way = t * t * (3 - 2 * t), arch = Math.sin(way * Math.PI);
      const flying = t > 0 && t < 1 && Boolean(attacker?.active);
      image.setAlpha(flying ? .8 : 0); heart.setAlpha(flying ? 1 : 0);
      if (!flying) continue;
      const x = victim.x + (attacker.x - victim.x) * way + dir.y * bend * arch, y = victim.y - CHEST + (attacker.y - victim.y) * way - (14 + Math.abs(bend) * .6) * arch;
      image.setPosition(x, y).setDisplaySize(15, 15); heart.setPosition(x, y).setDisplaySize(5, 5);
    }
    for (const { label, at: spot, from } of texts) {
      const life = age - from;
      label.setVisible(life >= 0);
      if (life < 0) continue;
      const grow = still ? 1 : 1 + 1.1 * (1 - out(part(life, 0, 130)));
      label.setPosition(spot.x, spot.y - 9 * out(part(life, 0, 620))).setScale(grow).setAlpha(1 - part(life, 480, 220));
    }
  };

  // The jolt and the push exist only while a frame is being drawn: positions, bodies and the server know nothing of it.
  let kept = null;
  const before = () => {
    const force = still ? 0 : Math.exp(-age / 75) * kick * heavy, swing = 6.5 * force * Math.cos(age / 27);
    kept = { zoom: camera.zoom, x: camera.scrollX, y: camera.scrollY, figures: figures.filter(f => f.active).map(f => [f, f.x, f.y]) };
    for (const [figure] of kept.figures) if (figure.nudge) figure.setPosition(figure.x + figure.nudge.x, figure.y + figure.nudge.y);
    if (force < .02) return;
    camera.setZoom(camera.zoom * (1 + .035 * force));
    if (camera._follow) camera.followOffset.set(-dir.x * swing, -dir.y * swing); else camera.setScroll(camera.scrollX + dir.x * swing, camera.scrollY + dir.y * swing);
  };
  const after = () => {
    if (!kept) return;
    for (const [figure, x, y] of kept.figures) if (figure.active) figure.setPosition(x, y);
    camera.setZoom(kept.zoom);
    if (camera._follow) camera.followOffset.set(0, 0); else camera.setScroll(kept.x, kept.y);
    kept = null;
  };
  const { events } = scene;
  function end() {
    events.off('update', tick); events.off('prerender', before); events.off('render', after); events.off('shutdown', end);
    for (const figure of figures) { figure.nudge = null; if (figure.active) { figure.anims.timeScale = 1; figure.clearTint(); } }
    for (const thing of [flash, pool, ...rings.map(r => r.image), ...stock, ...motes.flatMap(m => [m.image, m.heart]), ...texts.map(t => t.label)]) thing.destroy();
  }
  events.on('update', tick); events.on('prerender', before); events.on('render', after); events.once('shutdown', end);
}
