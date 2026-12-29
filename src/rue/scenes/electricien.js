export default (E) => {
  const { box, rbox, cyl, bar, grp, part, mat, scene, M, white, stone, dark, glass, metal, T, sph } = E;
  E.home([0.1, 1.9, 0], [-0.4, 0.2, 1], [6.4, 3.6]);
  E.base(13.2, 8.6, E.grass, 0.1, 0.1, 1.2);
  const emi = (c, i = 1) => {
    const m = new T.MeshStandardMaterial({ color: '#fff', emissive: c, emissiveIntensity: i, roughness: 0.6 });
    m.userData.b = i;
    return m;
  };
  // villa contemporaine
  const w = E.wall,
    cl = M('#8a6a4f', 0.75, { map: E.wood }),
    fl = M('#cdb79a', 0.6, { map: E.tex('plank', 2, 1.4) });
  E.pbox(scene, fl, 8.6, 0.1, 4.4, -0.3, 0.05, -0.7);
  box(scene, w, 8.8, 0.22, 4.7, -0.3, 2.86, -0.75);
  box(scene, w, 5.6, 0.24, 4.4, -1.5, 5.5, -0.9);
  box(scene, w, 8.6, 5.4, 0.2, -0.3, 1.4, -2.95).scale.y = 0.52;
  box(scene, w, 5.4, 2.6, 0.2, -1.5, 4.15, -2.95);
  for (const x of [-4.6, 4]) box(scene, w, 0.22, 2.85, 4.5, x, 1.43, -0.75);
  for (const x of [-4.2, 1.2]) box(scene, w, 0.2, 2.6, 4.1, x, 4.15, -0.9);
  box(scene, cl, 1.3, 2.8, 0.16, 0.05, 1.4, 1.5);
  box(scene, w, 0.15, 2.7, 4.2, 1.9, 1.4, -0.75);
  box(scene, w, 0.15, 2.5, 3.9, -1.6, 4.15, -0.9);
  for (const [x, y, ww, h] of [
    [-2.55, 1.45, 3.8, 2.65],
    [-2.95, 4.15, 2.3, 2.5],
    [-0.15, 4.15, 2.5, 2.5],
  ]) {
    for (const s of [-0.5, 0, 0.5])
      rbox(scene, dark, 0.06, h, 0.08, x + s * (ww - 0.06), y, 1.32 - (y > 3 ? 0.25 : 0), 0.008);
    for (const s of [-0.5, 0.5])
      rbox(scene, dark, ww, 0.06, 0.08, x, y + s * (h - 0.06), 1.32 - (y > 3 ? 0.25 : 0), 0.008);
    box(scene, glass, ww, h, 0.02, x, y, 1.32 - (y > 3 ? 0.25 : 0));
  }
  rbox(scene, M('#3c4d52', 0.5), 1, 2.3, 0.08, 1.28, 1.25, 1.42, 0.01);
  rbox(scene, metal, 0.03, 0.7, 0.06, 0.92, 1.3, 1.49, 0.01);
  // garage ouvert avec tableau
  const TB = part('tableau', [2.95, 1.55, -2.4, -0.06, 0.05, 1, 4.6]),
    mt = mat('tableau', {}, 0.45);
  rbox(TB, mt, 1.5, 1.7, 0.14, 2.95, 1.6, -2.76, 0.03);
  const lm = [];
  const led = [0, 1, 2].map(() => emi('#35d06a', 0.9));
  for (let r = 0; r < 4; r++) {
    rbox(TB, M('#dfe2e6', 0.5), 1.36, 0.3, 0.04, 2.95, 2.2 - r * 0.39, -2.68, 0.01);
    for (let i = 0; i < 13; i++) {
      const x = 2.34 + i * 0.102,
        y = 2.2 - r * 0.39;
      rbox(TB, M(i === 0 ? '#f2f3f5' : '#fbfbfc', 0.4), 0.088, 0.22, 0.07, x, y, -2.65, 0.006);
      box(TB, i === 0 ? M('#1f7a3d', 0.5) : M('#2b2d30', 0.5), 0.03, 0.06, 0.035, x, y + 0.01, -2.61);
      const l = box(TB, led[i % 3], 0.02, 0.02, 0.01, x, y - 0.075, -2.612);
      if (r === 0 && i < 3) lm.push([l, i * 2]);
    }
  }
  for (let i = 0; i < 5; i++)
    E.tube(
      TB,
      M(['#c0392b', '#2f6fd0', '#3d9a4a', '#c0392b', '#e0a021'][i], 0.5),
      [
        [2.5 + i * 0.2, 2.45, -2.74],
        [2.5 + i * 0.2, 2.62, -2.74],
        [2.6 + i * 0.17, 2.78, -2.74],
      ],
      0.016,
    );
  const tl = E.light(2.95, 2.4, -1.4, 3);
  // éclairage intérieur
  const L = part('eclairage', [-2.4, 1.8, -0.6, -0.25, 0.1, 1, 7]),
    ml = mat('eclairage', { emissiveIntensity: 1 });
  ml.userData.lit = 1;
  ml.userData.keep = 1;
  const lights = [];
  const pend = (x, y, z, d) => {
    cyl(L, dark, 0.007, 0.007, d, x, y + d / 2 + 0.1, z, 0, 0, 8);
    const q = sph(L, ml, 0.17, x, y, z);
    q.castShadow = false;
    lights.push([E.light(x, y - 0.2, z, 6, '#ffd9a8', 6), 6]);
  };
  pend(-3.4, 2.05, -0.6, 0.6);
  pend(-2.1, 2.05, -0.6, 0.6);
  pend(-2.9, 4.65, -0.8, 0.5);
  pend(-0.1, 4.65, -0.8, 0.5);
  const strip = box(L, ml, 3.6, 0.03, 0.04, -2.5, 2.7, -2.8);
  strip.castShadow = false;
  for (let i = 0; i < 5; i++) {
    const q = cyl(L, ml, 0.06, 0.06, 0.02, -3.8 + i * 0.75, 2.735, 0.9);
    q.castShadow = false;
  }
  // domotique : volets roulants
  const V = part('domotique', [-1.3, 4.1, 1, -0.3, 0.05, 1, 7.5]),
    mv = mat('domotique', { metalness: 0.3 }, 0.5);
  const sh = [];
  for (const [x, ww] of [
    [-2.95, 2.3],
    [-0.15, 2.5],
  ]) {
    rbox(V, mv, ww, 0.2, 0.2, x, 5.32, 1.2, 0.02);
    const s = [];
    for (let i = 0; i < 26; i++) s.push(rbox(V, mv, ww - 0.08, 0.09, 0.03, x, 0, 1.18, 0.01));
    sh.push(s);
  }
  rbox(V, dark, 0.16, 0.26, 0.03, 0.45, 1.45, 1.6, 0.02);
  const scr = box(V, emi('#6fc3ff', 1.1), 0.12, 0.2, 0.01, 0.45, 1.46, 1.62);
  let oV = 0,
    cV = 0;
  const roll = () => {
    const v = Math.max(cV, oV);
    sh.forEach((s) =>
      s.forEach((l, i) => {
        const y = 5.2 - (i + 1) * 0.095,
          b = 5.24 - v * 2.47;
        l.visible = y > b - 0.02;
        l.position.y = Math.max(y, b);
      }),
    );
  };
  E.open('domotique', (v) => {
    oV = v * 0.62;
    roll();
  });
  // extérieur
  const X = part('exterieur', [-0.6, 0.4, 3, -0.35, 0.3, 1, 8]),
    mx = mat('exterieur', { metalness: 0.4 }, 0.5);
  const gl = emi('#ffd9a0', 1);
  for (const x of [-4.4, -2.4, -0.4]) {
    rbox(X, mx, 0.13, 0.62, 0.13, x, 0.3, 3.1, 0.02);
    const q = box(X, gl, 0.135, 0.12, 0.135, x, 0.52, 3.1);
    q.castShadow = false;
    lights.push([E.light(x, 0.55, 3.3, 2.2, '#ffc98a', 3.2), 2.2]);
  }
  for (const x of [0.05, 2.2]) {
    rbox(X, mx, 0.12, 0.3, 0.12, x, 2, 1.66, 0.02);
    lights.push([E.light(x, 1.75, 1.85, 3, '#ffc98a', 3), 3]);
  }
  box(scene, stone, 2.4, 0.06, 3.2, 1.2, 0.02, 3);
  for (let i = 0; i < 3; i++) rbox(scene, M('#d8d3c8', 0.9), 2.2, 0.05, 0.9, 1.2, 0.07, 2.1 + i * 1, 0.02);
  // prises & appareillage
  const Pz = part('prises', [-4.2, 0.9, 0.2, 0.5, 0.12, 1, 4.5]),
    mp = mat('prises', {}, 0.35);
  for (const [z, n] of [
    [0.5, 2],
    [-0.3, 1],
  ])
    for (let i = 0; i < n; i++) {
      const g = grp(Pz, -4.46, 0.95, z - i * 0.24);
      g.rotation.y = Math.PI / 2;
      rbox(g, mp, 0.22, 0.22, 0.02, 0, 0, 0, 0.02);
      cyl(g, dark, 0.075, 0.075, 0.012, 0, 0, 0.008, Math.PI / 2);
      for (const s of [-0.03, 0.03]) cyl(g, metal, 0.009, 0.009, 0.02, s, 0, 0.012, Math.PI / 2);
    }
  {
    const g = grp(Pz, -4.46, 1.35, 0.5);
    g.rotation.y = Math.PI / 2;
    rbox(g, mp, 0.22, 0.22, 0.02, 0, 0, 0, 0.02);
    rbox(g, mp, 0.13, 0.15, 0.02, 0, 0, 0.012, 0.01);
  }
  // mobilier
  const so = grp(scene, -2.8, 0.1, -1.6);
  rbox(so, M('#c9c4ba', 1), 2.4, 0.34, 0.95, 0, 0.3, 0, 0.09);
  rbox(so, M('#c9c4ba', 1), 2.4, 0.5, 0.26, 0, 0.6, -0.4, 0.09);
  rbox(so, M('#6f8a86', 1), 0.45, 0.42, 0.16, 0.6, 0.68, -0.2, 0.07);
  cyl(scene, E.oak, 0.42, 0.42, 0.05, -2.7, 0.45, -0.3);
  cyl(scene, dark, 0.04, 0.18, 0.35, -2.7, 0.27, -0.3);
  const bd = grp(scene, -2.9, 2.97, -1.4);
  rbox(bd, E.oak, 1.7, 0.24, 2.1, 0, 0.2, 0, 0.03);
  rbox(bd, white, 1.6, 0.26, 2, 0, 0.4, 0, 0.09);
  rbox(bd, M('#6f8a86', 1), 1.65, 0.1, 1.2, 0, 0.52, 0.4, 0.045);
  rbox(scene, E.oak, 1.8, 0.05, 0.7, -0.1, 3.72, -2.3, 0.01);
  for (const x of [-0.9, 0.7]) box(scene, dark, 0.05, 0.75, 0.6, x, 3.35, -2.3);
  rbox(scene, dark, 0.8, 0.48, 0.04, -0.1, 4.08, -2.5, 0.02);
  E.tree(scene, 5.6, -0.2, 1.25);
  E.tree(scene, -5.9, 0.4, 0.9);
  for (let i = 0; i < 4; i++) E.blob(scene, 3.3 + i * 0.65, 0.28, 2.5, 0.36);
  const cc = new T.Color();
  let nv = 0;
  const tint = () => {
    ml.emissive.copy(ml.color);
    lights.forEach(([l], i) => {
      if (i < 4) l.color.copy(cc.copy(ml.color).lerp(new T.Color('#ffd9a8'), 0.35));
    });
  };
  E.ctl((v) => {
    nv = v;
    E.night(v);
    const k = 0.12 + v * 0.88;
    ml.emissiveIntensity = 0.35 + v * 1.3;
    gl.emissiveIntensity = v * 1.8;
    lights.forEach(([l, b]) => (l.intensity = b * k * (1 + v * 1.4)));
    cV = 0;
    roll();
    tint();
  });
  E.tick((dt, t) => {
    if (nv > 0.01) tint();
    lm.forEach(([l, i]) => (l.material.emissiveIntensity = 0.7 + 0.5 * Math.sin(t * 2 + i)));
  });
};
