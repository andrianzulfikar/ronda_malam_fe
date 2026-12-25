// Placeholder shapes built in code. Phase 1 replaces these with Blender GLB files.
import * as THREE from 'three';

const materials = new Map();
const flat = (color) => {
  if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.75 }));
  return materials.get(color);
};
const lit = (color) => new THREE.MeshBasicMaterial({ color });
const ghostly = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: 0.22, side: THREE.DoubleSide });

export function add(parent, geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geometry, typeof material === 'string' ? flat(material) : material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (top, bottom, h, sides = 16) => new THREE.CylinderGeometry(top, bottom, h, sides);
const ball = (r, ...rest) => new THREE.SphereGeometry(r, 18, 12, ...rest);
const lathe = (points) => new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(...p)), 24);

function painted(w, h, draw, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.8 });
}

function drawTile(g, w) {
  g.fillStyle = '#c4b594'; g.fillRect(0, 0, w, w);
  g.strokeStyle = '#8c8069'; g.lineWidth = 3; g.strokeRect(0, 0, w, w);
  g.fillStyle = '#24494a';
  for (const [x, y] of [[0, 0], [w, 0], [0, w], [w, w]]) {
    g.beginPath(); g.moveTo(x - 46, y); g.lineTo(x, y - 46); g.lineTo(x + 46, y); g.lineTo(x, y + 46); g.fill();
  }
  g.strokeStyle = '#a9552f'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 46, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) {
    g.save(); g.translate(128, 128); g.rotate((i * Math.PI) / 4);
    g.beginPath(); g.ellipse(0, -24, 7, 17, 0, 0, 7); g.fill(); g.restore();
  }
}

function drawRug(g, w, h) {
  g.fillStyle = '#711c25'; g.fillRect(0, 0, w, h);
  for (const [c, o, l] of [['#d9b877', 16, 10], ['#1f3a44', 38, 26], ['#d9b877', 76, 5]]) {
    g.strokeStyle = c; g.lineWidth = l; g.strokeRect(o, o, w - 2 * o, h - 2 * o);
  }
  g.fillStyle = '#d9b877';
  for (let x = 60; x < w - 40; x += 36) for (const y of [56, h - 56]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
  g.translate(w / 2, h / 2);
  for (const [r, c] of [[230, '#1f3a44'], [195, '#a3353a'], [140, '#d9b877'], [118, '#711c25'], [62, '#1f3a44'], [34, '#d9b877']]) {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2, q = r * (1 + 0.1 * Math.cos(a * 12));
      g.lineTo(Math.cos(a) * q * 1.35, Math.sin(a) * q * 0.85);
    }
    g.fill();
  }
}

function drawWall(g, w, h) {
  g.fillStyle = '#8d8569'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#a69c7a';
  for (let y = 0; y < 340; y += 64) for (let x = 0; x < w; x += 64) {
    const o = ((y / 64) % 2) * 32;
    g.beginPath(); g.ellipse(x + o + 16, y + 26, 7, 17, 0.5, 0, 7); g.ellipse(x + o + 30, y + 26, 7, 17, -0.5, 0, 7); g.fill();
  }
  g.fillStyle = '#174642'; g.fillRect(0, 340, w, h);
  g.fillStyle = '#0f322f'; g.fillRect(0, 332, w, 14);
  g.strokeStyle = '#0f322f'; g.lineWidth = 6; g.strokeRect(22, 370, w - 44, 112);
}

function portrait(room, x, y, skin) {
  const g = new THREE.Group();
  g.position.set(x, y, -5.12);
  add(g, box(1, 1.35, 0.09), '#b08a45');
  add(g, box(0.82, 1.16, 0.12), '#1c2523');
  add(g, ball(0.17), skin, 0, 0.17, 0.03).scale.z = 0.3;
  add(g, ball(0.32, 0, 6.3, 0, 1.57), skin, 0, -0.4, 0.03).scale.z = 0.2;
  room.add(g);
}

