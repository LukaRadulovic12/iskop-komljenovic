import * as THREE from 'three';

export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const clamp01 = t => Math.max(0, Math.min(1, t));
export const smooth = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const lerp = (a, b, t) => a + (b - a) * t;

export const mat = (color, o = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, envMapIntensity: 0.45, ...o });

export function shadowAll(o, cast = true, recv = true) {
  o.traverse(c => { if (c.isMesh || c.isInstancedMesh) { c.castShadow = cast; c.receiveShadow = recv; } });
  return o;
}

/** Procedurana "šarena" tekstura (trava, zemlja, šljunak...). */
export function speckle(base, dots, n = 1400, size = 256, r = [0.6, 2.2], repeat = 1 / 7) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) {
    g.fillStyle = dots[i % dots.length]; g.globalAlpha = rnd(0.25, 0.8);
    const s = rnd(r[0], r[1]); g.fillRect(rnd(0, size), rnd(0, size), s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.repeat.set(repeat, repeat);
  return t;
}

/** Neravna "gomila" – za zemlju, žbunje, brda. */
export function blob(r, h, detail = 3, seed = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = 1 + 0.12 * Math.sin(v.x * 5 + seed) * Math.cos(v.z * 4 - seed) + 0.06 * Math.sin(v.y * 9 + seed * 2);
    v.multiplyScalar(n); v.x *= r; v.z *= r; v.y = Math.max(0, v.y) * h;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
