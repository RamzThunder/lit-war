import { archiveDepth } from '../scenes/archiveDepth.js';
import { createLightTextures, groundCharacter } from '../scenes/characterLight.js';
import Phaser from 'phaser';
import guardianSheet from './guardian-painted.webp';
import ludditeSheet from './luddite-painted.webp';

import guardianActions from './guardian-actions.webp';
import ludditeActions from './luddite-actions.webp';
import guardianIdle from './guardian-idle.webp';
import ludditeIdle from './luddite-idle.webp';

const ACTIONS = {
  sit: { poses: [0, 1], fps: 7 },
  // One hand, a rest, the other hand: two and a half seconds of calm work.
  type: { poses: [[1, 1100], [2, 550], [1, 750], [3, 550]] },
  // A blow begins with its strongest drawing: thrown back, and the arm out in full. [drawing, milliseconds]
  hit: { poses: [[5, 170], [6, 100], [5, 80], [6, 110], [7, 170]] },
  cast: { poses: [[10, 260], [9, 90], [11, 80]] },
};
// Small motions of a character left standing, seen from the front: [drawing, milliseconds] one after the other.
// Every motion has a row of eleven drawings in the idle sheet, in this order; drawing 0 is the figure standing.
// The drawings and their order are those of scripts/characters/idle.py.
const IDLE_DRAWINGS = 11;
const IDLE_MOTIONS = {
  blue: {
    stretch: [[0, 300], [1, 90], [2, 90], [3, 100], [4, 90], [5, 650], [6, 110], [7, 650], [6, 110], [5, 350], [8, 90], [9, 90], [10, 750], [11, 140], [0, 700]],
    read: [[0, 300], [1, 90], [2, 300], [3, 100], [4, 110], [5, 1000], [6, 180], [5, 900], [7, 90], [8, 650], [9, 110], [10, 450], [2, 120], [11, 110], [0, 700]],
    card: [[0, 300], [1, 90], [2, 110], [3, 1000], [4, 100], [5, 100], [6, 450], [7, 300], [6, 300], [7, 250], [5, 90], [8, 100], [9, 650], [10, 100], [11, 110], [0, 700]],
  },
  red: {
    lookout: [[0, 300], [1, 90], [2, 100], [3, 90], [4, 150], [5, 100], [6, 850], [7, 110], [8, 850], [7, 110], [4, 120], [9, 100], [10, 350], [11, 110], [0, 700]],
    bag: [[0, 300], [1, 100], [2, 100], [3, 180], [4, 110], [5, 110], [6, 450], [7, 110], [8, 1500], [9, 110], [6, 120], [5, 100], [10, 110], [11, 500], [2, 110], [1, 100], [0, 700]],
    spanner: [[0, 300], [1, 120], [2, 140], [3, 140], [4, 550], [5, 110], [6, 120], [7, 180], [8, 90], [9, 950], [10, 140], [1, 120], [11, 120], [0, 700]],
  },
};
const WALK_FRAMES = 8;
// Standing: from breathed out to breathed in and back, [drawing, milliseconds]. Four seconds, as at rest.
const BREATH = [[0, 700], [1, 260], [2, 260], [3, 260], [4, 500], [3, 340], [2, 340], [1, 340]];
const BREATH_FRAMES = 5;
const FRAMES_PER_DIRECTION = BREATH_FRAMES + WALK_FRAMES;

export const CHARACTER_SCALE = 0.322;
// Where a name sits above the network position, clear of the hair.
export const NAME_HEIGHT = 51;
const WALK_FPS = 12.8;  // At 130 units a second a step covers about the ground it should.

const FRAME = { frameWidth: 144, frameHeight: 192 };
const CARD_POSES = [4, 5, 8, 11];  // The guardian's poses in the last row of the sheet of actions (scripts/characters/assemble.py).

export function preloadCharacters(scene) {
  for (const [team, url] of Object.entries({ blue: guardianSheet, red: ludditeSheet })) {
    scene.load.spritesheet(team, url, FRAME);
    scene.load.spritesheet(team + '-actions', team === 'red' ? ludditeActions : guardianActions, FRAME);
  }
}

// Only a student's own figure has idle motions, so their sheet is fetched once the team is known.
export function loadIdleMotions(scene, team) {
  const sheet = team + '-idle';
  if (scene.textures.exists(sheet)) return;
  scene.load.spritesheet(sheet, team === 'red' ? ludditeIdle : guardianIdle, FRAME);
  scene.load.once('filecomplete-spritesheet-' + sheet, () => {
    scene.textures.get(sheet).setFilter(Phaser.Textures.FilterMode.LINEAR);
    Object.entries(IDLE_MOTIONS[team]).forEach(([motion, steps], row) => scene.anims.create({
      key: idleKey(team, motion),
      frames: steps.map(([drawing, duration]) => (drawing ? { key: sheet, frame: row * IDLE_DRAWINGS + drawing - 1, duration } : { key: team, frame: 0, duration })),
    }));
  });
  scene.load.start();
}

