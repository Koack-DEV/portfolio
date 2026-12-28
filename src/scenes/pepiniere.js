export default (E) => {
  const { box, rbox, cyl, bar, grp, part, mat, scene, M, white, stone, dark, metal, T, rnd, sph } = E;
  E.home([0, 2.1, 0], [-0.3, 0.24, 1], [6.2, 3.7]);
  const top = E.base(13, 8.4, E.grass, 0, 0, 1.3);
  const o = new T.Object3D(),
    c = new T.Color(),
    c2 = new T.Color(),
    upd = [];
  const trunk = M('#75604f', 1, { bumpMap: E.noise(1), bumpScale: 6 });
  // arbre fruitier : charpente puis feuilles, fleurs et fruits
  function fruit(p, x, z, s, fm, seedN, NL = 1500) {
    const g = grp(p, x, 0, z);
    g.scale.setScalar(s);
    const tips = [];
    const br = (a, d, l, r, k) => {
      const b = [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l],
        m = [
          (a[0] + b[0]) / 2 + (rnd() - 0.5) * l * 0.12,
          (a[1] + b[1]) / 2 + l * 0.03,
          (a[2] + b[2]) / 2 + (rnd() - 0.5) * l * 0.12,
        ];
      E.tube(g, trunk, [a, m, b], r, false, 8);
      if (k <= 1)
        for (let i = 0; i < 4; i++)
          tips.push([
            a[0] + (b[0] - a[0]) * (0.35 + i * 0.22),
            a[1] + (b[1] - a[1]) * (0.35 + i * 0.22),
            a[2] + (b[2] - a[2]) * (0.35 + i * 0.22),
          ]);
      if (!k) return;
      const n = k === 3 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const t = (i / n) * 6.283 + rnd() * 1.1 + k,
          f = k === 3 ? 0.95 : 0.75;
        let e = [
          d[0] * 0.45 + Math.cos(t) * f,
          Math.max(0.18, d[1] * 0.5 + 0.28 + rnd() * 0.25),
          d[2] * 0.45 + Math.sin(t) * f,
        ];
        const q = Math.hypot(...e);
        br(
          b,
          e.map((v) => v / q),
          l * (0.72 + rnd() * 0.12),
          r * 0.62,
          k - 1,
        );
      }
    };
    cyl(g, trunk, 0.058, 0.095, 1.2, 0, 0.55, 0);
    br([0, 1.05, 0], [0, 1, 0], 0.62, 0.056, 3);
    const N = NL,
      im = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), E.leafM, N),
      L = [];
    for (let i = 0; i < N; i++) {
      const t = tips[(rnd() * tips.length) | 0],
        q = 0.36 * Math.cbrt(rnd()),
        a = rnd() * 6.283,
        u = rnd() * 2 - 1,
        h = Math.sqrt(1 - u * u);
      L.push([
        t[0] + q * h * Math.cos(a),
        t[1] + q * u,
        t[2] + q * h * Math.sin(a),
        0.062 + rnd() * 0.055,
        rnd() * 6,
        rnd() * 6,
        rnd(),
        rnd(),
      ]);
    }
    im.castShadow = im.receiveShadow = true;
    im.frustumCulled = false;
    g.add(im);
    const fN = 60,
      fr = new T.InstancedMesh(new T.SphereGeometry(0.085, 16, 12), fm, fN),
      FL = Array.from({ length: fN }, (_, i) => L[(i * 6) % N]);
    fr.castShadow = true;
    fr.frustumCulled = false;
    g.add(fr);
    upd.push((v) => {
      L.forEach((l, i) => {
        const bl = l[6] < 0.45;
        /* 0 printemps 1 été 2 automne 3 hiver */ const grow = Math.min(1, 0.42 + v * 0.9),
          fall = Math.min(1, Math.max(0, (v - 1.75 - l[7] * 0.75) * 3.2));
        let y = l[1],
          k = l[3] * (bl ? Math.max(0.55, grow) : grow);
        const sc = (1 - fall) * k;
        const y1 = y * (1 - fall) + 0.03 * fall;
        o.position.set(l[0] + fall * Math.sin(l[4]) * 0.4, fall < 1 ? y1 : 0.03, l[2] + fall * Math.cos(l[5]) * 0.4);
        o.rotation.set(l[4], l[5], l[6] * 6);
        const keep = fall >= 1 ? (l[7] < 0.4 && v < 2.9 ? k * 0.8 : 0) : Math.max(sc, k * 0.35);
        o.scale.set(keep * 1.5 + 1e-4, keep * 0.42 + 1e-4, keep + 1e-4);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
        const sp = Math.max(0, 1 - v * 1.5),
          au = Math.min(1, Math.max(0, (v - 1.15 - l[7] * 0.3) * 1.8));
        c.setHSL(0.25 + l[7] * 0.04, 0.38, 0.15 + l[6] * 0.1);
        if (bl && sp > 0) c.lerp(c2.setHSL(0.94 + l[7] * 0.03, 0.55, 0.86 + l[7] * 0.08), Math.min(1, sp * 1.6));
        if (au > 0) c.lerp(c2.setHSL(0.03 + l[7] * 0.1, 0.78, 0.26 + l[6] * 0.14), au);
        im.setColorAt(i, c);
      });
      im.instanceMatrix.needsUpdate = true;
      im.instanceColor.needsUpdate = true;
      FL.forEach((l, i) => {
        const k = Math.min(1, Math.max(0, (v - 0.45 - l[7] * 0.15) * 2.2)),
          f = Math.min(1, Math.max(0, (v - 1.7 - l[6] * 0.7) * 4));
        o.position.set(
          l[0] * 1.14 + f * 0.3 * Math.cos(i),
          (l[1] - 0.12) * (1 - f) + 0.08 * f,
          l[2] * 1.14 + f * 0.3 * Math.sin(i),
        );
        o.rotation.set(0, 0, 0);
        o.scale.setScalar(Math.max(1e-4, k * (v > 2.75 ? Math.max(0, (2.95 - v) * 5) : 1)));
        o.updateMatrix();
        fr.setMatrixAt(i, o.matrix);
      });
      fr.instanceMatrix.needsUpdate = true;
    });
    return g;
  }
  const F = part('fruitiers', [-0.4, 2, 0, -0.25, 0.12, 1, 8.5]),
    mf = mat('fruitiers', {}, 0.35);
  fruit(F, -0.5, 0.1, 1.32, mf, 1, 2300);
  const Al = part('alignements', [4.6, 1.4, -2.4, 0.1, 0.15, 1, 8]);
  for (let i = 0; i < 4; i++) {
    const g = fruit(Al, 1.7 + i * 1.35, -3, 0.58, mf, i, 380);
  }
  // conifères
  const Co = part('coniferes', [-4.6, 1.6, -1.6, -0.2, 0.12, 1, 7.5]),
    snow = [];
  const cone = (p, x, z, h) => {
    const g = grp(p, x, 0, z);
    cyl(g, trunk, 0.06, 0.09, 0.4, 0, 0.18, 0);
    const n = 900,
      im = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), mc, n);
    for (let i = 0; i < n; i++) {
      const t = Math.sqrt(rnd()),
        y = 0.25 + (1 - t) * h,
        r = t * h * 0.27 * (0.82 + 0.2 * Math.sin(y * 14)),
        a = rnd() * 6.283;
      o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      o.rotation.set(0.5, -a, 0);
      const k = 0.05 + rnd() * 0.035;
      o.scale.set(k * 2, k * 0.5, k);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, c.setHSL(0.36, 0.1, 0.62 + rnd() * 0.38));
    }
    im.castShadow = im.receiveShadow = true;
    g.add(im);
    const cr = E.add(g, new T.ConeGeometry(h * 0.19, h * 0.98, 20), M('#2f4a38', 1), 0, 0.25 + h * 0.49, 0);
    cr.castShadow = true;
  };
  const mc = mat('coniferes', {}, 0.95);
  cone(Co, -4.6, -1.7, 2.9);
  cone(Co, -3.4, -2.9, 2.1);
  cone(Co, -5.6, -0.3, 1.8);
  // arbustes en pots
  const A = part('arbustes', [3.4, 0.7, 1.6, 0.1, 0.35, 1, 6]),
    mp = mat('arbustes', {}, 0.8);
  const flw = [];
  for (let i = 0; i < 8; i++) {
    const x = 2.1 + (i % 4) * 0.95,
      z = 0.9 + Math.floor(i / 4) * 1.15;
    E.lathe(
      A,
      mp,
      [
        [0, 0],
        [0.2, 0],
        [0.27, 0.34],
        [0.3, 0.34],
        [0.3, 0.4],
        [0.25, 0.4],
        [0.22, 0.34],
        [0, 0.34],
      ],
      x,
      0,
      z,
      28,
    );
    const b = E.blob(A, x, 0.66, z, 0.32, { h: [0.25, 0.28, 0.22, 0.3][i % 4], l: 0.15 });
    if (i % 2 === 0) {
      const m = M(['#d9668c', '#f3efe6', '#8f6bb8', '#e3a13a'][i / 2], 0.7),
        n = 60,
        im = new T.InstancedMesh(new T.SphereGeometry(0.045, 8, 6), m, n);
      for (let k = 0; k < n; k++) {
        const u = rnd(),
          t = rnd() * 6.283,
          q = Math.sqrt(1 - u * u);
        o.position.set(q * Math.cos(t) * 0.39, u * 0.39, q * Math.sin(t) * 0.39);
        o.rotation.set(0, 0, 0);
        o.scale.setScalar(0.7 + rnd() * 0.6);
        o.updateMatrix();
        im.setMatrixAt(k, o.matrix);
      }
      b.add(im);
      flw.push(im);
    }
  }
  // tunnel de culture
  const H = part('serre', [-3.2, 0.9, 2.4, -0.35, 0.3, 1, 7]),
    mh = mat('serre', { color: '#b9bec4', metalness: 0.7 }, 0.35);
  const pl = new T.MeshPhysicalMaterial({
    color: '#f4f8fa',
    transparent: true,
    opacity: 0.32,
    roughness: 0.35,
    side: T.DoubleSide,
    depthWrite: false,
  });
  for (let i = 0; i <= 5; i++) E.tor(H, mh, 1.05, 0.022, -5.3 + i * 0.78, 0, 2.4, 0, Math.PI / 2, Math.PI);
  const tn = E.add(H, new T.CylinderGeometry(1.06, 1.06, 3.9, 40, 1, true, 0, Math.PI), pl, -3.35, 0, 2.4);
  tn.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  tn.rotation.order = 'XYZ';
  tn.castShadow = false;
  bar(H, mh, [-5.3, 1.05, 2.4], [-1.4, 1.05, 2.4], 0.018);
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 7; i++) {
      const x = -5 + i * 0.55,
        z = 2.05 + r * 0.7;
      E.lathe(
        H,
        M('#3b3d40', 0.8),
        [
          [0, 0],
          [0.12, 0],
          [0.15, 0.2],
          [0, 0.2],
        ],
        x,
        0,
        z,
        16,
      );
      E.blob(H, x, 0.34, z, 0.16, { n: 90 });
    }
  const gc = E.grass.color.clone(),
    gs = new T.Color('#eef2f6'),
    ga = new T.Color('#a79a5c');
  const sw = new T.InstancedMesh(new T.SphereGeometry(0.022, 6, 5), new T.MeshBasicMaterial({ color: '#fff' }), 500),
    SN = Array.from({ length: 500 }, () => [(rnd() - 0.5) * 12, rnd() * 5.5, (rnd() - 0.5) * 8, 0.4 + rnd() * 0.5]);
  sw.frustumCulled = false;
  scene.add(sw);
  let cur = -1,
    sv = 0;
  E.tick((dt, t) => {
    sw.visible = sv > 0.05;
    if (sw.visible) {
      SN.forEach(([x, y, z, k], i) => {
        o.position.set(
          x + Math.sin(t * k + i) * 0.2,
          ((y - t * k * 0.7) % 5.5) + ((y - t * k * 0.7) % 5.5 < 0 ? 5.5 : 0),
          z,
        );
        o.scale.setScalar(sv);
        o.updateMatrix();
        sw.setMatrixAt(i, o.matrix);
      });
      sw.instanceMatrix.needsUpdate = true;
    }
  });
  E.ctl((v) => {
    if (Math.abs(v - cur) < 0.006) return;
    cur = v;
    upd.forEach((f) => f(v));
    sv = Math.min(1, Math.max(0, (v - 2.45) * 2.2));
    E.grass.color
      .copy(gc)
      .lerp(ga, Math.min(1, Math.max(0, (v - 1.3) * 0.9)) * 0.45)
      .lerp(gs, sv * 0.92);
    flw.forEach((f) => (f.visible = v < 2.2));
    E.sun.color
      .set('#ffeed6')
      .lerp(new T.Color('#ffd3a0'), Math.max(0, 1 - Math.abs(v - 2)) * 0.6)
      .lerp(new T.Color('#e3ecff'), sv);
  });
};
