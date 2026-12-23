import qrcode from 'qrcode-generator';
import { joinUrl } from './room.js';
// The student link as an SVG that fills its white box. A short address and the lowest error
// correction (a screen has no dirt or folds) keep the squares big, and the four empty squares
// around the code, which scanners need to find it, are part of the picture.
export function joinQr(room) {
  const qr = qrcode(0, 'L'); qr.addData(joinUrl(room)); qr.make();
  return qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
}
