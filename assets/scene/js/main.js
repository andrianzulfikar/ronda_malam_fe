// Joins rules, view, sound, on-screen controls and the Flutter bridge.
// Flutter -> scene: setup {strings, sound}, start, menu, pause {on}.
// Scene -> Flutter: ready, end {won, coins}, home, fps {fps, quality}, error {message, stack}.
import { PROPS, createState, dodge, shakenCount, spiritSweep, step, sweep, TUNING } from './rules.js';
import { createSound } from './sound.js';
import { createView } from './view.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const MAX_FRAME = 0.05;

function send(message) {
  const json = JSON.stringify(message);
  if (window.RondaBridge) window.RondaBridge.postMessage(json);
  else if (window.parent !== window) window.parent.postMessage({ rondaScene: json }, location.origin);
}
const report = (e) => send({ type: 'error', message: String(e?.message ?? e), stack: String(e?.stack ?? '') });
addEventListener('error', (e) => report(e.error ?? e.message));
addEventListener('unhandledrejection', (e) => report(e.reason));

let strings = {}, state = createState(), paused = false, messageTimer = 0;
const text = (key, values = {}) => (strings[key] ?? '').replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');
const sound = createSound(report);
const view = createView(stage, [$('stick'), $('actions')], (stats) => send({ type: 'fps', ...stats }));
const held = new Set(), stick = { x: 0, z: 0 };

function say(key, ms = 1800) {
  clearTimeout(messageTimer);
  $('message').textContent = text(key);
  messageTimer = setTimeout(() => { $('message').textContent = ''; }, ms);
}

const POPS = { coin: 'popCoin', heal: 'popHeal', energy: 'popEnergy', pocong: 'popPocong' };
const REACT = {
  sweep: () => sound.play('sweep'),
  shake: (e) => {
    view.shakeProp(e.prop);
    view.burst(e.x, 1, e.z, '#d9b877', 10);
    view.pop(e.x, 2.2, e.z, text(POPS[e.loot]));
    sound.play('shake');
    if (e.loot !== 'pocong') sound.play('coin');
  },
  hit: (e) => { view.pop(e.x, 2, e.z, String(e.amount)); view.burst(e.x, 1.2, e.z, '#f4eeda', 7); sound.play('hit'); },
  floating: (e) => { view.pop(e.x, 3, e.z, text('popFloating')); sound.play('hit'); },
  grounded: (e) => view.pop(e.x, 2.8, e.z, text('popGrounded')),
  spirit: (e) => { view.burst(e.x, 1, e.z, '#ffe08a', 14); view.quake(0.15); sound.play('spirit'); },
  lowSpirit: () => say('lowSpirit', 900),
  dodge: () => sound.play('dodge'),
  hop: () => sound.play('hop'),
  hurt: (e) => { view.pop(e.x, 2.3, e.z, `-${e.amount}`); view.quake(0.3); sound.play('hit'); },
  poof: (e) => { view.burst(e.x, 1, e.z, '#f4eeda', 16); sound.play('poof'); },
  bossComing: () => { say('bossComing', 2400); sound.play('giggle'); sound.music('music_boss'); },
  aim: () => sound.play('giggle'),
  dive: () => sound.play('dive'),
  bossGone: (e) => { view.burst(e.x, 1.4, e.z, '#dff3f4', 50); sound.play('poof'); },
  win: () => finish('win'),
  lose: () => finish('lose'),
};

function clearText() {
  clearTimeout(messageTimer);
  $('message').textContent = '';
  view.clear();
}

function finish(result) {
  releaseControls();
  clearText();
  sound.music('music_menu');
  sound.play(result);
  refreshScreen();
  send({ type: 'end', won: state.won, coins: state.coins });
}

function showEnd() {
  const open = state.mode === 'end', name = state.won ? 'win' : 'lose';
  $('cover').hidden = !open;
  if (!open) return;
  $('coverTitle').textContent = text(`${name}Title`);
  $('coverText').textContent = text(`${name}Text`, { n: state.coins });
  $('again').focus({ preventScroll: true });
}

function start() {
  state = createState('play');
  clearText();
  sound.play('kentongan');
  sound.music('music_patrol');
  refreshScreen();
}

function menu() {
  state = createState();
  clearText();
  releaseControls();
  sound.music('music_menu');
  refreshScreen();
}

function refreshScreen() {
  stage.dataset.mode = state.mode;
  showEnd();
}

function setup({ strings: next, sound: on }) {
  strings = next;
  document.documentElement.lang = next.locale;
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = text(el.dataset.text);
  for (const el of document.querySelectorAll('[data-label]')) el.setAttribute('aria-label', text(el.dataset.label));
  sound.enable(on);
  showEnd();
}

