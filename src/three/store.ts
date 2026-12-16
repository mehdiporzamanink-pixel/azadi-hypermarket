import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { inCategory, PRODUCT_BY_ID, type PackSpec } from '../data/products';
import type { CategoryId, SubId } from '../lib/classify';
import { packOf } from '../lib/product';
import { BRAND_ORANGE, drawMark, markWidth } from '../lib/logo';
import { blobShadow, buildPack, canvasTexture, loadLabelFonts } from './packs';

/** ماکت زنده‌ی فروشگاه آزادی. هر واحد تقریباً نیم متر است. */

/** هر چیزی که بسته‌ی سه‌بعدی دارد: کالای ویترین یا شکل نمادین قفسه */
interface Packed { id: string; brand?: string; amount?: string; pack: PackSpec }
export interface CartThing { id: string; sub: SubId }

const ORANGE = BRAND_ORANGE;
const BLACK = '#1A1715';
const SKIN = '#E3A27C';

const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.62, ...o });

interface Slot { pos: THREE.Vector3; maxH: number; maxW: number }
interface Unit { group: THREE.Group; slots: Slot[][] }

const M = {
  white: mat('#FFFFFF'),
  wall: mat('#F7F6F4', { roughness: 0.85 }),
  grey: mat('#D9DADB'),
  dark: mat(BLACK),
  orange: mat(ORANGE, { roughness: 0.5 }),
  steel: new THREE.MeshStandardMaterial({ color: '#C9CDD2', metalness: 0.75, roughness: 0.35 }),
  skin: mat(SKIN),
  asphalt: mat('#3A3A3C', { roughness: 0.95 }),
  pavement: mat('#E4E2DE', { roughness: 0.95 }),
  leaf: mat('#3F8F43', { roughness: 0.8 }),
  leaf2: mat('#57A84F', { roughness: 0.8 }),
  wood: mat('#B97A45', { roughness: 0.8 }),
  brick: mat('#C99A6B', { roughness: 0.95 }),
  brick2: mat('#B98556', { roughness: 0.95 }),
};

