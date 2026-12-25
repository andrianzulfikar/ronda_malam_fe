// Plays with the same actions a child has: walk, sweep, Spirit Sweep, dodge.
import { PROPS, dodge, spiritSweep, step, sweep } from '../../assets/scene/js/rules.js';

const FRAME = 1 / 60;

export function play(s, until = () => false, maxFrames = 60 * 180) {
  let detour = 0, px = NaN, pz = NaN;
  for (let n = 0; n < maxFrames && s.mode === 'play' && !until(s); n++) {
    const props = PROPS.filter((_, i) => !s.shaken[i]).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z));
    const boss = s.boss, target = boss ?? s.foes[0] ?? props[0], input = { x: 0, z: 0 };
    if (target) {
      const dx = target.x - s.x, dz = target.z - s.z, d = Math.hypot(dx, dz);
      if (d > 1.4) { input.x = dx / d; input.z = dz / d; } else s.facing = Math.atan2(dx, dz);
      if (d > 1.4 && detour <= 0 && Math.hypot(s.x - px, s.z - pz) < 0.01) detour = 45;
      if (detour-- > 0) { input.x = s.x < 0 ? 1 : -1; input.z = s.z < 0 ? 1 : -1; }
      if (boss?.move === 'dive' && Math.hypot(boss.targetX - s.x, boss.targetZ - s.z) < 1.6) dodge(s);
      if (d < 2.4) { if (boss && boss.grounded <= 0 && s.spirit >= 25) spiritSweep(s); sweep(s); }
    }
    px = s.x; pz = s.z;
    step(s, input, FRAME);
  }
  return s;
}
