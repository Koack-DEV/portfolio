export default (E) => {
  const { box, rbox, cyl, bar, grp, part, mat, scene, M, white, stone, dark, glass, metal, T, canvas, rnd } = E;
  E.home([0, 3.1, 0], [-0.42, 0.32, 1], [6.2, 4.4]);
  E.base(12.8, 8.6, E.grass, 0, 0.2);
  E.renderer.localClippingEnabled = true;
  const pl = new T.Plane(new T.Vector3(1, 0, 0), 0);
  const W = 8,
    D = 5.2,
    H = 3.7,
    rh = 2.7,
    ov = 0.4,
    a = Math.atan2(rh, D / 2 + ov),
    RL = Math.hypot(rh, D / 2 + ov) + 0.1;
  const F = part('facade', [-1.6, 1.7, 2.6, -0.3, 0.08, 1, 8.5]),
    mf = mat('facade', { bumpMap: E.noise(1), bumpScale: 0.8 }, 0.95);
  const holes = [
    [-3.2, 0.9, -2, 2.2],
    [-0.55, 0.001, 0.55, 2.25],
    [2, 0.9, 3.2, 2.2],
  ].map((h) => E.rect(...h));
  E.wallH(F, mf, E.rect(-W / 2, 0, W / 2, H), holes, 0.25, 0, 0, D / 2 - 0.25);
  box(F, mf, W, H, 0.25, 0, H / 2, -D / 2 + 0.12);
  for (const s of [-1, 1]) {
    const g = E.ext(
      F,
      mf,
      [
        [-D / 2, 0],
        [D / 2, 0],
        [D / 2, H],
        [0, H + rh * 0.83],
        [-D / 2, H],
      ],
      0.25,
      s * (W / 2 - 0.125) - 0.125,
      0,
      0,
    );
    g.rotation.y = Math.PI / 2;
  }
  box(scene, stone, W + 0.1, 0.45, D + 0.1, 0, 0.15, 0);
  // encrassement : même mur, plus sale, coupé par un plan
  const grime = canvas(1024, 512, (g, w, h) => {
    g.fillStyle = '#a9a08c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = rnd() * w,
        y = rnd() * h * 0.4,
        l = 60 + rnd() * 340,
        q = g.createLinearGradient(0, y, 0, y + l);
      q.addColorStop(0, `rgba(70,72,58,${0.05 + rnd() * 0.17})`);
      q.addColorStop(1, 'rgba(70,72,58,0)');
      g.fillStyle = q;
      g.fillRect(x, y, 2 + rnd() * 22, l);
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(86,98,60,${0.05 + rnd() * 0.12})`;
      g.beginPath();
      g.ellipse(rnd() * w, h - rnd() * 70, 20 + rnd() * 70, 10 + rnd() * 40, 0, 0, 7);
      g.fill();
    }
  });
  const gt = E.tex(grime);
  gt.repeat.set(1 / W, 1 / H);
  gt.offset.set(0.5, 0);
  const dirtW = M('#fff', 1, { map: gt, clippingPlanes: [pl] });
  const dw = E.wallH(scene, dirtW, E.rect(-W / 2 - 0.012, 0, W / 2 + 0.012, H), holes, 0.02, 0, 0, D / 2 + 0.003);
  dw.castShadow = false;
  dw.userData.ghost = 1;
  const Rf = part('toiture', [0, 5, 1.6, -0.4, 0.4, 1, 9.5]),
    mr = mat('toiture', { map: E.tex('tile', 2.4, 1), bumpMap: E.tex('tile', 2.4, 1, false), bumpScale: 2.5 }, 0.85);
  mr.userData.keep = 1;
  const dirtR = M('#6d7157', 1, {
    map: E.tex('tile', 2.4, 1),
    bumpMap: E.tex('tile', 2.4, 1, false),
    bumpScale: 2.5,
    clippingPlanes: [pl],
  });
  const ro = (s) => {
      const g = grp(scene, 0, H + rh + 0.02, 0);
      g.rotation.x = s * a;
      return g;
    },
    fr = ro(1),
    bk = ro(-1);
  const rf = E.pbox(fr, mr, W + 0.7, 0.13, RL, 0, 0, RL / 2);
  const rb = E.pbox(bk, mr, W + 0.7, 0.13, RL, 0, 0, -RL / 2);
  Rf.attach(rf);
  Rf.attach(rb);
  const d1 = E.pbox(fr, dirtR, W + 0.71, 0.14, RL + 0.005, 0, 0.004, RL / 2);
  d1.userData.ghost = 1;
  cyl(Rf, mr, 0.14, 0.14, W + 0.72, 0, H + rh + 0.03, 0, 0, Math.PI / 2, 20);
  // mousse
  const Dm = part('demoussage', [-1, 5, 1.4, -0.35, 0.5, 1, 7.5]);
  const mossM = mat('demoussage', {}, 1);
  mossM.userData.fixed = 1;
  mossM.color.set('#fff');
  const N = 1500,
    ms = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), mossM, N),
    o = new T.Object3D(),
    c = new T.Color(),
    L = [];
  const mg = grp(Dm, 0, H + rh + 0.02, 0);
  mg.rotation.x = a;
  for (let i = 0; i < N; i++) {
    let cx, row, z;
    do {
      cx = (rnd() - 0.5) * (W + 0.4);
      row = Math.floor(rnd() * rnd() * 14);
      z = 0.2 + (row * RL) / 14.6 + rnd() * 0.12;
    } while (Math.abs(Math.abs(cx) - 1.9) < 0.62 && z > 0.95 && z < 2.5);
    L.push([cx, z, 0.04 + rnd() * 0.075, rnd() * 6]);
    ms.setColorAt(i, c.setHSL(0.2 + rnd() * 0.07, 0.4 + rnd() * 0.2, 0.12 + rnd() * 0.13));
  }
  ms.frustumCulled = false;
  ms.castShadow = true;
  mg.add(ms);
  // velux
  const V = part('velux', [1.9, 5.2, 1.5, 0.1, 0.5, 1, 6]),
    mv = mat('velux', { metalness: 0.3 }, 0.45);
  const vs = [];
  for (const x of [-1.9, 1.9]) {
    const g = grp(V, 0, H + rh + 0.02, 0);
    g.rotation.x = a;
    const q = grp(g, x, 0.1, 1.05);
    for (const s of [-0.5, 0.5]) {
      rbox(q, mv, 0.09, 0.12, 1.35, s, 0, 0.68, 0.015);
    }
    rbox(q, mv, 1.09, 0.12, 0.1, 0, 0, 0, 0.015);
    rbox(q, mv, 1.09, 0.12, 0.1, 0, 0, 1.35, 0.015);
    box(q, dark, 0.95, 0.02, 1.3, 0, -0.03, 0.68);
    const l = grp(q, 0, 0.05, 0.66);
    rbox(l, mv, 0.96, 0.06, 0.08, 0, 0, -0.6, 0.01);
    rbox(l, mv, 0.96, 0.06, 0.08, 0, 0, 0.63, 0.01);
    for (const s of [-0.45, 0.45]) rbox(l, mv, 0.08, 0.06, 1.28, s, 0, 0, 0.01);
    box(
      l,
      new T.MeshPhysicalMaterial({ color: '#7f9db0', roughness: 0.03, metalness: 0.4, envMapIntensity: 2.4 }),
      0.86,
      0.03,
      1.2,
      0,
      0,
      0,
    );
    vs.push(l);
  }
  E.open('velux', (v) => vs.forEach((l) => (l.rotation.x = v * 0.75)));
  // gouttières
  const G = part('gouttieres', [-3.4, 3.3, 2.9, -0.5, 0.12, 1, 6]),
    mg2 = mat('gouttieres', { metalness: 0.7 }, 0.4);
  const gs = () => {
    const s = new T.Shape();
    s.absarc(0, 0, 0.13, Math.PI, 0, false);
    s.absarc(0, 0, 0.1, 0, Math.PI, true);
    return s;
  };
  for (const s of [1, -1]) {
    const g = E.ext(G, mg2, gs(), W + 0.7, -(W + 0.7) / 2, H + 0.02, s * (D / 2 + ov + 0.13));
    g.rotation.y = Math.PI / 2;
  }
  E.pipe(
    G,
    mg2,
    [
      [-W / 2 - 0.1, H - 0.08, D / 2 + ov + 0.13],
      [-W / 2 - 0.1, H - 0.35, D / 2 + 0.1],
      [-W / 2 - 0.1, 0.15, D / 2 + 0.1],
    ],
    0.055,
  );
  for (let i = 0; i < 9; i++) box(G, mg2, 0.03, 0.03, 0.3, -W / 2 + (i * W) / 8, H - 0.02, D / 2 + ov + 0.02);
  for (const y of [0.9, 2.4]) E.tor(G, mg2, 0.065, 0.012, -W / 2 - 0.1, y, D / 2 + 0.1, Math.PI / 2);
  // menuiseries
  const sh = M('#8da0a6', 0.6);
  for (const [x0, y0, x1, y1] of [
    [-3.2, 0.9, -2, 2.2],
    [2, 0.9, 3.2, 2.2],
  ]) {
    const w = x1 - x0,
      h = y1 - y0,
      x = (x0 + x1) / 2,
      y = (y0 + y1) / 2,
      z = D / 2 - 0.1;
    for (const q of [-0.5, 0, 0.5]) box(scene, white, 0.06, h, 0.08, x + q * (w - 0.06), y, z);
    for (const q of [-0.5, 0.5]) box(scene, white, w, 0.06, 0.08, x, y + q * (h - 0.06), z);
    box(scene, glass, w, h, 0.02, x, y, z);
    box(scene, dark, w, h, 0.02, x, y, z - 0.35);
    box(scene, stone, w + 0.2, 0.08, 0.36, x, y0 - 0.04, D / 2 + 0.05);
    for (const s of [-1, 1]) {
      const g = grp(scene, x + s * (w / 2 + 0.32), y, D / 2 + 0.04);
      rbox(g, sh, 0.58, h + 0.06, 0.05, 0, 0, 0, 0.01);
      for (const k of [-0.35, 0.35]) box(g, sh, 0.58, 0.07, 0.03, 0, k * h, 0.035);
    }
  }
  rbox(scene, M('#3d5a56', 0.5), 1.06, 2.22, 0.08, 0, 1.12, D / 2 - 0.1, 0.01);
  box(scene, glass, 0.5, 0.7, 0.1, 0, 1.7, D / 2 - 0.1);
  box(scene, stone, 1.9, 0.2, 1, 0, 0.05, D / 2 + 0.5);
  box(scene, M('#a9735c', 0.95), 0.7, 1.4, 0.7, 2.9, 6.4, -0.7);
  box(scene, stone, 0.86, 0.1, 0.86, 2.9, 7.14, -0.7);
  E.tree(scene, -5.3, -1.4, 1.25);
  E.blob(scene, -4.9, 0.3, 2.9, 0.45);
  for (let i = 0; i < 4; i++) E.blob(scene, 4.9, 0.3, 0.2 + i * 0.7, 0.4);
  let last = -9;
  E.ctl((v) => {
    const x = -W / 2 - 0.5 + v * (W + 1);
    pl.constant = -x;
    if (Math.abs(x - last) < 0.004) return;
    last = x;
    L.forEach(([X, z, s, r], i) => {
      const k = Math.min(1, Math.max(0, (X - x) * 3));
      o.position.set(X, 0.075, z);
      o.rotation.set(0, r, 0);
      const q = Math.max(0.0001, s * k);
      o.scale.set(q * 1.5, q * 0.7, q);
      o.updateMatrix();
      ms.setMatrixAt(i, o.matrix);
    });
    ms.instanceMatrix.needsUpdate = true;
    dw.visible = d1.visible = v < 0.999;
  });
};
