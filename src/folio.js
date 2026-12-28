// Accueil du portfolio : une seule scène 3D à la fois, changée à la demande.
import { create } from './engine.js';
import * as SCENES from './scenes/index.js';
import X from './elements.js';

const $ = (q) => document.querySelector(q);
const C = window.CONCEPTS;
// Position de départ propre à l'accueil : la clé est déjà dans la serrure.
const DEPART = { serrurier: 0.52 };
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
const stage = $('#scene');
const range = $('#rg');
let api = null;
let cur = null;
let demo = 0;

const depart = (k) => DEPART[k] ?? X[k].ctl[4];

function slide(v) {
  const [, min, max, , , fmt] = X[cur].ctl;
  $('#rv').textContent = fmt(v);
  range.setAttribute('aria-valuetext', fmt(v));
  range.style.setProperty('--p', ((v - min) / (max - min)) * 100 + '%');
  stage.style.setProperty('--nuit', cur === 'electricien' ? v : 0);
  api?.set(v);
}

// Le curseur se déplace seul une fois, pour montrer qu'il existe. Le moindre geste l'arrête.
function montre() {
  const [, min] = X[cur].ctl;
  const def = depart(cur);
  const id = ++demo;
  if (reduced || cur === 'garage') return slide(def);
  const t0 = performance.now() + 500;
  range.value = min;
  slide(min);
  requestAnimationFrame(function pas(t) {
    if (id !== demo) return;
    const k = Math.min(1, Math.max(0, (t - t0) / 1800));
    range.value = min + (def - min) * (1 - (1 - k) ** 3);
    slide(+range.value);
    if (k < 1) requestAnimationFrame(pas);
  });
}

function choisir(key) {
  if (key === cur) return;
  cur = key;
  const c = C.find((x) => x.key === key);
  const [nom, min, max, step] = X[key].ctl;
  document.querySelectorAll('#metiers button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === key));
  for (const p of ['g1', 'g2']) stage.style.setProperty('--' + p, c[p]);
  document.documentElement.style.setProperty('--ac', c.ton);
  $('#rl').textContent = nom;
  Object.assign(range, { min, max, step, value: depart(key) });
  $('#ouvrir').href = c.href;
  $('#ouvrir').textContent = 'Ouvrir le site ' + c.name;

  const old = stage.querySelector('.vue');
  const host = document.createElement('div');
  host.className = 'vue';
  stage.prepend(host);
  const last = api;
  try {
    api = create(host, SCENES[key], { onPick: (k) => api.go(k), reduced, side: innerWidth > 860 ? 1 : 0 });
    for (const k in X[key].els) {
      const t = X[key].els[k][2];
      if (t) api.tint(k, t[0][1], t[0][2]);
    }
  } catch (e) {
    api = null;
    host.innerHTML =
      '<p class="nogl">La vue 3D n\'est pas disponible sur cet appareil. Les six sites restent visibles plus bas.</p>';
  }
  if (old) {
    old.classList.add('sort');
    setTimeout(
      () => {
        last?.stop();
        old.remove();
      },
      reduced ? 0 : 320,
    );
  }
  montre();
}

range.addEventListener('input', () => {
  demo++;
  slide(+range.value);
});
stage.addEventListener('pointerdown', () => demo++);
$('#metiers').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  choisir(b.dataset.k);
  const l = $('#metiers');
  l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
});
$('#copier').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(b.dataset.mail);
    b.textContent = 'Adresse copiée';
  } catch {
    b.textContent = b.dataset.mail;
  }
  setTimeout(() => {
    b.textContent = "Copier l'adresse";
  }, 1800);
});
choisir(C[0].key);
window.__folio = {
  choisir,
  get api() {
    return api;
  },
};
