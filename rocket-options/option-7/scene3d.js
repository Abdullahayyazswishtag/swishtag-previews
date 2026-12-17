import * as THREE from '../_kit6/three.module.min.js';
import { RoomEnvironment } from '../_kit6/RoomEnvironment.js';
const R7 = window.R7 || (window.R7 = {});
const cv = document.getElementById('gl');
let renderer = null;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); if (!renderer.getContext()) throw new Error('no gl'); } catch (e) { renderer = null; R7.failed = true; cv.style.display = 'none'; }
if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100); cam.position.set(0, 0, 12);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2ff, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.3); key.position.set(4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc2ff02, 1.6); rim.position.set(-6, 1, -5); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xffc89a, 0.9); rim2.position.set(6, -2, -4); scene.add(rim2);
  const rocket = new THREE.Group(), inner = new THREE.Group(); rocket.add(inner); scene.add(rocket); inner.position.y = -0.1;
  const M = (o) => new THREE.MeshPhysicalMaterial(o);
  const white = M({ color: 0xf3f4f8, metalness: 0.35, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 });
  const orange = M({ color: 0xf37f2b, metalness: 0.25, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.1 });
  const lime = M({ color: 0xc2ff02, metalness: 0.2, roughness: 0.32, emissive: 0x5a7a00, emissiveIntensity: 0.3, clearcoat: 0.6 });
  const graphite = M({ color: 0x2a2c31, metalness: 0.85, roughness: 0.26, side: THREE.DoubleSide });
  const chrome = M({ color: 0xdfe3ea, metalness: 1, roughness: 0.1 });
  const glass = M({ color: 0x22c3b5, metalness: 0.1, roughness: 0.03, clearcoat: 1, emissive: 0x0a6a66, emissiveIntensity: 0.55 });
  const add = (g, m, f) => { const o = new THREE.Mesh(g, m); if (f) f(o); inner.add(o); return o; };
  const np = []; for (let i = 24; i >= 0; i--) { const t = i / 24; np.push(new THREE.Vector2(Math.max(0.0001, 0.42 * Math.pow(Math.sin(t * Math.PI / 2), 0.85)), 2.05 - t * 0.92)); }
  np.reverse();
  const nosePts = np.slice().sort((a, b) => a.y - b.y);
  add(new THREE.LatheGeometry(nosePts, 72), orange);
  add(new THREE.CylinderGeometry(0.42, 0.39, 2.5, 72, 1, true), white, o => o.position.y = -0.12);
  add(new THREE.CylinderGeometry(0.428, 0.428, 0.06, 72, 1, true), graphite, o => o.position.y = 1.1);
  add(new THREE.CylinderGeometry(0.426, 0.424, 0.14, 72, 1, true), lime, o => o.position.y = 0.05);
  add(new THREE.CylinderGeometry(0.396, 0.396, 0.05, 72, 1, true), graphite, o => o.position.y = -1.0);
  const nz = [[0.35, -1.85], [0.33, -1.78], [0.26, -1.56], [0.2, -1.42], [0.36, -1.375], [0.39, -1.37]].map(p => new THREE.Vector2(p[0], p[1]));
  add(new THREE.LatheGeometry(nz, 64), graphite);
  add(new THREE.CircleGeometry(0.31, 48), new THREE.MeshBasicMaterial({ color: 0xffd28a, toneMapped: false, side: THREE.DoubleSide }), o => { o.rotation.x = Math.PI / 2; o.position.y = -1.8; });
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.6, -0.55); sh.quadraticCurveTo(0.72, -0.95, 0.66, -1.14); sh.lineTo(0.5, -1.02); sh.lineTo(0, -0.82); sh.lineTo(0, 0);
  const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }); fg.translate(0.37, 0, -0.025);
  for (let k = 0; k < 4; k++) { const w = new THREE.Group(); w.rotation.y = k * Math.PI / 2; w.position.y = -0.45; const f = new THREE.Mesh(fg, orange); w.add(f); inner.add(w); }
  add(new THREE.TorusGeometry(0.13, 0.028, 16, 48), chrome, o => o.position.set(0, 0.72, 0.41));
  add(new THREE.SphereGeometry(0.12, 32, 16), glass, o => { o.position.set(0, 0.72, 0.4); o.scale.z = 0.35; });
  const glow = new THREE.PointLight(0xffa040, 0, 5, 2); glow.position.set(0, -2.2, 0.4); inner.add(glow);
  const sp = (k, d) => ({ x: 0, v: 0, t: 0, k, d, step(dt) { const h = dt / 2; for (let j = 0; j < 2; j++) { const a = this.k * (this.t - this.x) - this.d * this.v; this.v += a * h; this.x += this.v * h; } return this.x; } });
  const yaw = sp(16, 6), pitch = sp(16, 6), roll = sp(16, 6), lift = sp(10, 5);
  let W = 0, H = 0, wpp = 1;
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
  function resize() { const r = cv.getBoundingClientRect(); if (r.width === W && r.height === H) return; W = r.width; H = r.height; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  let last = performance.now(), t = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; resize();
    const L = (window.RK && RK.layout) ? RK.layout(W, H) : { rx: W * 0.72, ry: H * 0.44, rh: H * 0.46 };
    const vh = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); wpp = vh / H;
    const sc = L.rh * wpp / 3.9; rocket.scale.setScalar(sc);
    const thr = R7.thr || 0.3, act = window.RK ? RK.ptrActive(3000) : false, px = act ? RK.ptr.x : Math.sin(t * 0.4) * 0.6, py = act ? RK.ptr.y : Math.sin(t * 0.3) * 0.3;
    yaw.t = t * 0.35 + px * 1.3; pitch.t = py * 0.32; roll.t = -px * 0.28; lift.t = thr; yaw.step(dt); pitch.step(dt); roll.step(dt); lift.step(dt);
    const rum = 0.004 + 0.012 * Math.max(0, lift.x - 0.3);
    rocket.position.set((L.rx - W / 2) * wpp + (Math.random() - 0.5) * rum * 3, -(L.ry - H / 2) * wpp + Math.sin(t * 0.9) * 0.05 + (lift.x - 0.3) * 0.35 + (Math.random() - 0.5) * rum * 3, 0);
    rocket.rotation.set(pitch.x, 0, roll.x); inner.rotation.y = yaw.x;
    glow.intensity = 2 + 6 * thr;
    renderer.render(scene, cam);
    rocket.updateMatrixWorld(true);
    vA.set(0, -1.84, 0); inner.localToWorld(vA); vA.project(cam);
    vB.set(0, -1.1, 0); inner.localToWorld(vB); vB.project(cam);
    vC.set(0.3, -1.84, 0); inner.localToWorld(vC); vC.project(cam);
    const nx = (vA.x + 1) / 2 * W, ny = (1 - vA.y) / 2 * H, ux = (vB.x + 1) / 2 * W, uy = (1 - vB.y) / 2 * H;
    R7.nx = nx; R7.ny = ny; R7.ang = Math.atan2(-(nx - ux), ny - uy); R7.nw = Math.max(L.rh * 0.08, Math.hypot((vC.x - vA.x) / 2 * W, (vC.y - vA.y) / 2 * H) * 1.9); R7.ok = true;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}