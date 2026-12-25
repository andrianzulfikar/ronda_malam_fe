// Patrol rules only: no rendering, DOM or audio, so Node can test them.
// The renderer reads the state and drains `state.events` once per frame.

export const ROOM = { halfWidth: 8, halfDepth: 4.6 };

export const TUNING = {
  maxStat: 100,
  startSpirit: 50,
  spiritPerSecond: 2.2,
  walkSpeed: 4.6,
  dashSpeed: 12,
  dashTime: 0.24,
  dashCooldown: 0.9,
  sweepTime: 0.3,
  sweepCooldown: 0.42,
  sweepDamage: 14,
  spiritCost: 25,
  spiritCooldown: 2.5,
  spiritDamage: 22,
  groundedTime: 3.6,
  safeTimeAfterHit: 1.2,
  // Gentle on purpose: the players are young children.
  pocongDamage: 5,
  bossDamage: 10,
  pocongHealth: 36,
  bossHealth: 180,
  bossCoins: 10,
};

export const PROPS = [
  { kind: 'cabinet', x: -2, z: -4.4, turn: 0, radius: 1, loot: 'coin' },
  { kind: 'clock', x: 7.6, z: -4.5, turn: 0, radius: 0.65, loot: 'pocong' },
  { kind: 'plant', x: -7.6, z: -3.9, turn: 0, radius: 0.65, loot: 'energy' },
  { kind: 'chest', x: 2.6, z: -4.2, turn: 0.15, radius: 0.65, loot: 'coin' },
  { kind: 'vase', x: -7.5, z: 1.7, turn: 0, radius: 0.65, loot: 'pocong' },
  { kind: 'chair', x: -6, z: -0.2, turn: 0.9, radius: 0.65, loot: 'heal' },
  { kind: 'chair', x: 6.2, z: 1.1, turn: -1.1, radius: 0.65, loot: 'pocong' },
  { kind: 'crate', x: 7.5, z: -1.6, turn: 0.3, radius: 0.65, loot: 'energy' },
];

const LOOT_AMOUNT = 15;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const clampX = (x) => clamp(x, -ROOM.halfWidth, ROOM.halfWidth);
const clampZ = (z) => clamp(z, -ROOM.halfDepth, ROOM.halfDepth);
const addStat = (s, key, n) => { s[key] = clamp(s[key] + n, 0, TUNING.maxStat); };

export function createState(mode = 'menu') {
  return {
    mode, won: false, hp: TUNING.maxStat, spirit: TUNING.startSpirit, coins: 0,
    x: 0, z: 2.6, facing: Math.PI, walk: 0,
    sweeping: 0, sweepWait: 0, spiritWait: 0, dashWait: 0, dashing: 0, safe: 0, wave: 0,
    shaken: PROPS.map(() => false), foes: [], boss: null, bossDelay: 0, events: [],
  };
}

export const shakenCount = (s) => s.shaken.filter(Boolean).length;

const emit = (s, type, data = {}) => s.events.push({ type, ...data });

function inFront(s, x, z, reach) {
  const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz);
  return d < reach && (d < 0.7 || (dx * Math.sin(s.facing) + dz * Math.cos(s.facing)) / d > 0.25);
}

function finish(s, won) {
  s.mode = 'end';
  s.won = won;
  s.sweeping = s.wave = 0;
  emit(s, won ? 'win' : 'lose');
}

function hurt(s, amount) {
  if (s.safe > 0 || s.dashing > 0 || s.mode !== 'play') return;
  addStat(s, 'hp', -amount);
  s.safe = TUNING.safeTimeAfterHit;
  emit(s, 'hurt', { x: s.x, z: s.z, amount });
  if (s.hp === 0) finish(s, false);
}

function hitFoe(s, foe, amount) {
  const dx = foe.x - s.x, dz = foe.z - s.z, d = Math.hypot(dx, dz) || 1;
  foe.hp -= amount;
  foe.pushX = (dx / d) * 7;
  foe.pushZ = (dz / d) * 7;
  addStat(s, 'spirit', 5);
  emit(s, 'hit', { x: foe.x, z: foe.z, amount });
}

