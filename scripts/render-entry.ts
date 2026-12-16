import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PRODUCTS, PRODUCT_BY_ID } from '../src/data/products';
import { KIND_IDS, VARIANTS, kindPack } from '../src/data/kinds';
import type { SubId } from '../src/lib/classify';
import { blobShadow, buildPack, loadLabelFonts } from '../src/three/packs';
import { drawMark, markWidth } from '../src/lib/logo';
import { createStore } from '../src/three/store';

const SIZE = 560;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(SIZE, SIZE);
renderer.setPixelRatio(2);
renderer.toneMapping = THREE.NeutralToneMapping;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.75;
const key = new THREE.DirectionalLight('#fff', 1.7);
key.position.set(-3, 5, 6);
scene.add(key);
const camera = new THREE.PerspectiveCamera(16, 1, 0.1, 100);

function renderProduct(id: string) {
  const [sub, v] = id.split('-');
  const p = PRODUCT_BY_ID.get(id) ?? { id, pack: kindPack(sub as SubId, Number(v)) };
  const pack = buildPack(p, 'high');
  pack.rotation.y = ['box', 'carton', 'pouch'].includes(p.pack.shape) ? 0.38 : 0.12;
  const holder = new THREE.Group();
  holder.add(pack);
  const [w, h, d] = p.pack.size;
  // همه هم‌قد نمی‌شوند؛ فقط اختلاف اندازه‌ها ملایم می‌شود
  const s = Math.min(2.15 / h, 1.85 / Math.max(w, d));
  holder.scale.setScalar(s * (h < 0.9 ? 0.86 : 1));
  const foot = p.pack.shape === 'cone' ? 0.5 : 1;
  const shade = blobShadow(w * 1.4 * foot, d * 1.8 * foot, 0.42);
  shade.rotation.z = 0.38;
  shade.position.y = 0.004;
  holder.add(shade);
  scene.add(holder);
  // کف بسته همیشه روی یک خط می‌نشیند تا روی قفسه هم‌تراز باشند
  camera.position.set(0, 2.5, 10);
  camera.lookAt(0, 1.08, 0);
  renderer.setClearColor(0x000000, 0);
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  out.width = out.height = SIZE;
  const g = out.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(renderer.domElement, 0, 0, SIZE, SIZE);
  scene.remove(holder);
  return out.toDataURL('image/webp', 0.86);
}

Object.assign(window, {
  productIds: async () => { await loadLabelFonts(); return PRODUCTS.map((p) => p.id); },
  kindIds: () => KIND_IDS.flatMap((k) => Array.from({ length: VARIANTS }, (_, i) => `${k}-${i}`)),
  renderProduct,
  iconCanvas: (n: number) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    c.style.cssText = 'position:absolute;inset:0';
    const h = (n * 0.9 * 560) / 724;
    drawMark(c.getContext('2d')!, (n - markWidth(h)) / 2, (n - h) / 2, h);
    return c;
  },
  // یک قاب ثابت از ماکت، برای پوستر و تصویر اشتراک‌گذاری
  renderStore: async (w: number, h: number) => {
    document.querySelector('canvas')?.remove();
    const c = document.createElement('canvas');
    c.style.cssText = `position:absolute;inset:0;width:${w}px;height:${h}px`;
    document.body.prepend(c);
    const s = await createStore(c, () => {}, { reducedMotion: true });
    s.resize(w, h);
    s.setActive(true);
    await new Promise((r) => setTimeout(r, 500));
    s.setActive(false);
  },
});
