export default (E) => {
  const { box, rbox, cyl, bar, grp, part, mat, scene, M, white, dark, glass, metal, T } = E;
  E.home([0.1, 0.2, 0], [-0.32, 0.24, 1], [4.6, 2.6]);
  E.floor.position.y = -2.15;
  const brass = mat('cylindre', { metalness: 0.9 }, 0.28),
    kM = mat('cle', { metalness: 0.95 }, 0.25),
    pM = mat('goupilles', { metalness: 0.9 }, 0.3),
    bM = mat('pene', { metalness: 0.95 }, 0.22),
    arm = mat('blindage', { metalness: 0.55 }, 0.45);
  const shell = new T.MeshPhysicalMaterial({
    color: '#dfe6ec',
    roughness: 0.08,
    transparent: true,
    opacity: 0.2,
    envMapIntensity: 2.4,
    depthWrite: false,
    side: T.DoubleSide,
  });
  // corps européen vu en transparence
  const L = 3.6,
    s = new T.Shape();
  s.absarc(0, 0, 0.86, -Math.PI / 2 + 0.42, Math.PI * 1.5 - 0.42, false);
  s.lineTo(-0.35, 1.9);
  s.lineTo(0.35, 1.9);
  s.closePath();
  const sh2 = new T.Shape();
  sh2.moveTo(0.36, 0.78);
  sh2.absarc(0, 0, 0.86, 1.14, Math.PI - 1.14, true);
  sh2.lineTo(-0.36, 2.05);
  sh2.quadraticCurveTo(-0.36, 2.2, -0.2, 2.2);
  sh2.lineTo(0.2, 2.2);
  sh2.quadraticCurveTo(0.36, 2.2, 0.36, 2.05);
  sh2.closePath();
  const C = part('cylindre', [-0.3, 0.6, 0, -0.45, 0.2, 1, 8]);
  const body = E.ext(C, shell, sh2, L, -L / 2, 0, 0, { b: 0.02, cs: 40 });
  body.rotation.y = Math.PI / 2;
  body.userData.ghost = 1;
  body.castShadow = false;
  const plug = grp(scene);
  plug.userData.k = 'cylindre';
  const pl = E.ext(
    plug,
    brass,
    (() => {
      const q = new T.Shape();
      q.absarc(0, 0, 0.52, 0, 6.2832, false);
      const h = new T.Path();
      h.moveTo(-0.075, -0.3);
      h.lineTo(0.075, -0.3);
      h.lineTo(0.075, 0.44);
      h.lineTo(-0.075, 0.44);
      h.closePath();
      q.holes.push(h);
      return q;
    })(),
    L,
    -L / 2,
    0,
    0,
    { b: 0.015, cs: 48 },
  );
  pl.rotation.y = Math.PI / 2;
  pl.material = new T.MeshPhysicalMaterial({
    color: '#d9ad55',
    metalness: 0.75,
    roughness: 0.25,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  pl.castShadow = true;
  pl.userData.ghost = 1;
  E.use('cylindre', pl.material);
  const f = cyl(plug, brass, 0.6, 0.6, 0.12, -L / 2 - 0.06, 0, 0, 0, Math.PI / 2, 48);
  const ey = box(f, dark, 0.62, 0.02, 0.1, 0, 0.06, 0);
  // clé
  const K = part('cle', [-3, 0.1, 0, -0.55, 0.25, 1, 6.5]);
  plug.add(K);
  const cut = [0.12, 0.3, 0.16, 0.34, 0.2],
    xs = [-1.15, -0.55, 0.05, 0.65, 1.25],
    key = grp(K);
  const pts = [
    [-2.05, -0.26],
    [1.72, -0.26],
    [1.86, -0.05],
    [1.6, 0.2],
  ];
  const prof = [];
  xs.forEach((x, i) => {
    prof.push([x - 0.16, 0.36], [x - 0.05, cut[i] - 0.02], [x + 0.05, cut[i] - 0.02], [x + 0.16, 0.36]);
  });
  prof.reverse().forEach((p) => pts.push(p));
  pts.push([-2.05, 0.36]);
  E.ext(key, kM, pts, 0.09, 0, 0, -0.045, { b: 0.008 });
  const hd = new T.Shape();
  hd.absarc(-2.85, 0.05, 0.82, 0.42, 6.2832 - 0.42, false);
  hd.lineTo(-2.0, -0.28);
  hd.lineTo(-2.0, 0.38);
  hd.closePath();
  const hh = new T.Path();
  hh.absarc(-3.25, 0.05, 0.2, 0, 6.2832, true);
  hd.holes.push(hh);
  E.ext(key, kM, hd, 0.13, 0, 0, -0.065, { b: 0.03, cs: 40 });
  E.tor(key, metal, 0.42, 0.035, -3.62, 0.05, 0, 0, 0.5);
  // goupilles et ressorts
  const G = part('goupilles', [0, 1, 0, -0.2, 0.18, 1, 5.5]);
  const lower = [],
    upper = [],
    spr = [];
  const steelM = E.use('pene', M('#c9ced4', 0.25, { metalness: 0.95 }));
  xs.forEach((x, i) => {
    const h = 0.52 - cut[i];
    const g = grp(plug, x, 0, 0);
    g.userData.k = 'goupilles';
    const a = E.lathe(
      g,
      pM,
      [
        [0, 0],
        [0.02, 0],
        [0.085, 0.07],
        [0.085, h],
        [0, h],
      ],
      0,
      0,
      0,
      24,
    );
    lower.push([g, cut[i], h]);
    const u = grp(G, x, 0, 0);
    cyl(u, E.metal, 0.085, 0.085, 0.34, 0, 0.17, 0, 0, 0, 24);
    upper.push(u);
    const sp = [];
    for (let k = 0; k <= 70; k++) {
      const t = k / 70;
      sp.push([x + Math.cos(t * 44) * 0.07, t, Math.sin(t * 44) * 0.07]);
    }
    const o = E.tube(G, E.metal, sp, 0.012, false, 260);
    spr.push(o);
  });
  // pêne et têtière
  const B = part('pene', [2.9, -0.3, 0, 0.45, 0.2, 1, 6.5]);
  const W = part('blindage', [3, 0.4, 0, 0.7, 0.2, 1, 7]);
  const plate = (x) => {
    const P = E.ext(W, arm, E.rect(-0.62, -1.75, 0.62, 2.5), 0.14, x, 0, 0, {
      holes: [E.rect(-0.3, -0.75, 0.3, 0.35), E.rect(-0.24, 1.0, 0.24, 1.7)],
      b: 0.02,
    });
    P.rotation.y = Math.PI / 2;
    for (const y of [-1.4, 2.2]) cyl(W, metal, 0.1, 0.1, 0.04, x + 0.17, y, 0, 0, Math.PI / 2, 24);
  };
  plate(2.5);
  const bolt = grp(B, 2.2, -0.2, 0);
  rbox(bolt, bM, 1.5, 0.98, 0.5, 0, 0, 0, 0.04);
  const lat = grp(B, 2.2, 1.35, 0);
  const lt = E.ext(
    lat,
    bM,
    [
      [-0.6, -0.24],
      [0.45, -0.24],
      [0.75, 0.0],
      [0.75, 0.24],
      [-0.6, 0.24],
    ].map((p) => p),
    0.4,
    0,
    0,
    -0.2,
    { b: 0.015 },
  );
  const cam = grp(scene, 1.95, 0, 0);
  cam.userData.k = 'pene';
  const cm = E.ext(
    cam,
    steelM,
    (() => {
      const q = new T.Shape();
      q.absarc(0, 0, 0.5, -0.9, Math.PI + 0.9, false);
      q.lineTo(-0.14, -1);
      q.lineTo(0.14, -1);
      q.closePath();
      return q;
    })(),
    0.22,
    0,
    0,
    0,
    { b: 0.01, cs: 32 },
  );
  cm.rotation.y = Math.PI / 2;
  const h2 = (x) => {
    let y = -0.26;
    if (x > 1.6) return -0.3;
    if (x < -2.05) return 0.36;
    for (let i = 0; i < 5; i++) {
      const d = Math.abs(x - xs[i]);
      if (d < 0.16) return d < 0.05 ? cut[i] : cut[i] + ((d - 0.05) / 0.11) * (0.36 - cut[i]);
    }
    return x > 1.41 ? 0.2 + (1.6 - x) * -0.0 + (1.6 - x) * 0.8 : 0.36;
  };
  E.ctl((v) => {
    const a = Math.min(1, v / 0.55),
      b = Math.max(0, (v - 0.55) / 0.45),
      dx = -(1 - a) * 3.9;
    key.position.x = dx;
    const r = b * Math.PI * 0.5;
    plug.rotation.x = r;
    cam.rotation.x = r * 1.6;
    bolt.position.x = 2.2 + b * 1.05;
    xs.forEach((x, i) => {
      const y = a > 0.999 ? cut[i] : Math.max(-0.02, h2(x - dx));
      lower[i][0].position.y = y;
      const top = b > 0 ? 0.52 : y + lower[i][2];
      upper[i].position.y = top;
      const s0 = top + 0.34;
      spr[i].position.y = s0;
      spr[i].scale.y = 2.14 - s0;
    });
  });
  E.light(-2, 2.5, 3, 10, '#fff', 12);
  E.sun.position.set(-6, 9, 8);
};
