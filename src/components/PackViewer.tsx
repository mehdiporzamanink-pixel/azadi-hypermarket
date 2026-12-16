'use client';
import { useEffect, useRef, useState } from 'react';
import { packOf, type Product } from '../lib/product';
import { Pic } from './ui';

/** بسته‌ی کالا که با انگشت یا موس می‌چرخد */
export function PackViewer({ p }: { p: Product }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (p.photo) return; // عکس واقعی جای بسته‌ی سه‌بعدی را می‌گیرد
    const spec = packOf(p);
    let stop = () => {};
    let dead = false;
    (async () => {
      try {
        const [THREE, { RoomEnvironment }, { buildPack, blobShadow, loadLabelFonts }] = await Promise.all([
          import('three'),
          import('three/examples/jsm/environments/RoomEnvironment.js'),
          import('../three/packs'),
        ]);
        await loadLabelFonts();
        if (dead || !box.current) return;
        const el = box.current;
        const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        r.toneMapping = THREE.NeutralToneMapping;
        r.setPixelRatio(Math.min(devicePixelRatio, 2));
        const scene = new THREE.Scene();
        const pm = new THREE.PMREMGenerator(r);
        scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
        scene.environmentIntensity = 0.75;
        const sun = new THREE.DirectionalLight('#fff', 1.7);
        sun.position.set(-3, 5, 6);
        scene.add(sun);
        const pack = buildPack({ id: p.id, pack: spec }, 'high');
        const [w, h, d] = spec.size;
        pack.scale.setScalar(Math.min(2.15 / h, 1.85 / Math.max(w, d)));
        pack.rotation.y = ['box', 'carton', 'pouch'].includes(spec.shape) ? 0.38 : 0.12;
        scene.add(pack, blobShadow(2.3, 1.7, 0.36));
        const cam = new THREE.PerspectiveCamera(16, 1, 0.1, 100);
        cam.position.set(0, 2.5, 10);
        cam.lookAt(0, 1.08, 0);
        const draw = () => r.render(scene, cam);
        const ro = new ResizeObserver(() => { r.setSize(el.clientWidth, el.clientWidth); draw(); });
        ro.observe(el);
        const c = r.domElement;
        el.append(c);

        let x = 0;
        let v = 0;
        let drag = false;
        let raf = 0;
        const spin = () => {
          pack.rotation.y += v;
          v *= 0.94;
          draw();
          raf = !drag && Math.abs(v) > 0.0005 ? requestAnimationFrame(spin) : 0;
        };
        c.onpointerdown = (e) => { drag = true; x = e.clientX; c.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); };
        c.onpointermove = (e) => {
          if (!drag) return;
          v = (e.clientX - x) * 0.011;
          x = e.clientX;
          pack.rotation.y += v;
          draw();
        };
        c.onpointerup = c.onpointercancel = () => { drag = false; spin(); };
        // یک دور کامل در شروع، تا معلوم شود می‌چرخد
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { v = Math.PI * 2 * 0.06; spin(); }
        setReady(true);
        stop = () => { cancelAnimationFrame(raf); ro.disconnect(); pm.dispose(); r.dispose(); c.remove(); };
      } catch { /* بدون WebGL همان تصویر ثابت می‌ماند */ }
    })();
    return () => { dead = true; stop(); };
  }, [p]);

  return (
    <div className="viewer" ref={box} data-ready={ready}>
      <Pic p={p} size={560} eager />
      {ready && <p>بکش تا بچرخه</p>}
    </div>
  );
}