function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = 0) {
  const geo = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
function cyl(r1: number, r2: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
function ball(r: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}

// ---------- قفسه‌ها ----------

/** ردیف اول هر آرایه‌ی slots پایین‌ترین طبقه است */
function shelfUnit(w: number, levels: number, opts: { chilled?: boolean; gap?: number; depth?: number } = {}): Unit {
  const { chilled = false, gap = 1.02, depth = 0.95 } = opts;
  const g = new THREE.Group();
  const h = 0.22 + levels * gap + 0.12;
  const back = chilled ? mat('#EAF5FB', { emissive: '#BFE6FF', emissiveIntensity: 0.35 }) : M.white;
  g.add(box(w, h, 0.08, back, 0, 0, -depth / 2 + 0.04));
  for (const s of [-1, 1]) g.add(box(0.08, h, depth, chilled ? M.dark : M.white, (s * (w - 0.08)) / 2, 0, 0));
  if (chilled) g.add(box(w, 0.34, depth, M.dark, 0, h, 0));
  const slots: Slot[][] = [];
  for (let l = 0; l < levels; l++) {
    const y = 0.22 + l * gap;
    g.add(box(w - 0.12, 0.07, depth - 0.06, M.white, 0, y - 0.07, 0.02));
    // ریل قیمت، همان نوار نارنجی لبه‌ی قفسه
    g.add(box(w - 0.02, 0.13, 0.04, M.orange, 0, y - 0.12, depth / 2));
    const row: Slot[] = [];
    const n = Math.max(2, Math.round((w - 0.24) / 0.47));
    const step = (w - 0.24) / n;
    for (let i = 0; i < n; i++)
      for (const z of [depth / 2 - 0.26, depth / 2 - 0.62])
        row.push({ pos: new THREE.Vector3(-w / 2 + 0.12 + step * (i + 0.5), y, z), maxH: gap - 0.3, maxW: step * 0.9 });
    slots.push(row);
  }
  return { group: g, slots };
}

function freezer(w: number): Unit {
  const g = new THREE.Group();
  const d = 1.25;
  const h = 0.95;
  g.add(box(w, h * 0.62, d, M.white, 0, 0, 0, 0.06));
  g.add(box(w + 0.02, 0.16, d + 0.02, M.orange, 0, 0.2, 0));
  for (const [bw, bd, x, z] of [[w, 0.1, 0, -d / 2 + 0.05], [w, 0.1, 0, d / 2 - 0.05], [0.1, d, -w / 2 + 0.05, 0], [0.1, d, w / 2 - 0.05, 0]])
    g.add(box(bw, h * 0.4, bd, M.white, x, h * 0.6, z));
  const ice = box(w - 0.2, 0.02, d - 0.2, mat('#DDF1FB', { emissive: '#BFE6FF', emissiveIntensity: 0.3 }), 0, h * 0.62, 0);
  g.add(ice);
  const row: Slot[] = [];
  const n = 6;
  for (const z of [0.28, -0.28])
    for (let i = 0; i < n; i++)
      row.push({ pos: new THREE.Vector3(((i + 0.5) / n - 0.5) * (w - 0.3), h * 0.63, z), maxH: 0.72, maxW: 0.4 });
  return { group: g, slots: [row] };
}

// ---------- آدم‌ها ----------

function person(o: { shirt: string; trousers?: string; hair?: string; scarf?: string; apron?: boolean; glasses?: boolean; beard?: boolean; h?: number }) {
  const g = new THREE.Group();
  const shirt = mat(o.shirt, { roughness: 0.8 });
  const legs = mat(o.trousers ?? '#2A2D34', { roughness: 0.85 });
  if (o.scarf) {
    g.add(cyl(0.2, 0.31, 1.15, shirt, 0, 0.18, 0));
    g.add(box(0.12, 0.2, 0.2, M.dark, -0.1, 0, 0.03), box(0.12, 0.2, 0.2, M.dark, 0.1, 0, 0.03));
  } else {
    g.add(cyl(0.095, 0.085, 0.7, legs, -0.11, 0.04, 0), cyl(0.095, 0.085, 0.7, legs, 0.11, 0.04, 0));
    g.add(box(0.14, 0.08, 0.26, M.dark, -0.11, 0, 0.04), box(0.14, 0.08, 0.26, M.dark, 0.11, 0, 0.04));
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.215, 0.36, 6, 18), shirt);
    torso.position.y = 1.02;
    torso.castShadow = true;
    g.add(torso);
  }
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.066, 0.42, 4, 10), shirt);
    arm.position.set(s * 0.27, 1.02, 0.07);
    arm.rotation.set(-0.45, 0, s * 0.16);
    arm.castShadow = true;
    g.add(arm, ball(0.068, M.skin, s * 0.3, 0.8, 0.2));
  }
  const headY = 1.56;
  g.add(ball(0.2, M.skin, 0, headY, 0));
  if (o.scarf) {
    const scarf = ball(0.235, mat(o.scarf, { roughness: 0.85 }), 0, headY + 0.015, -0.045);
    g.add(scarf, cyl(0.15, 0.25, 0.22, scarf.material as THREE.Material, 0, 1.24, 0));
  } else {
    const hair = ball(0.212, mat(o.hair ?? '#26201C', { roughness: 0.95 }), 0, headY + 0.045, -0.035);
    hair.scale.set(1, 0.92, 1);
    g.add(hair);
  }
  if (o.beard) {
    const b = ball(0.1, mat(o.hair ?? '#26201C'), 0, headY - 0.13, 0.12);
    b.scale.set(1.05, 0.75, 0.75);
    g.add(b);
  }
  for (const s of [-1, 1]) g.add(ball(0.02, M.dark, s * 0.068, headY + 0.015, 0.188));
  if (o.glasses) for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.013, 8, 18), M.dark);
    ring.position.set(s * 0.068, headY + 0.015, 0.195);
    g.add(ring);
  }
  if (o.apron) g.add(box(0.34, 0.62, 0.05, M.dark, 0, 0.56, 0.2, 0.02));
  g.scale.setScalar((o.h ?? 1) * 1.06);
  return g;
}

// ---------- چرخ‌دستی، موتور، گنبد ----------

function trolley() {
  const g = new THREE.Group();
  const w = 0.95;
  const d = 1.35;
  const wire = M.steel;
  const y0 = 0.62;
  const bar = (a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material = wire, r = 0.016) => {
    const len = a.distanceTo(b);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), m);
    c.position.copy(a).add(b).multiplyScalar(0.5);
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    g.add(c);
    return c;
  };
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const top = 1.2;
  const ix = w / 2 - 0.07;
  const iz = d / 2 - 0.12;
  for (const [y, x, z, r] of [[top, w / 2, d / 2, 0.026], [0.93, (w / 2 + ix) / 2, (d / 2 + iz) / 2, 0.012], [y0, ix, iz, 0.02]] as const) {
    bar(v(-x, y, -z), v(x, y, -z), wire, r); bar(v(-x, y, z), v(x, y, z), wire, r);
    bar(v(-x, y, -z), v(-x, y, z), wire, r); bar(v(x, y, -z), v(x, y, z), wire, r);
  }
  for (let i = 0; i <= 8; i++) {
    const t = i / 8 - 0.5;
    for (const s of [-1, 1]) bar(v((s * w) / 2, top, t * d), v(s * ix, y0, t * iz * 2), wire, 0.01);
    if (i <= 6) {
      const u = i / 6 - 0.5;
      for (const s of [-1, 1]) bar(v(u * w, top, (s * d) / 2), v(u * ix * 2, y0, s * iz), wire, 0.01);
      bar(v(u * ix * 2, y0, -iz), v(u * ix * 2, y0, iz), wire, 0.01);
    }
  }
  for (const s of [-1, 1]) {
    bar(v(s * ix, y0, iz), v(s * ix, 0.24, iz), M.dark, 0.022);
    bar(v(s * ix, 0.24, iz), v(s * ix, 0.24, -iz), M.dark, 0.022);
    bar(v((s * w) / 2, top, -d / 2), v((s * w) / 2, top + 0.14, -d / 2 - 0.16), wire, 0.022);
    for (const z of [-iz, iz]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 16), M.dark);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(s * ix, 0.1, z);
      g.add(wheel);
      bar(v(s * ix, 0.12, z), v(s * ix, 0.24, z), M.dark, 0.02);
    }
  }
  bar(v(-w / 2, top + 0.14, -d / 2 - 0.16), v(w / 2, top + 0.14, -d / 2 - 0.16), M.orange, 0.045);
  // جای کالاها داخل سبد
  const slots: Slot[] = [];
  for (let l = 0; l < 3; l++)
    for (const z of [0.36, 0, -0.36])
      for (const x of [-0.2, 0.2])
        slots.push({ pos: v(x + (l % 2) * 0.04, y0 + 0.02 + l * 0.24, z + l * 0.03), maxH: 0.5, maxW: 0.34 });
  return { group: g, slots };
}