// ---------- controls
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
const act = { sweep: () => sweep(state), spirit: () => spiritSweep(state), dodge: () => dodge(state) };
const ACTION_KEYS = { KeyJ: act.sweep, KeyK: act.spirit, KeyL: act.dodge };
const stickEl = $('stick'), knob = stickEl.firstElementChild;

function releaseControls() {
  held.clear();
  stick.x = stick.z = 0;
  knob.style.transform = '';
}
addEventListener('keydown', (e) => {
  if (state.mode !== 'play' || e.ctrlKey || e.metaKey) return;
  if (KEYS[e.code]) { held.add(KEYS[e.code]); e.preventDefault(); } else if (!e.repeat) ACTION_KEYS[e.code]?.();
});
addEventListener('keyup', (e) => held.delete(KEYS[e.code]));
addEventListener('blur', releaseControls);
addEventListener('pointerdown', sound.retry);
for (const name of Object.keys(act)) {
  $(name).addEventListener('pointerdown', (e) => { e.preventDefault(); act[name](); });
  $(name).addEventListener('click', (e) => { if (!e.detail) act[name](); });
}
function moveStick(e) {
  const r = stickEl.getBoundingClientRect(), reach = r.width * 0.37;
  const x = (e.clientX - r.left - r.width / 2) / reach, z = (e.clientY - r.top - r.height / 2) / reach, len = Math.max(1, Math.hypot(x, z));
  stick.x = x / len;
  stick.z = z / len;
  knob.style.transform = `translate(${stick.x * 30}%, ${stick.z * 30}%) translate(${stick.x * 20}px, ${stick.z * 20}px)`;
}
const dropStick = () => { stick.x = stick.z = 0; knob.style.transform = ''; };
stickEl.addEventListener('pointerdown', (e) => { stickEl.setPointerCapture(e.pointerId); moveStick(e); });
stickEl.addEventListener('pointermove', (e) => { if (stickEl.hasPointerCapture(e.pointerId)) moveStick(e); });
stickEl.addEventListener('pointerup', dropStick);
stickEl.addEventListener('pointercancel', dropStick);
$('again').addEventListener('click', start);
for (const id of ['home', 'leave']) $(id).addEventListener('click', () => { sound.play('tap'); menu(); send({ type: 'home' }); });

// ---------- loop
function goal() {
  if (state.mode !== 'play') return '';
  if (state.boss || state.bossDelay) return text('goalBoss');
  const n = shakenCount(state);
  return n < PROPS.length ? text('goalProps', { n, m: PROPS.length }) : text('goalPocong');
}
function drawHud() {
  $('hpValue').textContent = Math.round(state.hp);
  $('spiritValue').textContent = Math.floor(state.spirit);
  $('hpBar').style.width = `${state.hp}%`;
  $('spiritBar').style.width = `${state.spirit}%`;
  $('goal').textContent = goal();
  $('boss').hidden = !state.boss;
  if (state.boss) $('bossBar').style.width = `${Math.max(0, (state.boss.hp / TUNING.bossHealth) * 100)}%`;
  $('sweep').classList.toggle('waiting', state.sweepWait > 0);
  $('spirit').classList.toggle('waiting', state.spiritWait > 0 || state.spirit < TUNING.spiritCost);
  $('dodge').classList.toggle('waiting', state.dashWait > 0);
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const real = (now - last) / 1000, dt = Math.min(MAX_FRAME, real);
  last = now;
  if (paused || document.hidden || real > 1) return;
  step(state, {
    x: stick.x + held.has('right') - held.has('left'),
    z: stick.z + held.has('down') - held.has('up'),
  }, dt);
  for (const e of state.events.splice(0)) REACT[e.type]?.(e);
  view.draw(state, dt, real);
  drawHud();
}

// ---------- bridge
const COMMANDS = { setup, start, menu, pause: ({ on }) => { paused = on; releaseControls(); sound.pause(on); } };
const receive = (command) => COMMANDS[command.type]?.(command);
window.rondaCommand = receive;
addEventListener('message', (e) => {
  if (e.source === window.parent && e.origin === location.origin && typeof e.data?.rondaCommand === 'string') receive(JSON.parse(e.data.rondaCommand));
});
document.addEventListener('visibilitychange', () => sound.pause(document.hidden || paused));

menu();
requestAnimationFrame(frame);
window.rondaDebug = { view, get state() { return state; } };
// Titles appear late in the game, so their font is loaded up front.
Promise.all(['400 20px "Bowlby One"', '400 20px Figtree', '800 20px Figtree'].map((f) => document.fonts.load(f)))
  .catch(report)
  .then(() => send({ type: 'ready' }));
