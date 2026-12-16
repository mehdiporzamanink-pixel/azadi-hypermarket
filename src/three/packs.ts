import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Motif, PackSpec } from '../data/products';

/**
 * کیت بسته‌بندی: هر کالا از روی PackSpec خودش ساخته می‌شود.
 * مبدأ هر بسته وسط کف آن است، یعنی روی y=0 می‌ایستد و رویش به سمت ‎+z‎ است.
 */

type Ctx = CanvasRenderingContext2D;

// ---------- طرح‌های روی برچسب ----------

function drawMotif(g: Ctx, kind: Motif, w: number, y: number, h: number, a: string, base: string) {
  g.save();
  g.beginPath();
  g.rect(0, y, w, h);
  g.clip();
  g.fillStyle = a;
  const cx = w / 2;
  const circle = (x: number, yy: number, r: number) => { g.beginPath(); g.arc(x, yy, r, 0, Math.PI * 2); g.fill(); };
  switch (kind) {
    case 'wave':
      g.beginPath();
      g.moveTo(0, y + h);
      g.lineTo(0, y + h * 0.42);
      g.bezierCurveTo(w * 0.28, y - h * 0.12, w * 0.5, y + h * 0.95, w, y + h * 0.2);
      g.lineTo(w, y + h);
      g.fill();
      break;
    case 'sun':
      circle(cx, y + h * 1.02, h * 0.62);
      for (let i = 0; i < 13; i++) {
        const t = Math.PI + (i * Math.PI) / 12;
        g.save();
        g.translate(cx + Math.cos(t) * h * 0.78, y + h * 1.02 + Math.sin(t) * h * 0.78);
        g.rotate(t);
        g.fillRect(0, -h * 0.035, h * 0.16, h * 0.07);
        g.restore();
      }
      break;
    case 'leaf':
      for (const s of [-1, 0, 1]) {
        g.save();
        g.translate(cx, y + h * 1.04);
        g.rotate(s * 0.82);
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(h * 0.36, -h * 0.48, 0, -h * 0.94);
        g.quadraticCurveTo(-h * 0.36, -h * 0.48, 0, 0);
        g.fill();
        g.strokeStyle = base;
        g.lineWidth = h * 0.025;
        g.beginPath();
        g.moveTo(0, -h * 0.08);
        g.lineTo(0, -h * 0.76);
        g.stroke();
        g.restore();
      }
      break;
    case 'dots':
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++)
        circle(((c + (r % 2) * 0.5 + 0.25) / 9) * w, y + h * (0.18 + r * 0.26), h * (0.045 + r * 0.022));
      break;
    case 'rings':
      g.strokeStyle = a;
      g.lineWidth = h * 0.11;
      for (const r of [0.26, 0.52, 0.8]) { g.beginPath(); g.arc(cx, y + h * 0.98, h * r, 0, Math.PI * 2); g.stroke(); }
      break;
    case 'fruit': {
      const r = h * 0.34;
      circle(cx - r * 0.82, y + h * 0.66, r);
      circle(cx + r * 0.82, y + h * 0.6, r);
      g.strokeStyle = a;
      g.lineWidth = h * 0.035;
      g.beginPath();
      g.moveTo(cx - r * 0.82, y + h * 0.4);
      g.quadraticCurveTo(cx, y + h * 0.1, cx + r * 0.2, y + h * 0.02);
      g.quadraticCurveTo(cx + r * 0.5, y + h * 0.16, cx + r * 0.82, y + h * 0.34);
      g.stroke();
      g.globalAlpha = 0.35;
      g.fillStyle = '#fff';
      circle(cx - r * 1.1, y + h * 0.54, r * 0.22);
      circle(cx + r * 0.54, y + h * 0.48, r * 0.22);
      break;
    }
    case 'grain':
      for (let i = 0; i < 26; i++) {
        const gx = ((i * 0.7548) % 1) * w;
        const gy = y + h * (0.2 + ((i * 0.5698) % 1) * 0.8);
        g.save();
        g.translate(gx, gy);
        g.rotate(i * 1.9);
        g.beginPath();
        g.ellipse(0, 0, h * 0.13, h * 0.075, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      break;
    case 'stripes':
      for (let i = -3; i < 12; i += 2) {
        g.beginPath();
        g.moveTo((i / 9) * w, y + h);
        g.lineTo(((i + 1) / 9) * w, y + h);
        g.lineTo(((i + 2.6) / 9) * w, y);
        g.lineTo(((i + 1.6) / 9) * w, y);
        g.fill();
      }
      break;
    case 'cubes': {
      const s = h * 0.36;
      for (const [x, yy] of [[-1.1, 0.64], [0, 0.64], [1.1, 0.64], [-0.55, 0.22], [0.55, 0.22]]) {
        g.globalAlpha = 1;
        g.fillRect(cx + x * s - s / 2, y + yy * h, s * 0.94, s * 0.94);
      }
      break;
    }
    case 'fish':
      g.beginPath();
      g.ellipse(cx - h * 0.1, y + h * 0.52, h * 0.62, h * 0.3, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(cx + h * 0.36, y + h * 0.52);
      g.lineTo(cx + h * 0.86, y + h * 0.18);
      g.lineTo(cx + h * 0.86, y + h * 0.86);
      g.fill();
      g.fillStyle = base;
      circle(cx - h * 0.46, y + h * 0.46, h * 0.05);
      break;
    case 'bubbles':
      for (const [x, yy, r] of [[0.2, 0.66, 0.24], [0.45, 0.38, 0.16], [0.62, 0.74, 0.28], [0.84, 0.42, 0.18], [0.34, 0.16, 0.09], [0.76, 0.12, 0.07]])
        circle(x * w, y + yy * h, r * h);
      break;
    case 'peaks':
      g.beginPath();
      g.moveTo(0, y + h);
      for (let i = 0; i <= 8; i++) g.lineTo((i / 8) * w, y + h * (i % 2 ? 0.2 : 0.72));
      g.lineTo(w, y + h);
      g.fill();
      break;
  }
  g.restore();
}

function fitText(g: Ctx, text: string, font: (px: number) => string, maxW: number, maxPx: number) {
  let px = maxPx;
  g.font = font(px);
  const m = g.measureText(text).width;
  if (m > maxW) { px = (px * maxW) / m; g.font = font(px); }
  return px;
}

const LALEZAR = (px: number) => `${px}px Lalezar`;
const VAZIR = (px: number) => `800 ${px}px Vazirmatn`;

/** یک وجه کامل: زمینه، طرح، نوشته‌ی اصلی، برند */
function paintFace(g: Ctx, w: number, h: number, p: PackSpec, brand: string, amount: string, x0 = 0, faceW = w, wideFrom = 1.55) {
  const [base, accent, ink] = p.colors;
  g.save();
  g.translate(x0, 0);
  const wide = faceW / h > wideFrom;
  if (wide) {
    // بسته‌های خوابیده: طرح سمت چپ، نوشته سمت راست
    g.save();
    g.beginPath();
    g.rect(0, 0, faceW * 0.4, h);
    g.clip();
    drawMotif(g, p.motif, faceW * 0.4, h * 0.12, h * 0.88, accent, base);
    g.restore();
  } else {
    drawMotif(g, p.motif, faceW, h * 0.6, h * 0.4, accent, base);
  }
  g.fillStyle = ink;
  g.direction = 'rtl';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  const tx = wide ? faceW * 0.68 : faceW / 2;
  const tw = wide ? faceW * 0.54 : faceW * 0.84;
  const px = fitText(g, p.word, LALEZAR, tw, wide ? h * 0.5 : Math.min(h * 0.32, faceW * 0.46));
  const ty = wide ? h * 0.6 : h * 0.44;
  g.fillText(p.word, tx, ty);
  if (brand) {
    fitText(g, brand, VAZIR, tw * 0.8, Math.max(px * 0.28, h * 0.055));
    g.fillText(brand, tx, ty - px * 0.86);
  }
  if (amount && wide) {
    fitText(g, amount, VAZIR, tw * 0.7, h * 0.12);
    g.fillText(amount, tx, h * 0.84);
  }
  g.restore();
}

function canvasTexture(w: number, h: number, paint: (g: Ctx) => void) {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  const g = c.getContext('2d')!;
  paint(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------- متریال ----------

const card = (o: THREE.MeshPhysicalMaterialParameters) =>
  new THREE.MeshPhysicalMaterial({ roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.4, ...o });
const gloss = (o: THREE.MeshPhysicalMaterialParameters) =>
  new THREE.MeshPhysicalMaterial({ roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, ...o });
const film = (o: THREE.MeshPhysicalMaterialParameters) =>
  new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.28, side: THREE.DoubleSide, ...o });
const metal = () => new THREE.MeshStandardMaterial({ color: '#D5D8DC', metalness: 0.9, roughness: 0.28 });

// ---------- شکل‌ها ----------

interface Build { p: PackSpec; brand: string; amount: string; res: number; seg: number }

function faceTexture(b: Build, w: number, h: number) {
  const k = b.res / Math.max(w, h);
  return canvasTexture(w * k, h * k, (g) => {
    g.fillStyle = b.p.colors[0];
    g.fillRect(0, 0, w * k, h * k);
    paintFace(g, w * k, h * k, b.p, b.brand, b.amount);
  });
}

/** برچسبی که دور استوانه می‌پیچد؛ نوشته دقیقاً روبه‌روی ‎+z‎ می‌افتد */
function wrapTexture(b: Build, r: number, h: number) {
  const circ = Math.PI * 2 * r;
  const k = b.res / h;
  const w = Math.min(2048, circ * k);
  const hh = h * (w / circ);
  return canvasTexture(w, hh, (g) => {
    g.fillStyle = b.p.colors[0];
    g.fillRect(0, 0, w, hh);
    // رویه‌ی جلو و پشت، هر کدام نیمی از محیط
    for (const c of [0.5, 0, 1]) paintFace(g, w, hh, b.p, b.brand, b.amount, c * w - w * 0.16, w * 0.32, 1.9);
  });
}

function sleeve(b: Build, rTop: number, rBottom: number, h: number, y: number, mat = card) {
  const geo = new THREE.CylinderGeometry(rTop, rBottom, h, b.seg, 1, true);
  geo.rotateY(Math.PI); // درز برچسب برود پشت
  const m = new THREE.Mesh(geo, mat({ map: wrapTexture(b, (rTop + rBottom) / 2, h) }));
  m.position.y = y + h / 2;
  return m;
}

function lathe(points: [number, number][], seg: number, mat: THREE.Material) {
  // نقطه‌ها (شعاع، ارتفاع)؛ با اسپلاین نرم می‌شوند
  const curve = new THREE.CatmullRomCurve3(points.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', 0.18);
  const pts = curve.getPoints(points.length * (seg > 24 ? 6 : 3)).map((v) => new THREE.Vector2(Math.max(0.0001, v.x), v.y));
  return new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat);
}

function cylinder(r: number, h: number, y: number, seg: number, mat: THREE.Material, r2 = r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), mat);
  m.position.y = y + h / 2;
  return m;
}