function scooter() {
  const g = new THREE.Group();
  const body = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.25, clearcoat: 1 });
  for (const z of [-0.62, 0.62]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.085, 10, 22), M.dark);
    w.rotation.y = Math.PI / 2;
    w.position.set(0, 0.28, z);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 14), M.steel);
    hub.rotation.z = Math.PI / 2;
    hub.position.copy(w.position);
    g.add(w, hub);
  }
  g.add(box(0.36, 0.1, 0.75, M.dark, 0, 0.3, 0.1, 0.04));
  g.add(box(0.4, 0.48, 0.7, body, 0, 0.34, -0.42, 0.16));
  g.add(box(0.36, 0.1, 0.62, M.dark, 0, 0.8, -0.34, 0.05));
  const shield = box(0.46, 0.78, 0.1, body, 0, 0.36, 0.47, 0.05);
  shield.rotation.x = -0.2;
  g.add(shield);
  g.add(box(0.3, 0.14, 0.36, body, 0, 0.45, 0.62, 0.06));
  const bar = cyl(0.028, 0.028, 0.72, M.dark, 0, 0, 0);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.22, 0.36);
  g.add(bar, ball(0.085, mat('#FFF3C9', { emissive: '#FFE39A', emissiveIntensity: 0.7 }), 0, 1.08, 0.47));
  const logo = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256);
    drawMark(c, 128 - markWidth(178) / 2, 39, 178);
  });
  const side = new THREE.MeshStandardMaterial({ map: logo, roughness: 0.5 });
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.66, 0.66), [side, side, M.orange, M.orange, side, side]);
  crate.position.set(0, 1.24, -0.72);
  g.add(crate);
  const rider = new THREE.Group();
  const shirt = mat(ORANGE, { roughness: 0.8 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.34, 6, 16), shirt);
  torso.position.set(0, 1.2, -0.12);
  torso.rotation.x = 0.16;
  rider.add(torso);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.4, 4, 8), shirt);
    arm.position.set(s * 0.26, 1.28, 0.14);
    arm.rotation.x = -1.3;
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 4, 8), M.dark);
    thigh.position.set(s * 0.14, 0.88, 0.06);
    thigh.rotation.x = -1.4;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 4, 8), M.dark);
    shin.position.set(s * 0.14, 0.62, 0.27);
    rider.add(arm, thigh, shin);
  }
  const helmet = ball(0.235, new THREE.MeshPhysicalMaterial({ color: ORANGE, clearcoat: 1, roughness: 0.25 }), 0, 1.76, -0.04);
  const visor = ball(0.2, M.dark, 0, 1.74, 0.06);
  rider.add(helmet, visor);
  g.add(rider);
  // موتور حرکت می‌کند و نقشه‌ی سایه ثابت است؛ پس فقط سایه‌ی نرم زیر خودش را دارد
  g.traverse((o) => { o.castShadow = false; });
  const sh = blobShadow(1.3, 2.4, 0.5);
  sh.position.y = 0.012;
  g.add(sh);
  return g;
}

/** گنبد جبلیه‌ی کرمان، هشت‌ضلعی آجری */
function jabaliyeh() {
  const g = new THREE.Group();
  g.add(cyl(1.5, 1.62, 0.22, M.brick2, 0, 0, 0, 8));
  g.add(cyl(1.24, 1.32, 1.75, M.brick, 0, 0.22, 0, 8));
  const arch = new THREE.Shape();
  arch.moveTo(-0.26, 0); arch.lineTo(-0.26, 0.78);
  arch.quadraticCurveTo(-0.22, 1.08, 0, 1.22); arch.quadraticCurveTo(0.22, 1.08, 0.26, 0.78);
  arch.lineTo(0.26, 0);
  const archGeo = new THREE.ExtrudeGeometry(arch, { depth: 0.06, bevelEnabled: false });
  const hollow = mat('#6B4527', { roughness: 1 });
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * (Math.PI / 4);
    const m = new THREE.Mesh(archGeo, hollow);
    m.position.set(Math.sin(a) * 1.155, 0.28, Math.cos(a) * 1.155);
    m.rotation.y = a;
    g.add(m);
  }
  g.add(cyl(1.3, 1.3, 0.12, M.brick2, 0, 1.95, 0, 8));
  g.add(cyl(0.98, 1.08, 0.42, M.brick, 0, 2.07, 0, 16));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.98, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.brick);
  dome.position.y = 2.48;
  dome.scale.y = 1.02;
  dome.castShadow = true;
  g.add(dome);
  return g;
}

