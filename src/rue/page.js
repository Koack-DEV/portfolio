// La page : le défilement conduit la caméra, l'heure et ce qui se passe dans chaque maison.
import { creer } from './monde.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const c01 = (x) => Math.min(1, Math.max(0, x));
const racine = document.documentElement;
// « Réduire les animations » du système est respecté, avec un bouton pour les remettre ici.
const calme = matchMedia('(prefers-reduced-motion: reduce)');
let voulu = false;
try { voulu = localStorage.getItem('mouvement') === '1'; } catch {}
const doux = { get matches() { return calme.matches && !voulu; } };
const bm = $('#mouvement');
const dire = () => {
  racine.classList.toggle('anime', voulu);
  racine.classList.toggle('calme', calme.matches);
  bm.textContent = voulu ? 'Arrêter les mouvements' : 'Mettre la rue en mouvement';
};
dire();
calme.addEventListener('change', dire);
bm.addEventListener('click', () => {
  voulu = !voulu;
  try { localStorage.setItem('mouvement', voulu ? '1' : '0'); } catch {}
  dire();
});
const secs = $$('main > section'), plaques = $$('#rue a');
const MAIL = document.body.dataset.mail;
const HEURES = [7.6, 8.7, 9.9, 10.6, 11.6, 12.2, 13.8, 15.2, 16.4, 17.4, 18.7, 19.4, 21, 21.7, 22.5, 30.6, 32];
const FIN = { pepiniere: 3 };
let S = [], vh = 1, larg = 1;

const mesurer = () => {
  vh = innerHeight;
  larg = racine.clientWidth;
  S = secs.map((s) => ({ t: s.offsetTop, h: s.offsetHeight, k: s.dataset.k, el: s, g: $('.jauge input', s), p: $('.plaque', s) }));
};
// position de défilement -> position le long de la rue (0 = vue d'ensemble, 2i-1 et 2i = début et fin de l'arrêt i)
const versU = (y) => {
  for (let i = S.length - 1; i > 0; i--) {
    const a = S[i].t, b = S[i].t + S[i].h - vh;
    if (y >= a) return 2 * i - 1 + c01((y - a) / Math.max(1, b - a)) + (y > b ? c01((y - b) / vh) : 0);
  }
  return c01(y / Math.max(1, S[1].t));
};
const heure = (u) => {
  const i = Math.min(HEURES.length - 2, Math.floor(u));
  return HEURES[i] + (HEURES[i + 1] - HEURES[i]) * (u - i);
};
const avance = (u, i) => c01((u - (2 * i - 1) - 0.06) / 0.86);