/** Adds the bedroom and its lights to `scene`; returns the lamp so it can flicker. */
export function buildRoom(scene) {
  const room = new THREE.Group();
  scene.add(room);
  // Floor and side walls run on past the walking area, to fill the screen behind the controls.
  add(room, new THREE.PlaneGeometry(18, 22), painted(256, 256, drawTile, 12, 14), 0, 0, 5.5, -Math.PI / 2);
  add(room, new THREE.PlaneGeometry(9, 5), painted(1024, 640, drawRug), 0, 0.015, 0.7, -Math.PI / 2);
  add(room, box(18, 4.6, 0.2), painted(256, 512, drawWall, 8, 1), 0, 2.3, -5.3);
  const side = painted(256, 512, drawWall, 10, 1);
  add(room, box(0.2, 4.6, 22), side, -9, 2.3, 5.5);
  add(room, box(0.2, 4.6, 22), side, 9, 2.3, 5.5);
  add(room, box(18, 0.18, 0.12), '#3b2115', 0, 0.1, -5.15);
  add(room, box(18, 0.14, 0.16), '#c9a35a', 0, 4.3, -5.15);

  add(room, box(2.1, 2.3, 0.1), '#3b2115', 4.7, 2.75, -5.16);
  add(room, box(1.8, 2, 0.12), lit('#4f8dba'), 4.7, 2.75, -5.14);
  for (const x of [-0.45, 0, 0.45]) add(room, box(0.05, 2, 0.14), '#3b2115', 4.7 + x, 2.75, -5.12);
  add(room, box(1.8, 0.06, 0.14), '#3b2115', 4.7, 2.75, -5.12);
  for (const x of [-1.2, 1.2]) add(room, box(0.5, 2.7, 0.16), '#7d2730', 4.7 + x, 2.7, -5.05);

  portrait(room, -6.9, 3, '#c7b48c');
  portrait(room, -5.6, 3, '#bba27b');
  portrait(room, 1.5, 3.15, '#c7b48c');
  portrait(room, 7.4, 3, '#bba27b');

  add(room, box(0.12, 3, 1.7), '#4a2a19', -8.88, 1.5, -1);
  for (const y of [2.1, 0.8]) add(room, box(0.14, 1, 1.1), '#5d3722', -8.84, y, -1);
  add(room, ball(0.09), '#d5ad57', -8.76, 1.45, -0.35);

  const bulb = lit('#ffe3a1');
  add(room, cyl(0.02, 0.02, 1.4), '#111111', 0, 4.7, -1.2);
  add(room, cyl(0.18, 1, 0.45, 28), '#1b6b66', 0, 3.95, -1.2).castShadow = false;
  add(room, ball(0.17), bulb, 0, 3.72, -1.2).castShadow = false;

  scene.add(new THREE.HemisphereLight('#7fa3b8', '#3a2416', 1.25));
  const lamp = new THREE.SpotLight('#ffb866', 5, 0, 1.05, 0.7, 0);
  lamp.position.set(0, 5.6, -0.8);
  lamp.target.position.set(0, 0, 0.6);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.bias = -0.0006;
  const moon = new THREE.SpotLight('#7fb6ff', 4, 0, 0.42, 0.8, 0);
  moon.position.set(6, 6, -4.6);
  moon.target.position.set(4.4, 0, 1.6);
  scene.add(lamp, lamp.target, moon, moon.target);
  for (const x of [-3.8, 3]) {
    add(room, box(0.12, 0.3, 0.12), '#b08a45', x, 2.6, -5.08);
    add(room, ball(0.14), bulb, x, 2.85, -5);
    const sconce = new THREE.PointLight('#ff9e55', 5, 6, 1.6);
    sconce.position.set(x, 2.8, -4.5);
    scene.add(sconce);
  }
  return lamp;
}