function buildBox(b: Build) {
  const [w, h, d] = b.p.size;
  const geo = new RoundedBoxGeometry(w, h, d, b.seg > 24 ? 3 : 1, Math.min(w, h, d) * 0.045);
  const front = card({ map: faceTexture(b, w, h) });
  const side = card({ map: faceTexture({ ...b, res: b.res * 0.6, amount: '' }, d, h) });
  const top = card({ color: b.p.colors[0] });
  const m = new THREE.Mesh(geo, [side, side, top, top, front, front]);
  m.position.y = h / 2;
  return [m];
}

function buildCarton(b: Build) {
  const [w, h, d] = b.p.size;
  const bodyH = h * 0.74;
  const gable = h * 0.19;
  const out = buildBox({ ...b, p: { ...b.p, size: [w, bodyH, d] } }) as THREE.Object3D[];
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0);
  s.lineTo(d / 2, 0);
  s.lineTo(0.03, gable);
  s.lineTo(-0.03, gable);
  s.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(s, { depth: w * 0.985, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-w * 0.4925, bodyH - 0.005, 0);
  out.push(new THREE.Mesh(roofGeo, card({ color: b.p.colors[1] })));
  const fin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.985, h * 0.085, 0.06), card({ color: b.p.colors[0] }));
  fin.position.y = bodyH + gable + h * 0.035;
  out.push(fin);
  const cap = cylinder(w * 0.2, 0.12, 0, b.seg, gloss({ color: '#FFFFFF' }));
  cap.position.set(0, bodyH + gable * 0.56, d * 0.25);
  cap.rotation.x = Math.atan2(d / 2, gable) * 0.78;
  out.push(cap);
  return out;
}

