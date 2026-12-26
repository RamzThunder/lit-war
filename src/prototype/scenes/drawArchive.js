import Phaser from 'phaser';
import { createTerminalWear } from './terminalWear.js';
import { map, solids, doorFor, terminalFor } from '../map.js';
import { archiveDepth } from './archiveDepth.js';
import { FLOOR_LIGHT, smoothText } from './characterLight.js';
import { createEraSign } from './eraSign.js';
import { PLAIN, canvasArt, lettered, wordPlate } from './lettering.js';
import serverCabinet from '../assets/server-cabinet.webp';
import serviceDoor from '../assets/service-door.webp';
import driveCase from '../assets/drive-case.webp';

import serverFloor from '../assets/server-floor.webp';
import archiveGlass from '../assets/archive-glass.webp';
import archiveWalls from '../assets/archive-walls.webp';
import restorationConsole from '../assets/restoration-console.webp';
import barricade from '../assets/barricade.webp';
import trap from '../assets/trap.webp';
import wayMarks from '../assets/way-marks.webp';

export function preloadArchive(scene) {
  scene.load.image('server-floor', serverFloor);
  scene.load.image('archive-glass', archiveGlass);
  scene.load.image('archive-walls', archiveWalls);
  scene.load.image('restoration-console', restorationConsole);
  scene.load.image('server-cabinet', serverCabinet);
  scene.load.image('service-door', serviceDoor);
  scene.load.image('drive-case', driveCase);
  scene.load.image('barricade', barricade);
  scene.load.image('trap', trap);
  scene.load.image('way-marks', wayMarks);
}

// What a console throws on the floor: working, broken or holding a contaminated record.
const CONSOLE_LIGHT = { on: [0x4fd8c0, .26], broken: [0xffa24a, .1], contam: [0xb06cff, .34] };

// The lamp hangs to the upper left: walls shade the floor below them and to their right.
function lightFloor(scene) {
  const shade = (x, y, width, height, alpha) => scene.add.image(x, y, 'shade-edge').setDisplaySize(width, height).setAlpha(alpha).setDepth(FLOOR_LIGHT);
  const glow = (x, y, width, height) => scene.add.image(x, y, 'light-pool').setDisplaySize(width, height).setBlendMode('ADD').setDepth(FLOOR_LIGHT);
  for (const wall of map.walls) {
    const right = wall.x + wall.width, base = wall.y + wall.height;
    if (wall.width > wall.height) { if (base < map.height) shade(wall.x + wall.width / 2, base + 11, wall.width, 22, .72); }
    else if (right < map.width) shade(right + 6, wall.y + wall.height / 2, wall.height, 12, .6).setAngle(-90);
  }
  for (const t of map.terminals) glow(t.x, t.y + 16, 150, 96).setName(`console-light-${t.era}`).setTint(CONSOLE_LIGHT.on[0]).setAlpha(CONSOLE_LIGHT.on[1]);
  glow(map.spawn.x, map.spawn.y, 200, 150).setTint(CONSOLE_LIGHT.on[0]).setAlpha(.16);
}

// The name of the place below its emblem: upright letters of the same green light.
function neonName(scene, x, y) {
  const name = 'HUMAN · 중앙 기록보존소', face = "700 5.1px 'Pretendard Variable',Pretendard,sans-serif", dots = 8;
  const art = canvasArt(scene, 'archive-name', 72, 16, dots);
  lettered(name, () => { if (scene.textures.exists(art.key)) art.paint(ctx => {
    ctx.font = face; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [blur, glow, ink] of [[3.4, '#23d9ac', '#23d9ac'], [1.5, '#3af0c4', '#5ff5d0'], [.5, '#7dffe0', '#dcfff5']]) {
      ctx.shadowColor = glow; ctx.shadowBlur = blur * dots; ctx.fillStyle = ink; ctx.fillText(name, art.width / 2, art.height / 2);
    }
  }); }, "700 20px 'Pretendard Variable'");
  scene.add.image(x, y, art.key).setScale(1 / dots).setDepth(FLOOR_LIGHT);
}