function openProp(s, i) {
  const p = PROPS[i];
  s.shaken[i] = true;
  if (p.loot === 'coin') s.coins++;
  if (p.loot === 'heal') addStat(s, 'hp', LOOT_AMOUNT);
  if (p.loot === 'energy') addStat(s, 'spirit', LOOT_AMOUNT);
  if (p.loot === 'pocong') {
    s.foes.push({
      x: p.x + (p.x > 0 ? -1.3 : 1.3), z: p.z + (p.z > 0 ? -0.9 : 1.1),
      hp: TUNING.pocongHealth, wait: 0.9, hop: 0, vx: 0, vz: 0, pushX: 0, pushZ: 0,
    });
  }
  emit(s, 'shake', { prop: i, loot: p.loot, x: p.x, z: p.z });
}

export function sweep(s) {
  if (s.mode !== 'play' || s.sweepWait > 0) return;
  s.sweepWait = TUNING.sweepCooldown;
  s.sweeping = TUNING.sweepTime;
  emit(s, 'sweep');
  const foes = [...s.foes]; // Without the ones this sweep is about to release.
  PROPS.forEach((p, i) => { if (!s.shaken[i] && inFront(s, p.x, p.z, 1.7 + p.radius)) openProp(s, i); });
  for (const f of foes) if (inFront(s, f.x, f.z, 2.3)) hitFoe(s, f, TUNING.sweepDamage);
  const b = s.boss;
  if (b && inFront(s, b.x, b.z, 2.5)) {
    const grounded = b.grounded > 0, amount = grounded ? 16 : 3;
    b.hp -= amount;
    addStat(s, 'spirit', grounded ? 3 : 6);
    emit(s, grounded ? 'hit' : 'floating', { x: b.x, z: b.z, amount });
  }
}

export function spiritSweep(s) {
  if (s.mode !== 'play' || s.spiritWait > 0) return;
  if (s.spirit < TUNING.spiritCost) { emit(s, 'lowSpirit'); return; }
  s.spirit -= TUNING.spiritCost;
  s.spiritWait = TUNING.spiritCooldown;
  s.wave = 0.5;
  emit(s, 'spirit', { x: s.x, z: s.z });
  for (const f of s.foes) if (Math.hypot(f.x - s.x, f.z - s.z) < 3.9) hitFoe(s, f, TUNING.spiritDamage);
  const b = s.boss;
  if (b && b.grounded <= 0 && Math.hypot(b.x - s.x, b.z - s.z) < 4.2) {
    Object.assign(b, { grounded: TUNING.groundedTime, move: 'idle', wait: 1 });
    b.hp -= 8;
    emit(s, 'grounded', { x: b.x, z: b.z });
  }
}

export function dodge(s) {
  if (s.mode !== 'play' || s.dashWait > 0) return;
  s.dashWait = TUNING.dashCooldown;
  s.dashing = TUNING.dashTime;
  emit(s, 'dodge');
}

function movePlayer(s, input, dt) {
  let { x: mx, z: mz } = input, len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; len = 1; }
  if (s.dashing > 0) {
    const [fx, fz] = len > 0.15 ? [mx / len, mz / len] : [Math.sin(s.facing), Math.cos(s.facing)];
    s.x += fx * TUNING.dashSpeed * dt;
    s.z += fz * TUNING.dashSpeed * dt;
  } else if (len > 0.12) {
    s.x += mx * TUNING.walkSpeed * dt;
    s.z += mz * TUNING.walkSpeed * dt;
    const turn = Math.atan2(mx, mz) - s.facing;
    s.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 14);
  }
  s.walk = len > 0.12 ? s.walk + dt * 11 : 0;
  for (const p of PROPS) {
    const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz) || 0.01, r = p.radius + 0.36;
    if (d < r) { s.x = p.x + (dx / d) * r; s.z = p.z + (dz / d) * r; }
  }
  s.x = clampX(s.x);
  s.z = clampZ(s.z);
}