function tree(s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.08, 0.12, 0.8, M.wood));
  for (const [x, y, z, r, m] of [[0, 1.3, 0, 0.58, M.leaf], [0.3, 1.02, 0.14, 0.4, M.leaf2], [-0.3, 1.08, -0.08, 0.42, M.leaf2], [0.04, 1.72, 0.04, 0.36, M.leaf2]] as const)
    g.add(ball(r, m, x, y, z));
  g.scale.setScalar(s);
  return g;
}

function fruitCrate(m: THREE.Material, seedX: number) {
  const g = new THREE.Group();
  g.add(box(1.0, 0.36, 0.72, M.wood, 0, 0.42, 0), box(0.9, 0.42, 0.6, M.dark, 0, 0, 0));
  const geo = new THREE.SphereGeometry(0.125, 14, 10);
  const inst = new THREE.InstancedMesh(geo, m, 34);
  const mx = new THREE.Matrix4();
  for (let i = 0; i < 34; i++) {
    const l = i < 20 ? 0 : i < 30 ? 1 : 2;
    const k = l === 0 ? i : l === 1 ? i - 20 : i - 30;
    const cols = [5, 5, 4][l];
    mx.setPosition(((k % cols) - (cols - 1) / 2) * 0.185 + (l % 2) * 0.02, 0.82 + l * 0.13, (Math.floor(k / cols) - [1.5, 0.5, 0][l]) * 0.165 + seedX);
    inst.setMatrixAt(i, mx);
  }
  inst.castShadow = true;
  g.add(inst);
  return g;
}

// ---------- جاده‌ی دور فروشگاه ----------

