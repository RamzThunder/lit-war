import './cutnote.css';
import './cutin.css';
import { FACES } from './faces.js';
import blueAttack from './cutins/guardian-attack.webp';
import blueHit from './cutins/guardian-hit.webp';
import blueWin from './cutins/guardian-win.webp';
import blueDodge from './cutins/guardian-dodge.webp';
import blueSabotage from './cutins/guardian-sabotage.webp';
import blueTrap from './cutins/guardian-trap.webp';
import blueTaint from './cutins/guardian-taint.webp';
import blueTaintWon from './cutins/guardian-taintwon.webp';
import blueTaintLost from './cutins/guardian-taintlost.webp';
import redAttack from './cutins/luddite-attack.webp';
import redHit from './cutins/luddite-hit.webp';
import redWin from './cutins/luddite-win.webp';
import redDodge from './cutins/luddite-dodge.webp';
import redSabotage from './cutins/luddite-sabotage.webp';
import redTaint from './cutins/luddite-taint.webp';
import redTaintWon from './cutins/luddite-taintwon.webp';
import redTaintLost from './cutins/luddite-taintlost.webp';

const PICTURES = {
  blue: { attack: blueAttack, hit: blueHit, win: blueWin, dodge: blueDodge, sabotage: blueSabotage, trap: blueTrap, taint: blueTaint, taintwon: blueTaintWon, taintlost: blueTaintLost },
  red: { attack: redAttack, hit: redHit, win: redWin, dodge: redDodge, sabotage: redSabotage, taint: redTaint, taintwon: redTaintWon, taintlost: redTaintLost },
};
export const pictureOf = (team, face) => PICTURES[team]?.[face];
// One action often arrives as two messages (a trap, then the raid that answers it): the last one is shown.
const GATHER_MS = 80;
const FACE = .42; // The size of every face, as a part of the height of the scene (before --zoom).

// Where there is no room for all of it, the name is shortened and the era stays: '가나의 1930년대' → '가나', '의 1930년대'.
const parts = sub => { const at = sub.search(/(의| ·) \d{4}년대$/); return at < 0 ? [sub, ''] : [sub.slice(0, at), sub.slice(at)]; };

// A face and a few words on a slanted band across the screen for a moment. It never takes a key, a click or a
// touch. `ms`: how long; `allowed`: asked when it is about to show, and `missed` is handed what could not be. `began`
// hears of both.
export function createCutIn(host, { ms = 1250, allowed = () => true, missed = () => {}, began = () => {} } = {}) {
  const root = document.createElement('div');
  root.className = 'cutin'; root.hidden = true; root.setAttribute('aria-hidden', 'true');
  root.style.setProperty('--cut-ms', `${ms}ms`);
  root.innerHTML = '<div class="cutin-scene"><div class="cutin-burst"></div><div class="cutin-band"><i></i><u></u></div><div class="cutin-face"></div><div class="cutin-words"><div class="cutin-note"><span class="cutin-tag"></span><span class="cutin-sub"><bdi></bdi><bdi></bdi></span></div><b></b></div></div>';
  host.append(root);
  const [face, line, tag, who, era] = ['.cutin-face', '.cutin-words b', '.cutin-tag', '.cutin-sub bdi', '.cutin-sub bdi+bdi'].map(selector => root.querySelector(selector));
  const images = {};
  const image = ({ team, face: which }) => {
    const key = `${team}-${which}`;
    if (!images[key]) { images[key] = new Image(); images[key].alt = ''; images[key].src = PICTURES[team][which]; images[key].decode?.().catch(() => {}); }
    return images[key];
  };
  let next = null, gather = null, end = null;
  const hide = () => { clearTimeout(end); root.hidden = true; root.classList.remove('on'); };
  const play = () => {
    const cut = next; next = null; gather = null;
    if (!cut) return;
    began(cut);
    if (!allowed()) return missed(cut);
    hide();
    root.className = `cutin ${cut.team} ${cut.face === 'hit' ? 'hit' : 'attack'}`; // Which way it comes in.
    root.dataset.face = cut.face;
    const picture = image(cut);
    const [size, crown] = FACES[`cut/${cut.team === 'red' ? 'luddite' : 'guardian'}-${cut.face}`], fit = FACE / size;
    root.style.setProperty('--fit', fit.toFixed(3)); root.style.setProperty('--crown', crown);
    if (picture.naturalWidth) root.style.setProperty('--w', (picture.naturalWidth / picture.naturalHeight * fit).toFixed(3));
    face.replaceChildren(picture); line.textContent = cut.line; tag.textContent = cut.tag;
    [who.textContent, era.textContent] = parts(cut.sub);
    root.hidden = false; void root.offsetWidth; root.classList.add('on');
    end = setTimeout(hide, ms);
  };
  return {
    show(cut) { if (!cut) return; next = cut; gather ??= setTimeout(play, GATHER_MS); },
    // Fetch the pictures ([{ team, face }]) and the typefaces ahead of the first cut, once there is something to cut to.
    load(faces) {
      faces.forEach(image);
      for (const font of ['CutTitle', 'CutNote']) document.fonts?.load(`40px ${font}`, '침입').catch(() => {});
    },
    hide() { next = null; hide(); },
  };
}