function moveFoes(s, dt) {
  for (const f of s.foes) {
    const dx = s.x - f.x, dz = s.z - f.z, d = Math.hypot(dx, dz) || 0.01;
    f.wait -= dt;
    if (f.wait <= 0) {
      Object.assign(f, { wait: 1.1, hop: 0.5, vx: (dx / d) * 3.2, vz: (dz / d) * 3.2 });
      emit(s, 'hop');
    }
    if (f.hop > 0) { f.hop = Math.max(0, f.hop - dt); f.x += f.vx * dt; f.z += f.vz * dt; }
    const drag = Math.exp(-7 * dt);
    f.x = clampX(f.x + f.pushX * dt);
    f.z = clampZ(f.z + f.pushZ * dt);
    f.pushX *= drag;
    f.pushZ *= drag;
    if (f.hp <= 0) { s.coins++; emit(s, 'poof', { x: f.x, z: f.z }); } else if (d < 0.8) hurt(s, TUNING.pocongDamage);
  }
  s.foes = s.foes.filter((f) => f.hp > 0);
}

function moveBoss(s, dt) {
  if (!s.boss) {
    if (s.foes.length || s.shaken.includes(false)) return;
    if (s.bossDelay === 0) emit(s, 'bossComing');
    s.bossDelay += dt;
    if (s.bossDelay > 1.6) {
      s.boss = { x: 4.6, z: -2.6, y: 4, hp: TUNING.bossHealth, grounded: 0, move: 'idle', wait: 2, facing: 0, targetX: 0, targetZ: 0, vx: 0, vz: 0 };
    }
    return;
  }
  const b = s.boss, dx = s.x - b.x, dz = s.z - b.z, d = Math.hypot(dx, dz) || 0.01;
  // Checked first, so a beaten boss cannot land one more hit.
  if (b.hp <= 0) {
    s.coins += TUNING.bossCoins;
    s.boss = null;
    emit(s, 'bossGone', { x: b.x, z: b.z });
    finish(s, true);
    return;
  }
  b.facing = Math.atan2(dx, dz);
  if (b.grounded > 0) {
    b.grounded -= dt;
    b.y += (0 - b.y) * Math.min(1, dt * 10);
  } else {
    b.y += ((b.move === 'dive' ? 0.15 : 1.25) - b.y) * Math.min(1, dt * 5);
    b.wait -= dt;
    if (b.move === 'idle') {
      if (d > 3) { b.x += (dx / d) * 1.9 * dt; b.z += (dz / d) * 1.9 * dt; }
      if (b.wait <= 0 && d < 6) {
        Object.assign(b, { move: 'aim', wait: 0.95, targetX: s.x, targetZ: s.z });
        emit(s, 'aim');
      }
    } else if (b.move === 'aim') {
      if (b.wait <= 0) {
        Object.assign(b, { move: 'dive', wait: 0.42, vx: (b.targetX - b.x) / 0.42, vz: (b.targetZ - b.z) / 0.42 });
        emit(s, 'dive');
      }
    } else {
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      if (Math.hypot(s.x - b.x, s.z - b.z) < 1.05) hurt(s, TUNING.bossDamage);
      if (b.wait <= 0) Object.assign(b, { move: 'idle', wait: 1.8 });
    }
  }
  b.x = clampX(b.x);
  b.z = clampZ(b.z);
}

/** Advances the patrol. `input` is {x, z}, each from -1 to 1. */
export function step(s, input, dt) {
  if (s.mode !== 'play') return;
  for (const k of ['sweeping', 'sweepWait', 'spiritWait', 'dashWait', 'dashing', 'safe', 'wave']) s[k] = Math.max(0, s[k] - dt);
  addStat(s, 'spirit', TUNING.spiritPerSecond * dt);
  movePlayer(s, input, dt);
  moveFoes(s, dt);
  if (s.mode === 'play') moveBoss(s, dt);
}