const WOOD = '#6b3c22', DARK_WOOD = '#472616', BRASS = '#d5ad57';
const FURNITURE = {
  chair(g) {
    add(g, box(0.9, 0.12, 0.85), WOOD, 0, 0.55);
    add(g, box(0.9, 1, 0.1), WOOD, 0, 1.1, -0.4, -0.12);
    add(g, box(0.7, 0.7, 0.12), '#c9a86a', 0, 1.1, -0.37, -0.12);
    for (const x of [-0.38, 0.38]) for (const z of [-0.35, 0.35]) add(g, box(0.09, 0.55, 0.09), DARK_WOOD, x, 0.27, z);
    for (const x of [-0.45, 0.45]) add(g, box(0.09, 0.08, 0.8), DARK_WOOD, x, 0.88);
  },
  chest(g) {
    add(g, box(1.5, 0.75, 0.95), WOOD, 0, 0.38);
    add(g, cyl(0.475, 0.475, 1.5, 20), WOOD, 0, 0.75, 0, 0, 0, Math.PI / 2);
    for (const x of [-0.5, 0.5]) add(g, box(0.1, 0.82, 1), '#b08a45', x, 0.4);
    add(g, box(0.24, 0.26, 0.06), BRASS, 0, 0.68, 0.5);
  },
  vase(g) {
    const glaze = new THREE.MeshStandardMaterial({ color: '#dfe9e8', roughness: 0.25, side: THREE.DoubleSide });
    add(g, lathe([[0.02, 0], [0.24, 0], [0.27, 0.06], [0.42, 0.42], [0.38, 0.75], [0.18, 1], [0.17, 1.12], [0.27, 1.24]]), glaze);
    for (const y of [0.32, 0.62]) add(g, new THREE.TorusGeometry(0.4, 0.035, 8, 28), '#2c5f9e', 0, y, 0, Math.PI / 2);
  },
  plant(g) {
    add(g, cyl(0.42, 0.3, 0.62), '#a5532f', 0, 0.31);
    add(g, cyl(0.45, 0.45, 0.1), '#8d4425', 0, 0.62);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4;
      add(g, ball(0.5), i % 2 ? '#2f6b3b' : '#3f8248', Math.cos(a) * 0.38, 1.05 + (i % 4) * 0.18, Math.sin(a) * 0.38, 0.5 * Math.sin(a), 0, -0.75 * Math.cos(a)).scale.set(0.2, 1, 0.09);
    }
  },
  cabinet(g) {
    add(g, box(2, 1.5, 0.8), WOOD, 0, 0.85);
    add(g, box(2.15, 0.1, 0.95), DARK_WOOD, 0, 1.64);
    for (const x of [-0.5, 0.5]) { add(g, box(0.85, 1.2, 0.05), '#7f4a2b', x, 0.85, 0.41); add(g, ball(0.06), BRASS, x * 0.3, 0.85, 0.47); }
    add(g, cyl(0.13, 0.17, 0.4), '#3f7f7b', -0.6, 1.88);
    add(g, ball(0.18), '#bd4a3d', 0.5, 1.86);
  },
  clock(g) {
    add(g, box(0.8, 2.5, 0.55), DARK_WOOD, 0, 1.25);
    add(g, box(0.95, 0.14, 0.65), WOOD, 0, 2.52);
    add(g, cyl(0.29, 0.29, 0.05, 28), '#f1e3c0', 0, 2, 0.29, Math.PI / 2);
    add(g, box(0.03, 0.2, 0.03), '#111111', 0, 2.08, 0.33);
    add(g, box(0.14, 0.03, 0.03), '#111111', 0.06, 2, 0.33);
    add(g, box(0.4, 0.95, 0.04), '#1f2f2d', 0, 1, 0.28);
    add(g, cyl(0.13, 0.13, 0.04), BRASS, 0, 0.8, 0.31, Math.PI / 2);
  },
  crate(g) {
    add(g, box(1.05, 0.95, 1.05), '#8a5a35', 0, 0.48);
    for (const y of [0.1, 0.86]) add(g, box(1.12, 0.14, 1.12), WOOD, 0, y);
    add(g, box(0.12, 0.95, 1.12), WOOD, 0, 0.48, 0, 0, 0, 0.6);
  },
};

export function buildFurniture(kind) {
  const g = new THREE.Group();
  FURNITURE[kind](g);
  return g;
}

function limb(parent, x, y, sleeve, skin) {
  const g = new THREE.Group();
  g.position.set(x, y, 0);
  add(g, cyl(0.1, 0.09, 0.4), sleeve, 0, -0.17);
  add(g, ball(0.12), skin, 0, -0.42);
  parent.add(g);
  return g;
}

/** The night guard. Returns the group and the parts that move. */
export function buildGuard() {
  const root = new THREE.Group(), torso = new THREE.Group();
  root.add(torso);
  const legs = [-0.17, 0.17].map((x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.5, 0);
    add(g, cyl(0.14, 0.12, 0.42), '#23302f', 0, -0.2);
    add(g, box(0.24, 0.16, 0.38), '#15100d', 0, -0.42, 0.06);
    root.add(g);
    return g;
  });
  const shirt = '#4d7050', skin = '#c98b5e', ink = '#14100e';
  add(torso, cyl(0.27, 0.38, 0.66), shirt, 0, 0.8);
  add(torso, cyl(0.39, 0.39, 0.1), '#1b1411', 0, 0.54);
  add(torso, box(0.13, 0.12, 0.05), BRASS, 0, 0.54, 0.38);
  const sarong = painted(64, 64, (g) => {
    g.fillStyle = '#8f2730'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#e6d3a3'; g.fillRect(0, 0, 64, 10); g.fillRect(0, 0, 10, 64);
  }, 8, 2);
  add(torso, new THREE.TorusGeometry(0.36, 0.09, 8, 24), sarong, 0, 0.86, 0, 0.15, 0.95).scale.set(1, 1.1, 0.95);
  add(torso, ball(0.42), skin, 0, 1.5).scale.set(1, 0.94, 0.95);
  add(torso, ball(0.45, 0, 6.3, 0, 1.45), '#35543b', 0, 1.56).scale.y = 0.85;
  add(torso, cyl(0.455, 0.455, 0.09, 24), BRASS, 0, 1.6);
  add(torso, box(0.6, 0.05, 0.32), '#26402b', 0, 1.6, 0.48);
  for (const x of [-0.15, 0.15]) { add(torso, ball(0.052), ink, x, 1.46, 0.38); add(torso, box(0.13, 0.03, 0.03), ink, x, 1.55, 0.395); }
  add(torso, ball(0.075), '#b97849', 0, 1.4, 0.42);
  for (const x of [-0.08, 0.08]) add(torso, ball(0.09), '#1d1511', x, 1.31, 0.37).scale.set(1.2, 0.45, 0.6);
  for (const x of [-0.41, 0.41]) add(torso, ball(0.09), skin, x, 1.46);

  const torchArm = limb(torso, -0.37, 1.05, shirt, skin), broomArm = limb(torso, 0.37, 1.05, shirt, skin);
  torchArm.rotation.x = -1.15;
  add(torchArm, cyl(0.07, 0.05, 0.34), '#d9d3c4', 0, -0.5, 0.03);
  add(torchArm, cyl(0.11, 0.07, 0.1), '#c9a35a', 0, -0.7, 0.03);
  const broom = new THREE.Group();
  broom.position.y = -0.42;
  broom.rotation.x = -1.4;
  broomArm.add(broom);
  add(broom, cyl(0.035, 0.035, 0.9), '#a97843', 0, -0.15);
  add(broom, cyl(0.09, 0.09, 0.16), '#a3282f', 0, -0.62);
  for (let i = 0; i < 16; i++) {
    const a = i * 0.9;
    add(broom, cyl(0.012, 0.006, 0.8, 5), i % 2 ? '#d8b36c' : '#b98f4b', Math.cos(a) * 0.09, -1, Math.sin(a) * 0.09, Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2);
  }
  root.scale.setScalar(1.12);
  const torch = new THREE.SpotLight('#fff0c9', 5, 9, 0.42, 0.6, 0.6);
  torch.position.set(-0.35, 1, 0.5);
  torch.target.position.set(-0.1, 0, 4.2);
  root.add(torch, torch.target);
  return { root, torso, legs, broomArm };
}