// ---- barre des numéros ----
let actif = -1;
const marquer = (i) => {
  if (i === actif) return;
  actif = i;
  plaques.forEach((p, j) => (j + 1 === i ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
};
const aller = (i, k = 0) => {
  const s = S[i];
  scrollTo({ top: i ? s.t + (s.h - vh) * k + 1 : 0, behavior: doux.matches ? 'auto' : 'smooth' });
};
plaques.forEach((p, j) => p.addEventListener('click', (e) => {
  e.preventDefault();
  aller(j + 1);
  history.replaceState(null, '', p.hash);
}));
$$('[data-vers]').forEach((b) => b.addEventListener('click', (e) => {
  e.preventDefault();
  aller(secs.findIndex((s) => s.dataset.k === b.dataset.vers), b.id === 'suite' && b.dataset.vers === 'seize' ? 1 : 0);
}));

// ---- adresse ----
$('#copier').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  let ok = false;
  try {
    await navigator.clipboard.writeText(MAIL);
    ok = true;
  } catch {
    const r = document.createRange();
    r.selectNodeContents($('#adresse'));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    try { ok = document.execCommand('copy'); } catch {}
  }
  b.textContent = ok ? 'Adresse copiée' : 'Adresse sélectionnée';
  setTimeout(() => (b.textContent = "Copier l'adresse"), 2400);
});
const nom = $('#nom'), ecrire = $('#ecrire');
const lien = () => {
  const n = nom.value.trim();
  const sujet = n ? `Un site pour ${n}` : 'Un site pour mon entreprise';
  const corps = `Bonjour Thomas,\n\n${n ? `Mon entreprise s'appelle ${n}.\n` : ''}Mon site actuel : \n\nMerci !`;
  ecrire.href = `mailto:${MAIL}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
};
// lien personnalisé : …/portfolio/#pour=Nom de l'entreprise met ce nom sur l'enseigne du n° 16
const invite = () => {
  const m = /^#pour=(.+)$/.exec(location.hash);
  if (!m) return;
  let n = m[1];
  try { n = decodeURIComponent(n.replace(/\+/g, ' ')); } catch {}
  n = n.trim().slice(0, 32);
  if (!n) return;
  nom.value = n;
  $('#mot').textContent = `Bonjour ${n}. Votre enseigne est déjà posée, au numéro 16.`;
  $('#suite').textContent = 'Voir mon enseigne';
  $('#suite').dataset.vers = 'seize';
  $('#suite').hash = '#seize';
};
invite();
lien();

mesurer();
addEventListener('scroll', () => {
  const u = versU(scrollY);
  marquer(u < 0.6 ? 0 : Math.round((u + 0.5) / 2));
}, { passive: true });

// ---- le monde ----
const toile = $('#monde');
const demarrer = async () => {
  const M = await creer(toile), E = M.E, rap = Math.min(devicePixelRatio || 1, M.faible ? 1.1 : M.tel ? 1.75 : 1.5);
  window.__rue = M;
  let d = rap, w = 0, h = 0;
  const taille = () => {
    mesurer();
    const W = toile.clientWidth, H = toile.clientHeight;
    // la barre d'adresse des téléphones change la hauteur en permanence : on l'ignore
    if (W === w && Math.abs(H - h) < 2) return;
    w = W;
    h = H;
    M.taille(W, H, d);
  };
  taille();
  addEventListener('resize', taille);
  new ResizeObserver(mesurer).observe(document.body);

  // enseigne du n° 16
  const seize = M.At.seize;
  let minut = 0;
  const ecrit = () => {
    seize.nommer(nom.value.trim().slice(0, 32));
    lien();
  };
  nom.addEventListener('input', () => {
    cancelAnimationFrame(minut);
    minut = requestAnimationFrame(ecrit);
  });
  $$('input[name=teinte]').forEach((i) => i.addEventListener('change', () => seize.teinter(i.value)));
  ecrit();
  const t0 = $('input[name=teinte]:checked');
  if (t0) seize.teinter(t0.value);

  // le curseur de chaque plaque et le défilement disent la même chose
  S.forEach((s, i) => s.g?.addEventListener('input', () => {
    const v = +s.g.value / 100;
    scrollTo({ top: S[i].t + (S[i].h - vh) * (v * 0.86 + 0.06), behavior: 'instant' });
  }));

  // ---- faire tourner la scène à la main ----
  const R = { x: 0, y: 0, vx: 0, vy: 0, pris: false };
  const mou = (x, m) => (Math.abs(x) <= m ? x : Math.sign(x) * (m + ((Math.abs(x) - m) * 0.55 * m) / (m + 0.55 * (Math.abs(x) - m))));
  let P = null, H = [];
  const parc = (e) => (scrollY < vh * 0.5 ? M.parcelle(e.clientX / w, e.clientY / h) : null);
  toile.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    P = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: R.x, oy: R.y, bouge: false };
    H = [[e.timeStamp, e.clientX, e.clientY]];
  });
  addEventListener('pointermove', (e) => {
    if (P && e.pointerId === P.id) {
      const dx = e.clientX - P.x, dy = e.clientY - P.y;
      if (!P.bouge && Math.hypot(dx, dy) > 6) {
        P.bouge = true;
        P.x = e.clientX;
        P.y = e.clientY;
        toile.setPointerCapture(e.pointerId);
        racine.classList.add('tourne');
        $('#aide').classList.add('vu');
      }
      if (P.bouge) {
        R.pris = true;
        R.x = mou(P.ox - (e.clientX - P.x) * 0.0045, 0.85);
        R.y = e.pointerType === 'mouse' ? mou(P.oy - (e.clientY - P.y) * 0.003, 0.3) : 0;
        H.push([e.timeStamp, e.clientX, e.clientY]);
        if (H.length > 6) H.shift();
      }
    } else if (e.pointerType === 'mouse') {
      vise.x = -(e.clientX / w - 0.5) * 0.05;
      vise.y = -(e.clientY / h - 0.5) * 0.03;
      const k = e.target === toile ? parc(e) : null;
      toile.style.cursor = k ? 'pointer' : '';
    }
  });
  const lache = (e) => {
    if (!P || e.pointerId !== P.id) return;
    if (P.bouge) {
      const a = H[0], b = H[H.length - 1], dt = Math.max(16, b[0] - a[0]) / 1000;
      R.vx = e.type === 'pointerup' ? (-(b[1] - a[1]) * 0.0045) / dt : 0;
      R.vy = 0;
    } else if (e.type === 'pointerup') {
      const k = parc(e);
      if (k) aller(secs.findIndex((s) => s.dataset.k === k));
    }
    R.pris = false;
    racine.classList.remove('tourne');
    P = null;
  };
  addEventListener('pointerup', lache);
  addEventListener('pointercancel', lache);

  // ---- entrer dans un site : la caméra avance vers la porte ----
  let entree = null;
  $$('a.entrer').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || doux.matches) return;
    e.preventDefault();
    entree = { t: 0, url: a.href };
    racine.classList.add('entre');
  }));
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    entree = null;
    E.zoom = 1;
    racine.classList.remove('entre');
  });

  // ---- boucle ----
  const vise = { x: 0, y: 0 };
  let y = scrollY, vy = 0, der = performance.now(), n = 0, som = 0, nb = 0, rame = 0, fini = false, saut = false, arr = doux.matches || scrollY > 40 ? 9 : 0, visible = true, fig = -1;
  document.addEventListener('visibilitychange', () => (saut = true));
  const nl = M.lettres();
  const ressort = (x, v, c, rep, am, dt) => {
    const k = (6.2832 / rep) ** 2, f = (2 * am * 6.2832) / rep;
    const p = Math.max(1, Math.ceil(dt / 0.008)), s = dt / p;
    for (let i = 0; i < p; i++) {
      v += (k * (c - x) - f * v) * s;
      x += v * s;
    }
    return [x, v];
  };
  const image = (t) => {
    if (fini) return;
    requestAnimationFrame(image);
    const brut = (t - der) / 1000;
    der = t;
    const dt = Math.min(0.05, Math.max(0.001, brut));
    if (document.hidden) return;
    // qualité : on descend d'un cran si la machine peine, avant que ça se voie
    n++;
    const absent = saut;
    saut = false;
    if (n > 5 && !absent) {
      som += brut;
      nb++;
      if (som > 0.8 && nb > 3) {
        const moy = som / nb;
        som = nb = 0;
        if (moy > 0.0245) {
          const dur = moy > 0.045;
          if (d > 1.05) d = dur ? 1 : Math.max(1, d - 0.25);
          else if (M.qualite > 0) M.qualite = dur ? 0 : M.qualite - 1;
          else if (d > 0.6) d -= dur ? 0.25 : 0.15;
          else if (moy > 0.13 && ++rame > 2) {
            // machine sans accélération graphique : on passe aux images
            racine.classList.add('plat');
            fini = true;
            return;
          }
          M.dpr = d;
          n = 1;
        }
      }
    }
    E.fixe = doux.matches;
    if (E.fixe) {
      const i = Math.round((versU(scrollY) + 0.5) / 2), u = versU(scrollY);
      y = scrollY;
      if (i !== fig) {
        fig = i;
        toile.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      }
      E.px = E.py = 0;
      E.u = i ? 2 * i - 0.5 : 0;
      E.h = heure(i ? 2 * i - 1 + avance(u, i) : 0);
    } else {
      [y, vy] = ressort(y, vy, scrollY, 0.42, 1, dt);
      if (Math.abs(y - scrollY) > vh * 14) y = scrollY;
      E.u = versU(y);
      E.h = heure(E.u);
      E.px += (vise.x - E.px) * Math.min(1, dt * 4);
      E.py += (vise.y - E.py) * Math.min(1, dt * 4);
    }
    const u = doux.matches ? versU(scrollY) : E.u;
    S.forEach((s, i) => {
      if (!i) return;
      const v = avance(u, i);
      E.v[s.k] = v * (FIN[s.k] || 1);
      if (s.g && document.activeElement !== s.g && Math.abs(+s.g.value - v * 100) > 0.4) s.g.value = v * 100;
      s.g?.style.setProperty('--v', v);
    });
    if (!R.pris) {
      [R.x, R.vx] = ressort(R.x, R.vx, 0, 1.1, 1, dt);
      [R.y, R.vy] = ressort(R.y, R.vy, 0, 1.1, 1, dt);
    }
    E.orbx = R.x;
    E.orby = R.y;
    // arrivée
    if (arr < 6) {
      arr += dt;
      const q = c01(arr / 2.3);
      E.arr = 1 - (1 - q) ** 3;
      E.lettres = Array.from({ length: nl }, (_, i) => {
        const a = arr - 0.55 - i * 0.034;
        return a <= 0 ? 0 : 1 - Math.exp(-a * 7) * Math.cos(a * 9);
      });
    } else if (E.arr !== 1 || E.lettres) {
      E.arr = 1;
      E.lettres = null;
    }
    if (entree) {
      entree.t += dt;
      const q = c01(entree.t / 0.62);
      E.zoom = 1 - 0.72 * q * q * (3 - 2 * q);
      if (q >= 1 && entree.url) {
        location.href = entree.url;
        entree.url = null;
      }
    }
    M.image(dt);
    if (!racine.classList.contains('pret') && n > 1) racine.classList.add('pret');
  };
  if (location.hash) {
    const i = secs.findIndex((s) => '#' + s.id === location.hash);
    if (i > 0) scrollTo({ top: S[i].t + 1, behavior: 'instant' });
    y = scrollY;
    if (i > 0) arr = 9;
  }
  requestAnimationFrame(image);
};

const webgl = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl2'), x = g?.getExtension('WEBGL_debug_renderer_info');
    // sans vraie carte graphique, la 3D serait un diaporama : on montre les images
    return !!g && !/swiftshader|llvmpipe|software|basic render/i.test(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '');
  } catch {
    return false;
  }
};
const lance = async () => {
  if (!webgl()) return racine.classList.add('plat');
  try {
    await Promise.race([Promise.all(['800 60px "Mona Sans"', '700 60px "Mona Sans"'].map((f) => document.fonts.load(f, 'Pignon'))), new Promise((r) => setTimeout(r, 2500))]);
    await new Promise((r) => setTimeout(r, 30));
    await demarrer();
  } catch (e) {
    console.error(e);
    racine.classList.add('plat');
  }
};
toile.addEventListener('webglcontextlost', () => racine.classList.add('plat'));
lance();
