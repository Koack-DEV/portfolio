// Boîte à outils : primitives, matières partagées, arbres, et fusion des pièces fixes.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { cv, canvas, rnd } from './textures.js';

export { T, canvas, rnd };
export const temps = { value: 0 };
const texs = {};
export function tex(k, rx = 1, ry = rx, col = true) {
  const id = typeof k === 'string' ? k : null;
  const make = (src) => {
    const t = src || new T.CanvasTexture(id ? cv(id) : k);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    t.colorSpace = col ? T.SRGBColorSpace : T.NoColorSpace;
    return t;
  };
  if (!id) return make();
  const key = [id, rx, ry, col].join();
  if (texs[key]) return texs[key];
  const base = texs[id + col] || (texs[id + col] = make());
  const t = base.clone();
  t.needsUpdate = true;
  return (texs[key] = make(t));
}
const cache = new Map();
export function M(color, rough = 0.7, o = {}) {
  const key = color + rough + Object.entries(o).map(([k, v]) => k + (v?.uuid || (Array.isArray(v) ? Math.random() : v))).join();
  if (!cache.has(key)) cache.set(key, new T.MeshStandardMaterial({ color, roughness: rough, ...o }));
  return cache.get(key);
}
const noise = (r = 1) => tex('noise', r, r, false);
const wood = tex('wood');
// une feuille : un losange à deux faces
export const leafG = (() => {
  const g = new T.BufferGeometry(), P = [], N = [];
  const a = [1, 0, 0], b = [0, 0.25, 0.72], c = [-1, 0, 0], d = [0, 0.25, -0.72];
  for (const [t, n] of [[[a, d, b], 1], [[c, b, d], 1], [[a, b, d], -1], [[c, d, b], -1]]) t.forEach((v) => (P.push(...v), N.push(0, n, 0)));
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  return g;
})();
// Feuillage : les feuilles bougent au vent et prennent la lumière comme un volume, pas une à une.
function feuille(m, rond) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = temps;
    s.vertexShader = 'uniform float uT;\n' + (rond ? 'attribute vec3 aN;\n' : '') + s.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      #ifdef USE_INSTANCING
      ${rond ? 'objectNormal=normalize(mix(objectNormal, transpose(mat3(instanceMatrix))*aN*14., .8));' : ''}
      #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float w=sin(uT*1.7+instanceMatrix[3].x*2.3+instanceMatrix[3].z*1.9)*.5+sin(uT*3.1+instanceMatrix[3].y*5.)*.3;
      transformed+=vec3(.22,.12,.18)*w;
      #endif`);
  };
  return m;
}
export const leafM = feuille(new T.MeshStandardMaterial({ color: '#fff', roughness: 0.85 }), true);
export const leafF = feuille(new T.MeshStandardMaterial({ color: '#fff', roughness: 0.85 }), false);
const S = {
  white: M('#fafafa', 0.6),
  dark: M('#2b2d30', 0.5),
  metal: M('#a4a8ad', 0.28, { metalness: 0.92 }),
  steel: M('#34373b', 0.42, { metalness: 0.65 }),
  stone: M('#d3c9b8', 0.9),
  wall: M('#f4f1ea', 0.95, { bumpMap: noise(0.7), bumpScale: 0.6 }),
  copper: M('#c57a4c', 0.3, { metalness: 0.9 }),
  oak: M('#c69b6d', 0.6, { map: wood }),
  grass: M('#84ad5c', 1, { bumpMap: noise(3), bumpScale: 3 }),
  glass: new T.MeshPhysicalMaterial({ color: '#bcd2da', roughness: 0.04, transparent: true, opacity: 0.24, envMapIntensity: 1.6, depthWrite: false }),
};
export const mats0 = S;