// Big shiny eyes, pink cheeks and a small smile keep the ghosts friendly.
function friendlyFace(g, y, z, spread, size) {
  for (const x of [-spread, spread]) {
    add(g, ball(size), '#1a1512', x, y, z).scale.set(0.85, 1.15, 0.5);
    add(g, ball(size * 0.35), lit('#ffffff'), x + size * 0.25, y + size * 0.4, z + size * 0.42);
    add(g, ball(size * 0.7), '#ef9a93', x * 1.75, y - size * 1.35, z - size * 0.5).scale.set(1, 0.6, 0.4);
  }
  add(g, new THREE.TorusGeometry(size * 0.75, size * 0.17, 6, 14, Math.PI), '#5a2a26', 0, y - size * 1.1, z + size * 0.2, 0, 0, Math.PI);
}

export function buildPocong() {
  const g = new THREE.Group(), cloth = ghostly('#e9e2cf');
  add(g, cyl(0.34, 0.2, 1.15), cloth, 0, 0.62);
  add(g, ball(0.38), cloth, 0, 1.3);
  add(g, new THREE.ConeGeometry(0.17, 0.36, 12), cloth, 0, 1.76);
  for (const [y, r] of [[0.3, 0.28], [0.85, 0.32], [1.62, 0.1]]) add(g, new THREE.TorusGeometry(r, 0.035, 8, 20), '#a08a5e', 0, y, 0, Math.PI / 2);
  add(g, ball(0.27), '#d9c3a0', 0, 1.29, 0.17).scale.z = 0.75;
  friendlyFace(g, 1.33, 0.36, 0.1, 0.06);
  return g;
}

export function buildKuntilanak() {
  const g = new THREE.Group(), gown = ghostly('#dfe8ea'), skin = ghostly('#e3ece6'), hair = '#1c2230';
  add(g, lathe([[0.62, 0], [0.5, 0.25], [0.34, 0.8], [0.25, 1.2], [0.29, 1.5], [0.12, 1.72]]), gown);
  add(g, ball(0.4), skin, 0, 1.98, 0.03);
  add(g, ball(0.45, 0, 6.3, 0, 1.55), hair, 0, 2.05, -0.09);
  add(g, box(0.72, 1.35, 0.2), hair, 0, 1.45, -0.29);
  for (const x of [-0.38, 0.38]) add(g, cyl(0.1, 0.05, 1.1), hair, x, 1.55, 0.02);
  friendlyFace(g, 1.98, 0.39, 0.15, 0.085);
  for (let i = 0; i < 5; i++) add(g, ball(0.07), '#f2e39b', 0.3 + Math.cos(i * 1.26) * 0.08, 2.32 + Math.sin(i * 1.26) * 0.08, 0.14);
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group();
    a.position.set(s * 0.3, 1.42, 0);
    add(a, cyl(0.07, 0.17, 0.8), gown, 0, -0.32);
    add(a, ball(0.08), skin, 0, -0.78);
    a.rotation.set(-0.9, 0, s * 0.3);
    g.add(a);
    return a;
  });
  return { root: g, arms };
}
