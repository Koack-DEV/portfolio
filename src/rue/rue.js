// La rue : tracé, sol, maisons, mobilier. Chaque parcelle est un « atelier » posé le long du tracé.
import { T, atelier, M, tex, canvas, rnd, mats0, leafG, temps } from './kit.js';
import * as SC from './scenes/index.js';

const A = 4.6, LA = 104, XD = 6;
export const X0 = -8, X1 = 134;
export const axe = (x) => A * Math.sin(((x - XD) / LA) * 6.2832);
const pente = (x) => Math.atan(((A * 6.2832) / LA) * Math.cos(((x - XD) / LA) * 6.2832));
// point du monde à l'abscisse x et à la distance d de l'axe (d > 0 : côté maisons)
export const pt = (x, d, y = 0) => {
  const t = pente(x);
  return new T.Vector3(x + Math.sin(t) * d, y, axe(x) - Math.cos(t) * d);
};
export const poser = (g, x, d, r = 0) => {
  g.position.copy(pt(x, d));
  g.rotation.y = -pente(x) + r;
};
export const PLACES = {
  couvreur: [9, 10.4],
  serrurier: [30, 9.6],
  pepiniere: [47.5, 10],
  menuisier: [63.5, 9.6],
  garage: [80.5, 9.4],
  electricien: [97.5, 10],
  thomas: [111.5, 9.2],
  seize: [123.5, 9.6],
};

