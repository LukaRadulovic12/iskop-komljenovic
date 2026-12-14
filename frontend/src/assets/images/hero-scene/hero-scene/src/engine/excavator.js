import * as THREE from 'three';
import { smooth } from './utils.js';

/* Ključne poze: [vreme 0..1, okret, strela, ruka, kašika] – isti zglobovi na modelu bagera. */
const KEYS = [
  [0.00, 0, 0.00, 0.00, 0.00],
  [0.14, 0, 0.42, -0.50, -0.60],
  [0.30, 0, 0.62, 0.25, 0.60],
  [0.42, 0, -0.10, 0.25, 0.80],
  [0.62, 1, -0.12, 0.05, 0.80],
  [0.72, 1, -0.06, -0.25, -0.65],
  [0.90, 0, 0.00, 0.00, 0.00],
  [1.00, 0, 0.00, 0.00, 0.00],
];
const CYCLE = 4.4; // sekundi za jedan ciklus

export class Digger {
  constructor(source, { pos, digAt, dumpAt, scale = 0.6, k = 1, up = 0.15, digY = 0, dumpY = 1.5, phase = 0 }) {
    const root = source.clone(true);
    const get = n => root.getObjectByName(n);
    const base = get('Excavator') || root;
    root.updateMatrixWorld(true);
    const mk = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); g.updateMatrixWorld(true); return g; };
    this.upper = mk(base, 0, 0, 0);
    ['cabin', 'seat', 'upper_body', 'lights_front', 'lights_cab', 'cab_handrail', 'counterweight_rail', 'boom_cyl_a', 'boom_cyl_b'].forEach(n => { const o = get(n); if (o) this.upper.attach(o); });
    this.boom = mk(this.upper, 0.2, 2.8, 3.0);
    ['boom', 'boom_hoses', 'boom_cyl_c', 'boom_cyl_d'].forEach(n => { const o = get(n); if (o) this.boom.attach(o); });
    this.stick = mk(this.boom, 0.13, 9.0, 10.6);
    ['stick', 'stick_cylinders'].forEach(n => { const o = get(n); if (o) this.stick.attach(o); });
    this.bucket = mk(this.stick, 0.13, 3.6, 11.7);
    const bk = get('bucket'); if (bk) this.bucket.attach(bk);
    root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

    // rotirajuće svetlo na krovu kabine
    this.beaconMat = new THREE.MeshStandardMaterial({ color: 0xff8a00, emissive: 0xff7a00, emissiveIntensity: 1 });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), this.beaconMat);
    beacon.position.set(3.5, 7.2, 2.4); this.upper.add(beacon);

    root.scale.setScalar(scale);
    this.wrap = new THREE.Group(); this.wrap.add(root); this.wrap.position.copy(pos);
    const yawDig = Math.atan2(digAt.x - pos.x, digAt.z - pos.z), yawDump = Math.atan2(dumpAt.x - pos.x, dumpAt.z - pos.z);
    let sw = yawDump - yawDig; while (sw > Math.PI) sw -= 2 * Math.PI; while (sw < -Math.PI) sw += 2 * Math.PI;
    this.wrap.rotation.y = yawDig; this.swing = sw; this.swingK = 1; this.k = k; this.up = up;
    this.digY = digY; this.dumpY = dumpY; this.t = phase; this.hold = 0;
    this.onDig = null; this.onDump = null; this._v = new THREE.Vector3(); this._life = 0;
  }
  pose(t) {
    let k = 0; while (k < KEYS.length - 2 && t > KEYS[k + 1][0]) k++;
    const a = KEYS[k], b = KEYS[k + 1], f = smooth((t - a[0]) / (b[0] - a[0] || 1)), L = i => a[i] + (b[i] - a[i]) * f;
    const bm = L(2), lift = smooth((t - 0.3) / 0.12) * (1 - smooth((t - 0.76) / 0.14));
    this.upper.rotation.y = L(1) * this.swing * this.swingK;
    this.boom.rotation.x = (bm > 0 ? bm * this.k : bm) - this.up * lift;
    this.stick.rotation.x = L(3); this.bucket.rotation.x = L(4);
  }
  update(dt, speed = 1, time = 0) {
    this.beaconMat.emissiveIntensity = 0.3 + 1.7 * Math.max(0, Math.sin(time * 6));
    if (this.hold > 0) { this.hold -= dt; this.pose(0); return; }
    const prev = this.t; this.t += dt * speed / CYCLE;
    if (prev < 0.30 && this.t >= 0.30 && this.onDig) { this.bucket.getWorldPosition(this._v); this.onDig(this._v, this.digY); }
    if (prev < 0.70 && this.t >= 0.70 && this.onDump) { this.bucket.getWorldPosition(this._v); this.onDump(this._v, this.dumpY); }
    if (this.t >= 1) this.t = 0;
    this.pose(this.t);
  }
}