function buildCan(b: Build) {
  const [w, h] = b.p.size;
  const r = w / 2;
  const m = metal();
  const squat = h < w;
  const lip = squat ? 0.05 : 0.07;
  const out: THREE.Object3D[] = [sleeve(b, r, r, h - lip * 2, lip, gloss)];
  const neck = squat || w > 0.8 ? r * 0.985 : r * 0.86;
  out.push(cylinder(neck, lip, h - lip, b.seg, m, r), cylinder(r, lip, 0, b.seg, m, neck));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(neck * 0.97, 0.022, 8, b.seg), m);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = h;
  out.push(rim);
  if (b.seg > 24) {
    const tab = new THREE.Mesh(new THREE.TorusGeometry(r * 0.2, 0.025, 8, 24), m);
    tab.rotation.x = Math.PI / 2;
    tab.scale.x = 0.7;
    tab.position.set(0, h + 0.02, r * 0.2);
    out.push(tab);
  }
  return out;
}

function buildBottle(b: Build) {
  const [w, h] = b.p.size;
  const r = w / 2;
  const body = lathe([
    [0.001, 0.02], [r * 0.8, 0], [r * 0.97, h * 0.04], [r, h * 0.1], [r, h * 0.24], [r * 0.97, h * 0.27],
    [r * 0.97, h * 0.56], [r, h * 0.6], [r * 0.92, h * 0.68], [r * 0.6, h * 0.8], [r * 0.36, h * 0.88], [r * 0.34, h * 0.94],
  ], b.seg, gloss({ color: b.p.body ?? b.p.colors[0] }));
  return [
    body,
    sleeve(b, r * 1.0, r * 1.0, h * 0.3, h * 0.265),
    cylinder(r * 0.42, h * 0.075, h * 0.925, b.seg, gloss({ color: b.p.cap ?? b.p.colors[1] })),
    cylinder(r * 0.46, h * 0.014, h * 0.9, b.seg, gloss({ color: b.p.cap ?? b.p.colors[1] })),
  ];
}

