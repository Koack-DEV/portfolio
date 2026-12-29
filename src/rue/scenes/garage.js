export default (E) => {
  const { box, rbox, cyl, bar, grp, part, mat, scene, M, white, stone, dark, metal, T, sph } = E;
  E.home([0.25, 0.8, 0], [-0.3, 0.24, 1], [3.3, 1.75]);
  E.floor.position.y = -0.02;
  E.scene.environmentIntensity = 0.8;
  const pl = grp(scene);
  const disc = E.add(scene, new T.CylinderGeometry(2.75, 2.8, 0.1, 96), M('#f1f2f4', 0.25), 0, 0.03, 0);
  E.tor(
    scene,
    new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffffff', emissiveIntensity: 0.7 }),
    2.78,
    0.012,
    0,
    0.07,
    0,
    Math.PI / 2,
  ).castShadow = false;
  const car = grp(scene, 0, 0.08, 0);
  car.userData.bloc = 1;
  const loft = (secs, n, o = {}) => {
    const N = 80,
      K = 56,
      keys = ['x', 'w', 'b', 't'],
      pos = [],
      ix = [],
      cr = (a, b, c, d, t) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    for (let i = 0; i <= N; i++) {
      const f = (i / N) * (secs.length - 1),
        k = Math.min(secs.length - 2, Math.floor(f)),
        t = f - k,
        S = (j) => secs[Math.min(secs.length - 1, Math.max(0, j))],
        v = [0, 1, 2, 3].map((q) => cr(S(k - 1)[q], S(k)[q], S(k + 1)[q], S(k + 2)[q], t));
      for (let j = 0; j <= K; j++) {
        const a = (j / K) * 6.2832,
          sg = Math.sign,
          e = 2 / n,
          yy = sg(Math.sin(a)) * Math.abs(Math.sin(a)) ** e,
          zz = sg(Math.cos(a)) * Math.abs(Math.cos(a)) ** e,
          y = (v[2] + v[3]) / 2 + ((v[3] - v[2]) / 2) * yy,
          z = v[1] * zz * (1 - ((o.tum || 0) * (yy + 1)) / 2);
        pos.push(v[0], y, z);
      }
    }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < K; j++) {
        const a = i * (K + 1) + j,
          b = a + K + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const c0 = pos.length / 3;
    for (const i of [0, N]) {
      let y = 0;
      for (let j = 0; j < K; j++) y += pos[(i * (K + 1) + j) * 3 + 1] / K;
      pos.push(pos[i * (K + 1) * 3], y, 0);
    }
    for (let j = 0; j < K; j++) {
      ix.push(c0, j, j + 1);
      const q = N * (K + 1);
      ix.push(c0 + 1, q + j + 1, q + j);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  };
  const paint = (k) =>
    E.use(
      k,
      new T.MeshPhysicalMaterial({
        color: '#fff',
        roughness: 0.32,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
      }),
    );
  const C = part('carrosserie', [0, 0.8, 0, -0.6, 0.16, 1, 7.5]),
    mc = paint('carrosserie');
  car.add(C);
  E.add(
    C,
    loft(
      [
        [-1.74, 0.5, 0.46, 0.72],
        [-1.7, 0.7, 0.32, 0.88],
        [-1.55, 0.79, 0.25, 0.97],
        [-1.1, 0.83, 0.21, 1.0],
        [-0.4, 0.845, 0.2, 0.99],
        [0.3, 0.845, 0.2, 0.965],
        [0.85, 0.83, 0.2, 0.92],
        [1.25, 0.8, 0.22, 0.84],
        [1.56, 0.72, 0.27, 0.74],
        [1.7, 0.55, 0.34, 0.62],
        [1.74, 0.4, 0.4, 0.55],
      ],
      5,
    ),
    mc,
  );
  // bas de caisse, pare-chocs
  const lo = M('#1c1e21', 0.6);
  E.add(
    C,
    loft(
      [
        [-1.76, 0.45, 0.3, 0.44],
        [-1.7, 0.7, 0.2, 0.42],
        [-1, 0.82, 0.16, 0.33],
        [0, 0.84, 0.15, 0.3],
        [1, 0.82, 0.16, 0.33],
        [1.62, 0.68, 0.2, 0.42],
        [1.755, 0.4, 0.28, 0.42],
      ],
      6,
    ),
    lo,
  );
  rbox(C, lo, 0.08, 0.13, 0.72, 1.725, 0.5, 0, 0.03);
  // habitacle
  const Vt = part('vitrage', [0.2, 1.2, 0, -0.6, 0.25, 1, 6]),
    mv = E.use(
      'vitrage',
      new T.MeshPhysicalMaterial({
        color: '#fff',
        roughness: 0.04,
        metalness: 0.55,
        clearcoat: 1,
        envMapIntensity: 1.7,
      }),
    );
  car.add(Vt);
  const cab = (s, d, y0) => [
    [-1.6 + d, 0.6, y0, 0.98],
    [-1.45 + d * 0.7, 0.7, y0, 1.28 + s],
    [-1.15, 0.735, y0, 1.45 + s],
    [-0.6, 0.745, y0, 1.515 + s],
    [-0.05, 0.745, y0, 1.505 + s],
    [0.3, 0.735, y0, 1.4 + s],
    [0.72, 0.71, y0, 1.15 + s],
    [1.06 - d * 0.4, 0.66, y0, 0.92],
  ];
  E.add(Vt, loft(cab(0, 0, 0.78), 4.2, { tum: 0.2 }), mv);
  const Tt = part('toit', [-0.3, 1.5, 0, -0.5, 0.5, 1, 6]),
    mt = paint('toit');
  car.add(Tt);
  E.add(
    Tt,
    loft(
      [
        [-1.42, 0.5, 1.27, 1.31],
        [-1.2, 0.585, 1.33, 1.462],
        [-0.9, 0.61, 1.375, 1.518],
        [-0.5, 0.62, 1.4, 1.545],
        [-0.1, 0.615, 1.39, 1.53],
        [0.18, 0.595, 1.35, 1.475],
        [0.36, 0.55, 1.32, 1.385],
      ],
      3.4,
    ),
    mt,
  );
  for (const s of [-1, 1]) {
    const P = (a, b, r = 0.026) => bar(Tt, mt, a, b, r, 10);
    P([0.32, 1.36, s * 0.565], [1.0, 0.95, s * 0.65]);
    P([-1.33, 1.36, s * 0.55], [-1.55, 0.97, s * 0.66], 0.045);
    const bp = bar(C, lo, [-0.42, 1.45, s * 0.6], [-0.42, 0.97, s * 0.735], 0.03);
    bar(C, lo, [-1.5, 0.975, s * 0.715], [0.98, 0.94, s * 0.705], 0.014);
    E.tube(
      C,
      lo,
      [
        [0.62, 0.93, s * 0.79],
        [0.6, 0.6, s * 0.847],
        [0.52, 0.3, s * 0.842],
      ],
      0.006,
    );
    E.tube(
      C,
      lo,
      [
        [-0.42, 0.97, s * 0.79],
        [-0.43, 0.62, s * 0.85],
        [-0.45, 0.3, s * 0.846],
      ],
      0.006,
    );
    rbox(C, metal, 0.16, 0.03, 0.03, -0.28, 0.83, s * 0.835, 0.012);
    const mr = grp(C, 0.62, 1.02, s * 0.82);
    sph(mr, mc, 0.09, 0, 0, s * 0.03, [0.8, 0.65, 1.15]);
    sph(mr, M('#cfd8de', 0.05, { metalness: 1 }), 0.07, -0.03, 0, s * 0.03, [0.5, 0.6, 1.1]);
  }
  // roues
  const J = part('jantes', [1.05, 0.4, 0.8, -0.25, 0.1, 1, 4.2]),
    mj = mat('jantes', { metalness: 0.85 }, 0.28);
  car.add(J);
  const wh = [];
  for (const x of [-1.1, 1.08])
    for (const s of [-1, 1]) {
      cyl(C, M('#0d0e10', 1), 0.352, 0.352, 0.2, x, 0.365, s * 0.752, Math.PI / 2, 0, 48);
      const g = grp(J, x, 0.31, s * 0.785);
      const t = E.lathe(
        g,
        M('#17181a', 0.85),
        [
          [0.21, -0.09],
          [0.29, -0.095],
          [0.31, -0.06],
          [0.315, 0],
          [0.31, 0.06],
          [0.29, 0.095],
          [0.21, 0.09],
        ],
        0,
        0,
        0,
        56,
      );
      t.rotation.x = Math.PI / 2;
      const r = grp(g);
      r.userData.bloc = 1;
      const rm = E.lathe(
        r,
        mj,
        [
          [0.215, -0.09],
          [0.215, 0.09],
          [0.2, 0.095],
          [0.195, 0.0],
        ],
        0,
        0,
        0,
        56,
      );
      rm.rotation.x = Math.PI / 2;
      cyl(r, M('#24272b', 0.6, { metalness: 0.5 }), 0.2, 0.2, 0.02, 0, 0, s * 0.01, Math.PI / 2);
      for (let i = 0; i < 5; i++) {
        const q = grp(r);
        q.rotation.z = i * 1.2566;
        for (const e of [-0.12, 0.12]) {
          const b = rbox(q, mj, 0.026, 0.2, 0.03, e * 0.28, 0.1, s * 0.075, 0.008);
          b.rotation.z = -e * 0.9;
        }
      }
      cyl(r, mj, 0.045, 0.045, 0.05, 0, 0, s * 0.075, Math.PI / 2);
      wh.push(r);
    }
  // phares
  const F = part('phares', [1.05, 0.7, 1.1, 0.3, 0.14, 1, 4.4]),
    mf = new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffffff', emissiveIntensity: 0.4, roughness: 0.2 });
  car.add(F);
  const mrd = new T.MeshStandardMaterial({
    color: '#b3161b',
    emissive: '#ff1d1d',
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  for (const s of [-1, 1]) {
    const a = sph(F, M('#111317', 0.15, { metalness: 0.6 }), 0.15, 1.5, 0.69, s * 0.56, [0.62, 0.62, 1.05]);
    a.rotation.y = -s * 0.5;
    const b = sph(F, mf, 0.1, 1.585, 0.7, s * 0.53, [0.55, 0.62, 1.1]);
    b.rotation.y = -s * 0.55;
    const c = rbox(F, mrd, 0.06, 0.24, 0.13, -1.68, 0.8, s * 0.62, 0.025);
    c.rotation.y = s * 0.35;
  }
  const pq = E.canvas(256, 56, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1c4fa0';
    g.fillRect(0, 0, 20, h);
    g.fillRect(w - 20, 0, 20, h);
    g.fillStyle = '#111';
    g.font = '600 34px sans-serif';
    g.textAlign = 'center';
    g.fillText('DEMO 77', w / 2, 41);
  });
  for (const [x, r] of [
    [1.785, Math.PI / 2],
    [-1.79, -Math.PI / 2],
  ]) {
    const p = E.add(C, new T.PlaneGeometry(0.42, 0.092), M('#fff', 0.5, { map: E.tex(pq) }), x, r > 0 ? 0.36 : 0.58, 0);
    p.rotation.y = r;
  }
  rbox(C, lo, 0.1, 0.02, 0.6, 1.7, 0.62, 0, 0.008);
  // trottinette électrique
  const S = part('scooter', [2.6, 0.7, 1.3, 0.2, 0.12, 1, 4.6]),
    mk = mat('scooter', { metalness: 0.3 }, 0.4);
  const g = grp(S, 3.05, 0, 0.95);
  g.rotation.y = 0.9;
  rbox(g, mk, 0.8, 0.05, 0.18, 0, 0.16, 0, 0.02);
  rbox(g, dark, 0.74, 0.012, 0.16, 0, 0.19, 0, 0.004);
  for (const x of [-0.5, 0.55]) {
    E.tor(g, dark, 0.1, 0.032, x, 0.13, 0);
    cyl(g, metal, 0.07, 0.07, 0.05, x, 0.13, 0, Math.PI / 2);
  }
  bar(g, mk, [0.55, 0.15, 0], [0.42, 1.12, 0], 0.026);
  bar(g, mk, [0.4, 0.18, 0], [0.55, 0.3, 0], 0.03);
  bar(g, dark, [0.42, 1.12, -0.25], [0.42, 1.12, 0.25], 0.018);
  for (const s of [-0.21, 0.21]) bar(g, dark, [0.42, 1.12, s - 0.05], [0.42, 1.12, s + 0.05], 0.024);
  sph(g, mf, 0.035, 0.5, 0.98, 0);
  let on = 0,
    oJ = 0,
    cv = 0;
  const rot = () => {
    let a = (cv * Math.PI) / 180;
    const m = (t, o) => {
      const d = ((t - a + 9.4248) % 6.2832) - 3.1416;
      a += d * o;
    };
    m(-0.87, on);
    m(0, oJ);
    car.rotation.y = a;
  };
  E.open('jantes', (v) => {
    oJ = v;
    rot();
  });
  E.open('phares', (v) => {
    on = v;
    rot();
    mf.emissiveIntensity = 0.4 + v * 2.6;
    mrd.emissiveIntensity = 0.35 + v * 2;
  });
  
  E.ctl((v) => {
    const s = (x) => x * x * (3 - 2 * x), c = (x) => Math.min(1, Math.max(0, x));
    const a = s(c(v / 0.45)), b = s(c((v - 0.42) / 0.58));
    car.position.z = -5.6 * (1 - a);
    car.rotation.y = -Math.PI / 2 - b * 4.05;
    wh.forEach((r) => (r.rotation.z = -a * 18));
    on = c((v - 0.02) * 6);
    mf.emissiveIntensity = 0.3 + on * 5;
    mrd.emissiveIntensity = 0.35 + on * 3;
  });
  E.sun.position.set(-5, 10, 7);
  E.sun.intensity = 2.4;
};