export function drawArchive(scene, solid = () => {}) {
  createTerminalWear(scene);
  const prop = (box, key) => scene.add.image(box.x, box.y, key).setOrigin(0).setDisplaySize(box.width, box.height);
  const mid = map.spawn.x;
  scene.add.image(0, 0, 'server-floor').setOrigin(0).setDisplaySize(map.width, map.height).setDepth(-2);
  if (scene.renderer.type === 2) lightFloor(scene);  // Tinted light needs WebGL.
  const walls = scene.add.image(0, 0, 'archive-walls').setOrigin(0).setDisplaySize(map.width, map.height);
  const gateWidth = 104;
  const scaleX = walls.frame.width / map.width;
  const scaleY = walls.frame.height / map.height;
  function wallFace(x, top, width, base) {
    scene.add.image(0, 0, 'archive-walls').setOrigin(0).setDisplaySize(map.width, map.height)
      .setCrop(x * scaleX, top * scaleY, width * scaleX, (base - top) * scaleY)
      .setDepth(archiveDepth(base));
  }
  const perimeterRails = map.walls.filter(wall => wall.height === map.height);
  for (const wall of map.walls) {
    const base = wall.y + wall.height;
    // The two perimeter rails run parallel to the player's path.
    if (wall.height === map.height) continue;
    // The wall artwork projects 34 units up from each horizontal partition's base.
    const top = wall.width > wall.height ? Math.min(wall.y, base - 34) : wall.y;
    if (base === map.height && wall.width === map.width) {
      const gap = map.entry.x - gateWidth / 2;
      wallFace(0, top, gap, base);
      wallFace(gap + gateWidth, top, map.width - gap - gateWidth, base);
    } else {
      let left = wall.x;
      let right = wall.x + wall.width;
      // Include the painted corner joint where a partition meets a perimeter rail.
      if (wall.width > wall.height) {
        for (const rail of perimeterRails) {
          if (rail.x + rail.width === wall.x) left = rail.x;
          if (rail.x === wall.x + wall.width) right = rail.x + rail.width;
        }
      }
      wallFace(left, top, right - left, base);
    }
  }
  const mount = scene.add.graphics();
  function contactShadow(x, y, width) {
    mount.fillStyle(0x11191b, .15).fillEllipse(x + 1, y, width + 3, 7);
    mount.fillStyle(0x0c1214, .34).fillEllipse(x, y - 1, width - 4, 4);
  }
  for (const o of map.racks) {
    contactShadow(o.x + o.width / 2, o.y + o.height - 1, o.width);
    prop(o, 'server-cabinet').setDepth(archiveDepth(o.y + o.height));  // Whoever walks behind it disappears up to the hips.
  }
  for (const o of map.crates) {
    contactShadow(o.x + o.width / 2, o.y + o.height - 1, o.width);
    prop(o, 'drive-case');
  }

  const signs = {}, words = [];
  for (const [i, t] of map.terminals.entries()) {
    const d = doorFor(t.era);
    const northWall = map.walls.find(w => w.width > w.height &&
      w.x <= t.x && t.x < w.x + w.width && w.y + w.height <= t.y &&
      t.y - (w.y + w.height) < 90);
    const base = northWall.y + northWall.height;
    // Mount the insert on the room-facing rack rail, clear of the doorway.
    const signX = d.x < mid ? d.x - 23 : d.x + d.width + 23;
    const signY = base - 11;
    signs[t.era] = createEraSign(scene, t.era, signX, signY, archiveDepth(base));

    // The raised floor carries the feed; only the short lead at the inlet is exposed.
    const inlet = t.x + (t.x < mid ? -18 : 18);
    mount.lineStyle(1.5, 0x1c282e, .8).beginPath()
      .moveTo(inlet - 3, t.y - 21).lineTo(inlet, t.y - 20).lineTo(inlet + 1, t.y - 16).strokePath();
    contactShadow(t.x, t.y + t.height / 2 - 1, t.width);
    scene.add.image(t.x, t.y, 'restoration-console').setDisplaySize(t.width, t.height);
    const scan = scene.add.rectangle(t.x, t.y - 14, 38, 1, 0x8dcebd, .65).setName(`console-scan-${t.era}`);
    scene.tweens.add({ targets: scan, y: t.y - 1, duration: 1300, delay: i * 220, repeatDelay: 2900, repeat: -1 });
  }
  const panelY = map.spawn.y - 24;
  // Set into the floor, under the shadows of whoever stands on it.
  scene.add.image(mid, panelY, 'archive-glass').setDisplaySize(64, 64).setDepth(FLOOR_LIGHT);
  neonName(scene, mid, panelY + 26.2);
  // Walkable grate behind the actors; only the foreground jambs occlude their feet.
  const doorX = map.entry.x;
  const doorTop = map.height - 34;
  const gate = scene.add.image(doorX, doorTop, 'service-door').setOrigin(.5, 0).setDisplaySize(gateWidth, 34);
  const { width, height } = gate.frame;
  const pocket = Math.round(width * .27);
  for (const left of [0, width - pocket]) {
    scene.add.image(doorX, doorTop, 'service-door').setOrigin(.5, 0).setDisplaySize(gateWidth, 34)
      .setCrop(left, 0, pocket, height).setDepth(12);
  }
  words.push(scene.add.text(doorX + 44, doorTop + 20, '남측 정비구', {
    fontFamily: PLAIN, fontStyle: '800', fontSize: 2.9, resolution: 4, color: '#bac6c7',
  }).setOrigin(.5).setDepth(13));
  words.forEach(smoothText);
  lettered('남측 정비구', () => words.forEach(word => word.active && word.updateText()), '800 20px PlainText');
  solids.forEach(solid);
  // Who holds each era: { 1910: 'blue' | 'red' | 'tie' | 'on' | anything else for dark }.
  return owners => { for (const [era, light] of Object.entries(signs)) light(owners[era]); };
}
// Barricades and broken terminals of the room on screen. Returns the created labels;
// `onBarricade` receives each barricaded door rectangle.
export function drawSabotages(scene, list, onBarricade = () => {}) {
  const labels = [];
  scene.closedDoors = list.filter(s => s.kind === 'barricade').map(s => doorFor(s.era));  // For the shadows (characterLight.js).
  // Drawn at four pixels to a world unit; `y` is where the piece meets the floor.
  const piece = (key, x, y) => {
    const image = scene.add.image(x, y, key).setOrigin(.5, 1).setScale(1 / 4);
    image.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    labels.push(image);
    return image;
  };
  for (const t of map.terminals) {
    // A broken terminal must be repaired before the contaminated record can be cleansed.
    const broken = list.some(s => s.era === t.era && s.kind === 'broken');
    const contam = list.some(s => s.era === t.era && s.kind === 'contam');
    scene.children.getByName(`console-scan-${t.era}`)?.setVisible(!broken && !contam);
    const [colour, strength] = CONSOLE_LIGHT[broken ? 'broken' : contam ? 'contam' : 'on'];
    scene.children.getByName(`console-light-${t.era}`)?.setTint(colour).setAlpha(strength);
    if (!broken && !contam) continue;
    labels.push(scene.add.image(t.x, t.y, broken ? 'console-broken' : 'console-contam')
      .setDisplaySize(t.width, t.height).setDepth(5));
    labels.push((broken ? wordPlate(scene, 'plate-broken', '고장', { ground: '#ffb547' }) : wordPlate(scene, 'plate-contam', '기록 오염', { ground: '#a86bff', ink: '#fff' }))
      .setPosition(t.x, t.y + 29).setDepth(6));
  }
  for (const s of list) {
    if (s.kind === 'barricade') {
      const d = doorFor(s.era), base = d.y + d.height;
      onBarricade(d);
      piece('barricade', d.x + d.width / 2, base + 4).setDepth(archiveDepth(base));
    } else if (s.kind === 'trap') {
      const t = terminalFor(s.era);
      // Set into the floor beside the terminal, on the side an intruder comes from.
      piece('trap', t.x + (t.x < map.spawn.x ? 46 : -46), t.y + 25).setDepth(FLOOR_LIGHT + .1);
    }
  }
  return labels;
}