// ---------- lettrages ----------
const SANS = '"Mona Sans","Segoe UI",Helvetica,Arial,sans-serif', SERIF = 'Georgia,"Times New Roman",serif';
export function lettre(texte, { w = 1024, h = 256, bg = '#111', fg = '#fff', font = SANS, poids = 800, taille = 0.5, bord, y = 0.5, sous } = {}) {
  return canvas(w, h, (g) => peindre(g, texte, { w, h, bg, fg, font, poids, taille, bord, y, sous }));
}
function peindre(g, texte, o) {
  const { w, h } = o;
  g.clearRect(0, 0, w, h);
  g.fillStyle = o.bg;
  g.fillRect(0, 0, w, h);
  if (o.bord) {
    g.strokeStyle = o.bord;
    g.lineWidth = h * 0.035;
    g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
  }
  g.fillStyle = o.fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let t = h * o.taille;
  const f = () => (g.font = `${o.poids} ${t}px ${o.font}`);
  f();
  while (g.measureText(texte).width > w * 0.86 && t > 12) {
    t *= 0.94;
    f();
  }
  g.fillText(texte, w / 2, h * o.y);
  if (o.sous) {
    g.font = `500 ${h * 0.13}px ${o.font}`;
    g.fillText(o.sous, w / 2, h * 0.8);
  }
}
const imp = (c) => {
  const t = tex(c);
  t.repeat.set(1, 1);
  return t;
};
const enseigne = (E, p, texte, o, w, h, x, y, z, eclat = 0) => {
  const m = new T.MeshStandardMaterial({ map: imp(lettre(texte, { w: 1024, h: Math.round((1024 * h) / w), ...o })), roughness: 0.5 });
  if (eclat) {
    m.emissiveMap = m.map;
    m.emissive.set('#fff');
    m.emissiveIntensity = 0;
    nuit.enseignes.push([m, eclat]);
  }
  E.rbox(p, M(o.bg || '#222', 0.6), w + 0.08, h + 0.08, 0.08, x, y, z - 0.045, 0.02);
  return E.add(p, new T.PlaneGeometry(w, h), m, x, y, z);
};
const plaques = {};
const numero = (E, p, n, x, y, z, s = 0.42) => {
  const m = plaques[n] || (plaques[n] = M('#fff', 0.25, {
    map: imp(canvas(256, 192, (g, w, h) => {
      g.fillStyle = '#17409c';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#fff';
      g.lineWidth = 7;
      g.strokeRect(13, 13, w - 26, h - 26);
      g.fillStyle = '#fff';
      g.font = `700 128px ${SANS}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(n, w / 2, h / 2 + 8);
    })),
  }));
  E.rbox(p, M('#fff', 0.4), s + 0.03, s * 0.75 + 0.03, 0.03, x, y, z, 0.01);
  E.add(p, new T.PlaneGeometry(s, s * 0.75), m, x, y, z + 0.018).castShadow = false;
};

// ---------- ce qui dépend de la nuit ----------
export const nuit = { enseignes: [], fenetres: [], lampes: null, halos: null, thomas: [] };
const vitre = (q) => {
  const m = new T.MeshStandardMaterial({ color: '#31424d', roughness: 0.12, metalness: 0.25, emissive: '#ffab52', emissiveIntensity: 0, envMapIntensity: 1.6 });
  nuit.fenetres.push([m, q]);
  return m;
};
const V = [vitre([19.1, 22.6]), vitre([19.6, 22.95]), vitre([20.2, 23.15]), vitre([20.7, 22.3])];

// ---------- sols ----------
const RY = 7;
function ruban(E, m, d0, d1, y0, y1, { x0 = X0, x1 = X1, inset = 0, k = 1, n = 220, rond = false } = {}) {
  const pos = [], uv = [], ix = [], P = [];
  let s = 0, prev = null;
  const a = x0 + inset, b = x1 - inset;
  for (let i = 0; i <= n; i++) {
    let x = a + ((b - a) * i) / n;
    let e = inset;
    if (rond) {
      const u = i / n, f = 0.5 - 0.5 * Math.cos(u * Math.PI);
      x = a + (b - a) * (0.5 * u + 0.5 * f);
      const q = Math.min(x - a, b - x);
      if (q < RY) e += RY - Math.sqrt(RY * RY - (RY - q) ** 2);
    }
    const c = pt(x, 0);
    if (prev) s += c.distanceTo(prev);
    prev = c;
    P.push([pt(x, d0 + e, y1), pt(x, d1 - e, y1), pt(x, d0 + e, y0), pt(x, d1 - e, y0), s, d0 + e, d1 - e]);
  }
  const quad = (f) => {
    const o = pos.length / 3;
    P.forEach((p) => f(p).forEach(([v, u, w]) => {
      pos.push(v.x, v.y, v.z);
      uv.push(u / k, w / k);
    }));
    for (let i = 0; i < n; i++) ix.push(o + i * 2, o + i * 2 + 2, o + i * 2 + 1, o + i * 2 + 1, o + i * 2 + 2, o + i * 2 + 3);
  };
  quad((p) => [[p[0], p[4], p[5]], [p[1], p[4], p[6]]]);
  quad((p) => [[p[2], p[4], y0], [p[0], p[4], y1]]);
  quad((p) => [[p[1], p[4], y1], [p[3], p[4], y0]]);
  for (const [p, inv] of [[P[0], 0], [P[n], 1]]) {
    const o = pos.length / 3;
    [p[0], p[1], p[2], p[3]].forEach((v, i) => {
      pos.push(v.x, v.y, v.z);
      uv.push(i % 2, i > 1 ? 0 : 1);
    });
    ix.push(...(inv ? [o, o + 2, o + 1, o + 1, o + 2, o + 3] : [o, o + 1, o + 2, o + 1, o + 3, o + 2]));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return E.add(E.scene, g, m);
}
const paves = canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = '#9a9286';
  g.fillRect(0, 0, w, h);
  const n = 16, bh = h / n;
  for (let r = 0; r < n; r++) {
    let x = -(rnd() * 40) - (r % 2) * 40;
    while (x < w) {
      const bw = 74 + rnd() * 34, l = 70 + rnd() * 11;
      for (const dx of [0, w]) {
        g.fillStyle = `hsl(${28 + rnd() * 14} ${7 + rnd() * 6}% ${l}%)`;
        g.beginPath();
        g.roundRect(x + 3 - dx, r * bh + 3, bw - 6, bh - 6, 10);
        g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.14)';
      g.beginPath();
      g.roundRect(x + 8, r * bh + 7, bw - 18, 12, 6);
      g.fill();
      x += bw;
    }
  }
});
const dalles = canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#a79d8d';
  g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) {
    g.fillStyle = `hsl(36 ${14 + rnd() * 8}% ${77 + rnd() * 9}%)`;
    g.fillRect(c * 200 + (r % 2) * 100 + 3, r * 128 + 3, 194, 122);
  }
});
const tuiles = (c, rx, ry) => M(c, 0.85, { map: tex('tile', rx, ry), bumpMap: tex('tile', rx, ry, false), bumpScale: 2 });

// ---------- maisons ----------
function fenetre(E, p, x, y, z, w, h, vol, v, { linteau = true, volets = true, croix = true } = {}) {
  const { white, stone } = E;
  E.pbox(p, v, w, h, 0.03, x, y, z - 0.01).castShadow = false;
  for (const q of croix ? [-0.5, 0, 0.5] : [-0.5, 0.5]) E.pbox(p, white, 0.065, h, 0.07, x + q * (w - 0.06), y, z + 0.015);
  for (const q of croix ? [-0.5, 0.12, 0.5] : [-0.5, 0.5]) E.pbox(p, white, w, 0.065, 0.065, x, y + q * (h - 0.06), z + 0.015);
  E.pbox(p, stone, w + 0.22, 0.08, 0.24, x, y - h / 2 - 0.04, z + 0.04);
  if (linteau) E.pbox(p, stone, w + 0.16, 0.12, 0.08, x, y + h / 2 + 0.06, z + 0.01);
  if (volets) for (const s of [-1, 1]) {
    E.pbox(p, vol, w * 0.46, h + 0.04, 0.05, x + s * (w * 0.73 + 0.05), y, z + 0.035);
    for (const k of [-0.32, 0.32]) E.pbox(p, vol, w * 0.46, 0.07, 0.03, x + s * (w * 0.73 + 0.05), y + k * h, z + 0.07);
  }
}
function porte(E, p, c, x, z, w = 1, h = 2.15) {
  E.pbox(p, E.stone, w + 0.24, h + 0.12, 0.1, x, h / 2 + 0.06, z);
  E.rbox(p, M(c, 0.45), w, h, 0.08, x, h / 2, z + 0.04, 0.01);
  for (const [yy, hh] of [[h * 0.27, h * 0.36], [h * 0.68, h * 0.34]]) E.rbox(p, M(c, 0.38), w * 0.7, hh, 0.04, x, yy, z + 0.085, 0.015);
  E.sph(p, E.copper, 0.035, x + w * 0.36, h * 0.47, z + 0.12);
  E.pbox(p, E.stone, w + 0.5, 0.14, 0.5, x, 0.07, z + 0.25);
}
const HN = canvas(256, 256, (g, w, h) => {
  const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  q.addColorStop(0, 'rgba(255,190,110,.95)');
  q.addColorStop(0.35, 'rgba(255,165,80,.38)');
  q.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, w, h);
});
nuit.halos = new T.MeshBasicMaterial({ map: imp(HN), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
nuit.lampes = new T.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffb75e', emissiveIntensity: 0, roughness: 0.4 });
const halo = (E, p, x, z, r, y = 0.2) => {
  const o = E.add(p, new T.PlaneGeometry(r * 2, r * 2), nuit.halos, x, y, z);
  o.rotation.x = -Math.PI / 2;
  o.castShadow = o.receiveShadow = false;
  o.renderOrder = 2;
};
// maison de ville, pignon sur rue
function maison(E, x, d, o) {
  const { w = 6, p = 6.5, h = 5.6, t = 3.4, mur = '#f0dcb8', toit = '#b4583a', volet = '#3f7d78', po = '#7c3b2a', bois, etages = 2, r = 0, commerce, num, v = 0, chem = 1 } = o;
  const g = E.grp(E.scene);
  poser(g, x, d, r);
  const mm = M(mur, 0.95, { bumpMap: E.noise(0.7), bumpScale: 0.6 }), z = p / 2, vm = M(volet, 0.6), mt = tuiles(toit, 1.1, 0.7);
  const pg = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + t], [-w / 2, h]];
  E.ext(g, mm, pg, p, 0, 0, -z);
  E.pbox(g, E.stone, w + 0.12, 0.5, p + 0.12, 0, 0.2, 0);
  const a = Math.atan2(t, w / 2), L = Math.hypot(t, w / 2) + 0.55;
  for (const s of [-1, 1]) {
    const q = E.grp(g, 0, h + t + 0.06, 0);
    q.rotation.z = s * -a;
    const pl = E.pbox(q, mt, L, 0.15, p + 0.7, (s * L) / 2, 0.02, 0);
    const u = pl.geometry.attributes.uv, P = pl.geometry.attributes.position;
    for (let i = 0; i < u.count; i++) u.setXY(i, P.getZ(i) / 3.4, (P.getX(i) * s) / 3.4);
    E.pbox(q, M('#f3ead9', 0.7), L, 0.2, 0.09, (s * L) / 2, -0.03, z + 0.33);
  }
  E.cyl(g, mt, 0.12, 0.12, p + 0.72, 0, h + t + 0.09, 0, Math.PI / 2, 0, 10);
  const n = w > 5.2 ? 2 : 1, e = w > 5.2 ? w * 0.25 : 0, eh = (h - 0.4) / etages;
  for (let k = commerce ? 1 : 0; k < etages; k++)
    for (let i = 0; i < n; i++) {
      const xx = n === 2 ? (i ? e : -e) : 0;
      if (k === 0 && ((n === 2 && i === 0) || n === 1)) continue;
      fenetre(E, g, xx, 0.4 + k * eh + 1.35, z + 0.02, 0.95, 1.4, vm, V[(i + k + v) % 4]);
    }
  fenetre(E, g, 0, h + t * 0.3, z + 0.02, 0.8, 0.95, vm, V[(v + 3) % 4], { volets: t > 3 });
  if (commerce) {
    const cm = M(commerce.c, 0.5);
    E.rbox(g, cm, w - 0.3, 2.9, 0.18, 0, 1.45, z + 0.06, 0.02);
    E.pbox(g, V[(v + 1) % 4], w - 2.5, 1.7, 0.08, 0.75, 1.45, z + 0.14).castShadow = false;
    for (const q of [-0.5, 0, 0.5]) E.pbox(g, cm, 0.07, 1.7, 0.1, 0.75 + q * (w - 2.5), 1.45, z + 0.16);
    E.rbox(g, M(commerce.c, 0.35), 0.95, 2.05, 0.08, -w / 2 + 0.95, 1.06, z + 0.17, 0.01);
    E.pbox(g, V[v % 4], 0.6, 1.1, 0.04, -w / 2 + 0.95, 1.4, z + 0.21);
    enseigne(E, g, commerce.t, { bg: commerce.c, fg: '#fff4de', font: SERIF, poids: 700, taille: 0.62 }, w - 0.7, 0.46, 0, 2.62, z + 0.2);
    store(E, g, commerce.s, w - 0.5, 0, 2.36, z + 0.2);
  } else porte(E, g, po, n === 2 ? -e : 0, z + 0.03);
  if (bois) {
    const b = M(bois, 0.8, { map: E.wood });
    const y0 = 0.4 + eh;
    for (const [q, s] of [[y0, w], [h, w]]) E.pbox(g, b, s + 0.04, 0.2, 0.08, 0, q, z + 0.03);
    for (const q of [-0.5, -0.0, 0.5]) E.pbox(g, b, 0.18, h - y0, 0.07, q * (w - 0.18), (h + y0) / 2, z + 0.03);
    for (const s of [-1, 1]) {
      E.beam(g, b, [s * (w / 2 - 0.1), h, z + 0.035], [s * 0.05, h + t - 0.15, z + 0.035], 0.07, 0.18);
      E.beam(g, b, [s * (w / 2 - 0.25), y0, z + 0.03], [s * (w / 2 - 0.85), h, z + 0.03], 0.05, 0.13);
    }
    E.pbox(g, b, w * 0.5, 0.15, 0.07, 0, h + t * 0.52, z + 0.035);
  }
  if (chem) {
    E.pbox(g, M('#a8604a', 0.95), 0.6, 1.7, 0.6, w * 0.27, h + t * 0.62, -p * 0.2);
    E.pbox(g, E.stone, 0.74, 0.1, 0.74, w * 0.27, h + t * 0.62 + 0.88, -p * 0.2);
    for (const s of [-0.14, 0.14]) E.cyl(g, M('#b4583a', 0.8), 0.08, 0.1, 0.28, w * 0.27 + s, h + t * 0.62 + 1.05, -p * 0.2, 0, 0, 10);
  }
  if (num) numero(E, g, num, (n === 2 ? -e : 0) + 0.95, 1.9, z + 0.05);
  return g;
}
function store(E, p, c, w, x, y, z, prof = 1.05) {
  const n = Math.round(w / 0.36), s = w / n, a = 0.5, bl = M('#fbf5e9', 0.9), co = M(c, 0.9);
  for (let i = 0; i < n; i++) {
    const q = E.grp(p, x - w / 2 + s * (i + 0.5), y, z);
    q.rotation.x = a;
    E.pbox(q, i % 2 ? bl : co, s, 0.03, prof, 0, 0, prof / 2);
    const f = E.pbox(p, i % 2 ? bl : co, s, 0.2, 0.025, x - w / 2 + s * (i + 0.5), y - Math.sin(a) * prof - 0.09, z + Math.cos(a) * prof);
  }
}
function lampadaire(E, x, d) {
  const g = E.grp(E.scene), m = M('#26332f', 0.45, { metalness: 0.5 });
  poser(g, x, d);
  E.lathe(g, m, [[0, 0.1], [0.2, 0.1], [0.2, 0.22], [0.13, 0.34], [0.09, 0.8], [0.055, 0.9], [0.045, 3.5], [0.09, 3.56], [0.09, 3.62], [0, 3.62]], 0, 0, 0, 14);
  E.lathe(g, nuit.lampes, [[0, 3.64], [0.13, 3.64], [0.22, 4.1], [0, 4.1]], 0, 0, 0, 6).castShadow = false;
  E.lathe(g, m, [[0.27, 4.1], [0.2, 4.2], [0.08, 4.34], [0.03, 4.36], [0.03, 4.46], [0, 4.46]], 0, 0, 0, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    E.bar(g, m, [Math.sin(a) * 0.14, 3.63, Math.cos(a) * 0.14], [Math.sin(a) * 0.24, 4.12, Math.cos(a) * 0.24], 0.012, 5);
  }
  halo(E, g, 0, 0, 3.6, 0.19);
}
function banc(E, x, d, r = 0) {
  const g = E.grp(E.scene), b = M('#9a6a3f', 0.7, { map: E.wood });
  poser(g, x, d, r);
  for (let i = 0; i < 4; i++) E.rbox(g, b, 1.8, 0.05, 0.1, 0, 0.6, -0.18 + i * 0.13, 0.015);
  for (let i = 0; i < 3; i++) E.rbox(g, b, 1.8, 0.1, 0.04, 0, 0.78 + i * 0.15, -0.26 - i * 0.03, 0.015);
  for (const s of [-0.75, 0.75]) {
    E.pbox(g, E.dark, 0.06, 0.45, 0.42, s, 0.37, -0.02);
    E.pbox(g, E.dark, 0.05, 0.6, 0.05, s, 0.85, -0.3);
  }
}
function arbre(E, x, d, s, o) {
  const g = E.grp(E.scene);
  poser(g, x, d, rnd() * 6);
  E.tree(g, 0, 0, s, o);
}

// le navigateur reprend la main entre deux parcelles : la page reste vivante pendant la construction
const souffle = () => new Promise((r) => setTimeout(r));
export async function construire(monde, { leger }) {
  const At = {};
  const nouveau = (k, x, d, r) => {
    const E = atelier(monde);
    if (x !== undefined) poser(E.group, x, d, r);
    E.group.updateMatrixWorld(true);
    At[k] = E;
    return E;
  };
  // ----- sol -----
  const R = nouveau('rue');
  ruban(R, R.grass, -9.5, 26, -0.55, 0, { rond: true, k: 3 });
  ruban(R, M('#8f6544', 1, { bumpMap: R.noise(2), bumpScale: 5 }), -9.5, 26, -1.5, -0.55, { rond: true, inset: 0.12, k: 3 });
  ruban(R, M('#6d4a34', 1, { bumpMap: R.noise(2), bumpScale: 5 }), -9.5, 26, -2.7, -1.5, { rond: true, inset: 0.3, k: 3 });
  ruban(R, M('#8b867f', 1, { bumpMap: R.noise(1), bumpScale: 6 }), -9.5, 26, -3.6, -2.7, { rond: true, inset: 0.75, k: 3 });
  for (let i = 0; i < 150; i++) {
    const x = X0 + 6 + rnd() * (X1 - X0 - 12), q = pt(x, -9.42 + rnd() * 0.1, -0.8 - rnd() * 2.2);
    R.sph(R.scene, M(['#a39c90', '#8c857b', '#b7ae9f'][i % 3], 1), 0.1 + rnd() * 0.22, q.x, q.y, q.z, [1.3, 0.8, 0.8]).geometry = new T.IcosahedronGeometry(0.12 + rnd() * 0.22, 1);
  }
  const pv = tex(paves), pb = tex(paves);
  pb.colorSpace = T.NoColorSpace;
  const route = ruban(R, M('#fff4e2', 0.85, { map: pv, bumpMap: pb, bumpScale: 2.5 }), -3.1, 3.1, -0.02, 0.03, { k: 3.8 });
  const dl = tex(dalles);
  const mb = M('#e9e2d5', 0.85), md = M('#f0e8da', 0.85, { map: dl });
  for (const [a, b] of [[3.1, 3.38], [-3.38, -3.1]]) ruban(R, mb, a, b, -0.02, 0.17, { k: 2 });
  ruban(R, md, 3.38, 5.35, -0.02, 0.15, { k: 2 });
  ruban(R, md, -4.9, -3.38, -0.02, 0.15, { k: 2 });
  // passage piéton devant le n° 14
  for (let i = 0; i < 6; i++) {
    const q = R.grp(R.scene);
    poser(q, 103.6, -2.5 + i * 1);
    R.pbox(q, M('#fbf8f1', 0.8), 2.2, 0.02, 0.55, 0, 0.035, 0);
  }
  // ----- maisons de la rue -----
  const Mx = [
    [-1.2, 9.4, { w: 5.4, h: 5.2, mur: '#e8b98a', toit: '#c4603f', volet: '#4b6f8f', po: '#38556f', v: 1 }],
    [19.4, 9.3, { w: 5.6, h: 5.8, mur: '#f3e3c3', toit: '#d47048', bois: '#6d4128', volet: '#a63d2f', commerce: { t: 'Boulangerie', c: '#7d2f2a', s: '#c8493c' }, v: 2 }],
    [38.3, 9.7, { w: 5, h: 6.4, mur: '#c9d6cf', toit: '#76848f', volet: '#2f6b62', po: '#2f6b62', v: 0 }],
    [71.6, 9.6, { w: 5.2, h: 5.4, mur: '#f2c9a5', toit: '#cc6a45', volet: '#52743e', bois: '#7a4a2c', po: '#52743e', v: 3 }],
    [88.9, 10.4, { w: 4.6, h: 6, mur: '#f4ead6', toit: '#a65b43', volet: '#b0562f', po: '#b0562f', v: 1 }],
    [4.5, 20.4, { w: 6, h: 5, mur: '#e2cfa8', toit: '#c0603f', v: 2, volet: '#7f8f86' }],
    [15.5, 19.6, { w: 6.2, h: 6, mur: '#d9b48e', toit: '#808b96', v: 0, volet: '#3c5c74' }],
    [25, 21, { w: 6.4, h: 5.4, mur: '#f0e2c4', toit: '#cb6b45', v: 3, volet: '#91403a' }],
    [41, 21, { w: 6, h: 5.6, mur: '#e9c7a0', toit: '#bb5d3f', v: 1, volet: '#53786c' }],
    [57, 21.5, { w: 6.6, h: 5.2, mur: '#dfd9c4', toit: '#cb6b45', v: 2, volet: '#6a5e8a' }],
    [68, 20.5, { w: 6, h: 6.4, mur: '#efd2ac', toit: '#7c8893', v: 0, volet: '#a4543c' }],
    [73.5, 21, { w: 6, h: 5.2, mur: '#e6dcc3', toit: '#c4603f', v: 1, volet: '#3f7d78' }],
    [92, 21, { w: 6.4, h: 5.8, mur: '#d8b592', toit: '#cc6a45', v: 3, volet: '#48617c' }],
    [99, 21.4, { w: 6, h: 5.4, mur: '#f1e4c9', toit: '#808b96', v: 2, volet: '#8f4a3b' }],
    [109, 20.4, { w: 6.2, h: 6, mur: '#e7bf97', toit: '#c4603f', v: 0, volet: '#4e7a5b' }],
  ];
  Mx.forEach(([x, d, o]) => maison(R, x, d, o));
  await souffle();
  // clocher
  {
    const g = R.grp(R.scene), pi = M('#e0d3b9', 0.95, { bumpMap: R.noise(1), bumpScale: 1 }), ar = tuiles('#5d6772', 1, 1);
    poser(g, 117, 23);
    R.pbox(g, pi, 3.6, 11, 3.6, 0, 5.5, 0);
    for (const y of [6.8, 10.9]) R.pbox(g, R.stone, 3.9, 0.24, 3.9, 0, y, 0);
    for (const s of [-0.75, 0.75]) R.ext(g, R.dark, (() => { const q = new T.Shape(); q.moveTo(-0.42, 0); q.lineTo(0.42, 0); q.lineTo(0.42, 1.5); q.absarc(0, 1.5, 0.42, 0, Math.PI, false); q.closePath(); return q; })(), 0.05, s, 7.9, 1.8);
    const hor = R.cyl(g, M('#fdfaf2', 0.5), 0.72, 0.72, 0.08, 0, 5.4, 1.82, Math.PI / 2);
    R.tor(g, R.dark, 0.72, 0.05, 0, 5.4, 1.86);
    R.bar(g, R.dark, [0, 5.4, 1.9], [0.3, 5.75, 1.9], 0.03);
    R.bar(g, R.dark, [0, 5.4, 1.9], [-0.1, 4.85, 1.9], 0.025);
    const f = R.add(g, new T.ConeGeometry(2.75, 6.4, 4, 1), ar, 0, 14.2, 0);
    f.rotation.y = Math.PI / 4;
    R.bar(g, R.copper, [0, 17.2, 0], [0, 18.4, 0], 0.05);
    R.pbox(g, R.copper, 0.7, 0.14, 0.05, 0.1, 18, 0);
    R.pbox(g, pi, 5.4, 6, 4.2, 4.4, 3, -0.2);
    const t = R.ext(g, ar, [[-2.5, 0], [2.5, 0], [0, 2.6]], 5.8, 1.7, 6, -0.2);
    t.rotation.y = Math.PI / 2;
  }
  // mobilier
  for (const x of [2.6, 14.4, 24.2, 36, 54.6, 68.4, 85.6, 91.3, 104.6, 117.2]) lampadaire(R, x, 3.85);
  for (const x of [-3, 18, 38, 55, 71, 88, 103.5, 130]) lampadaire(R, x, -4.4);
  for (const [x, d, r] of [[16.8, 4.6, 0], [37.4, 4.6, 0], [39.5, -4.2, Math.PI], [88.4, 4.6, 0]]) banc(R, x, d, r);
  for (const [x, d, s] of [[-5.5, 13, 1.3], [0.5, 15.6, 1.1], [22.5, 15.5, 1.15], [37, 15.6, 1.2], [44.5, 17, 1], [54.8, 17, 1.3], [71, 15.5, 1.1], [90, 16, 1.2], [104.6, 15, 1.15], [118, 15.6, 1.25], [115, 21, 1.4], [122, 20, 1.2], [129, 17, 1.35], [131, 9, 1.05], [93, 23.5, 1.2], [47, 23.4, 1.3], [10, 23, 1.2], [63, 23.4, 1.1],
    [-4, -7.4, 0.85], [20.5, -7.7, 0.75], [57, -7.6, 0.8], [90, -7.8, 0.75], [131, -7, 0.9]]) arbre(R, x, d, s, { h: 0.22 + rnd() * 0.07 });
  for (let i = 0; i < 26; i++) {
    const x = -3 + i * 5.2 + rnd() * 2, q = pt(x, -6.4 - rnd() * 1.8);
    R.blob(R.scene, q.x, 0.22, q.z, 0.35 + rnd() * 0.25, { h: 0.2 + rnd() * 0.09 });
  }
  // boîte aux lettres, vélo, terrasse
  {
    const g = R.grp(R.scene), j = M('#f2bd1d', 0.4);
    poser(g, 15.7, 4.3);
    R.rbox(g, j, 0.5, 0.7, 0.36, 0, 1.15, 0, 0.06);
    R.pbox(g, R.dark, 0.34, 0.04, 0.02, 0, 1.3, 0.185);
    R.pbox(g, R.dark, 0.08, 0.8, 0.08, 0, 0.45, 0);
    const b = R.grp(R.scene), vb = M('#2f8a86', 0.35, { metalness: 0.3 });
    poser(b, 71, 4.6, 0.12);
    for (const x of [-0.5, 0.52]) {
      R.tor(b, R.dark, 0.32, 0.022, x, 0.49, 0);
      R.tor(b, R.metal, 0.29, 0.008, x, 0.49, 0);
      for (let i = 0; i < 6; i++) R.bar(b, R.metal, [x + Math.cos(i * 0.524) * 0.3, 0.49 + Math.sin(i * 0.524) * 0.3, 0], [x - Math.cos(i * 0.524) * 0.3, 0.49 - Math.sin(i * 0.524) * 0.3, 0], 0.004, 4);
    }
    for (const [p, q] of [[[-0.5, 0.49, 0], [-0.05, 0.47, 0]], [[-0.5, 0.49, 0], [-0.2, 0.98, 0]], [[-0.05, 0.47, 0], [-0.22, 1.08, 0]], [[-0.05, 0.47, 0], [0.38, 0.98, 0]], [[-0.18, 0.95, 0], [0.38, 1.0, 0]], [[0.52, 0.49, 0], [0.36, 1.16, 0]]]) R.bar(b, vb, p, q, 0.02, 8);
    R.rbox(b, M('#6b3f26', 0.7), 0.24, 0.05, 0.13, -0.22, 1.11, 0, 0.02);
    R.bar(b, R.dark, [0.34, 1.16, -0.24], [0.34, 1.16, 0.24], 0.015, 8);
    for (const [x, z] of [[18.6, 4.7], [20.6, 4.5]]) {
      const q = R.grp(R.scene);
      poser(q, x, z);
      R.cyl(q, R.white, 0.33, 0.33, 0.03, 0, 0.9, 0);
      R.cyl(q, R.dark, 0.025, 0.025, 0.72, 0, 0.53, 0);
      R.cyl(q, R.dark, 0.2, 0.22, 0.03, 0, 0.18, 0);
      for (const s of [-1, 1]) {
        R.cyl(q, M('#c8493c', 0.6), 0.19, 0.19, 0.03, s * 0.62, 0.62, 0);
        for (let i = 0; i < 4; i++) R.bar(q, R.dark, [s * 0.62 + (i % 2 ? 0.13 : -0.13), 0.61, i < 2 ? 0.13 : -0.13], [s * 0.62 + (i % 2 ? 0.17 : -0.17), 0.16, i < 2 ? 0.17 : -0.17], 0.012, 5);
        R.rbox(q, M('#c8493c', 0.6), 0.03, 0.3, 0.32, s * 0.81, 0.95, 0, 0.012);
      }
    }
  }
  // plaque de rue sur le premier pignon
  {
    const g = R.grp(R.scene);
    poser(g, -4.6, 4.7);
    R.bar(g, R.dark, [-0.72, 0.1, 0], [-0.72, 2.5, 0], 0.035);
    R.bar(g, R.dark, [0.72, 0.1, 0], [0.72, 2.5, 0], 0.035);
    enseigne(R, g, 'Rue Thomas Olhagaray', { bg: '#17409c', bord: '#fff', taille: 0.3, poids: 700, y: 0.44, sous: 'Développeur de sites' }, 1.7, 0.72, 0, 2.05, 0.06);
  }
  R.fige([0]);

  await souffle();
  // ----- 2 : couvreur -----
  const E2 = nouveau('couvreur', ...PLACES.couvreur);
  SC.couvreur(E2);
  E2.tint('facade', '#f0e2c6');
  E2.tint('toiture', '#d0683f');
  E2.tint('gouttieres', '#b9774f');
  E2.tint('velux', '#3b3f44');
  for (const x of [-2.6, 2.6]) E2.pbox(E2.scene, V[1], 1.15, 1.25, 0.03, x, 1.55, 2.32);
  E2.pbox(E2.scene, E2.stone, 1.3, 0.06, 2.4, 0, 0.03, 4);
  numero(E2, E2.scene, '2', 0.92, 1.95, 2.63);
  {
    const g = E2.grp(E2.scene, -4.4, 0, 3.9);
    for (const s of [-0.95, 0.95]) E2.pbox(g, E2.oak, 0.08, 1.5, 0.08, s, 0.75, -0.06);
    enseigne(E2, g, 'Toiture Valbrune', { bg: '#1f5f97', taille: 0.5, poids: 750 }, 2.2, 0.66, 0, 1.2, 0.04, 0.5);
    // échelle posée sur le toit
    const e = E2.grp(E2.scene, 3.35, 0, 0);
    for (const s of [-0.22, 0.22]) E2.bar(e, E2.metal, [s, 0.02, 4.55], [s, 4.5, 2.75], 0.028, 8);
    for (let i = 0; i < 13; i++) E2.bar(e, E2.metal, [-0.22, 0.3 + i * 0.33, 4.44 - i * 0.1325], [0.22, 0.3 + i * 0.33, 4.44 - i * 0.1325], 0.016, 6);
  }
  E2.fige();

  await souffle();
  // ----- 4 : serrurier -----
  const E4 = nouveau('serrurier', ...PLACES.serrurier);
  const cle = atelier(E4.group);
  {
    const g = E4.grp(E4.scene, 0, 0, -3.4), p = 5.4, w = 8.6, z = p / 2, vert = M('#18433b', 0.42), pi = M('#efe5d0', 0.9, { bumpMap: E4.noise(1), bumpScale: 0.6 }), or = M('#d6a546', 0.3, { metalness: 0.8 });
    E4.pbox(g, pi, w, 7, p, 0, 3.5, 0);
    E4.pbox(g, E4.stone, w + 0.3, 0.24, p + 0.3, 0, 3.72, 0);
    E4.pbox(g, E4.stone, w + 0.4, 0.3, p + 0.4, 0, 7.05, 0);
    const mans = E4.add(g, new T.CylinderGeometry(4.35, 5.55, 2.4, 4, 1), tuiles('#74818c', 2.4, 1), 0, 8.4, 0);
    mans.rotation.y = Math.PI / 4;
    mans.scale.set(1.13, 1, 0.74);
    E4.pbox(g, M('#4b545d', 0.6), 6.8, 0.14, 4.4, 0, 9.65, 0);
    for (const x of [-2.3, 0, 2.3]) {
      fenetre(E4, g, x, 5.35, z + 0.02, 1.05, 2, vert, V[Math.round(x + 3) % 4], { volets: false });
      E4.pbox(g, E4.white, 1.15, 1.4, 1, x, 8.35, z - 0.35);
      E4.pbox(g, V[3], 0.8, 1.05, 0.03, x, 8.35, z + 0.17);
      E4.pbox(g, M('#4b545d', 0.6), 1.35, 0.12, 1.2, x, 9.1, z - 0.3);
      for (let i = 0; i < 9; i++) E4.bar(g, E4.dark, [x - 0.6 + i * 0.15, 4.36, z + 0.24], [x - 0.6 + i * 0.15, 4.95, z + 0.24], 0.014, 5);
      E4.bar(g, E4.dark, [x - 0.63, 4.95, z + 0.24], [x + 0.63, 4.95, z + 0.24], 0.022, 6);
    }
    E4.rbox(g, vert, w - 0.2, 3.5, 0.26, 0, 1.75, z + 0.08, 0.03);
    const vt = new T.MeshStandardMaterial({ color: '#2c3b40', roughness: 0.15, metalness: 0.2, emissive: '#ffc06e', emissiveIntensity: 0, envMapIntensity: 1.5 });
    nuit.fenetres.push([vt, [18.6, 22.7]]);
    for (const [x, ww] of [[-2.55, 2.7], [2.55, 2.7]]) {
      E4.pbox(g, vt, ww, 1.85, 0.04, x, 1.72, z + 0.2);
      E4.rbox(g, M('#18433b', 0.3), ww + 0.2, 0.62, 0.1, x, 0.42, z + 0.22, 0.02);
      for (let i = 0; i < 9; i++) {
        const kx = x - ww / 2 + 0.28 + i * 0.27, ky = 2.2 - (i % 3) * 0.24;
        E4.tor(g, or, 0.06, 0.018, kx, ky, z + 0.26);
        E4.pbox(g, or, 0.03, 0.24, 0.02, kx, ky - 0.18, z + 0.26);
        E4.pbox(g, or, 0.08, 0.03, 0.02, kx + 0.04, ky - 0.27, z + 0.26);
      }
    }
    const dor = E4.grp(g, -0.62, 0, z + 0.22);
    E4.pbox(g, M('#ffce8a', 0.8, { emissive: '#ff9d3c', emissiveIntensity: 0.7 }), 1.24, 2.5, 0.03, 0, 1.3, z + 0.2);
    E4.rbox(dor, M('#0f2f29', 0.35), 1.24, 2.5, 0.08, 0.62, 1.28, 0.02, 0.01);
    E4.pbox(dor, vt, 0.8, 1.2, 0.1, 0.62, 1.75, 0.02);
    E4.sph(dor, or, 0.05, 1.12, 1.15, 0.1);
    enseigne(E4, g, 'Serrurerie Ormelin', { bg: '#143b34', fg: '#f1cf82', taille: 0.66, poids: 700 }, 4.6, 0.56, -1.75, 3.02, z + 0.24, 0.9);
    numero(E4, g, '4', -3.95, 4.15, z + 0.03, 0.42);
    E4.dor = dor;
    // la serrure géante, sur deux pieds d'acier
    const k = cle.group;
    k.position.set(1.55, 2.35, 1.35);
    k.scale.setScalar(0.86);
    k.updateMatrixWorld(true);
    SC.serrurier(cle);
    cle.tint('cle', '#ffc23d');
    cle.tint('goupilles', '#f0643c');
    cle.tint('cylindre', '#e0b04a');
    cle.tint('pene', '#c3c9d0');
    cle.tint('blindage', '#24443d');
    for (const x of [0.3, 2.8]) {
      E4.rbox(E4.scene, E4.dark, 0.16, 1.7, 0.5, x, 0.85, 1.35, 0.03);
      E4.rbox(E4.scene, E4.dark, 0.5, 0.1, 1.1, x, 0.08, 1.35, 0.03);
    }
    E4.pbox(E4.scene, M('#e2d9c8', 0.9, { map: dl }), 11, 0.08, 6.2, 0, 0.02, 1.9);
    for (const x of [-4.9, 4.9]) {
      E4.rbox(E4.scene, M('#18433b', 0.5), 0.8, 0.7, 0.8, x, 0.4, -0.1, 0.04);
      E4.blob(E4.scene, x, 1.15, -0.1, 0.55);
    }
  }
  const s1 = (x) => Math.min(1, Math.max(0, x));
  const lisse = (x) => (x = s1(x)) * x * (3 - 2 * x);
  E4.ctl((v) => {
    cle.set(v);
    E4.dor.rotation.y = -lisse((v - 0.78) / 0.22) * 1.5;
  });
  cle.fige();
  E4.dor.userData.bloc = 1;
  cle.group.removeFromParent();
  E4.fige();
  E4.group.add(cle.group);
  cle.group.updateMatrixWorld(true);

  await souffle();
  // ----- 6 : pépinière -----
  const E6 = nouveau('pepiniere', ...PLACES.pepiniere);
  E6.grass = new T.MeshStandardMaterial({ color: '#84ad5c', roughness: 1, bumpMap: E6.noise(3), bumpScale: 3 });
  {
    const s = new T.Shape(), a = 6.6, b = 4.25, r = 1.2;
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.quadraticCurveTo(a, -b, a, -b + r);
    s.lineTo(a, b - r);
    s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b);
    s.quadraticCurveTo(-a, b, -a, b - r);
    s.lineTo(-a, -b + r);
    s.quadraticCurveTo(-a, -b, -a + r, -b);
    const o = E6.add(E6.scene, new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.03, bevelSegments: 2 }), E6.grass);
    o.rotation.x = -Math.PI / 2;
  }
  SC.pepiniere(E6);
  E6.tint('fruitiers', '#d8382c');
  E6.tint('coniferes', '#8fbd7e');
  E6.tint('arbustes', '#cf7048');
  {
    const b = E6.oak, g = E6.grp(E6.scene, 0, 0, 4.0);
    for (const s of [-1, 1]) {
      E6.pbox(g, b, 0.16, 2.9, 0.16, s * 1.75 - 0.4, 1.45, 0);
      for (let i = 0; i < 11; i++) E6.rbox(g, E6.white, 0.1, 0.75, 0.04, s * (2.2 + i * 0.36) - 0.4, 0.42, 0, 0.02);
      for (const y of [0.3, 0.62]) E6.pbox(g, E6.white, 4, 0.07, 0.03, s * 4.0 - 0.4, y, -0.03);
    }
    enseigne(E6, g, 'Pépinière Solandre', { bg: '#25573a', fg: '#fdf6e3', font: SERIF, poids: 700, taille: 0.56 }, 3.6, 0.62, -0.4, 2.75, 0.1, 0.5);
    numero(E6, g, '6', -2.15, 1.6, 0.1, 0.32);
  }
  E6.fige([0, 0.4, 1.1, 1.9, 2.5, 2.9]);

  await souffle();
  // ----- 8 : menuisier, sous une charpente ouverte -----
  const E8 = nouveau('menuisier', ...PLACES.menuisier);
  SC.menuisier(E8);
  E8.tint('parquet', '#e2bd8a');
  E8.tint('facades', '#3f7f78');
  E8.tint('plan', '#e2b27a', 1);
  E8.tint('ilot', '#d99f62', 1);
  E8.tint('dressing', '#b8763f', 1);
  E8.tint('porte', '#f6f1e6');
  {
    const g = E8.scene, b = M('#b27a48', 0.75, { map: E8.wood }), w = 9.4, h = 3.5, t = 3, tu = tuiles('#b0604a', 1.2, 0.8);
    for (const z of [2.75, -0.1, -2.95]) {
      for (const s of [-1, 1]) {
        if (z === -0.1 && s === -1) continue;
        E8.box(g, b, 0.26, h, 0.26, s * (w / 2 - 0.1), h / 2, z);
        if (z > 0) E8.beam(g, b, [s * (w / 2 - 0.15), h - 1.1, z], [s * (w / 2 - 1.25), h, z], 0.16);
      }
      E8.box(g, b, w + 0.1, 0.28, 0.24, 0, h, z);
      for (const s of [-1, 1]) {
        E8.beam(g, b, [s * (w / 2 + 0.35), h - 0.1, z], [0, h + t, z], 0.2, 0.26);
        E8.beam(g, b, [0, h + 0.5, z], [s * w * 0.25, h + t * 0.5, z], 0.14, 0.16);
      }
      E8.box(g, b, 0.2, t, 0.2, 0, h + t / 2, z);
    }
    E8.box(g, b, 0.22, 0.26, 6.9, 0, h + t, -0.1);
    const a = Math.atan2(t, w / 2), L = Math.hypot(t, w / 2) + 0.75;
    for (const s of [-1, 1]) {
      const q = E8.grp(g, 0, h + t + 0.26, -0.1);
      q.rotation.z = s * -a;
      const pl = E8.pbox(q, tu, L, 0.12, 7, (s * L) / 2, 0.06, 0), u = pl.geometry.attributes.uv, P = pl.geometry.attributes.position;
      for (let i = 0; i < u.count; i++) u.setXY(i, P.getZ(i) / 3.4, (P.getX(i) * s) / 3.4);
      for (let i = 0; i < 6; i++) E8.pbox(q, b, 0.12, 0.12, 7, s * (0.5 + i * 0.95), -0.06, 0);
    }
    E8.ext(g, M('#d6ab78', 0.8, { map: tex('plank', 0.3, 0.3) }), [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + t], [-w / 2, h]], 0.12, 0, 0, -3.1);
    E8.pbox(g, E8.stone, 9.9, 0.1, 7, 0, -0.03, 0.1);
    enseigne(E8, g, 'Atelier Tramelin', { bg: '#3b2417', fg: '#fbe6c8', font: SERIF, poids: 700, taille: 0.6 }, 3.4, 0.58, 0, h + 0.42, 2.98, 0.7);
    numero(E8, g, '8', w / 2 - 0.1, 2.1, 2.9, 0.3);
    // planches et établi dehors
    for (let i = 0; i < 7; i++) E8.box(g, b, 2.6, 0.07, 0.24, -5.9, 0.12 + (i >> 1) * 0.09, 2 + (i % 2) * 0.27);
  }
  E8.fige();

  await souffle();
  // ----- 10 : garage -----
  const E10 = nouveau('garage', ...PLACES.garage);
  SC.garage(E10);
  E10.tint('carrosserie', '#e23b2a');
  E10.tint('toit', '#fbf6ea');
  E10.tint('vitrage', '#3c4a52');
  E10.tint('jantes', '#d3d8dd');
  E10.tint('scooter', '#1f8a86');
  {
    const g = E10.grp(E10.scene, 0, 0, -5.4), w = 10.6, p = 6, h = 4.4, z = p / 2;
    const bl = M('#f5efe2', 0.8), ro = M('#c43427', 0.45), gr = M('#5a6066', 0.7), int = M('#dfe3e6', 0.9);
    E10.ext(g, bl, E10.rect(-w / 2, 0, w / 2, h), 0.25, 0, 0, z - 0.25, { holes: [E10.rect(-2.6, 0.001, 2.6, 3.2), E10.rect(3.4, 1, 4.8, 2.6), E10.rect(-4.8, 1, -3.4, 2.6)] });
    E10.pbox(g, int, w, h, 0.2, 0, h / 2, -z);
    for (const s of [-1, 1]) E10.pbox(g, bl, 0.2, h, p, s * (w / 2 - 0.1), h / 2, 0);
    E10.pbox(g, M('#4d5359', 0.8), w + 0.5, 0.22, p + 0.5, 0, h + 0.1, 0);
    E10.pbox(g, gr, w - 0.3, 0.05, p - 0.2, 0, 0.03, 0);
    E10.rbox(g, ro, w + 0.3, 0.95, 0.3, 0, h - 0.35, z + 0.12, 0.04);
    enseigne(E10, g, 'Garage Vireval', { bg: '#c43427', fg: '#fff', taille: 0.72, poids: 850 }, 5.4, 0.8, 0, h - 0.35, z + 0.29, 1.4);
    for (const x of [-4.1, 4.1]) fenetre(E10, g, x, 1.8, z + 0.02, 1.4, 1.6, ro, V[2], { volets: false });
    for (let i = 0; i < 8; i++) E10.pbox(g, M('#e8eaec', 0.5), 5.2, 0.1, 0.05, 0, 3.12 - i * 0.012, z - 0.35 - i * 0.12);
    const neon = new T.MeshStandardMaterial({ color: '#fff', emissive: '#eaf4ff', emissiveIntensity: 1.2 });
    nuit.enseignes.push([neon, 2.6]);
    for (const x of [-1.6, 1.6]) E10.pbox(g, neon, 0.14, 0.05, 4, x, 3.75, 0).castShadow = false;
    // outils, pneus, pont
    E10.rbox(g, ro, 1.6, 1.1, 0.6, -3.9, 0.6, -2.3, 0.04);
    for (let i = 0; i < 4; i++) E10.pbox(g, E10.metal, 1.4, 0.03, 0.03, -3.9, 0.3 + i * 0.25, -1.98);
    E10.pbox(g, M('#2d3338', 0.7), 2.4, 1.2, 0.05, -3.7, 2.2, -2.86);
    for (let i = 0; i < 7; i++) E10.bar(g, i % 2 ? ro : E10.metal, [-4.6 + i * 0.3, 1.85, -2.8], [-4.6 + i * 0.3, 2.45 - (i % 3) * 0.12, -2.8], 0.03, 6);
    for (let i = 0; i < 4; i++) for (const x of [3.3, 4.1]) E10.tor(g, M('#1a1b1d', 0.9), 0.27, 0.1, x, 0.16 + i * 0.2, -2.2, Math.PI / 2);
    E10.light(0, 3.2, -4.6, 9, '#fff2dc', 8);
    E10.light(-3, 2.6, -1.2, 5, '#ffcf96', 6);
    E10.light(3.4, 2.6, -1.2, 5, '#ffcf96', 6);
    E10.phare = E10.light(0, 1.1, 3, 3, '#fff1d0', 7);
    E10.pbox(E10.scene, M('#d9d2c5', 0.9, { map: dl }), 11, 0.06, 6.2, 0, 0.01, 0.9);
    numero(E10, g, '10', 3, 2.9, z + 0.05, 0.34);
    // pompe ancienne
    const q = E10.grp(E10.scene, -4.4, 0, 2.3), rp = M('#f0b429', 0.4);
    E10.cyl(q, E10.stone, 0.42, 0.46, 0.18, 0, 0.12, 0);
    E10.lathe(q, rp, [[0, 0.2], [0.27, 0.2], [0.27, 1.5], [0.2, 1.62], [0.13, 1.7], [0, 1.7]], 0, 0, 0, 24);
    E10.cyl(q, M('#fff', 0.4), 0.16, 0.16, 0.04, 0, 1.25, 0.26, Math.PI / 2);
    E10.sph(q, nuit.lampes, 0.24, 0, 1.96, 0, [1, 1, 0.7]);
    E10.tube(q, E10.dark, [[0.27, 1.3, 0], [0.5, 1.1, 0.05], [0.48, 0.5, 0.1], [0.3, 0.42, 0.1]], 0.025);
  }
  E10.fige();

  await souffle();
  // ----- 12 : électricien -----
  const E12 = nouveau('electricien', ...PLACES.electricien);
  SC.electricien(E12);
  E12.tint('eclairage', '#ffd9a0');
  E12.tint('domotique', '#3b3f44');
  E12.tint('prises', '#f6f6f4');
  E12.tint('tableau', '#eceef0');
  E12.tint('exterieur', '#3b3f44');
  {
    const g = E12.scene, mu = M('#e9dcc3', 0.95, { bumpMap: E12.noise(1), bumpScale: 0.8 });
    for (const [x, w] of [[-3.2, 6.4], [4.6, 3.6]]) {
      E12.pbox(g, mu, w, 0.8, 0.24, x, 0.4, 4.35);
      E12.pbox(g, E12.stone, w + 0.1, 0.08, 0.34, x, 0.84, 4.35);
    }
    enseigne(E12, g, 'Nocterra Élec', { bg: '#1b2030', fg: '#ffc46b', taille: 0.62, poids: 750 }, 2.4, 0.46, -4.6, 0.42, 4.5, 2.2);
    numero(E12, g, '12', 3.2, 0.44, 4.49, 0.34);
  }
  E12.fige();

  await souffle();
  // ----- 14 : chez Thomas -----
  const E14 = nouveau('thomas', ...PLACES.thomas);
  thomas(E14);
  E14.fige([0]);

  await souffle();
  // ----- 16 : la place libre -----
  const E16 = nouveau('seize', ...PLACES.seize);
  seize(E16);

  // ----- nuages, oiseaux, fumée -----
  return { At, cle, ciel: vie(monde, leger) };
}

function thomas(E) {
  const { scene, stone, white, dark, oak, metal } = E;
  const w = 6, p = 6, h = 5.7, t = 3.7, z = p / 2;
  const mm = M('#fbf1dc', 0.95, { bumpMap: E.noise(0.7), bumpScale: 0.6 }), bl = M('#17409c', 0.4), tu = tuiles('#d06a40', 1.1, 0.7), br = M('#c77d5c', 0.95, { map: tex('brick', 0.6, 0.6), bumpMap: tex('brick', 0.6, 0.6, false), bumpScale: 2 });
  const fx = [-2.35, 2.98, 2.35, 5.45];
  E.ext(scene, mm, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + t], [-w / 2, h]], 0.24, 0, 0, z - 0.24, { holes: [E.rect(...fx)] });
  E.ext(scene, mm, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + t], [-w / 2, h]], 0.24, 0, 0, -z);
  for (const s of [-1, 1]) E.pbox(scene, mm, 0.24, h, p, s * (w / 2 - 0.12), h / 2, 0);
  E.pbox(scene, br, w + 0.1, 0.9, p + 0.1, 0, 0.4, 0);
  const a = Math.atan2(t, w / 2), L = Math.hypot(t, w / 2) + 0.6;
  for (const s of [-1, 1]) {
    const q = E.grp(scene, 0, h + t + 0.06, 0);
    q.rotation.z = s * -a;
    const pl = E.pbox(q, tu, L, 0.15, p + 0.8, (s * L) / 2, 0.02, 0), u = pl.geometry.attributes.uv, P = pl.geometry.attributes.position;
    for (let i = 0; i < u.count; i++) u.setXY(i, P.getZ(i) / 3.4, (P.getX(i) * s) / 3.4);
    E.pbox(q, bl, L, 0.22, 0.09, (s * L) / 2, -0.03, z + 0.38);
  }
  E.cyl(scene, tu, 0.12, 0.12, p + 0.82, 0, h + t + 0.1, 0, Math.PI / 2, 0, 10);
  E.pbox(scene, M('#a8604a', 0.95), 0.6, 1.8, 0.6, 1.7, h + t * 0.6, -1.4);
  E.pbox(scene, stone, 0.74, 0.1, 0.74, 1.7, h + t * 0.6 + 0.92, -1.4);
  // la chambre : tout est visible depuis la rue
  const ch = M('#ffe2b4', 0.9, { emissive: '#ff9f45', emissiveIntensity: 0 });
  const mur = new T.MeshStandardMaterial({ color: '#f3cf9b', roughness: 0.95, emissive: '#ff9a3d', emissiveIntensity: 0 });
  nuit.thomas.push([mur, 0.55]);
  E.pbox(scene, mur, w - 0.5, 2.9, 0.05, 0, 4.2, -0.4);
  for (const s of [-1, 1]) E.pbox(scene, mur, 0.05, 2.9, 3.2, s * (w / 2 - 0.27), 4.2, 1.1);
  E.pbox(scene, M('#b98350', 0.6, { map: tex('plank', 1.4, 0.8) }), w - 0.5, 0.1, 3.3, 0, 2.86, 1.2);
  E.pbox(scene, mur, w - 0.5, 0.05, 3.2, 0, 5.62, 1.1);
  for (const q of [-0.5, 0.18, 0.5]) E.pbox(scene, bl, 0.1, fx[3] - fx[1], 0.12, q * (fx[2] - fx[0] - 0.1), (fx[1] + fx[3]) / 2, z - 0.08);
  for (const q of [-0.5, 0.5]) E.pbox(scene, bl, fx[2] - fx[0], 0.1, 0.12, 0, (fx[1] + fx[3]) / 2 + q * (fx[3] - fx[1] - 0.1), z - 0.08);
  E.pbox(scene, stone, fx[2] - fx[0] + 0.3, 0.12, 0.42, 0, fx[1] - 0.06, z + 0.1);
  // bureau
  E.rbox(scene, oak, 2.5, 0.07, 1, -0.75, 3.68, 1.25, 0.02);
  for (const x of [-1.9, 0.4]) E.pbox(scene, dark, 0.06, 0.75, 0.8, x, 3.28, 1.25);
  const ecran = (E.ecran = canvas(1024, 600, (g, W, H) => {
    g.fillStyle = '#8ec5ea';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#17233f';
    g.font = `800 96px ${SANS}`;
    g.fillText('Pignon sur rue,', 70, 200);
    g.fillText('même en ligne.', 70, 305);
    g.fillStyle = '#e07a4b';
    for (let i = 0; i < 6; i++) {
      const x = 70 + i * 152;
      g.fillStyle = ['#e07a4b', '#5a6570', '#c2623f', '#8d4a37', '#b4512f', '#7e4636'][i];
      g.beginPath();
      g.moveTo(x, 450);
      g.lineTo(x + 65, 385);
      g.lineTo(x + 130, 450);
      g.fill();
      g.fillStyle = ['#f0e2c6', '#efe5d0', '#f2c9a5', '#c9d6cf', '#fbf1dc', '#e8b98a'][i];
      g.fillRect(x + 8, 450, 114, 150);
      g.fillStyle = '#31424d';
      g.fillRect(x + 28, 480, 30, 42);
      g.fillRect(x + 74, 480, 30, 42);
    }
  }));
  const te = new T.MeshStandardMaterial({ color: '#111', emissive: '#fff', emissiveMap: imp(ecran), emissiveIntensity: 1 });
  E.texEcran = te.emissiveMap;
  nuit.thomas.push([te, 1.5, 0.75]);
  const mo = E.grp(scene, -0.95, 4.22, 1.15);
  mo.rotation.y = 0.16;
  E.rbox(mo, dark, 1.66, 1, 0.06, 0, 0.1, 0, 0.03);
  E.add(mo, new T.PlaneGeometry(1.58, 0.925), te, 0, 0.1, 0.035).castShadow = false;
  E.pbox(mo, metal, 0.1, 0.4, 0.06, 0, -0.35, -0.03);
  E.pbox(mo, metal, 0.5, 0.03, 0.3, 0, -0.5, 0);
  E.rbox(scene, white, 0.8, 0.03, 0.26, -0.85, 3.73, 1.58, 0.012);
  E.rbox(scene, white, 0.1, 0.035, 0.15, -0.2, 3.735, 1.58, 0.015);
  E.cyl(scene, M('#e0543a', 0.5), 0.06, 0.05, 0.13, 0.12, 3.78, 1.5);
  // lampe de bureau
  const la = new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffcf87', emissiveIntensity: 0 });
  nuit.thomas.push([la, 5]);
  E.cyl(scene, bl, 0.12, 0.13, 0.04, 0.32, 3.74, 1.1);
  E.bar(scene, bl, [0.32, 3.75, 1.1], [0.52, 4.2, 1.1], 0.018);
  E.bar(scene, bl, [0.52, 4.2, 1.1], [0.2, 4.5, 1.15], 0.018);
  const ab = E.cyl(scene, bl, 0.05, 0.15, 0.17, 0.14, 4.45, 1.16);
  ab.rotation.z = -0.5;
  E.sph(scene, la, 0.07, 0.12, 4.38, 1.17).castShadow = false;
  E.light(0.1, 4.35, 1.5, 7, '#ffb866', 7);
  E.light(0.2, 2.6, 4.6, 5, '#ffb45e', 7);
  // chaise
  E.rbox(scene, M('#e0a83a', 0.7), 0.6, 0.09, 0.55, -0.85, 3.4, 2.15, 0.03);
  E.rbox(scene, M('#e0a83a', 0.7), 0.58, 0.55, 0.07, -0.85, 3.78, 2.42, 0.03);
  E.bar(scene, dark, [-0.85, 2.95, 2.15], [-0.85, 3.4, 2.15], 0.03);
  // étagère, livres, plante, affiche
  for (const y of [4.1, 4.65]) E.pbox(scene, oak, 1.5, 0.05, 0.3, 1.75, y, -0.22);
  for (let i = 0; i < 13; i++) E.pbox(scene, M(['#c8493c', '#2f8a86', '#e0a83a', '#17409c', '#f3ead9'][i % 5], 0.8), 0.07, 0.28 + (i % 3) * 0.05, 0.2, 1.12 + i * 0.09, 4.29 + (i % 3) * 0.025, -0.2);
  E.lathe(scene, M('#e8e0d2', 0.7), [[0, 0], [0.13, 0], [0.17, 0.26], [0, 0.26]], 1.75, 2.92, 1.7);
  E.blob(scene, 1.75, 3.5, 1.7, 0.34, { h: 0.3 });
  E.pbox(scene, M('#fff', 0.8, { map: imp(lettre('77', { w: 512, h: 512, bg: '#c8493c', fg: '#fff1d8', taille: 0.55, poids: 900 })) }), 0.8, 0.8, 0.03, -2, 4.75, -0.36);
  // le chat sur l'appui de fenêtre
  const c = E.grp(scene, 1.5, fx[1] + 0.02, z + 0.12), n = M('#23211f', 0.85);
  E.lathe(c, n, [[0, 0], [0.16, 0], [0.18, 0.08], [0.13, 0.25], [0.08, 0.36], [0, 0.4]], 0, 0, 0, 18);
  E.sph(c, n, 0.1, 0.02, 0.44, 0.03);
  for (const s of [-1, 1]) {
    const o = E.add(c, new T.ConeGeometry(0.035, 0.09, 4), n, 0.02 + s * 0.055, 0.54, 0.02);
    E.sph(c, M('#ffd23f', 0.3, { emissive: '#ffd23f', emissiveIntensity: 0.8 }), 0.014, 0.02 + s * 0.035, 0.455, 0.12);
  }
  E.queue = E.grp(c, 0.15, 0.04, 0.05);
  E.tube(E.queue, n, [[0, 0, 0], [0.12, -0.1, 0.1], [0.14, -0.3, 0.12], [0.08, -0.42, 0.13]], 0.028);
  E.queue.userData.bloc = 1;
  // rez-de-chaussée
  porte(E, scene, '#17409c', -1.55, z + 0.03, 1.1, 2.2);
  fenetre(E, scene, 1.25, 1.65, z + 0.02, 1.35, 1.3, bl, V[0]);
  numero(E, scene, '14', -0.55, 1.95, z + 0.05, 0.42);
  fenetre(E, scene, 0, h + 1.5, z + 0.02, 0.8, 0.9, bl, V[3], { volets: false });
  E.pbox(scene, stone, 1.3, 0.06, 1.3, -1.55, 0.03, z + 0.9);
  for (const x of [0.2, 1.25, 2.3]) E.blob(scene, x, 0.3, z + 0.55, 0.42);
  // l'ardoise des prix
  const ar = E.grp(scene, 0.35, 0.14, z + 2.05);
  ar.rotation.y = -0.2;
  const f = E.grp(ar);
  f.rotation.x = -0.16;
  E.rbox(f, oak, 1.0, 1.42, 0.06, 0, 0.72, 0, 0.02);
  const arM = new T.MeshStandardMaterial({ color: '#fff', roughness: 0.9, emissive: '#fff', emissiveIntensity: 0 });
  nuit.thomas.push([arM, 0.75]);
  E.add(f, new T.PlaneGeometry(0.86, 1.26), Object.assign(arM, {
    map: imp(canvas(512, 750, (g, W, H) => {
      g.fillStyle = '#22302c';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff9ea';
      g.textAlign = 'center';
      g.font = `700 62px ${SANS}`;
      g.fillText('Le site', W / 2, 130);
      g.fillText("L'entretien", W / 2, 445);
      g.fillStyle = '#ffd36b';
      g.font = `850 150px ${SANS}`;
      g.fillText('300 €', W / 2, 285);
      g.fillText('30 €', W / 2, 600);
      g.fillStyle = '#fff9ea';
      g.font = `500 46px ${SANS}`;
      g.fillText('par mois', W / 2, 670);
    })),
  }), 0, 0.72, 0.035).castShadow = false;
  arM.emissiveMap = arM.map;
  const b2 = E.grp(ar, 0, 0, -0.42);
  b2.rotation.x = 0.16;
  E.rbox(b2, oak, 1.0, 1.42, 0.05, 0, 0.72, 0, 0.02);
}

// La maison du visiteur : un tracé lumineux, puis elle se monte.
function seize(E) {
  const { scene } = E;
  const plan = new T.Plane(new T.Vector3(0, -1, 0), 0);
  const K = (c, r = 0.8, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, clippingPlanes: [plan], clipShadows: true, ...o });
  const w = 7, p = 6.4, h = 5.6, t = 3.8, z = p / 2;
  const mur = K('#fbf1dc', 0.95, { bumpMap: E.noise(0.7), bumpScale: 0.6 }), ac = K('#17409c', 0.42), toit = K('#c2623f', 0.85, { map: tex('tile', 1.1, 0.7), bumpMap: tex('tile', 1.1, 0.7, false), bumpScale: 2 }), bl = K('#fdfaf3', 0.6), pi = K('#d8cdb9', 0.9), vi = K('#31424d', 0.12, { metalness: 0.25, envMapIntensity: 1.6 });
  const H = E.grp(scene), masses = [];
  const bx = (m, ...a) => { const o = E.pbox(H, m, ...a); return o; };
  const g = E.ext(H, mur, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + t], [-w / 2, h]], p, 0, 0, -z);
  masses.push(g);
  masses.push(bx(pi, w + 0.14, 0.4, p + 0.14, 0, 0.2, 0));
  const a = Math.atan2(t, w / 2), L = Math.hypot(t, w / 2) + 0.6;
  for (const s of [-1, 1]) {
    const q = E.grp(H, 0, h + t + 0.06, 0);
    q.rotation.z = s * -a;
    const pl = E.pbox(q, toit, L, 0.16, p + 0.8, (s * L) / 2, 0.02, 0), u = pl.geometry.attributes.uv, P = pl.geometry.attributes.position;
    for (let i = 0; i < u.count; i++) u.setXY(i, P.getZ(i) / 3.4, (P.getX(i) * s) / 3.4);
    masses.push(pl);
    E.pbox(q, ac, L, 0.24, 0.09, (s * L) / 2, -0.03, z + 0.38);
  }
  // devanture
  masses.push(bx(ac, w - 0.4, 3.05, 0.24, 0, 1.52, z + 0.08));
  for (const [x, ww] of [[-1.95, 2.3], [1.95, 2.3]]) {
    masses.push(bx(vi, ww, 1.7, 0.06, x, 1.45, z + 0.2));
    for (const q of [-0.5, 0.5]) bx(bl, 0.07, 1.8, 0.08, x + q * ww, 1.45, z + 0.22);
    for (const q of [-0.5, 0.5]) bx(bl, ww + 0.07, 0.07, 0.08, x, 1.45 + q * 1.75, z + 0.22);
  }
  masses.push(bx(bl, 1.15, 2.15, 0.08, 0, 1.08, z + 0.22));
  bx(vi, 0.8, 1.35, 0.04, 0, 1.4, z + 0.265);
  for (const x of [-1.9, 1.9]) {
    masses.push(bx(vi, 1.15, 1.5, 0.05, x, 4.55, z + 0.02));
    for (const q of [-0.5, 0, 0.5]) bx(bl, 0.07, 1.55, 0.08, x + q * 1.12, 4.55, z + 0.05);
    for (const q of [-0.5, 0.5]) bx(bl, 1.2, 0.07, 0.08, x, 4.55 + q * 1.5, z + 0.05);
    bx(pi, 1.5, 0.1, 0.3, x, 3.75, z + 0.08);
  }
  masses.push(bx(vi, 0.9, 1, 0.05, 0, h + 1.55, z + 0.02));
  for (const q of [-0.5, 0.5]) {
    bx(bl, 0.07, 1.05, 0.08, q * 0.9, h + 1.55, z + 0.05);
    bx(bl, 0.97, 0.07, 0.08, 0, h + 1.55 + q, z + 0.05);
  }
  // store rayé, à la couleur choisie
  const n = 18, sw = (w - 0.5) / n;
  for (let i = 0; i < n; i++) {
    const q = E.grp(H, -(w - 0.5) / 2 + sw * (i + 0.5), 2.5, z + 0.22);
    q.rotation.x = 0.5;
    E.pbox(q, i % 2 ? bl : ac, sw, 0.03, 1.15, 0, 0, 0.575);
    E.pbox(H, i % 2 ? bl : ac, sw, 0.22, 0.025, -(w - 0.5) / 2 + sw * (i + 0.5), 1.86, z + 1.23);
  }
  // l'enseigne
  const cw = 1600, chh = 190, toile = document.createElement('canvas');
  toile.width = cw;
  toile.height = chh;
  const tx = imp(toile), em = K('#fff', 0.5, { map: tx, emissiveMap: tx, emissive: '#fff', emissiveIntensity: 0.25 });
  E.pbox(H, ac, w - 0.3, 0.82, 0.2, 0, 3.02, z + 0.16);
  E.add(H, new T.PlaneGeometry(w - 0.55, 0.76), em, 0, 3.02, z + 0.27).castShadow = false;
  numeroClip();
  function numeroClip() {
    const m = K('#fff', 0.3, { map: imp(canvas(256, 192, (g, W, HH) => {
      g.fillStyle = '#17409c';
      g.fillRect(0, 0, W, HH);
      g.strokeStyle = '#fff';
      g.lineWidth = 7;
      g.strokeRect(13, 13, W - 26, HH - 26);
      g.fillStyle = '#fff';
      g.font = `700 128px ${SANS}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('16', W / 2, HH / 2 + 8);
    })) });
    E.add(H, new T.PlaneGeometry(0.44, 0.33), m, 2.95, 4.35, z + 0.03);
  }
  let nom = '', teinte = '#17409c';
  E.nommer = (s) => {
    nom = s;
    peindre(toile.getContext('2d'), nom || 'Votre entreprise', { w: cw, h: chh, bg: teinte, fg: '#fff', font: SANS, poids: 800, taille: 0.68, y: 0.53 });
    tx.needsUpdate = true;
  };
  E.teinter = (c) => {
    teinte = c;
    ac.color.set(c);
    E.nommer(nom);
  };
  E.nommer('');
  // le tracé
  const li = new T.LineBasicMaterial({ color: '#fff', transparent: true, opacity: 0.9 });
  scene.updateMatrixWorld(true);
  const inv = scene.matrixWorld.clone().invert(), T0 = E.grp(scene), pts = [];
  masses.forEach((o) => {
    const e = new T.EdgesGeometry(o.geometry, 20);
    e.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    pts.push(...e.attributes.position.array);
  });
  const lg = new T.BufferGeometry();
  lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  T0.add(new T.LineSegments(lg, li));
  // terrain, piquets, cordeau
  const PQ = E.grp(scene);
  PQ.userData.bloc = 1;
  const dal = E.pbox(scene, M('#d9cdb8', 0.95), w + 1.6, 0.1, p + 1.6, 0, 0.03, 0);
  for (const x of [-1, 1]) for (const y of [-1, 1]) E.pbox(PQ, E.oak, 0.09, 0.7, 0.09, x * (w / 2 + 0.6), 0.35, y * (p / 2 + 0.6));
  for (const s of [-1, 1]) {
    E.bar(PQ, M('#e8442e', 0.7), [-(w / 2 + 0.6), 0.6, s * (p / 2 + 0.6)], [w / 2 + 0.6, 0.6, s * (p / 2 + 0.6)], 0.014, 5);
    E.bar(PQ, M('#e8442e', 0.7), [s * (w / 2 + 0.6), 0.6, -(p / 2 + 0.6)], [s * (w / 2 + 0.6), 0.6, p / 2 + 0.6], 0.014, 5);
  }
  // anneau lumineux à la hauteur du chantier
  const sc = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.0, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false });
  const nap = new T.Mesh(new T.PlaneGeometry(w + 1.4, p + 1.6), sc);
  nap.rotation.x = -Math.PI / 2;
  scene.add(nap);
  const top = h + t + 0.7;
  E.fige([0]);
  E.set = (v) => {
    const y = -0.05 + v * top;
    plan.constant = y + scene.matrixWorld.elements[13];
    H.visible = v > 0.001;
    nap.position.y = y;
    const act = Math.min(1, v * 12) * Math.min(1, (1 - v) * 12);
    sc.opacity = act * 0.32;
    li.opacity = 0.95 * Math.min(1, (1.0 - v) * 4);
    T0.visible = li.opacity > 0.01;
    PQ.position.y = -Math.min(1, Math.max(0, (v - 0.85) * 7)) * 0.75;
    return true;
  };
  E.set(0);
}