const ROAD = { x0: -8.1, x1: 10.0, z0: -5.7, z1: 5.0, r: 1.9 };
const roundRect = (grow: number) => {
  const { x0, x1, z0, z1, r: r0 } = ROAD;
  const [a, b, c, d, r] = [x0 - grow, x1 + grow, z0 - grow, z1 + grow, r0 + grow];
  const s = new THREE.Shape();
  s.moveTo(a + r, c);
  s.lineTo(b - r, c); s.absarc(b - r, c + r, r, -Math.PI / 2, 0, false);
  s.lineTo(b, d - r); s.absarc(b - r, d - r, r, 0, Math.PI / 2, false);
  s.lineTo(a + r, d); s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(a, c + r); s.absarc(a + r, c + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
const slab = (grow: number, h: number, y: number, m: THREE.Material) => {
  const geo = new THREE.ExtrudeGeometry(roundRect(grow), { depth: h, bevelEnabled: false, curveSegments: 20 });
  geo.rotateX(Math.PI / 2); // شکل در صفحه‌ی xz، ضخامت رو به پایین
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.y = y;
  mesh.receiveShadow = true;
  return mesh;
};

// ---------- نماهای دوربین ----------

interface View { pos: THREE.Vector3; target: THREE.Vector3 }
export interface Dept { id: CategoryId; anchor: THREE.Vector3; view: View }

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const PLACEMENT: Partial<Record<CategoryId, { x: number; z: number; rot: number; unit: () => Unit; top: number; dist: number; lift: number; aim: number }>> = {
  dairy:    { x: -3.55, z: -3.05, rot: 0, unit: () => shelfUnit(3.1, 3, { chilled: true }), top: 3.9, dist: 7.4, lift: 2.4, aim: 1.75 },
  pantry:   { x: 0,     z: -3.05, rot: 0, unit: () => shelfUnit(3.3, 3), top: 3.7, dist: 6.6, lift: 4.1, aim: 1.8 },
  snacks:   { x: 3.6,   z: -3.05, rot: 0, unit: () => shelfUnit(3.3, 3), top: 3.7, dist: 7.4, lift: 2.4, aim: 1.75 },
  drinks:   { x: -5.45, z: -1.0,  rot: Math.PI / 2, unit: () => shelfUnit(2.5, 3, { chilled: true }), top: 3.9, dist: 7, lift: 2.4, aim: 1.75 },
  cleaning: { x: -5.45, z: 1.55,  rot: Math.PI / 2, unit: () => shelfUnit(2.3, 3), top: 3.6, dist: 7, lift: 2.4, aim: 1.75 },
  canned:   { x: 0.6,   z: -0.55, rot: 0, unit: () => shelfUnit(3.0, 2, { gap: 0.82 }), top: 2.15, dist: 6, lift: 2.3, aim: 1.0 },
  frozen:   { x: -2.5,  z: 1.2,   rot: 0, unit: () => freezer(2.7), top: 1.75, dist: 5.4, lift: 3.5, aim: 0.85 },
};

// ---------- کنترلر ----------

export interface StoreScene {
  depts: Dept[];
  focus(id: CategoryId | null): void;
  /** محتوای چرخ‌دستی را با سبد خرید یکی می‌کند */
  setCart(things: CartThing[]): void;
  /** کالا از قفسه‌ی خودش می‌پرد */
  pick(id: string): void;
  resize(w: number, h: number): void;
  setActive(on: boolean): void;
  dispose(): void;
}

export async function createStore(
  canvas: HTMLCanvasElement,
  onFrame: (project: (v: THREE.Vector3) => { x: number; y: number }) => void,
  opts: { reducedMotion: boolean },
): Promise<StoreScene> {
  await loadLabelFonts();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  const sun = new THREE.DirectionalLight('#FFFDF8', 1.75);
  sun.position.set(7, 14, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 40 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun, new THREE.HemisphereLight('#FFFFFF', '#FFE3CC', 0.35));

  // زمین: پایه‌ی ماکت، جاده، پیاده‌رو
  scene.add(slab(0.95, 0.5, -0.1, M.white), slab(0.75, 0.08, -0.04, M.asphalt), slab(-0.85, 0.14, 0.06, M.pavement));
  const dashGeo = new THREE.PlaneGeometry(0.62, 0.075).rotateX(-Math.PI / 2);
  const roadPts = roundRect(-0.05).getSpacedPoints(56);
  const dashes = new THREE.InstancedMesh(dashGeo, new THREE.MeshBasicMaterial({ color: '#E9E9E9' }), 56);
  for (let i = 0; i < 56; i++) {
    const a = roadPts[i];
    const b = roadPts[(i + 1) % 56];
    const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.atan2(b.y - a.y, b.x - a.x));
    dashes.setMatrixAt(i, new THREE.Matrix4().compose(V(a.x, -0.032, a.y), q, V(1, 1, 1)));
  }
  scene.add(dashes);

  // ساختمان
  const floorTex = canvasTexture(256, 256, (g) => {
    g.fillStyle = '#F3F1EE'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#DEDBD6'; g.lineWidth = 3;
    for (const p of [0, 128]) { g.strokeRect(p, 0, 128, 128); g.strokeRect(p, 128, 128, 128); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(7.5, 4);
  const floor = box(12.4, 0.1, 6.7, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.4 }), 0, 0.05, -0.35);
  scene.add(floor);
  const world = new THREE.Group();
  world.position.y = 0.15;
  scene.add(world);
  const wallH = 4.5;
  world.add(box(12.4, wallH, 0.18, M.wall, 0, -0.1, -3.7), box(0.18, wallH, 6.7, M.wall, -6.11, -0.1, -0.35));
  world.add(box(12.42, 0.3, 0.06, M.orange, 0, 4.0, -3.59), box(0.06, 0.3, 6.6, M.orange, -6.0, 4.0, -0.35));
  world.add(box(12.46, 0.1, 0.26, M.dark, 0, wallH - 0.1, -3.7), box(0.26, 0.1, 6.76, M.dark, -6.11, wallH - 0.1, -0.35));

  // تابلو
  const sw = 7.6;
  const sh = 1.62;
  const signTex = canvasTexture(1520, 324, (g) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1520, 324);
    g.direction = 'rtl'; g.textBaseline = 'middle';
    g.font = '188px Lalezar';
    const name = 'هایپرمارکت آزادی';
    const mh = 268;
    const x = 760 + (g.measureText(name).width + markWidth(mh) + 36) / 2;
    drawMark(g, x - markWidth(mh), (324 - mh) / 2, mh);
    g.textAlign = 'right';
    g.fillStyle = BLACK; g.fillText(name, x - markWidth(mh) - 36, 180);
  });
  const sign = new THREE.Group();
  sign.add(box(sw + 0.28, sh + 0.28, 0.3, M.orange, 0, 0, 0, 0.06));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5, emissive: '#fff', emissiveMap: signTex, emissiveIntensity: 0.22 }));
  face.position.set(0, (sh + 0.28) / 2, 0.16);
  sign.add(face);
  sign.position.set(0, wallH + 0.12, -3.62);
  for (const x of [-2.8, 2.8]) sign.add(box(0.12, 0.3, 0.12, M.dark, x, -0.24, 0));
  world.add(sign);

  // چیدن قفسه‌ها
  interface Stock { mesh: THREE.InstancedMesh; locals: THREE.Matrix4[]; delays: number[]; part: THREE.Matrix4 }
  const stocks: Stock[] = [];
  const home = new Map<string, THREE.Vector3>();
  const proto = new Map<string, THREE.Group>();
  const lowPack = (p: Packed) => {
    let g = proto.get(p.id);
    if (!g) { g = buildPack(p, 'low'); proto.set(p.id, g); }
    return g;
  };
  const fitScale = (p: Packed, s: Slot) => {
    const [w, h, d] = p.pack.size;
    return Math.min(s.maxH / h, s.maxW / w, 0.42 / d, 0.62);
  };

  const depts: Dept[] = [];
  let order = 0;
  (Object.keys(PLACEMENT) as CategoryId[]).forEach((id) => {
    const pl = PLACEMENT[id]!;
    const { group, slots } = pl.unit();
    group.position.set(pl.x, 0, pl.z);
    group.rotation.y = pl.rot;
    world.add(group);
    group.updateMatrixWorld(true);

    const items = inCategory(id).slice(0, id === 'frozen' ? 4 : 6);
    const perLevel = Math.ceil(items.length / slots.length);
    items.forEach((p, i) => {
      // کالاهای پهن پایین می‌نشینند؛ ترتیب کاتالوگ حفظ می‌شود
      const level = slots.length - 1 - Math.floor(i / perLevel);
      const row = slots[level];
      const cols = row.length / 2;
      const k = i % perLevel;
      const from = Math.round((k * cols) / perLevel);
      const to = Math.round(((k + 1) * cols) / perLevel);
      const mine = id === 'frozen'
        ? row.filter((_, n) => n % 6 >= Math.round((k * 6) / 4) && n % 6 < Math.round(((k + 1) * 6) / 4))
        : row.filter((_, n) => Math.floor(n / 2) >= from && Math.floor(n / 2) < to);
      // بسته‌ی پهن دو جا را یکی می‌کند تا ریز نشود
      const wide = p.pack.size[0] > 1.3 && id !== 'frozen' && mine.length >= 4;
      const used: Slot[] = [];
      if (wide) {
        for (let n = 0; n + 3 < mine.length; n += 4)
          for (const o of [0, 1]) {
            const a = mine[n + o];
            const b = mine[n + 2 + o];
            used.push({ pos: a.pos.clone().add(b.pos).multiplyScalar(0.5), maxH: a.maxH, maxW: a.maxW * 2 });
          }
        if (mine.length % 4) used.push(...mine.slice(mine.length - (mine.length % 4)));
      } else used.push(...mine);

      const g = lowPack(p);
      g.updateMatrixWorld(true);
      const locals = used.map((s, n) => {
        const k2 = fitScale(p, s);
        const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.sin(n * 7.3 + i) * 0.07);
        const tilt = id === 'frozen' ? new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.42) : new THREE.Quaternion();
        return new THREE.Matrix4().compose(s.pos, q.multiply(tilt), V(k2, k2, k2));
      });
      home.set(p.id, used[0].pos.clone().applyMatrix4(group.matrix));
      const delays = used.map((_, n) => 0.12 + order * 0.034 + n * 0.028);
      order++;
      g.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const inst = new THREE.InstancedMesh(o.geometry, o.material, used.length);
        inst.frustumCulled = false;
        inst.receiveShadow = true;
        group.add(inst);
        stocks.push({ mesh: inst, locals, delays, part: o.matrixWorld.clone() });
      });
    });

    const dir = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), pl.rot);
    const target = V(pl.x, pl.aim + 0.1, pl.z);
    depts.push({
      id,
      anchor: V(pl.x, pl.top + 0.15, pl.z),
      view: { target, pos: target.clone().addScaledVector(dir, pl.dist).add(V(pl.rot ? 0 : 0.9, pl.lift, pl.rot ? 0.9 : 0)) },
    });
  });

  // صندوق
  const till = new THREE.Group();
  till.add(box(2.2, 0.95, 0.85, M.orange, 0, 0, 0, 0.05), box(2.3, 0.08, 0.95, M.dark, 0, 0.95, 0, 0.03));
  till.add(box(0.5, 0.36, 0.06, M.dark, 0.5, 1.14, 0.1, 0.02), box(0.1, 0.16, 0.1, M.dark, 0.5, 1.0, 0.1));
  till.position.set(4.35, 0, 0.95);
  world.add(till);

  const put = (o: THREE.Object3D, x: number, z: number, ry = 0, parent: THREE.Object3D = world) => {
    o.position.x = x; o.position.z = z; o.rotation.y = ry; parent.add(o); return o;
  };
  put(person({ shirt: ORANGE, hair: '#26201C' }), 4.5, 0.15);
  put(person({ shirt: ORANGE, hair: '#6E6A66', apron: true, glasses: true, beard: true, h: 1.06 }), 2.35, 0.95, -0.12); // آقای آزادی
  put(person({ shirt: '#2F5D62', scarf: '#E7D7C3' }), -1.75, -1.35, Math.PI * 0.86);
  put(person({ shirt: '#F4F4F4', trousers: '#34507A', hair: '#3B2A20', h: 0.66 }), -1.05, -1.2, Math.PI * 0.95);
  put(person({ shirt: '#3C4A63', hair: '#1E1A18' }), 3.9, 2.15, Math.PI * 0.95);

  const cart = trolley();
  put(cart.group, 0.75, 1.75, Math.PI * 0.62);

  const orangeFruit = new THREE.MeshPhysicalMaterial({ color: '#FF8A1E', roughness: 0.5, clearcoat: 0.4 });
  const redFruit = new THREE.MeshPhysicalMaterial({ color: '#D6281F', roughness: 0.3, clearcoat: 0.8 });
  const limeFruit = new THREE.MeshPhysicalMaterial({ color: '#9BC53D', roughness: 0.4, clearcoat: 0.5 });
  put(fruitCrate(orangeFruit, 0), 7.0, 1.9, -Math.PI / 2 + 0.1);
  put(fruitCrate(redFruit, 0.02), 7.0, 0.7, -Math.PI / 2 - 0.05);
  put(fruitCrate(limeFruit, 0), 7.0, -0.5, -Math.PI / 2 + 0.04);
  const dome = put(jabaliyeh(), 7.55, -3.35, 0.2);
  dome.scale.setScalar(0.92);
  put(tree(0.95), -6.75, 3.25); put(tree(0.8), 6.1, 3.45); put(tree(0.7), 8.5, 2.95); put(tree(0.8), 8.75, -1.6);

  const bike = scooter();
  bike.scale.setScalar(0.95);
  bike.position.y = -0.03;
  scene.add(bike);
  const track = new THREE.CurvePath<THREE.Vector2>();
  roundRect(-0.42).curves.forEach((c) => track.add(c as THREE.Curve<THREE.Vector2>));
  const trackLen = track.getLength();
  let dist = trackLen * 0.5;

  // سایه‌ی کل ماکت روی زمینه‌ی نارنجی
  const ground = blobShadow(27, 19, 0.34);
  ground.position.set(1, -0.62, 0.9);
  scene.add(ground);

  // ---------- دوربین ----------
  const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 120);
  const homeTarget = V(0.75, 1.55, -0.2);
  const homeYaw = 0.5;
  let yaw = homeYaw;
  let yawV = 0;
  const pitch = 0.47;
  let homeDist = 30;
  let focusId: CategoryId | null = null;
  let mix = 0;
  let mixTo = 0;
  let view: View = depts[0].view;
  let offset = { x: 0, y: 0 };
  const pos = new THREE.Vector3();
  const tgt = new THREE.Vector3();
  let W = 1;
  let H = 1;
  let wide = true;

  function placeCamera() {
    pos.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(homeDist).add(homeTarget);
    tgt.copy(homeTarget);
    const e = mix * mix * (3 - 2 * mix);
    if (e > 0) {
      const back = wide ? 1.15 : 1.5;
      const vp = view.pos.clone().sub(view.target).multiplyScalar(back).add(view.target);
      pos.lerp(vp, e);
      tgt.lerp(view.target, e);
    }
    camera.position.copy(pos);
    camera.lookAt(tgt);
  }

  // ---------- چرخ‌دستی ----------
  interface Drop { o: THREE.Object3D; t: number; y: number }
  const drops: Drop[] = [];
  let cartIds: string[] = [];
  const cartMeshes: THREE.Object3D[] = [];
  function setCart(things: CartThing[]) {
    const list = things.slice(0, cart.slots.length);
    const next = list.map((t) => t.id);
    let same = 0;
    while (same < next.length && next[same] === cartIds[same]) same++;
    while (cartMeshes.length > same) {
      const o = cartMeshes.pop()!;
      cart.group.remove(o);
      const i = drops.findIndex((d) => d.o === o);
      if (i >= 0) drops.splice(i, 1);
    }
    for (let i = same; i < next.length; i++) {
      const p: Packed = PRODUCT_BY_ID.get(next[i]) ?? { id: next[i], pack: packOf(list[i]) };
      const s = cart.slots[i];
      const o = lowPack(p).clone();
      o.scale.setScalar(fitScale(p, s));
      o.position.copy(s.pos);
      o.rotation.y = Math.sin(i * 5.1) * 0.6;
      cart.group.add(o);
      cartMeshes.push(o);
      if (!opts.reducedMotion) { drops.push({ o, t: -0.06 * (i - same), y: s.pos.y }); o.position.y = s.pos.y + 3; o.visible = false; }
    }
    cartIds = next;
  }

  interface Flight { o: THREE.Object3D; from: THREE.Vector3; t: number; s: number }
  const flights: Flight[] = [];
  function pick(id: string) {
    const p = PRODUCT_BY_ID.get(id);
    const from = home.get(id);
    if (!p || !from || opts.reducedMotion || mix < 0.5) return;
    const o = lowPack(p).clone();
    const s = 0.42;
    o.scale.setScalar(s);
    o.position.copy(from);
    world.add(o);
    flights.push({ o, from: from.clone(), t: 0, s });
  }

  // ---------- حلقه‌ی رندر ----------
  let last = 0;
  let raf = 0;
  let active = false;
  let stockT = opts.reducedMotion ? 99 : 0;
  let stocked = false;
  const tmp = new THREE.Matrix4();
  const lift = new THREE.Matrix4();

  function layStock() {
    for (const s of stocks) {
      for (let i = 0; i < s.locals.length; i++) {
        const t = Math.min(1, Math.max(0, (stockT - s.delays[i]) / 0.42));
        if (t <= 0) tmp.makeScale(0, 0, 0);
        else {
          const fall = t < 0.72 ? 1 - (t / 0.72) ** 2 : Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.045;
          lift.makeTranslation(0, fall * 1.7, 0);
          tmp.copy(lift).multiply(s.locals[i]).multiply(s.part);
        }
        s.mesh.setMatrixAt(i, tmp);
      }
      s.mesh.instanceMatrix.needsUpdate = true;
    }
    if (stockT > 3.6) stocked = true;
  }

  const project = (v: THREE.Vector3) => {
    const p = v.clone();
    p.y += world.position.y;
    p.project(camera);
    return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H };
  };

  function moveBike(dt: number) {
    dist = (dist + dt * 2.5) % trackLen;
    const u = dist / trackLen;
    const p = track.getPointAt(u);
    const q = track.getPointAt((u + 0.004) % 1);
    bike.position.x = p.x;
    bike.position.z = p.y;
    bike.rotation.y = Math.atan2(q.x - p.x, q.y - p.y);
  }

  function frame() {
    raf = active ? requestAnimationFrame(frame) : 0;
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!stocked) { stockT += dt; layStock(); }
    if (!opts.reducedMotion) moveBike(dt);
    const k = opts.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.4);
    mix += (mixTo - mix) * k;
    if (Math.abs(mixTo - mix) < 0.001) mix = mixTo;
    if (!dragging) {
      yaw += yawV * dt;
      yawV *= Math.exp(-dt * 3.5);
      const c = THREE.MathUtils.clamp(yaw, LIM[0], LIM[1]);
      if (c !== yaw) { yaw = c; yawV = 0; }
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.t += dt / 0.55;
      if (d.t < 0) continue;
      d.o.visible = true;
      const t = Math.min(1, d.t);
      d.o.position.y = d.y + (t < 0.7 ? 2.6 * (1 - (t / 0.7) ** 2) : Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.1);
      if (t >= 1) { d.o.position.y = d.y; drops.splice(i, 1); }
    }
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      f.t += dt / 0.75;
      const t = Math.min(1, f.t);
      const e = t * t * (3 - 2 * t);
      const end = camera.position.clone().lerp(tgt, 0.35);
      end.y -= 1.9 + world.position.y;
      f.o.position.lerpVectors(f.from, end, e);
      f.o.position.y += Math.sin(t * Math.PI) * 0.9;
      f.o.rotation.y = t * 5;
      f.o.scale.setScalar(f.s * (1 - Math.max(0, t - 0.75) * 3.6));
      if (t >= 1) { world.remove(f.o); flights.splice(i, 1); }
    }
    placeCamera();
    renderer.render(scene, camera);
    onFrame(project);
  }

  // ---------- کشیدن و چرخاندن ----------
  const LIM = [-0.06, 1.12];
  let dragging = false;
  let lastX = 0;
  let lastT = 0;
  const down = (e: PointerEvent) => {
    if (focusId) return;
    dragging = true; lastX = e.clientX; lastT = e.timeStamp; yawV = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const d = -(e.clientX - lastX) * 0.0042;
    yaw = THREE.MathUtils.clamp(yaw + d, LIM[0] - 0.08, LIM[1] + 0.08);
    yawV = d / Math.max(0.008, (e.timeStamp - lastT) / 1000);
    lastX = e.clientX; lastT = e.timeStamp;
  };
  const up = () => { dragging = false; canvas.style.cursor = ''; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  function resize(w: number, h: number) {
    W = w; H = h;
    wide = w >= 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, wide ? 1.75 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // در دسکتاپ ماکت سمت چپ می‌نشیند و سمت راست برای متن خالی می‌ماند
    offset = wide ? { x: w * 0.168, y: h * 0.012 } : { x: w * 0.03, y: 0 };
    // روی موبایل نشانه فقط یک نقطه است و روی خود قفسه می‌نشیند
    for (const d of depts) d.anchor.y = wide ? PLACEMENT[d.id]!.top + 0.15 : PLACEMENT[d.id]!.top * 0.52;
    camera.setViewOffset(w, h, offset.x, offset.y, w, h);
    const stage = wide ? w * 0.66 : w;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const needW = (wide ? 21.6 : 22.8) / (2 * half * (stage / h));
    const needH = 13.2 / (2 * half);
    homeDist = Math.max(needW, needH);
    camera.updateProjectionMatrix();
    if (!active) { placeCamera(); renderer.render(scene, camera); onFrame(project); }
  }

  if (opts.reducedMotion) layStock();
  moveBike(0);
  renderer.shadowMap.needsUpdate = true;

  return {
    depts,
    focus(id) {
      focusId = id;
      if (id) view = depts.find((d) => d.id === id)!.view;
      mixTo = id ? 1 : 0;
      yawV = 0;
      canvas.style.touchAction = 'pan-y';
    },
    setCart,
    pick,
    resize,
    setActive(on) {
      if (on === active) return;
      active = on;
      if (on) { last = performance.now(); frame(); } else cancelAnimationFrame(raf);
    },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