/** بطری پهن شوینده و شامپو؛ برچسب صاف جلوی آن می‌نشیند */
function buildFlask(b: Build, spray = false) {
  const [w, h, d] = b.p.size;
  const r = w / 2;
  const top = spray ? 0.66 : 0.8;
  const body = lathe([
    [0.001, 0.02], [r * 0.86, 0], [r, h * 0.05], [r, h * (top - 0.22)], [r * 0.94, h * (top - 0.1)],
    [r * 0.62, h * (top - 0.02)], [r * 0.34, h * top], [r * 0.32, h * (top + 0.03)],
  ], b.seg, gloss({ color: b.p.body ?? b.p.colors[0] }));
  const group = new THREE.Group();
  group.add(body);
  const lh = h * (top - 0.24);
  const lw = w * 0.86;
  const geo = new THREE.PlaneGeometry(lw, lh, 14, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sqrt(Math.max(0, r * r - pos.getX(i) ** 2)) * 1.012);
  geo.computeVertexNormals();
  const label = new THREE.Mesh(geo, card({ map: faceTexture(b, lw, lh) }));
  label.position.y = h * 0.05 + lh / 2;
  group.add(label);
  const cap = gloss({ color: b.p.cap ?? b.p.colors[1] });
  if (!spray) {
    group.add(cylinder(r * 0.44, h * 0.17, h * top, b.seg, cap, r * 0.5));
  }
  group.scale.z = d / w;
  const out: THREE.Object3D[] = [group];
  if (spray) {
    out.push(cylinder(r * 0.36, h * 0.07, h * 0.67, b.seg, cap));
    const head = new THREE.Mesh(new RoundedBoxGeometry(w * 0.82, h * 0.12, d * 0.46, 3, 0.05), gloss({ color: '#FFFFFF' }));
    head.position.set(-w * 0.1, h * 0.83, 0);
    const stem = new THREE.Mesh(new RoundedBoxGeometry(w * 0.3, h * 0.12, d * 0.4, 2, 0.04), gloss({ color: '#FFFFFF' }));
    stem.position.set(0, h * 0.76, 0);
    const trigger = new THREE.Mesh(new RoundedBoxGeometry(w * 0.09, h * 0.17, d * 0.3, 2, 0.03), cap);
    trigger.position.set(-w * 0.34, h * 0.71, 0);
    trigger.rotation.z = -0.35;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.12, 12), cap);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(-w * 0.55, h * 0.84, 0);
    out.push(head, stem, trigger, nozzle);
  }
  return out;
}

function buildJar(b: Build) {
  const [w, h] = b.p.size;
  const r = w / 2;
  return [
    lathe([[0.001, 0.02], [r * 0.84, 0], [r * 0.98, h * 0.05], [r, h * 0.12], [r, h * 0.68], [r * 0.95, h * 0.76], [r * 0.8, h * 0.82], [r * 0.8, h * 0.86]],
      b.seg, gloss({ color: b.p.body ?? b.p.colors[0], roughness: 0.1 })),
    sleeve(b, r * 1.01, r * 1.01, h * 0.5, h * 0.14),
    cylinder(r * 0.88, h * 0.14, h * 0.85, b.seg, gloss({ color: b.p.cap ?? b.p.colors[1], roughness: 0.35 })),
  ];
}

