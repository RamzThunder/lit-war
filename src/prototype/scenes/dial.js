import Phaser from 'phaser';
import { smoothText } from './characterLight.js';
import { density } from './sharpCanvas.js';
// A small dial beside a figure in a raid. It runs down while the figure cannot be struck, or cannot strike.
const KINDS = {
  safe: { word: '보호', colour: 0x56aaff, ink: '#cfe8ff' },
  recharging: { word: '충전', colour: 0xc3ced8, ink: '#e4ebf1' },
};
const RADIUS = 7.6;

export function createDial(scene) {
  let side = 1;
  const face = scene.add.graphics().setDepth(21).setVisible(false);
  const word = smoothText(scene.add.text(0, 0, '', { fontFamily: 'Pretendard Variable, sans-serif', fontSize: '6.5px', fontStyle: 'bold', resolution: 5, stroke: '#0a0f16', strokeThickness: 2, padding: { x: 2, y: 1 } })).setOrigin(.5).setDepth(21).setVisible(false);
  const hide = () => { face.setVisible(false); word.setVisible(false); };
  return {
    hide,
    // On the side turned away from the other figure, or two dials would lie on top of each other.
    update(figure, state, other) {
      if (!state || !figure?.visible) return hide();
      if (other && Math.abs(figure.x - other.x) > 6) side = Math.sign(figure.x - other.x);
      else if (other && Math.abs(figure.y - other.y) > 6) side = figure.y < other.y ? 1 : -1;
      const { word: text, colour, ink } = KINDS[state.kind];
      // Phones show the room smaller; the dial keeps its size there.
      const size = Math.max(1, 1.9 / (scene.cameras.main.zoom / density(scene)));
      // At the knees: the points of a hit fly past the shoulders (strike.js), and names stand above the head.
      const x = figure.x + side * (21 + (size - 1) * 6), y = figure.y - 1;
      face.setVisible(true).setPosition(x, y).setScale(size).clear();
      face.fillStyle(0x0a1420, .86).fillCircle(0, 0, RADIUS + .8);
      face.lineStyle(2, 0xffffff, .16).strokeCircle(0, 0, RADIUS - .6);
      face.lineStyle(2, colour, 1).beginPath().arc(0, 0, RADIUS - .6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * state.left).strokePath();
      face.fillStyle(colour, 1);
      if (state.kind === 'safe') face.fillPoints([[0, -3.8], [3.2, -2.5], [3.2, .4], [1.9, 2.7], [0, 4], [-1.9, 2.7], [-3.2, .4], [-3.2, -2.5]].map(([px, py]) => new Phaser.Math.Vector2(px, py)), true);
      else face.fillPoints([[.8, -4.2], [-2.7, .5], [-.5, .5], [-1.2, 4.2], [2.8, -1.1], [.6, -1.1]].map(([px, py]) => new Phaser.Math.Vector2(px, py)), true);
      word.setVisible(true).setText(text).setColor(ink).setScale(size).setPosition(x, y + (RADIUS + 6) * size);
    },
  };
}
