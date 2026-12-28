import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const canvas = (w, h, d) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  d(c.getContext('2d'), w, h);
  return c;
};
function grain(g, x, y, w, h, s) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = `hsl(34 24% ${s}%)`;
  g.fillRect(x, y, w, h);
  for (let i = 0; i < h * 0.7; i++) {
    const yy = y + rnd() * h,
      a = rnd() * 5,
      f = 0.004 + rnd() * 0.008,
      p = rnd() * 9;
    g.strokeStyle = `hsla(26,38%,${rnd() < 0.75 ? 34 : 92}%,${0.05 + rnd() * 0.13})`;
    g.lineWidth = 0.5 + rnd() * 1.6;
    g.beginPath();
    for (let xx = x; xx <= x + w; xx += 16) g.lineTo(xx, yy + Math.sin(xx * f + p) * a);
    g.stroke();
  }
  g.restore();
}
const C = {
  wood: () => canvas(1024, 256, (g, w, h) => grain(g, 0, 0, w, h, 84)),
  plank: () =>
    canvas(1024, 1024, (g, w, h) => {
      const n = 8,
        ph = h / n;
      for (let r = 0; r < n; r++) {
        for (let x = (r % 3) * -230 - 60; x < w; x += 512) {
          grain(g, x, r * ph, 512, ph, 76 + rnd() * 13);
          g.fillStyle = 'rgba(50,28,12,.5)';
          g.fillRect(x, r * ph, 2, ph);
        }
        g.fillRect(0, r * ph, w, 2);
      }
    }),
  tile: () =>
    canvas(1024, 1024, (g, w, h) => {
      const n = 16,
        s = h / n;
      for (let r = 0; r < n; r++)
        for (let c = -1; c < n; c++) {
          const x = c * s + ((r % 2) * s) / 2,
            l = 62 + rnd() * 24;
          g.fillStyle = `hsl(${14 + rnd() * 10} 16% ${l}%)`;
          g.fillRect(x, r * s, s, s);
          const q = g.createLinearGradient(0, r * s, 0, r * s + s);
          q.addColorStop(0, 'rgba(0,0,0,.42)');
          q.addColorStop(0.25, 'rgba(0,0,0,0)');
          q.addColorStop(1, 'rgba(255,255,255,.12)');
          g.fillStyle = q;
          g.fillRect(x, r * s, s, s);
          g.fillStyle = 'rgba(20,10,5,.45)';
          g.fillRect(x, r * s, 2, s);
        }
    }),
  noise: () =>
    canvas(512, 512, (g, w, h) => {
      const d = g.createImageData(w, h);
      for (let i = 0; i < d.data.length; i += 4) {
        d.data[i] = d.data[i + 1] = d.data[i + 2] = 205 + rnd() * 50;
        d.data[i + 3] = 255;
      }
      g.putImageData(d, 0, 0);
    }),
  brick: () =>
    canvas(1024, 1024, (g, w, h) => {
      g.fillStyle = '#d9d4cb';
      g.fillRect(0, 0, w, h);
      const n = 12,
        bh = h / n,
        bw = w / 5;
      for (let r = 0; r < n; r++)
        for (let c = -1; c < 5; c++) {
          g.fillStyle = `hsl(${28 + rnd() * 8} 10% ${70 + rnd() * 14}%)`;
          g.fillRect(c * bw + ((r % 2) * bw) / 2 + 5, r * bh + 5, bw - 10, bh - 10);
        }
    }),
  marble: () =>
    canvas(1024, 1024, (g, w, h) => {
      g.fillStyle = '#f6f5f3';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) {
        let x = rnd() * w,
          y = rnd() * h,
          a = 0.6 + rnd() * 0.5;
        g.strokeStyle = `rgba(90,94,102,${0.08 + rnd() * 0.3})`;
        g.lineWidth = 0.6 + rnd() * rnd() * 7;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 26; k++) {
          a += (rnd() - 0.5) * 0.6;
          x += Math.cos(a) * 22;
          y += Math.sin(a) * 22;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    }),
  square: () =>
    canvas(512, 512, (g, w, h) => {
      g.fillStyle = '#8f8a80';
      g.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++) {
          g.fillStyle = `hsl(40 8% ${92 + rnd() * 7}%)`;
          g.fillRect(c * 128 + 3, r * 128 + 3, 122, 122);
        }
    }),
};
const cc = {};
export const cv = (k) => cc[k] || (cc[k] = C[k]());
export function create(host, build, { onPick, reduced, side = 1 }) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.86;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  host.append(renderer.domElement);
  const scene = new T.Scene();
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 160);
  const tex = (k, rx = 1, ry = rx, col = true) => {
    const t = new T.CanvasTexture(typeof k === 'string' ? cv(k) : k);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    if (col) t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const M = (color, rough = 0.7, o = {}) => new T.MeshStandardMaterial({ color, roughness: rough, ...o });
  const wood = tex('wood'),
    noise = (r = 1) => tex('noise', r, r, false);
  const E = {
    T,
    scene,
    cam,
    renderer,
    M,
    tex,
    rnd,
    canvas,
    wood,
    noise,
    V: (...a) => new T.Vector3(...a),
    white: M('#fafafa', 0.6),
    dark: M('#2b2d30', 0.5),
    metal: M('#a4a8ad', 0.28, { metalness: 0.92 }),
    steel: M('#34373b', 0.42, { metalness: 0.65 }),
    stone: M('#cfc9bf', 0.9),
    wall: M('#f4f1ea', 0.95, { bumpMap: noise(0.7), bumpScale: 0.6 }),
    copper: M('#c57a4c', 0.3, { metalness: 0.9 }),
    oak: M('#c69b6d', 0.6, { map: wood }),
    grass: M('#86a06f', 1, { bumpMap: noise(3), bumpScale: 4 }),
    glass: new T.MeshPhysicalMaterial({
      color: '#bcd2da',
      roughness: 0.04,
      transparent: true,
      opacity: 0.28,
      envMapIntensity: 2.2,
      depthWrite: false,
    }),
  };
  const views = {},
    mats = {},
    opens = {},
    ticks = [],
    parts = {};
  let ctlFn = null,
    home = { t: [0, 1, 0], d: [-0.4, 0.3, 1], r: [6, 4] };
  const add = (E.add = (p, g, m, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = !m.transparent;
    o.receiveShadow = true;
    p.add(o);
    return o;
  });
  let off = 0;
  const uvw = (g, w, h, d) => {
    const q = g.attributes.position,
      n = g.attributes.normal,
      u = g.attributes.uv,
      S = [w, h, d];
    off += 0.37;
    for (let i = 0; i < u.count; i++) {
      const N = [n.getX(i), n.getY(i), n.getZ(i)].map(Math.abs),
        k = N.indexOf(Math.max(...N)),
        P = [q.getX(i), q.getY(i), q.getZ(i)];
      let [a, b] = [0, 1, 2].filter((j) => j !== k);
      if (S[b] > S[a]) [a, b] = [b, a];
      u.setXY(i, P[a] / 2.4 + off, P[b] / 0.6 + off * 1.7);
    }
    return g;
  };
  E.box = (p, m, w, h, d, x, y, z) => add(p, uvw(new T.BoxGeometry(w, h, d), w, h, d), m, x, y, z);
  E.pbox = (p, m, w, h, d, x, y, z) => add(p, new T.BoxGeometry(w, h, d), m, x, y, z);
  E.rbox = (p, m, w, h, d, x, y, z, r = 0.05) =>
    add(p, uvw(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), w, h, d), m, x, y, z);
  E.cyl = (p, m, r1, r2, h, x, y, z, rx = 0, rz = 0, n = 32) => {
    const o = add(p, new T.CylinderGeometry(r1, r2, h, n), m, x, y, z);
    o.rotation.set(rx, 0, rz);
    return o;
  };
  E.sph = (p, m, r, x, y, z, s) => {
    const o = add(p, new T.SphereGeometry(r, 32, 20), m, x, y, z);
    if (s) o.scale.set(...s);
    return o;
  };
  E.tor = (p, m, R, r, x, y, z, rx = 0, ry = 0, arc = 6.2832) => {
    const o = add(p, new T.TorusGeometry(R, r, 14, 56, arc), m, x, y, z);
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
    const S = s.getPoints ? s : E.poly(s);
    holes.forEach((h) => S.holes.push(h.getPoints ? h : new T.Path(E.poly(h).getPoints())));
    return add(
      p,
      new T.ExtrudeGeometry(S, {
        depth: d,
        bevelEnabled: b > 0,
        bevelSize: b,
        bevelThickness: b,
        bevelSegments: 4,
        curveSegments: cs,
      }),
      m,
      x,
      y,
      z,
    );
  };
  E.rect = (a, b, c, d) => [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ];
  E.lathe = (p, m, pts, x = 0, y = 0, z = 0, n = 48) =>
    add(
      p,
      new T.LatheGeometry(
        pts.map((a) => new T.Vector2(...a)),
        n,
      ),
      m,
      x,
      y,
      z,
    );
  E.tube = (p, m, pts, r, closed = false, n = 0) =>
    add(
      p,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          pts.map((a) => new T.Vector3(...a)),
          closed,
        ),
        n || pts.length * 10,
        r,
        10,
        closed,
      ),
      m,
    );
  const Y = new T.Vector3(0, 1, 0);
  E.bar = (p, m, a, b, r, n = 12) => {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      d = B.clone().sub(A),
      o = add(p, new T.CylinderGeometry(r, r, d.length(), n), m);
    o.position.copy(A).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(Y, d.normalize());
    return o;
  };
  E.pipe = (p, m, pts, r) =>
    pts.forEach((a, i) => {
      if (i) {
        E.bar(p, m, pts[i - 1], a, r, 16);
        if (i < pts.length - 1) E.sph(p, m, r * 1.02, ...a);
      }
    });
  E.flow = (p, pts, color, { n = 40, r = 0.03, speed = 1 } = {}) => {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(...pts[i].map((v, j) => v - pts[i - 1][j])));
    const tot = L.at(-1),
      m = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.3 }),
      im = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), m, n),
      o = new T.Object3D();
    im.frustumCulled = false;
    p.add(im);
    const F = { on: 1, speed, m, im };
    let ph = 0;
    ticks.push((dt) => {
      ph += dt * F.speed * F.on;
      im.visible = F.on > 0.02;
      for (let i = 0; i < n; i++) {
        let s = (ph + (i * tot) / n) % tot,
          k = 1;
        while (L[k] < s) k++;
        const f = (s - L[k - 1]) / (L[k] - L[k - 1]);
        o.position.set(...pts[k].map((v, j) => pts[k - 1][j] + (v - pts[k - 1][j]) * f));
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    });
    return F;
  };
  // parties, teintes, ouvertures
  E.part = (k, view) => {
    const g = parts[k] || (parts[k] = E.grp(scene));
    g.userData.k = k;
    if (view) views[k] = view;
    return g;
  };
  E.mat = (k, o = {}, rough = 0.55) => {
    const m = M('#fff', rough, o);
    (mats[k] || (mats[k] = [])).push(m);
    return m;
  };
  E.use = (k, m) => {
    (mats[k] || (mats[k] = [])).push(m);
    return m;
  };
  E.open = (k, f) => (opens[k] || (opens[k] = [])).push(f);
  E.tick = (f) => ticks.push(f);
  E.ctl = (f) => (ctlFn = f);
  E.home = (t, d, r) => (home = { t, d, r });
  E.base = (w, d, top = E.grass, x = 0, z = 0, r = 1.2, y = 0) => {
    const s = new T.Shape(),
      a = w / 2,
      b = d / 2;
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.quadraticCurveTo(a, -b, a, -b + r);
    s.lineTo(a, b - r);
    s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b);
    s.quadraticCurveTo(-a, b, -a, b - r);
    s.lineTo(-a, -b + r);
    s.quadraticCurveTo(-a, -b, -a + r, -b);
    const sl = (m, h, yy) => {
      const o = add(
        scene,
        new T.ExtrudeGeometry(s, {
          depth: h,
          bevelEnabled: true,
          bevelSize: 0.05,
          bevelThickness: 0.05,
          bevelSegments: 3,
          curveSegments: 20,
        }),
        m,
        x,
        yy,
        z,
      );
      o.rotation.x = -Math.PI / 2;
      return o;
    };
    sl(E.white, 0.22, y - 0.42);
    const t = sl(top, 0.05, y - 0.13);
    sh.position.y = y - 0.48;
    return t;
  };
  const sh = add(scene, new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: 0.13 }), 0, -0.48, 0);
  sh.rotation.x = -Math.PI / 2;
  sh.receiveShadow = true;
  E.floor = sh;
  const lg = new T.SphereGeometry(1, 7, 5);
  E.leafM = M('#fff', 0.9);
  E.blob = (p, x, y, z, r, { h = 0.25, s = 0.36, l = 0.13, n = 0, core = '#5f7a52' } = {}) => {
    const g = E.grp(p, x, y, z);
    const c0 = add(g, new T.SphereGeometry(r * 0.9, 24, 16), M(core, 1));
    n = n || Math.round(260 + r * 380);
    const im = new T.InstancedMesh(lg, E.leafM, n),
      o = new T.Object3D(),
      c = new T.Color();
    for (let j = 0; j < n; j++) {
      const u = rnd() * 2 - 1,
        t = rnd() * 6.283,
        q = Math.sqrt(1 - u * u),
        R = r * (0.86 + rnd() * 0.2);
      o.position.set(q * Math.cos(t) * R, u * R, q * Math.sin(t) * R);
      o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
      const k = 0.07 + rnd() * 0.06;
      o.scale.set(k * 1.5, k * 0.45, k);
      o.updateMatrix();
      im.setMatrixAt(j, o.matrix);
      im.setColorAt(j, c.setHSL(h + rnd() * 0.04, s + rnd() * 0.1, l + rnd() * 0.09 + u * 0.03));
    }
    im.castShadow = im.receiveShadow = true;
    g.add(im);
    g.userData.im = im;
    g.userData.core = c0;
    return g;
  };
  E.tree = (p, x, z, s = 1, o) => {
    const g = E.grp(p, x, 0, z);
    E.cyl(g, M('#7a604c', 1), 0.07 * s, 0.12 * s, 1.7 * s, 0, 0.8 * s, 0);
    [
      [0, 2.3, 0, 0.85],
      [0.5, 2, 0.25, 0.6],
      [-0.5, 2.05, -0.1, 0.62],
      [0.1, 2.95, -0.1, 0.58],
      [-0.1, 1.95, 0.5, 0.52],
    ].forEach(([a, b, c, r]) => E.blob(g, a * s, b * s, c * s, r * s, o));
    return g;
  };
  E.wallH = (p, m, pts, holes, t, x, y, z, ry = 0) => {
    const o = E.ext(p, m, pts, t, x, y, z, { holes });
    o.rotation.y = ry;
    return o;
  };
  E.light = (x, y, z, i = 5, c = '#ffd9a8', d = 7) => {
    const l = new T.PointLight(c, i, d, 2);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  const sun = (E.sun = new T.DirectionalLight('#ffeed6', 3.3));
  sun.position.set(-8, 13, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -10, near: 1, far: 45 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  const hemi = (E.hemi = new T.HemisphereLight('#eaf2ff', '#b9b19f', 0.55));
  scene.add(sun, hemi);
  E.night = (v) => {
    sun.intensity = 3.3 * (1 - v * 0.93);
    hemi.intensity = 0.55 - 0.4 * v;
    scene.environmentIntensity = 0.42 - 0.32 * v;
    sun.color.set('#ffeed6').lerp(new T.Color('#8fb0ff'), v);
    host.style.setProperty('--night', v);
  };
  build(E);
  const V3 = E.V,
    ctl = new OrbitControls(cam, renderer.domElement);
  Object.assign(ctl, {
    enableZoom: false,
    enablePan: false,
    enableDamping: true,
    dampingFactor: 0.07,
    rotateSpeed: 0.55,
    minPolarAngle: 0.5,
    maxPolarAngle: 1.53,
  });
  renderer.domElement.style.touchAction = 'pan-y';
  let W = 1,
    H = 1,
    shift = 0,
    lift = 0,
    fly = null,
    cur = null;
  const vp = V3(),
    vt = V3();
  function view(k) {
    const eff = (W - 2 * shift) / H,
      q = 0.268;
    if (!k || !views[k]) {
      const d = Math.max((home.r[1] / q) * (lift ? H / (H - lift * 2) : 1), home.r[0] / (q * eff));
      const t = V3(...home.t);
      return [
        t,
        V3(...home.d)
          .normalize()
          .multiplyScalar(d)
          .add(t),
      ];
    }
    const [x, y, z, a, b, c, d] = views[k],
      t = V3(x, y, z);
    return [
      t,
      V3(a, b, c)
        .normalize()
        .multiplyScalar(d * Math.max(1, 1.15 / eff))
        .add(t),
    ];
  }
  function go(k) {
    cur = k;
    const [t, p] = view(k);
    if (reduced) {
      cam.position.copy(p);
      ctl.target.copy(t);
      fly = null;
    } else fly = { t, p };
  }
  const spring = (x, v, to, w, dt) => {
    const e = Math.exp(-w * dt);
    for (const a of 'xyz') {
      const d = x[a] - to[a],
        q = v[a] + w * d;
      x[a] = to[a] + (d + q * dt) * e;
      v[a] = (v[a] - w * q * dt) * e;
    }
  };
  function size() {
    W = host.clientWidth;
    H = host.clientHeight;
    if (!W || !H) return;
    shift = W > 820 && side ? Math.min(170, W * 0.14) : 0;
    renderer.setSize(W, H);
    cam.aspect = W / H;
    lift = W > 560 && H > 480 ? 34 : 0;
    cam.setViewOffset(W, H, -shift * side, lift, W, H);
    cam.updateProjectionMatrix();
    const [t, p] = view(cur);
    fly = null;
    cam.position.copy(p);
    ctl.target.copy(t);
  }
  const ro = new ResizeObserver(size);
  ro.observe(host);
  size();
  if (!reduced) {
    const [t, p] = view(null);
    cam.position.sub(t).applyAxisAngle(Y, -0.75).multiplyScalar(1.25).add(t);
    fly = { t, p };
  }
  const ray = new T.Raycaster(),
    mp = new T.Vector2();
  let hov = null,
    dn = null;
  const el = renderer.domElement;
  const hit = (e) => {
    const r = el.getBoundingClientRect();
    mp.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(mp, cam);
    const l = ray
      .intersectObjects(scene.children, true)
      .find((h) => h.object !== sh && h.object.visible && !h.object.userData.ghost);
    let o = l && l.object;
    while (o && !o.userData.k) o = o.parent;
    return o ? o.userData.k : null;
  };
  const glow = (k) => {
    if (k === hov) return;
    (mats[hov] || []).forEach((m) => m.emissive && !m.userData.lit && m.emissive.set(0));
    hov = k;
    (mats[k] || []).forEach((m) => m.emissive && !m.userData.lit && m.emissive.set('#0a2c50'));
    el.style.cursor = k ? 'pointer' : 'grab';
  };
  el.style.cursor = 'grab';
  el.addEventListener('pointerdown', (e) => {
    dn = [e.clientX, e.clientY];
    fly = null;
    vp.set(0, 0, 0);
    vt.set(0, 0, 0);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) glow(hit(e));
  });
  el.addEventListener('pointerleave', () => glow(null));
  el.addEventListener('pointerup', (e) => {
    if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 8) {
      const k = hit(e);
      if (k) onPick(k);
    }
    dn = null;
  });
  const s1 = (o, to, w, dt) => {
    if (reduced) {
      o.x = to;
      return;
    }
    const e = Math.exp(-w * dt),
      d = o.x - to,
      q = o.v + w * d;
    o.x = to + (d + q * dt) * e;
    o.v = (o.v - w * q * dt) * e;
  };
  const op = {};
  for (const k in opens) op[k] = { x: 0, v: 0 };
  let cv0 = null,
    ct = 0;
  let vis = true,
    last = 0,
    time = 0;
  new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(host);
  function step(dt) {
    time += dt;
    if (fly) {
      spring(cam.position, vp, fly.p, 3.6, dt);
      spring(ctl.target, vt, fly.t, 3.6, dt);
      if (cam.position.distanceTo(fly.p) < 0.004 && vp.length() < 0.004) fly = null;
      cam.lookAt(ctl.target);
    } else ctl.update();
    for (const k in op) {
      s1(op[k], cur === k ? 1 : 0, 5, dt);
      opens[k].forEach((f) => f(op[k].x));
    }
    if (cv0 && ctlFn && (Math.abs(cv0.x - ct) > 1e-4 || cv0.d)) {
      s1(cv0, ct, 7, dt);
      if (Math.abs(cv0.x - ct) < 1e-3) cv0.x = ct;
      cv0.d = 0;
      ctlFn(cv0.x);
    }
    ticks.forEach((f) => f(reduced ? 0 : dt, time));
    renderer.render(scene, cam);
  }
  let alive = true;
  requestAnimationFrame(function frame(t) {
    if (!alive) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.04, (t - last) / 1000);
    last = t;
    if (vis) step(dt);
  });
  return {
    go,
    step,
    E,
    stop() {
      alive = false;
      ro.disconnect();
      ctl.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
    set(v) {
      ct = v;
      if (!cv0) cv0 = { x: v, v: 0, d: 1 };
    },
    tint(k, c, w) {
      (mats[k] || []).forEach((m) => {
        if (m.userData.fixed) return;
        m.color.set(c);
        if (m.userData.keep) return;
        const had = !!m.map;
        m.map = w === 1 ? wood : null;
        if (had !== !!m.map) m.needsUpdate = true;
      });
    },
  };
}
