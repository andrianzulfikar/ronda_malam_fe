// Run: node --test tools/scene_test/rules.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { PROPS, ROOM, TUNING, createState, dodge, shakenCount, spiritSweep, step, sweep } from '../../assets/scene/js/rules.js';
import { play } from './bot.mjs';

const STILL = { x: 0, z: 0 };
const run = (s, seconds, input = STILL) => { for (let t = 0; t < seconds; t += 1 / 60) step(s, input, 1 / 60); return s; };
const withBoss = () => {
  const s = createState('play');
  s.shaken.fill(true);
  return run(s, 1.8);
};

test('a whole patrol can be won', () => {
  const s = play(createState('play'));
  assert.equal(s.won, true);
  assert.equal(shakenCount(s), PROPS.length);
  assert.ok(s.coins >= TUNING.bossCoins);
});

test('the boss waits until every prop is shaken and every pocong is gone', () => {
  const s = createState('play');
  s.shaken.fill(true);
  s.shaken[0] = false;
  assert.equal(run(s, 5).boss, null);
  assert.ok(withBoss().boss);
});

test('sweeping barely hurts a floating kuntilanak, and much more once grounded', () => {
  const s = withBoss(), b = s.boss;
  const swing = () => { Object.assign(s, { x: b.x - 1.5, z: b.z, facing: Math.PI / 2, sweepWait: 0 }); const before = b.hp; sweep(s); return before - b.hp; };
  assert.equal(swing(), 3);
  s.spirit = 100;
  spiritSweep(s);
  assert.ok(b.grounded > 0);
  assert.equal(swing(), 16);
});

test('the last hit wins, even when the kuntilanak is diving at a weak player', () => {
  const s = withBoss();
  Object.assign(s, { x: 0, z: 0, facing: Math.PI / 2, hp: TUNING.bossDamage, safe: 0, sweepWait: 0 });
  Object.assign(s.boss, { x: 0.5, z: 0, hp: 3, move: 'dive', wait: 0.3 });
  sweep(s);
  step(s, STILL, 1 / 60);
  assert.equal(s.won, true);
  assert.equal(s.sweeping, 0);
});

test('a sweep does not hurt the pocong it releases', () => {
  const s = createState('play'), clock = PROPS.find((p) => p.loot === 'pocong');
  Object.assign(s, { x: clock.x - 1.3, z: clock.z + 1.6, facing: Math.PI * 0.75 });
  sweep(s);
  assert.equal(s.foes.length, 1);
  assert.equal(s.foes[0].hp, TUNING.pocongHealth);
});

test('Spirit Sweep without enough spirit does nothing', () => {
  const s = createState('play');
  s.spirit = TUNING.spiritCost - 1;
  spiritSweep(s);
  assert.equal(s.spirit, TUNING.spiritCost - 1);
  assert.equal(s.events.at(-1).type, 'lowSpirit');
});

test('dodging avoids damage and one hit cannot chain', () => {
  const foe = { hp: 36, wait: 9, hop: 0, vx: 0, vz: 0, pushX: 0, pushZ: 0 };
  const s = createState('play');
  s.foes = [{ ...foe, x: s.x, z: s.z }];
  dodge(s);
  step(s, STILL, 1 / 60);
  assert.equal(s.hp, 100);
  const t = createState('play');
  t.foes = [{ ...foe, x: t.x, z: t.z }];
  run(t, 0.5);
  assert.equal(t.hp, 100 - TUNING.pocongDamage);
});

test('a child who stands still loses eventually, not within the first 20 seconds of the boss', () => {
  const s = withBoss();
  assert.equal(run(s, 20).mode, 'play');
  assert.equal(run(s, 120).won, false);
  assert.equal(s.mode, 'end');
});

test('the player stays inside the room and out of furniture', () => {
  for (const input of [{ x: 1, z: -1 }, { x: -1, z: 1 }, { x: -1, z: -1 }]) {
    const s = run(createState('play'), 6, input);
    assert.ok(Math.abs(s.x) <= ROOM.halfWidth && Math.abs(s.z) <= ROOM.halfDepth);
  }
});