export function characterAnimation(team, direction, moving) {
  return `${team === 'red' ? 'red' : 'blue'}-${moving ? 'walk' : 'idle'}-${direction}`;
}

function actionPrefix(sprite, team, target, fallback) {
  const dx = target?.x - sprite.x, dy = target?.y - sprite.y;
  let direction = fallback;
  if (Number.isFinite(dx) && Number.isFinite(dy) && (dx || dy)) {
    direction = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  }
  sprite.setFlipX(direction === 'left');
  const view = direction === 'right' ? 'side' : direction;
  return `${team === 'red' ? 'red' : 'blue'}-${view}-`;
}

export function playShock(sprite, team, action, target, facing = 'down') {
  // The arm goes out to the side, also in the drawing from behind: it has to be the side the target is on.
  const dx = target?.x - sprite.x, aslant = action === 'cast' && Math.abs(dx) * 1.6 > Math.abs(target?.y - sprite.y);
  const prefix = actionPrefix(sprite, team, aslant ? { x: target.x, y: sprite.y } : target, facing);
  if (action === 'cast' && dx < 0 && !prefix.endsWith('down-')) sprite.setFlipX(true);
  sprite.play(prefix + action);
}

const idleKey = (team, motion) => `${team === 'red' ? 'red' : 'blue'}-idle-motion-${motion}`;

// Those that can be played: none until their sheet has arrived.
export function idleMotions(scene, team) {
  return Object.keys(IDLE_MOTIONS[team === 'red' ? 'red' : 'blue']).filter(motion => scene.anims.exists(idleKey(team, motion)));
}

export function idleMotionDone(sprite, team, motion) {
  return sprite.anims.currentAnim?.key === idleKey(team, motion) && !sprite.anims.isPlaying;
}

// `motion`: one of idleMotions(scene, team), always played facing the viewer.
export function animateCharacter(sprite, team, direction, moving, terminal = null, motion = null) {
  const depth = archiveDepth(sprite.y + 16);
  if (sprite.depth !== depth) sprite.setDepth(depth);
  const current = sprite.anims.currentAnim?.key ?? '';
  if (sprite.anims.isPlaying && (current.endsWith('-cast') || current.endsWith('-hit'))) return;
  if (terminal) {
    const prefix = actionPrefix(sprite, team, terminal, direction);
    if (current === prefix + 'sit' && sprite.anims.isPlaying) return;
    sprite.play(prefix + (current === prefix + 'sit' || current === prefix + 'type' ? 'type' : 'sit'), true);
    return;
  }
  sprite.setFlipX(false).play(motion ? idleKey(team, motion) : characterAnimation(team, direction, moving), true);
}

export function sizeCharacter(sprite) {
  // Feet remain 16 world units below the network position, whatever the scale.
  return groundCharacter(sprite.setScale(CHARACTER_SCALE).setOrigin(0.5, 1 - 16 / (192 * CHARACTER_SCALE)).setDepth(archiveDepth(sprite.y + 16)));
}

export function createTextures(scene) {
  createLightTextures(scene);
  for (const team of ['blue', 'red']) {
    scene.textures.get(team).setFilter(Phaser.Textures.FilterMode.LINEAR);
    const sheet = team + '-actions';
    scene.textures.get(sheet).setFilter(Phaser.Textures.FilterMode.LINEAR);
    // To the left is the side mirrored, but the guardian's card is seen from there only.
    ['side', 'down', 'up', 'left'].forEach((view, index) => {
      const drawn = frame => (view !== 'left' ? index * 12 + frame : team === 'blue' && CARD_POSES.includes(frame) ? 36 + CARD_POSES.indexOf(frame) : frame);
      for (const [action, { poses, fps }] of Object.entries(ACTIONS)) {
        scene.anims.create({
          key: `${team}-${view}-${action}`,
          frames: poses.map(pose => [pose].flat()).map(([frame, duration]) => ({ key: sheet, frame: drawn(frame), duration })),
          frameRate: fps, repeat: action === 'type' ? -1 : 0,
        });
      }
    });
    ['down', 'up', 'left', 'right'].forEach((direction, row) => {
      for (const moving of [false, true]) {
        const poses = moving ? Array.from({ length: WALK_FRAMES }, (_, i) => [i + BREATH_FRAMES, 0]) : BREATH;
        scene.anims.create({
          key: characterAnimation(team, direction, moving),
          frames: poses.map(([pose, duration]) => ({ key: team, frame: row * FRAMES_PER_DIRECTION + pose, duration })),
          frameRate: WALK_FPS,
          repeat: -1,
        });
      }
    });
  }
}
