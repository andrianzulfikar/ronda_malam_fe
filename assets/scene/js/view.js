// Draws the patrol state. Reads rules.js state, never changes it.
import * as THREE from 'three';
import { buildFurniture, buildGuard, buildKuntilanak, buildPocong, buildRoom } from './models.js';
import { PROPS, TUNING } from './rules.js';

const BIT_COUNT = 60;
const LAMP_LEVEL = 5;
const SLOW_FPS = 28;
// Tried in order while the phone stays below SLOW_FPS.
const QUALITY = [
  { ratio: 1.75, shadows: true },
  { ratio: 1.2, shadows: true },
  { ratio: 1, shadows: false },
  { ratio: 0.75, shadows: false },
];
// Floor kept clear in front of the guard, so the broom stays above the controls too.
const CLEAR_FLOOR = 0.9;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const decal = (geometry, color) => {
  const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
};

export function createView(stage, controls, onFps) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  stage.prepend(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  scene.background = new THREE.Color('#05100f');

  const lamp = buildRoom(scene), guard = buildGuard(), boss = buildKuntilanak();
  const furniture = PROPS.map((p) => {
    const g = buildFurniture(p.kind);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = p.turn;
    return { g, shaking: 0 };
  });
  const aim = decal(new THREE.RingGeometry(0.75, 0.95, 36), '#ff5a4d');
  const wave = decal(new THREE.RingGeometry(0.86, 1, 48), '#ffe08a');
  const swipe = decal(new THREE.RingGeometry(0.9, 1.9, 28, 1, -1.05, 2.1), '#fff0c0');
  scene.add(guard.root, boss.root, aim, wave, swipe, ...furniture.map((f) => f.g));

  const bits = Array.from({ length: BIT_COUNT }, () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshBasicMaterial());
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, life: 0, v: new THREE.Vector3() };
  });
  const pocong = buildPocong(), foes = new Map(), pops = [], point = new THREE.Vector3();
  let time = 0, quake = 0, quality = 0, frames = 0, windowTime = 0, slowWindows = 0;

  function applyQuality() {
    const q = QUALITY[quality];
    renderer.setPixelRatio(Math.min(devicePixelRatio, q.ratio));
    if (renderer.shadowMap.enabled !== q.shadows) {
      renderer.shadowMap.enabled = q.shadows;
      lamp.castShadow = q.shadows;
      scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
    }
    resize();
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect > 1.3 ? 38 : 52;
    camera.updateProjectionMatrix();
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(stage);
  applyQuality();

  function measure(dt) {
    frames++;
    windowTime += dt;
    if (windowTime < 2) return;
    const fps = frames / windowTime;
    frames = windowTime = 0;
    slowWindows = fps < SLOW_FPS ? slowWindows + 1 : 0;
    if (slowWindows >= 2 && quality < QUALITY.length - 1) { quality++; slowWindows = 0; applyQuality(); }
    onFps({ fps: Math.round(fps), quality });
  }

  function toScreen(x, y, z) {
    point.set(x, y, z).project(camera);
    return { x: ((point.x + 1) / 2) * stage.clientWidth, y: ((1 - point.y) / 2) * stage.clientHeight };
  }

  // Slides the picture up just enough to keep the guard above the stick and buttons.
  function clearControls(s) {
    camera.clearViewOffset();
    if (s.mode !== 'play') return;
    camera.updateMatrixWorld();
    const w = stage.clientWidth, h = stage.clientHeight;
    const hidden = toScreen(s.x, 0, s.z + CLEAR_FLOOR).y - Math.min(...controls.map((el) => el.offsetTop));
    if (hidden > 0) camera.setViewOffset(w, h, 0, hidden, w, h);
  }

  function placePops(dt) {
    const w = stage.clientWidth;
    for (let i = pops.length; i--;) {
      const p = pops[i];
      p.life -= dt;
      p.y += dt * 0.9;
      if (p.life <= 0) { p.el.remove(); pops.splice(i, 1); continue; }
      const at = toScreen(p.x, p.y, p.z);
      p.el.style.left = `${Math.max(40, Math.min(w - 40, at.x))}px`;
      p.el.style.top = `${Math.max(20, at.y)}px`;
      p.el.style.opacity = Math.min(1, p.life * 2);
    }
  }

  function drawGuard(s) {
    const swing = s.walk ? Math.sin(s.walk) : 0, cut = s.sweeping / TUNING.sweepTime, { root, torso, legs, broomArm } = guard;
    root.position.set(s.x, 0, s.z);
    root.rotation.y = s.facing;
    root.visible = !(s.safe > 0 && s.mode === 'play' && Math.floor(time * 10) % 2);
    legs[0].rotation.x = swing * 0.75;
    legs[1].rotation.x = -swing * 0.75;
    torso.position.y = s.walk ? Math.abs(swing) * 0.06 : Math.sin(time * 2.4) * 0.015;
    torso.rotation.set(s.dashing > 0 ? 0.45 : s.walk ? 0.08 : 0, cut ? 0.7 - 1.4 * (1 - cut) : 0, swing * 0.04);
    broomArm.rotation.x = cut ? -1.35 : -0.35 - swing * 0.3;
    broomArm.rotation.z = cut ? 1.3 - 2.5 * (1 - cut) : 0.12;
    swipe.position.set(s.x, 0.7, s.z);
    swipe.rotation.z = s.facing - Math.PI / 2;
    swipe.material.opacity = s.sweeping * 1.3;
    wave.position.set(s.x, 0.08, s.z);
    wave.scale.setScalar(0.3 + (1 - s.wave / 0.5) * 3.8);
    wave.material.opacity = s.wave * 1.8;
  }

  function drawGhosts(s) {
    for (const [foe, model] of foes) if (!s.foes.includes(foe)) { scene.remove(model); foes.delete(foe); }
    for (const f of s.foes) {
      if (!foes.has(f)) { const model = pocong.clone(); scene.add(model); foes.set(f, model); }
      const model = foes.get(f);
      model.position.set(f.x, Math.sin((f.hop / 0.5) * Math.PI) * 0.75, f.z);
      model.rotation.y = Math.atan2(s.x - f.x, s.z - f.z);
    }
    const b = s.boss;
    boss.root.visible = !!b;
    aim.material.opacity = b && s.mode === 'play' && b.move !== 'idle' && b.grounded <= 0 ? 0.85 : 0;
    if (!b) return;
    const down = b.grounded > 0;
    boss.root.position.set(b.x, b.y + (down ? 0 : Math.sin(time * 2.5) * 0.14), b.z);
    boss.root.rotation.set(down ? 0.3 + Math.sin(time * 9) * 0.06 : b.move === 'dive' ? 0.7 : 0.06, b.facing, 0);
    boss.arms.forEach((a, i) => { a.rotation.x = b.move === 'idle' ? -0.7 + Math.sin(time * 2 + i) * 0.15 : -1.6; });
    aim.position.set(b.targetX, 0.05, b.targetZ);
  }

  return {
    /** `real` is the uncapped frame time, so slow phones are measured honestly. */
    draw(s, dt, real) {
      time += dt;
      measure(real);
      drawGuard(s);
      drawGhosts(s);
      for (const f of furniture) if (f.shaking > 0) {
        f.shaking = Math.max(0, f.shaking - dt);
        f.g.rotation.z = calm ? 0 : Math.sin(f.shaking * 42) * f.shaking * 0.16;
      }
      for (const b of bits) if (b.life > 0) {
        b.life -= dt;
        b.v.y -= 9 * dt;
        b.mesh.position.addScaledVector(b.v, dt);
        b.mesh.position.y = Math.max(0.05, b.mesh.position.y);
        b.mesh.scale.setScalar(Math.max(0.01, b.life * 1.5));
        b.mesh.visible = b.life > 0;
      }
      if (!calm) lamp.intensity = LAMP_LEVEL + (s.boss ? Math.sin(time * 3.1) * 0.6 : 0);
      quake = Math.max(0, quake - dt);
      const jitter = calm ? 0 : quake * 0.35, follow = camera.aspect > 1.3 ? 0.28 : 0.85;
      camera.position.set(s.x * follow + (Math.random() - 0.5) * jitter, 8.6 + (Math.random() - 0.5) * jitter, 11.2 + s.z * 0.18);
      camera.lookAt(s.x * follow * 0.95, 0.9, -0.6 + s.z * 0.14);
      clearControls(s);
      renderer.render(scene, camera);
      placePops(dt);
    },
    toScreen,
    shakeProp(i) { furniture[i].shaking = 0.6; },
    quake(amount) { quake = Math.max(quake, amount); },
    burst(x, y, z, color, count) {
      for (const b of bits) {
        if (!count) break;
        if (b.life > 0) continue;
        count--;
        b.life = 0.7;
        b.mesh.material.color.set(color);
        b.mesh.position.set(x, y, z);
        b.v.set(Math.random() * 5 - 2.5, 2 + Math.random() * 3, Math.random() * 5 - 2.5);
      }
    },
    pop(x, y, z, text) {
      const el = document.createElement('div');
      el.className = 'pop';
      el.textContent = text;
      stage.append(el);
      pops.push({ el, x, y, z, life: 1 });
    },
    clear() {
      for (const p of pops.splice(0)) p.el.remove();
      for (const f of furniture) { f.shaking = 0; f.g.rotation.z = 0; }
    },
  };
}
