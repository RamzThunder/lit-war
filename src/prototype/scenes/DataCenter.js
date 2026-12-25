import Phaser from 'phaser';
import { map, movementVector, nearestTerminal, isNearDoor, terminalSolid, doorFor, terminalFor } from '../map.js';
import { CHARACTER_SCALE, NAME_HEIGHT, animateCharacter, idleMotionDone, idleMotions, playShock, createTextures, loadIdleMotions, preloadCharacters, sizeCharacter } from '../assets/createTextures.js';
import { drawArchive, drawSabotages, preloadArchive } from './drawArchive.js';
import { smoothText } from './characterLight.js';
import { raidDials } from '../../shared/raidDials.js';
import { createDial } from './dial.js';
import { strike } from './strike.js';
import { density } from './sharpCanvas.js';
import { IdleMotions } from './idleMotions.js';
import { Recommender } from '../recommend.js';
const SHOCK_RANGE = 40;
const NAME_STYLE = { fontFamily: 'Pretendard Variable, sans-serif', fontSize: '9px', fontStyle: 'bold', resolution: 4, padding: { x: 3, y: 1 } };
const HUD = [66, 66];   // CSS pixels taken by the HUD at the top and at the bottom, without its shade (ui/hud.css).
export class DataCenter extends Phaser.Scene {
  constructor(state, updateContext, touch) { super('DataCenter'); this.state = state; this.updateContext = updateContext; this.touch = touch; this.direction = 'down'; }
  preload() { preloadCharacters(this); preloadArchive(this); }
  create() {
    createTextures(this);
    this.practiceTeam = new URLSearchParams(location.search).get('character') === 'luddite' ? 'red' : 'blue';
    this.solids = this.physics.add.staticGroup();
    drawArchive(this, ({ x, y, width, height }) => {
      const zone = this.add.zone(x + width / 2, y + height / 2, width, height);
      this.physics.add.existing(zone, true); this.solids.add(zone);
    });
    // Sabotage overlays are rebuilt whenever the visible room's sabotage list changes.
    this.blockers = this.physics.add.staticGroup();
    this.overlayLabels = [];
    this.sabotageSignature = '';
    this.player = sizeCharacter(this.physics.add.sprite(map.spawn.x, map.spawn.y, this.practiceTeam));
    const body = this.player.body;
    body.setSize(14 / CHARACTER_SCALE, 11 / CHARACTER_SCALE);
    body.setOffset(this.player.displayOriginX - body.sourceWidth / 2, this.player.displayOriginY + 5 / CHARACTER_SCALE);
    this.player.setCollideWorldBounds(true);
    this.physics.world.setBounds(24, 64, map.width - 48, map.height - 88);
    this.physics.add.collider(this.player, this.solids);
    this.physics.add.collider(this.player, this.blockers);
    const keycap = this.add.graphics();
    keycap.fillStyle(0x152638, .95).fillRoundedRect(-8, -6, 16, 13, 3);
    keycap.lineStyle(.8, 0x9fcff1).strokeRoundedRect(-8, -6, 16, 12, 3);
    const glyph = this.add.text(0, 0, 'E', {
      fontFamily: 'Arial, sans-serif', fontSize: '9px', fontStyle: 'bold', resolution: 3, color: '#ecf6ff',
    }).setOrigin(.5);
    this.objectHint = this.add.container(0, 0, [keycap, glyph]).setDepth(1000).setVisible(false);
    // Recommended terminal: a bobbing marker over it, or an arrow at the screen edge.
    this.recommender = new Recommender();
    this.recArrow = this.add.graphics().setDepth(1001).setVisible(false);
    this.recLabel = this.add.text(0, 0, '', {
      fontFamily: 'Pretendard Variable, sans-serif', fontSize: '9px', fontStyle: 'bold', resolution: 3,
      color: '#ffffff', backgroundColor: '#0d1a26e6', padding: { x: 3, y: 1 },
    }).setOrigin(.5).setDepth(1001).setVisible(false);
    if (this.state.training) {
      const red = this.state.me?.team === 'red';
      // Dilate the console artwork's alpha mask, then cut out its original silhouette.
      const texture = this.textures.createCanvas('console-outline', 132, 76);
      const ctx = texture.context;
      const consoleImage = this.textures.get('restoration-console').getSourceImage();
      for (const [dx, dy] of [[0,-2],[2,0],[0,2],[-2,0],[-1,-1],[1,-1],[-1,1],[1,1]]) {
        ctx.drawImage(consoleImage, 2 + dx, 2 + dy, 128, 72);
      }
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = red ? '#ff7a66' : '#55adff'; ctx.fillRect(0, 0, 132, 76);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(consoleImage, 2, 2, 128, 72);
      texture.refresh();
      this.consoleOutline = this.add.image(0, 0, 'console-outline').setDisplaySize(66, 38).setDepth(5).setVisible(false);
      this.doorOutline = this.add.rectangle(0, 0, 22, 60).setStrokeStyle(1, red ? 0xff7a66 : 0x55adff).setDepth(5).setVisible(false);
    }
    this.opponent = null;
    this.dials = { me: createDial(this), peer: createDial(this) };
    this.idle = new IdleMotions();
    this.nameLabel = smoothText(this.add.text(this.player.x, this.player.y - NAME_HEIGHT, '나', { ...NAME_STYLE, color: '#d7fff0', backgroundColor: '#10232ccc' }).setOrigin(.5).setDepth(20));
    this.lastSentAt = 0; this.lastSent = '';
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,ESC,SPACE');
    this.input.keyboard.on('keydown-E', event => { if (!event.repeat) this.interact(); });
    if (this.touch) this.touch.onAction = () => { if (this.state.raid?.role === 'attacker') this.state.shock(); else this.interact(); };
    this.input.keyboard.on('keydown-SPACE', event => { if (!event.repeat && this.state.raid?.role === 'attacker') this.state.shock(); });
    this.resetInput = () => { this.input.keyboard.resetKeys(); this.player.setVelocity(0); };
    this.game.events.on('blur', this.resetInput);
    let wasOpen;
    this.unsubscribe = this.state.subscribe(({ terminalOpen }) => {
      if (wasOpen === terminalOpen) return;
      wasOpen = terminalOpen;
      this.resetInput();
      if (terminalOpen) this.input.keyboard.disableGlobalCapture();
      else this.input.keyboard.enableGlobalCapture();
    });
    const onRaid = ({ detail }) => {
      this.resetInput(); this.lastSent = '';
      if (detail.role === 'attacker') { this.home = { x: this.player.x, y: this.player.y }; this.player.body.reset(detail.entry.x, detail.entry.y); }
      this.cameras.main.flash(250, 255, 220, 120);
    };
    const onRaidEnd = () => {
      this.resetInput();
      if (this.home) { this.player.body.reset(this.home.x, this.home.y); this.home = null; }
      this.opponent?.sprite.destroy(); this.opponent?.label.destroy(); this.opponent = null;
    };
    const onShock = ({ detail }) => {
      const victim = this.state.raid?.role === 'defender' ? this.player : this.opponent?.sprite;
      if (this.state.raid?.role === 'defender') this.player.setVelocity(0);
      const raid = this.state.raid;
      if (!raid) return;
      const attacker = raid.role === 'attacker' ? this.player : this.opponent?.sprite;
      const attackerTeam = raid.role === 'attacker' ? this.state.me?.team : raid.opponent.team;
      const victimTeam = raid.role === 'defender' ? this.state.me?.team : raid.opponent.team;
      if (attacker) playShock(attacker, attackerTeam, 'cast', victim ?? raid.opponent, attacker === this.player ? this.direction : raid.opponent.direction);
      if (victim) {
        playShock(victim, victimTeam, 'hit', attacker ?? raid.opponent, victim === this.player ? this.direction : raid.opponent.direction);
        strike(this, attacker, victim, { team: attackerTeam, stolen: detail.stolen, last: detail.shocks >= detail.maxShocks, kick: raid.role === 'defender' ? 1 : .6 });
      }
    };
    this.state.events.addEventListener('raid', onRaid);
    this.state.events.addEventListener('raid-end', onRaidEnd);
    this.state.events.addEventListener('shock', onShock);
    const resize = () => {
      const camera = this.cameras.main, dots = density(this);
      // About 230 world px across the shorter side, in half steps: phones in portrait get 1.5x. Chromebooks
      // and larger come closer, 2.5x, or an ordinary screen has too few dots for a face.
      const short = Math.min(this.scale.width, this.scale.height) / dots;
      camera.setZoom(dots * (short >= 525 ? 2.5 : Math.max(1, Math.min(2, Math.floor(short / 230 * 2) / 2))));
      // The HUD lies over the picture: a little more than the map can be scrolled, so that nobody stands under it.
      const [wide, tall] = [this.scale.width / dots, this.scale.height / dots], size = tall <= 480 ? .7 : wide >= 1700 && tall >= 900 ? 1.25 : 1;
      const [above, below] = this.hud = HUD.map(pixels => pixels * size * dots / camera.zoom);
      const width = Math.max(camera.displayWidth, map.width), whole = above + map.height + below;
      const height = Math.max(camera.displayHeight, whole);
      camera.setBounds((map.width - width) / 2, -above - (height - whole) / 2, width, height);
      // On a phone held on its side the news reaches down to the middle: whoever plays stands a little lower.
      camera.setFollowOffset(0, size < 1 ? 14 : 0);
    };
    this.cameras.main.startFollow(this.player, true, 1, 1);
    resize(); this.scale.on('resize', resize);
    this.events.once('shutdown', () => {
      this.unsubscribe(); this.scale.off('resize', resize); this.game.events.off('blur', this.resetInput);
      this.state.events.removeEventListener('raid', onRaid); this.state.events.removeEventListener('raid-end', onRaidEnd); this.state.events.removeEventListener('shock', onShock);
    });
  }
  // What the E key would do here: open a terminal, or repair a sabotage.
  target() {
    const target = this.nearbyInteraction();
    if (target && this.state.training && !this.state.training.canInteract(target)) return null;
    return target;
  }
  nearbyInteraction() {
    if (this.state.raid) return null;
    const sabotages = this.state.roomSabotages();
    const barricade = sabotages.find(s => s.kind === 'barricade' && isNearDoor(this.player, doorFor(s.era)));
    if (barricade) return { action: 'repair', kind: 'barricade', era: barricade.era };
    const terminal = nearestTerminal(this.player);
    if (!terminal) return null;
    if (sabotages.some(s => s.kind === 'broken' && s.era === terminal.era)) return { action: 'repair', kind: 'broken', era: terminal.era };
    const contam = sabotages.find(s => s.kind === 'contam' && s.era === terminal.era);
    if (contam) return { action: 'cleanse', era: terminal.era, item: contam };
    return { action: 'open', era: terminal.era };
  }
  interact() {
    if (document.querySelector('dialog[open]') || this.state.inputBlocked || this.state.snapshot.terminalOpen) return;
    const target = this.target();
    if (!target) return;
    this.player.setVelocity(0);
    const at = { x: Math.round(this.player.x * 10) / 10, y: Math.round(this.player.y * 10) / 10 };
    if (target.action === 'cleanse') this.state.emit('cleanse-open', { item: target.item, at });
    else if (target.action === 'open') this.state.openTerminal(target.era, at);
    else this.state.openRepair(target.kind, target.era, at);
  }
  // `busy`: something is in reach, so nothing points away from it.
  drawRecommendation(recommend, time, hidden, busy) {
    const terminal = recommend && terminalFor(recommend.era);
    const color = this.state.me?.team === 'red' ? 0xff7a66 : 0x55adff;
    const view = this.cameras.main.worldView;
    const goal = terminal && { x: terminal.x, y: terminal.y - 8 };
    const margin = 20, [above, below] = this.hud.map(room => room * 1.45);
    const area = new Phaser.Geom.Rectangle(view.x + margin, view.y + above, view.width - margin * 2, view.height - above - below);
    const near = Boolean(goal) && area.contains(goal.x, goal.y), show = Boolean(goal) && !hidden && (near || !busy);
    this.recArrow.setVisible(show); this.recLabel.setVisible(show);
    if (!show) return;
    this.recArrow.clear().fillStyle(color, .8 + .2 * Math.sin(time / 260)).lineStyle(1.5, 0x08121b, .9);
    if (near) {
      // On screen: a downward arrow bobbing above the console, its words beside it where the HUD begins.
      const y = Math.max(terminal.y - 50, Math.min(area.top + 6, terminal.y - 32)) + Math.sin(time / 220) * 3, tight = y - 24 < area.top;
      this.recArrow.setPosition(terminal.x, y).setRotation(Math.PI / 2);
      this.recLabel.setText('추천'); this.recLabel.setPosition(terminal.x + (tight ? 12 + this.recLabel.displayWidth / 2 : 0), tight ? y : y - 15);
    } else {
      // Off screen: an arrow on the screen edge pointing straight at the terminal.
      const cx = view.centerX, cy = view.centerY;
      const dx = goal.x - cx, dy = goal.y - cy;
      const halfW = area.width / 2, halfH = dy < 0 ? cy - area.top : area.bottom - cy;
      const scale = Math.min(halfW / Math.abs(dx || 1e-6), halfH / Math.abs(dy || 1e-6));
      const x = cx + dx * scale, y = cy + dy * scale, angle = Math.atan2(dy, dx);
      this.recArrow.setPosition(x, y).setRotation(angle);
      // Its words stand behind it, just far enough not to lie on it.
      const label = this.recLabel.setText(`추천 ${recommend.era}`), c = Math.abs(Math.cos(angle)) || 1e-6, s = Math.abs(Math.sin(angle)) || 1e-6;
      const away = Math.min((label.displayWidth / 2 + 7 * c + 8 * s + 2) / c, (label.displayHeight / 2 + 7 * s + 8 * c + 2) / s);
      label.setPosition(x - Math.cos(angle) * away, y - Math.sin(angle) * away);
    }
    this.recArrow.fillTriangle(11, 0, -7, -8, -7, 8).strokeTriangle(11, 0, -7, -8, -7, 8);
  }
  renderSabotages() {
    // Team traps guard the same era in every Guardian's room, so each room shows all of them.
    const traps = this.state.raid?.role === 'attacker' ? [] : this.state.me?.traps ?? [];
    const list = [...this.state.roomSabotages(), ...traps.map(({ era }) => ({ kind: 'trap', era }))];
    const signature = list.map(s => `${s.kind}:${s.era}`).sort().join('|');
    if (signature === this.sabotageSignature) return;
    this.sabotageSignature = signature;
    this.blockers.clear(true, true);
    this.overlayLabels.forEach(text => text.destroy()); this.overlayLabels = [];
    this.overlayLabels = drawSabotages(this, list, d => {
      const zone = this.add.zone(d.x + d.width / 2, d.y + d.height / 2, d.width, d.height);
      this.physics.add.existing(zone, true); this.blockers.add(zone);
    });
  }
  update(time, delta) {
    const k = this.keys;
    const raid = this.state.raid;
    this.state.checkRaidTimeout();
    const open = this.state.snapshot.terminalOpen;
    const modal = Boolean(document.querySelector('dialog[open]'));
    const stunned = raid?.role === 'defender' && performance.now() < raid.stunnedUntil;
    const recovering = raid?.role === 'attacker' && performance.now() < raid.recoveryUntil;
    const protectedNow = performance.now() < raid?.protectedUntil;
    const blocked = open || modal || this.state.inputBlocked || stunned || recovering;
    if (modal) this.input.keyboard.disableGlobalCapture();
    else if (!open) this.input.keyboard.enableGlobalCapture();
    if (this.state.correction) {
      const { x, y } = this.state.correction; this.player.body.reset(x, y); this.state.correction = null;
      this.lastSent = '';
    }
    this.renderSabotages();
    let v = blocked ? { x: 0, y: 0 } : movementVector(k.A.isDown || k.LEFT.isDown, k.D.isDown || k.RIGHT.isDown, k.W.isDown || k.UP.isDown, k.S.isDown || k.DOWN.isDown);
    // Joystick: any direction at full walking speed (same speed the server allows for keys).
    const stick = this.touch && !blocked && !v.x && !v.y && Math.hypot(this.touch.x, this.touch.y) > 0;
    if (stick) { const length = Math.hypot(this.touch.x, this.touch.y); v = { x: this.touch.x / length * 130, y: this.touch.y / length * 130 }; }
    this.player.setVelocity(v.x, v.y);
    if (v.x || v.y) this.direction = Math.abs(v.x) >= Math.abs(v.y) ? (v.x < 0 ? 'left' : 'right') : (v.y < 0 ? 'up' : 'down');
    const team = this.state.me?.team, look = this.state.online || this.state.raid ? team : this.practiceTeam;
    // Left standing with nothing open and no raid going on, the student's own figure passes the time.
    const resting = !v.x && !v.y && !blocked && !raid;
    const motions = idleMotions(this, look);
    const motion = this.idle.update(time, resting, motions, idleMotionDone(this.player, look, this.idle.motion));
    if (motions.length) this.direction = this.idle.facing(time, this.direction, Boolean(v.x || v.y));
    if (look && look !== this.idleTeam && this.idle.soon(time)) loadIdleMotions(this, this.idleTeam = look);
    animateCharacter(this.player, look, this.direction, v.x || v.y, open && terminalFor(this.state.snapshot.terminal), motion);
    this.nameLabel.setVisible(Boolean(this.state.online)).setPosition(this.player.x, this.player.y - NAME_HEIGHT).setText(this.state.online ? `${this.state.name} (나)` : '나');
    this.nameLabel.setColor(team === 'red' ? '#ffc9c2' : team === 'blue' ? '#cfe4ff' : '#d7fff0');
    // Positions travel only during a live raid, at most 10 Hz and only when changed.
    if (raid && this.state.connected && time - this.lastSentAt >= 100) {
      const packet = { type: 'move', x: Math.round(this.player.x * 10) / 10, y: Math.round(this.player.y * 10) / 10, direction: this.direction, moving: Boolean(v.x || v.y) };
      const signature = JSON.stringify(packet);
      if (signature !== this.lastSent) { this.state.send(packet); this.lastSent = signature; }
      this.lastSentAt = time;
    }
    const peer = raid?.opponent;
    if (peer && !this.opponent) {
      this.opponent = {
        sprite: sizeCharacter(this.add.sprite(peer.x ?? map.entry.x, peer.y ?? map.entry.y, peer.team === 'red' ? 'red' : 'blue')).setVisible(peer.x != null),
        label: smoothText(this.add.text(0, 0, peer.name, { ...NAME_STYLE, color: '#ffe0a8', backgroundColor: '#2a1d10cc' }).setOrigin(.5).setDepth(20).setVisible(peer.x != null)),
      };
    }
    if (peer && this.opponent && peer.x != null) {
      const { sprite, label } = this.opponent;
      if (!sprite.visible) { sprite.setPosition(peer.x, peer.y).setVisible(true); label.setVisible(true); }
      const alpha = 1 - Math.exp(-delta / 65);
      sprite.x += (peer.x - sprite.x) * alpha; sprite.y += (peer.y - sprite.y) * alpha;
      const moving = peer.moving && performance.now() - (peer.receivedAt ?? 0) < 600;
      animateCharacter(sprite, peer.team, peer.direction ?? 'down', moving);
      label.setPosition(sprite.x, sprite.y - NAME_HEIGHT);
    }
    const dials = raid ? raidDials(raid, performance.now()) : {};
    this.dials.me.update(this.player, dials.me, this.opponent?.sprite); this.dials.peer.update(this.opponent?.sprite, dials.peer, this.player);
    const target = this.target();
    const inRange = raid?.role === 'attacker' && !protectedNow && peer?.x != null && Math.hypot(this.player.x - peer.x, this.player.y - peer.y) <= SHOCK_RANGE;
    const training = this.state.training;
    training?.onPosition(this.player);
    if (training) {
      const goal = training.goal;
      const consoleGoal = Boolean(goal?.era);
      this.consoleOutline.setVisible(Boolean(goal) && consoleGoal && !open);
      this.doorOutline.setVisible(Boolean(goal) && !consoleGoal && !open);
      if (goal) (consoleGoal ? this.consoleOutline : this.doorOutline)
        .setPosition(goal.x, goal.y).setAlpha(.82 + .18 * Math.sin(time / 300));
    }
    this.objectHint.setVisible(Boolean(target) && !blocked);
    if (target && !blocked) {
      const door = target.kind === 'barricade' && doorFor(target.era);
      const anchor = door || terminalFor(target.era);
      this.objectHint.setPosition(anchor.x + (door ? door.width / 2 : 0), anchor.y - (door ? 17 : 28));
    }
    const recommend = this.recommender.update(this.state);
    this.drawRecommendation(recommend, time, open || modal, Boolean(target));
    const context = { open, target, raid, inRange, recommend };
    this.updateContext(context); this.touch?.update(context);
  }
}
