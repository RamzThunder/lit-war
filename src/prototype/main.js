import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '../shared/system.css';
import './style.css';
import './ui/hud.css';
import './ui/aim.css';
import './ui/contam.css';
import './ui/repair.css';
import './ui/missionWindow.css';
import './ui/rightAnswer.css';
import './ui/switchboard.css';
import './ui/cartridges.css';
import './ui/practice.css';
import './ui/gate.css';
import '../shared/plain.css';
import './ui/entry.css';
import { SessionState } from './network/SessionState.js';
import { bindSession } from './ui/bindSession.js';
import { bindMenu } from './ui/bindMenu.js';
import { bindPractice } from './ui/bindPractice.js';
import { DataCenter } from './scenes/DataCenter.js';
import { createSharpGame } from './scenes/sharpCanvas.js';
import { bindUI } from './ui/bindUI.js';
import { bindTouch } from './ui/bindTouch.js';
import { bindTutorial } from './ui/bindTutorial.js';
import { bindOpening } from './ui/bindOpening.js';
import { bindShortcuts } from './ui/bindShortcuts.js';
import { bindFocus } from './ui/bindFocus.js';
import { bindGameOver } from './ui/bindGameOver.js';
import { bindQuiz } from './ui/bindQuiz.js';
import { bindNews } from './ui/bindNews.js';
import { bindRadio } from './ui/bindRadio.js';
import { bindCutIn } from './ui/bindCutIn.js';
import { bindHurt } from './ui/bindHurt.js';
import { bindSound } from './ui/bindSound.js';
const training = new URLSearchParams(location.search).has('training');
const state = new SessionState();
if (training) {
  const { startTraining } = await import('../tutorial-preview.js');
  startTraining(state);
} else bindSession(state);
// Dev-only handle for automated browser checks; not included in production builds.
if (import.meta.env.DEV) window.__litwar = state;
const preview = new URLSearchParams(location.search);
const updateContext = bindUI(state), news = bindNews(state, { training }), radio = training ? null : bindRadio(state, news);
const touch = bindTouch(), menu = training ? null : bindMenu(state);
if (!training) bindOpening(state, bindTutorial(state, menu));
if (!training) bindPractice(state);
bindShortcuts(state);
if (!training) bindFocus(state);
if (!training) bindGameOver(state);
if (!training) bindQuiz(state);
if (!training) bindCutIn(state, news);
bindHurt(state);
const play = bindSound(state, menu);
if (import.meta.env.DEV && preview.has('game')) (await import('../preview-games.js')).previewGames(state, preview);
if (import.meta.env.DEV && preview.has('cuts')) (await import('../preview-cuts.js')).previewCuts(state, preview);
if (import.meta.env.DEV && preview.has('film')) (await import('../preview-film.js')).previewFilm(state, preview);
if (import.meta.env.DEV && preview.has('over')) (await import('../preview-over.js')).previewOver(state, preview);
if (import.meta.env.DEV && preview.has('sounds')) (await import('../preview-sounds.js')).previewSounds(play);
if (import.meta.env.DEV && preview.has('hit')) (await import('../preview-hits.js')).previewHits(state);
if (import.meta.env.DEV && preview.has('play')) (await import('../preview-play.js')).previewPlay(state, preview, radio);
createSharpGame({
  parent: document.querySelector('#game'), backgroundColor: '#101b25',
  // The scene steps the physics itself, once a frame and as far as the frame is long: with fixed steps a figure
  // would move twice in one frame and not at all in the next.
  physics: { default: 'arcade', arcade: { debug: false, fixedStep: false, customUpdate: true } },
  scene: [new DataCenter(state, context => { updateContext(context); news.tick(); radio?.tick(); }, touch)],
});