export function atelier(parent) {
  const group = new T.Group();
  parent.add(group);
  const views = {}, mats = {}, opens = {}, ticks = [], parts = {}, lights = [];
  const feuillages = [];
  let ctlFn = null;
  const add = (p, g, m, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = !m.transparent;
    o.receiveShadow = true;
    p.add(o);
    return o;
  };
  let off = 0;
  const uvw = (g, w, h, d) => {
    const q = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, D = [w, h, d];
    off += 0.37;
    for (let i = 0; i < u.count; i++) {
      const N = [n.getX(i), n.getY(i), n.getZ(i)].map(Math.abs), k = N.indexOf(Math.max(...N)), P = [q.getX(i), q.getY(i), q.getZ(i)];
      let [a, b] = [0, 1, 2].filter((j) => j !== k);
      if (D[b] > D[a]) [a, b] = [b, a];
      u.setXY(i, P[a] / 2.4 + off, P[b] / 0.6 + off * 1.7);
    }
    return g;
  };
  const E = {
    T, scene: group, group, M, tex, rnd, canvas, wood, noise, add, ...S, lights, mats, parts,
    renderer: {}, cam: {},
    sun: { position: new T.Vector3(), intensity: 1, color: new T.Color() },
    hemi: {}, floor: { position: {} }, leafM, leafF, leafG,
    V: (...a) => new T.Vector3(...a),
    home() {}, night() {}, base() {},
  };
  E.box = (p, m, w, h, d, x, y, z) => add(p, uvw(new T.BoxGeometry(w, h, d), w, h, d), m, x, y, z);
  E.pbox = (p, m, w, h, d, x, y, z) => add(p, new T.BoxGeometry(w, h, d), m, x, y, z);
  E.rbox = (p, m, w, h, d, x, y, z, r = 0.05) => add(p, uvw(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), w, h, d), m, x, y, z);
  E.cyl = (p, m, r1, r2, h, x, y, z, rx = 0, rz = 0, n = 24) => {
    const o = add(p, new T.CylinderGeometry(r1, r2, h, n), m, x, y, z);
    o.rotation.set(rx, 0, rz);
    return o;
  };
  E.sph = (p, m, r, x, y, z, s) => {
    const o = add(p, new T.SphereGeometry(r, 24, 16), m, x, y, z);
    if (s) o.scale.set(...s);
    return o;
  };
  E.tor = (p, m, R, r, x, y, z, rx = 0, ry = 0, arc = 6.2832) => {
    const o = add(p, new T.TorusGeometry(R, r, 10, 40, arc), m, x, y, z);
    o.rotation.set(rx, ry, 0);
    return o;
  };
  E.grp = (p, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  };
  E.poly = (pts) => {
    const s = new T.Shape();
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return s;
  };
  E.ext = (p, m, s, d, x = 0, y = 0, z = 0, { holes = [], b = 0, cs = 16 } = {}) => {
    const H = s.getPoints ? s : E.poly(s);
    holes.forEach((h) => H.holes.push(h.getPoints ? h : new T.Path(E.poly(h).getPoints())));
    return add(p, new T.ExtrudeGeometry(H, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: cs }), m, x, y, z);
  };
  E.rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  E.lathe = (p, m, pts, x = 0, y = 0, z = 0, n = 36) => add(p, new T.LatheGeometry(pts.map((a) => new T.Vector2(...a)), n), m, x, y, z);
  E.tube = (p, m, pts, r, closed = false, n = 0) => add(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a)), closed), n || pts.length * 8, r, 8, closed), m);
  const Y = new T.Vector3(0, 1, 0);
  E.bar = (p, m, a, b, r, n = 10) => {
    const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), o = add(p, new T.CylinderGeometry(r, r, d.length(), n), m);
    o.position.copy(A).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(Y, d.normalize());
    return o;
  };
  // poutre carrée entre deux points
  E.beam = (p, m, a, b, w, h = w) => {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), o = E.box(p, m, L, h, w, 0, 0, 0);
    o.position.copy(A).add(B).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), B.sub(A).normalize());
    return o;
  };
  E.pipe = (p, m, pts, r) => pts.forEach((a, i) => {
    if (i) {
      E.bar(p, m, pts[i - 1], a, r, 14);
      if (i < pts.length - 1) E.sph(p, m, r * 1.02, ...a);
    }
  });
  E.part = (k, view) => {
    const g = parts[k] || (parts[k] = E.grp(group));
    if (view) views[k] = view;
    return g;
  };
  E.mat = (k, o = {}, rough = 0.55) => {
    const m = new T.MeshStandardMaterial({ color: '#fff', roughness: rough, ...o });
    (mats[k] || (mats[k] = [])).push(m);
    return m;
  };
  E.use = (k, m) => ((mats[k] || (mats[k] = [])).push(m), m);
  E.open = (k, f) => (opens[k] || (opens[k] = [])).push(f);
  E.ouvre = (k, v) => (opens[k] || []).forEach((f) => f(v));
  E.tick = (f) => ticks.push(f);
  E.ctl = (f) => (ctlFn = f);
  E.light = (x, y, z, i = 5, c = '#ffd9a8', d = 7) => {
    const l = { position: new T.Vector3(x, y, z), intensity: i, color: new T.Color(c), distance: d };
    lights.push(l);
    return l;
  };
  E.wallH = (p, m, pts, holes, t, x, y, z, ry = 0) => {
    const o = E.ext(p, m, pts, t, x, y, z, { holes });
    o.rotation.y = ry;
    return o;
  };
  E.blob = (p, x, y, z, r, { h = 0.25, s = 0.42, l = 0.17, n = 0, core = '#4f7a35' } = {}) => {
    const g = E.grp(p, x, y, z);
    add(g, new T.SphereGeometry(r * 0.96, 14, 10), M(core, 1));
    n = Math.round((n || 110 + r * 230) * 2.3);
    const o = new T.Object3D(), c = new T.Color(), F = { g, m: [], c: [], v: [] };
    for (let j = 0; j < n; j++) {
      const u = rnd() * 2 - 1, t = rnd() * 6.283, q = Math.sqrt(1 - u * u), R = r * (0.86 + rnd() * 0.22);
      o.position.set(q * Math.cos(t) * R, u * R, q * Math.sin(t) * R);
      o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
      const k = (0.075 + rnd() * 0.06) * (0.75 + r * 0.45);
      o.scale.set(k * 1.7, k, k * 1.5);
      o.updateMatrix();
      F.m.push(o.matrix.clone());
      c.setHSL(h + rnd() * 0.04, s + rnd() * 0.12, l + rnd() * 0.1 + u * 0.04);
      F.c.push(c.r, c.g, c.b);
      F.v.push(new T.Vector3(q * Math.cos(t), u + 0.12, q * Math.sin(t)).normalize());
    }
    feuillages.push(F);
    return g;
  };
  E.tree = (p, x, z, s = 1, o) => {
    const g = E.grp(p, x, 0, z);
    E.cyl(g, M('#7a5a42', 1), 0.07 * s, 0.13 * s, 1.7 * s, 0, 0.8 * s, 0, 0, 0, 10);
    [[0, 2.3, 0, 0.85], [0.5, 2, 0.25, 0.6], [-0.5, 2.05, -0.1, 0.62], [0.1, 2.95, -0.1, 0.58], [-0.1, 1.95, 0.5, 0.52]]
      .forEach(([a, b, c, r]) => E.blob(g, a * s, b * s, c * s, r * s, o));
    return g;
  };
  E.tint = (k, c, w) => (mats[k] || []).forEach((m) => {
    if (m.userData.fixed) return;
    m.color.set(c);
    if (m.userData.keep) return;
    m.map = w === 1 ? wood : null;
  });
  // Plans de coupe : écrits en coordonnées locales par les scènes, replacés dans le monde ici.
  const plans = [];
  const pose = (v) => {
    plans.forEach((p) => p.w.copy(p.l));
    ctlFn?.(v);
    plans.forEach((p) => {
      p.l.copy(p.w);
      p.w.applyMatrix4(group.matrixWorld);
    });
  };
  let last = null;
  E.set = (v) => {
    if (last !== null && Math.abs(v - last) < 1e-4) return false;
    last = v;
    pose(v);
    return true;
  };
  E.anime = (dt, t) => ticks.forEach((f) => f(dt, t));
  // Tout ce qui ne bouge jamais est fusionné par matière : quelques appels de dessin au lieu de centaines.
  E.fige = (vals = [0, 0.13, 0.31, 0.5, 0.77, 1]) => {
    group.updateMatrixWorld(true);
    group.traverse((o) => o.material?.clippingPlanes?.forEach((w) => {
      if (!plans.some((p) => p.w === w)) plans.push({ w, l: w.clone() });
    }));
    const m0 = new T.Matrix4();
    const racine = (o) => {
      let q = o.parent;
      while (q !== group && !q.userData.bloc) q = q.parent;
      return q;
    };
    const L = [];
    group.traverse((o) => o.isMesh && !o.isInstancedMesh && L.push(o));
    const seen = L.map(() => null), dyn = new Set();
    vals.forEach((v, i) => {
      pose(v);
      ticks.forEach((f) => f(0.016, i * 0.7));
      group.updateMatrixWorld(true);
      L.forEach((o, j) => {
        let vis = true;
        const R = racine(o);
        for (let q = o; q !== R; q = q.parent) vis &&= q.visible;
        const s = m0.copy(R.matrixWorld).invert().multiply(o.matrixWorld).elements.map((e) => e.toFixed(3)).join() + vis;
        if (seen[j] && seen[j] !== s) dyn.add(o);
        seen[j] = s;
        o.userData.vis = vis;
      });
    });
    const B = new Map(), m4 = new T.Matrix4();
    L.forEach((o) => {
      if (dyn.has(o) || o.userData.libre) return;
      if (o.userData.vis) {
        const g = o.geometry.clone();
        if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
        if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        g.morphAttributes = {};
        g.clearGroups();
        const R = racine(o);
        m4.copy(R.matrixWorld).invert().multiply(o.matrixWorld);
        g.applyMatrix4(m4);
        if (m4.determinant() < 0) {
          const ix = g.index.array;
          for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
        }
        const k = R.uuid + o.material.uuid + o.castShadow + o.receiveShadow + o.renderOrder;
        if (!B.has(k)) B.set(k, { R, m: o.material, c: o.castShadow, r: o.receiveShadow, ro: o.renderOrder, g: [] });
        B.get(k).g.push(g);
      }
      o.removeFromParent();
    });
    for (const b of B.values()) {
      const o = new T.Mesh(b.g.length > 1 ? mergeGeometries(b.g) : b.g[0], b.m);
      o.castShadow = b.c;
      o.receiveShadow = b.r;
      o.renderOrder = b.ro;
      b.R.add(o);
    }
    // feuillages : regroupés par tronçon de rue
    const ch = new Map(), n3 = new T.Matrix3(), v = new T.Vector3();
    group.updateMatrixWorld(true);
    const inv = group.matrixWorld.clone().invert();
    feuillages.forEach((F) => {
      const k = Math.floor(v.setFromMatrixPosition(F.g.matrixWorld).x / 26);
      if (!ch.has(k)) ch.set(k, []);
      ch.get(k).push(F);
    });
    for (const L of ch.values()) {
      const n = L.reduce((a, F) => a + F.m.length, 0), g = leafG.clone(), aN = new Float32Array(n * 3), im = new T.InstancedMesh(g, leafM, n);
      im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(L.flatMap((F) => F.c)), 3);
      let i = 0;
      for (const F of L) {
        const M0 = new T.Matrix4().multiplyMatrices(inv, F.g.matrixWorld);
        n3.setFromMatrix4(M0);
        F.m.forEach((q, j) => {
          im.setMatrixAt(i, m4.multiplyMatrices(M0, q));
          v.copy(F.v[j]).applyMatrix3(n3).normalize().toArray(aN, i * 3);
          i++;
        });
      }
      g.setAttribute('aN', new T.InstancedBufferAttribute(aN, 3));
      im.receiveShadow = true;
      group.add(im);
    }
    last = null;
    return { mobiles: dyn.size, fixes: B.size };
  };
  return E;
}