function buildTub(b: Build) {
  const [w, h] = b.p.size;
  const r = w / 2;
  const cap = gloss({ color: b.p.cap ?? b.p.colors[1] });
  return [
    sleeve(b, r * 0.97, r * 0.8, h * 0.9, 0, gloss),
    cylinder(r * 0.8, 0.02, 0, b.seg, cap),
    cylinder(r, h * 0.09, h * 0.89, b.seg, cap),
    cylinder(r * 0.86, h * 0.03, h * 0.975, b.seg, cap),
  ];
}

function buildPouch(b: Build) {
  const [w, h, d] = b.p.size;
  const hi = b.seg > 24;
  const nx = hi ? 36 : 8;
  const ny = hi ? 48 : 10;
  const geo = new THREE.PlaneGeometry(w, h, nx, ny);
  const pos = geo.attributes.position;
  const seal = 0.07;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) / w) * 2;
    const v = (pos.getY(i) / h) * 2;
    const ev = Math.min(1, Math.max(0, (1 - Math.abs(v) - seal) / (1 - seal)));
    const bulge = Math.pow(Math.max(0, 1 - u * u), 0.55) * Math.pow(ev, 0.5);
    // چین‌های ریز نزدیک دوخت بالا و پایین
    const wrinkle = hi ? Math.sin(u * 15 + Math.sign(v) * 1.2) * 0.02 * Math.pow(1 - ev, 2) * (ev > 0 ? 1 : 0) : 0;
    pos.setZ(i, (bulge * d) / 2 + wrinkle);
    // پهلوها هر جا پرتر است کمی جمع می‌شوند
    pos.setX(i, pos.getX(i) * (1 - 0.07 * Math.pow(ev, 0.5)));
    // لبه‌ی دوخت دندانه‌دار
    if (hi && Math.abs(v) > 0.999) pos.setY(i, pos.getY(i) + (Math.round(((u + 1) / 2) * nx) % 2 ? 0.018 : -0.004) * Math.sign(v));
  }
  geo.computeVertexNormals();
  const mat = film({ map: faceTexture(b, w, h) });
  const front = new THREE.Mesh(geo, mat);
  front.position.y = h / 2;
  const back = new THREE.Mesh(geo, mat);
  back.position.y = h / 2;
  back.rotation.y = Math.PI;
  return [front, back];
}

/** بستنی قیفی، نوک رو به پایین */
function buildCone(b: Build) {
  const [w, h] = b.p.size;
  const r = w / 2;
  const cap = gloss({ color: b.p.cap ?? b.p.colors[1] });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 0.98, b.seg, 12, 0, Math.PI * 2, 0, Math.PI / 2), cap);
  dome.scale.y = 0.34;
  dome.position.y = h * 0.9;
  return [
    cylinder(r * 1.06, h * 0.05, h * 0.86, b.seg, cap),
    dome,
    sleeve(b, r * 0.99, r * 0.07, h * 0.87, 0, film),
  ];
}

const BUILDERS: Record<PackSpec['shape'], (b: Build) => THREE.Object3D[]> = {
  box: buildBox, carton: buildCarton, can: buildCan, bottle: buildBottle,
  flask: (b) => buildFlask(b), spray: (b) => buildFlask(b, true),
  jar: buildJar, tub: buildTub, pouch: buildPouch, cone: buildCone,
};

export function buildPack(p: { id: string; brand?: string; amount?: string; pack: PackSpec }, quality: 'high' | 'low' = 'high') {
  const hi = quality === 'high';
  const group = new THREE.Group();
  group.name = p.id;
  group.add(...BUILDERS[p.pack.shape]({
    p: p.pack, brand: p.brand ?? '', amount: p.amount ?? '', res: hi ? 1024 : 160, seg: hi ? 64 : 14,
  }));
  return group;
}

export async function loadLabelFonts() {
  await Promise.all([document.fonts.load('40px Lalezar', 'آزادی'), document.fonts.load('800 40px Vazirmatn', 'آزادی')]);
}

/** لکه‌ی سایه‌ی نرم زیر یک جسم */
export function blobShadow(w: number, d: number, opacity = 0.35) {
  const tex = canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(0,0,0,1)');
    r.addColorStop(0.45, 'rgba(0,0,0,.6)');
    r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

export { canvasTexture };
