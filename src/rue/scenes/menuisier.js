export default (E) => {
  const { box, rbox, cyl, bar, grp, part, mat, scene, M, white, stone, dark, glass, metal, sph } = E;
  E.home([0, 1.55, 0], [-0.42, 0.3, 1], [4.7, 2.6]);
  E.base(10, 7.2, M('#e9e6e0', 0.9), 0, 0.2, 0.9);
  box(scene, E.wall, 8.6, 3, 0.2, 0, 1.5, -2.7);
  box(scene, E.wall, 0.2, 3, 5.4, 4.2, 1.5, 0);
  const Q = part('parquet', [0, 0.3, 1.6, -0.2, 0.5, 1, 7]),
    mq = mat('parquet', { map: E.tex('plank', 2.6, 1.8) }, 0.42);
  mq.userData.keep = 1;
  E.pbox(Q, mq, 8.4, 0.06, 5.6, 0, 0.03, -0.05);
  const F = part('facades', [-1.3, 1.2, -2, -0.1, 0.12, 1, 7]),
    mf = mat('facades', {}, 0.45),
    P = part('plan', [-0.8, 1, -2, -0.3, 0.4, 1, 5.5]),
    mp = mat('plan', {}, 0.35);
  const dr = [],
    dd = [],
    up = [];
  const X0 = -3.9;
  for (let i = 0; i < 5; i++) {
    const x = X0 + 0.35 + i * 0.72;
    box(F, white, 0.7, 0.8, 0.55, x, 0.5, -2.3);
    if (i === 2) {
      rbox(F, dark, 0.66, 0.58, 0.05, x, 0.55, -2.0, 0.02);
      rbox(F, metal, 0.5, 0.025, 0.04, x, 0.76, -1.95, 0.01);
      continue;
    }
    if (i % 2) {
      for (let k = 0; k < 3; k++) {
        const g = grp(F, x, 0.23 + k * 0.27, -2);
        rbox(g, mf, 0.69, 0.255, 0.04, 0, 0, 0, 0.008);
        box(g, white, 0.6, 0.16, 0.48, 0, -0.02, -0.25);
        rbox(g, dark, 0.2, 0.014, 0.03, 0, 0.09, 0.03, 0.004);
        dr.push([g, k]);
      }
    } else {
      const g = grp(F, x - 0.345, 0.5, -2);
      rbox(g, mf, 0.69, 0.8, 0.04, 0.345, 0, 0, 0.008);
      rbox(g, dark, 0.014, 0.2, 0.03, 0.62, 0.24, 0.03, 0.004);
      dd.push(g);
    }
  }
  rbox(P, mp, 3.68, 0.05, 0.64, -2.1, 0.94, -2.28, 0.012);
  rbox(P, mp, 3.68, 0.58, 0.02, -2.1, 1.24, -2.59, 0.005);
  for (let i = 0; i < 4; i++) {
    if (i === 2) continue;
    const x = X0 + 0.35 + i * 0.72;
    box(F, white, 0.7, 0.72, 0.3, x, 1.95, -2.42);
    const g = grp(F, x, 2.31, -2.26);
    rbox(g, mf, 0.69, 0.72, 0.03, 0, -0.36, 0, 0.008);
    up.push(g);
  }
  rbox(F, E.steel, 0.7, 0.12, 0.45, X0 + 0.35 + 1.44, 1.66, -2.35, 0.02);
  rbox(F, E.steel, 0.26, 0.65, 0.26, X0 + 0.35 + 1.44, 2.02, -2.42, 0.01);
  const col = grp(F, 0.05, 1.2, -2.3);
  box(col, white, 0.72, 2.4, 0.55, 0, 0, 0);
  const cd = grp(F, -0.3, 1.2, -2);
  rbox(cd, mf, 0.71, 2.36, 0.04, 0.355, 0, 0, 0.008);
  rbox(cd, dark, 0.014, 0.5, 0.03, 0.62, 0, 0.03, 0.004);
  rbox(P, E.steel, 0.5, 0.02, 0.42, -3.2, 0.975, -2.28, 0.01);
  bar(P, metal, [-3.2, 0.97, -2.48], [-3.2, 1.3, -2.48], 0.015);
  E.tube(
    P,
    metal,
    [
      [-3.2, 1.3, -2.48],
      [-3.2, 1.4, -2.42],
      [-3.2, 1.38, -2.3],
      [-3.2, 1.26, -2.27],
    ],
    0.014,
  );
  box(P, dark, 0.6, 0.012, 0.46, -2.11, 0.97, -2.28);
  // îlot
  const I = part('ilot', [-1.5, 0.8, 0.4, -0.4, 0.35, 1, 6]),
    mi = mat('ilot', {}, 0.45);
  rbox(I, mi, 1.9, 0.84, 0.8, -1.7, 0.48, 0.3, 0.012);
  rbox(I, mp, 2.3, 0.055, 0.98, -1.55, 0.94, 0.32, 0.014);
  const idr = [];
  for (let i = 0; i < 3; i++) {
    const g = grp(I, -2.33 + i * 0.63, 0.72, 0.71);
    rbox(g, mi, 0.61, 0.3, 0.04, 0, 0, 0, 0.008);
    box(g, white, 0.5, 0.18, 0.55, 0, -0.02, -0.29);
    rbox(g, dark, 0.2, 0.014, 0.03, 0, 0.1, 0.03, 0.004);
    idr.push(g);
  }
  for (const x of [-2.1, -1.35]) {
    const g = grp(I, x, 0, 1.25);
    cyl(g, E.oak, 0.19, 0.19, 0.05, 0, 0.7, 0);
    for (let k = 0; k < 4; k++) {
      const a = k * 1.571 + 0.785;
      bar(
        g,
        dark,
        [Math.cos(a) * 0.12, 0.68, Math.sin(a) * 0.12],
        [Math.cos(a) * 0.22, 0.06, Math.sin(a) * 0.22],
        0.012,
        8,
      );
    }
    E.tor(g, dark, 0.17, 0.008, 0, 0.3, 0, Math.PI / 2);
  }
  for (const x of [-2.1, -1.1]) {
    cyl(scene, dark, 0.006, 0.006, 1, x, 2.5, 0.3);
    const s = cyl(scene, mat('ilot2', {}, 0.5), 0.05, 0.17, 0.2, x, 1.95, 0.3);
    s.material.color.set('#2b2d30');
    E.light(x, 1.75, 0.3, 3.5, '#ffd9a8', 4);
  }
  for (let i = 0; i < 3; i++)
    sph(I, M(['#d5452f', '#e8a13a', '#7ea04d'][i], 0.4), 0.06, -1.2 + i * 0.11, 1.02, 0.25 + 0.05 * (i % 2));
  E.lathe(
    I,
    M('#e8e2d6', 0.6),
    [
      [0, 0],
      [0.1, 0],
      [0.24, 0.11],
      [0.23, 0.12],
      [0.09, 0.02],
      [0, 0.02],
    ],
    -1.1,
    0.97,
    0.28,
  );
  // dressing
  const D = part('dressing', [3.2, 1.4, -0.9, -0.9, 0.12, 0.7, 7]),
    md = mat('dressing', {}, 0.5);
  const dg = grp(D, 3.78, 0, -0.9);
  box(dg, md, 0.6, 0.05, 3.2, 0, 2.55, 0);
  box(dg, md, 0.6, 0.08, 3.2, 0, 0.1, 0);
  for (let i = 0; i < 4; i++) box(dg, md, 0.6, 2.5, 0.04, 0, 1.32, -1.58 + i * 1.053);
  box(dg, md, 0.03, 2.5, 3.2, 0.29, 1.32, 0);
  for (const y of [0.55, 0.95, 1.35, 1.75, 2.15]) box(dg, md, 0.55, 0.03, 1.02, 0, y, -1.05);
  bar(dg, metal, [0, 2.2, -0.5], [0, 2.2, 0.5], 0.014);
  bar(dg, metal, [0, 2.2, 0.56], [0, 2.2, 1.56], 0.014);
  const cs = ['#5d6b66', '#d8d2c6', '#8a6a55', '#2f3b4a', '#b9b6b0', '#a4553f'];
  for (let i = 0; i < 8; i++) {
    rbox(dg, M(cs[i % 6], 1), 0.38, 0.7 + E.rnd() * 0.35, 0.05, 0, 1.72, -0.4 + i * 0.11, 0.02);
    if (i < 6) rbox(dg, M(cs[(i + 2) % 6], 1), 0.38, 1.1 + E.rnd() * 0.2, 0.05, 0, 1.52, 0.7 + i * 0.13, 0.02);
  }
  for (let r = 0; r < 4; r++) rbox(dg, M(cs[r + 1], 1), 0.4, 0.16, 0.7, -0.02, 0.66 + r * 0.4, -1.05, 0.05);
  const sl = [];
  for (let i = 0; i < 3; i++) {
    const g = grp(D, 3.44 - (i % 2) * 0.045, 1.32, -1.95 + i * 1.05);
    rbox(g, md, 0.03, 2.42, 1.06, 0, 0, 0, 0.006);
    box(g, dark, 0.02, 0.5, 0.02, -0.02, 0, 0.42);
    sl.push(g);
  }
  // porte
  const O = part('porte', [1.6, 1.1, -2.5, 0.05, 0.08, 1, 5.5]),
    mo = mat('porte', {}, 0.5);
  box(O, mo, 1.02, 0.08, 0.26, 1.55, 2.12, -2.6);
  for (const s of [-0.48, 0.48]) box(O, mo, 0.08, 2.12, 0.26, 1.55 + s, 1.06, -2.6);
  box(scene, dark, 0.9, 2.08, 0.02, 1.55, 1.05, -2.59);
  const dor = grp(O, 1.11, 0, -2.52);
  rbox(dor, mo, 0.87, 2.04, 0.045, 0.435, 1.05, 0, 0.008);
  for (let k = 0; k < 4; k++) {
    box(dor, glass, 0.6, 0.26, 0.06, 0.435, 0.55 + k * 0.38, 0);
  }
  rbox(dor, metal, 0.12, 0.02, 0.06, 0.78, 1.02, 0.05, 0.008);
  let c = 0,
    o1 = {};
  const upd = () => {
    const f = Math.max(c, o1.facades || 0),
      i = Math.max(c, o1.ilot || 0),
      d = Math.max(c, o1.dressing || 0),
      p = Math.max(c * 0.8, o1.porte || 0);
    dr.forEach(([g, k]) => (g.position.z = -2 + f * (0.42 - k * 0.13)));
    dd.forEach((g) => (g.rotation.y = -f * 1.5));
    up.forEach((g) => (g.rotation.x = -f * 1.35));
    cd.rotation.y = -f * 1.4;
    idr.forEach((g, k) => (g.position.z = 0.71 + i * (0.45 - k * 0.1)));
    sl[1].position.z = -0.9 - d * 1.0;
    sl[2].position.z = 1.2 - d * 0.0;
    dor.rotation.y = p * 1.2;
  };
  E.ctl((v) => {
    c = v;
    upd();
  });
  for (const k of ['facades', 'ilot', 'dressing', 'porte'])
    E.open(k, (v) => {
      o1[k] = v;
      upd();
    });
};