// nuages, oiseaux, fumée
function vie(monde, leger) {
  const g = new T.Group();
  monde.add(g);
  const nm = new T.MeshStandardMaterial({ color: '#fff', roughness: 1, emissive: '#fff', emissiveIntensity: 0.12, envMapIntensity: 1.2, fog: false });
  nm.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 q0=(instanceMatrix*vec4(position,1.)).xyz;transformed*=1.+.075*sin(q0.x*.55)*sin(q0.y*.8+1.)+.05*sin(q0.z*.9+q0.x*.4);');
  };
  const ico = new T.IcosahedronGeometry(1, leger ? 1 : 2);
  const nuages = [];
  const N = [[40, 52, -190, 9], [120, 46, -175, 8], [-20, 40, -190, 8], [190, 58, -150, 9], [215, 34, -90, 6], [75, 27, -185, 7]];
  // mer de nuages autour de l'île, banc de cumulus à l'horizon
  const nb = leger ? 0.6 : 1;
  for (let i = 0; i < 46 * nb; i++) {
    const a = (i / (46 * nb)) * 6.2832, e = 1 + rnd() * 0.55, r = 6 + rnd() * 4;
    N.push([63 + Math.cos(a) * (84 + rnd() * 10) * e, -11 - rnd() * 6, -8 + Math.sin(a) * (30 + rnd() * 8) * e * 1.15, r]);
  }
  for (let i = 0; i < 22 * nb; i++) N.push([-60 + (i / (22 * nb)) * 330 + rnd() * 10, -19 + rnd() * 7, -130 - rnd() * 45, 10 + rnd() * 9]);
  for (let i = 0; i < 14 * nb; i++) N.push([-20 + (i / (14 * nb)) * 170, -16 - rnd() * 3, -8 + (rnd() - 0.5) * 20, 9 + rnd() * 3]);
  const parts = [], o = new T.Object3D();
  N.forEach(([x, y, z, s], i) => {
    const n = 9;
    for (let k = 0; k < n; k++) {
      const u = (k / (n - 1)) * 2 - 1;
      if (k % 3 === 1) parts.push([i, u * 1.3 * s, s * 0.55 * (1 - u * u * 0.8), s * (0.3 + rnd() * 0.3), s * (0.28 + rnd() * 0.16)]);
      parts.push([i, u * 1.75 * s + (rnd() - 0.5) * s * 0.4, (rnd() - 0.2) * 0.35 * s * (1 - u * u), (rnd() - 0.5) * s * 0.9, s * (0.42 + 0.55 * (1 - u * u)) * (0.85 + rnd() * 0.3)]);
    }
  });
  const im = new T.InstancedMesh(ico, nm, parts.length);
  im.frustumCulled = false;
  g.add(im);
  const bouge = (t) => {
    parts.forEach(([i, a, b, c, r], k) => {
      const [x, y, z] = N[i];
      o.position.set(x + a + Math.sin(t * 0.03 + i) * 5, y + b + Math.sin(t * 0.21 + i * 2) * 0.25, z + c);
      o.scale.set(r, r * 0.72, r * 0.9);
      o.updateMatrix();
      im.setMatrixAt(k, o.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  };
  bouge(0);
  // oiseaux
  const bm = new T.MeshBasicMaterial({ color: '#2c3242', side: T.DoubleSide }), ail = new T.BufferGeometry();
  ail.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.12, 0, 0, 0.14, 0.75, 0, -0.1], 3));
  const ois = Array.from({ length: 9 }, (_, i) => {
    const b = new T.Group(), l = new T.Mesh(ail, bm), r = new T.Mesh(ail, bm);
    r.scale.x = -1;
    b.add(l, r);
    b.scale.setScalar(0.75);
    g.add(b);
    return { b, l, r, d: i };
  });
  // fumée des cheminées
  const fm = new T.MeshStandardMaterial({ color: '#fff', roughness: 1, transparent: true, opacity: 0.42, depthWrite: false });
  const src = [[19.4, 9.3, 1.5, 9.1, 1.3], [38.3, 9.7, 1.35, 9.6, 1.3], [111.5, 9.2, 1.7, 9, 1.4]].map(([x, d, lx, y, lz]) => {
    const q = new T.Object3D();
    poser(q, x, d);
    q.updateMatrixWorld();
    return new T.Vector3(lx, y, -lz).applyMatrix4(q.matrixWorld);
  });
  const nf = 14, fi = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), fm, nf * src.length);
  fi.frustumCulled = false;
  g.add(fi);
  return {
    matiere: nm, oiseaux: bm, fumee: fm,
    pas(t, jour) {
      bouge(t);
      const cx = 40 + Math.sin(t * 0.05) * 30;
      ois.forEach(({ b, l, r, d }) => {
        b.visible = jour > 0.05;
        const a = t * 0.16 + (d % 2 ? 1 : -1) * ((d + 1) >> 1) * 0.055, R = 24 + ((d + 1) >> 1) * 0.9;
        b.position.set(cx + Math.cos(a) * R, 19 + Math.sin(a * 2) * 2 + d * 0.12, -12 + Math.sin(a) * R * 0.6);
        b.rotation.y = -a + Math.PI;
        const w = Math.sin(t * 7 + d * 1.3) * 0.5 * (0.6 + 0.4 * Math.sin(t * 0.7 + d));
        l.rotation.z = w + 0.12;
        r.rotation.z = -w - 0.12;
      });
      src.forEach((s, j) => {
        for (let i = 0; i < nf; i++) {
          const k = (t * 0.075 + i / nf + j * 0.31) % 1;
          o.position.set(s.x + k * k * 2.6 + Math.sin(k * 9 + j) * 0.12, s.y + k * 3.6, s.z - k * 0.8);
          o.rotation.set(0, 0, 0);
          o.scale.setScalar(Math.max(0.001, (0.12 + k * 0.5) * Math.min(1, (1 - k) * 2.2)));
          o.updateMatrix();
          fi.setMatrixAt(j * nf + i, o.matrix);
        }
      });
      fi.instanceMatrix.needsUpdate = true;
    },
  };
}
export { temps, V };
