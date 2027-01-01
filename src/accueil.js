import { Suite, tourner, avance, dans, calme } from './seq.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const S = Object.fromEntries($$('.suite').map((e) => [e.dataset.seq, new Suite(e)]));
const haut = $('#haut'), lampe = $('#nocterra-elec'), auto = $('#garage-vireval'), plan = $('.plan'), porte = $('#serrurerie-ormelin'), rabot = $('#atelier-tramelin');
const vari = $('#variateur');
let main = false;

const lumiere = (k) => {
  lampe.style.setProperty('--k', k.toFixed(3));
  vari.style.setProperty('--v', k);
};
vari.addEventListener('input', () => {
  main = true;
  lumiere(vari.value / 100);
});
tourner(S.rabot);
let touche = false;
S.rabot.el.addEventListener('pointerdown', () => (touche = true));
S.rabot.el.addEventListener('keydown', () => (touche = true));

const lisse = (x) => x * x * (3 - 2 * x);
const suivre = () => {
  const H = innerHeight, h = avance(haut);
  haut.style.setProperty('--t', dans(1 - h * 3.2, 0, 1));
  haut.style.setProperty('--s', dans((h - 0.66) * 6, 0, 1));
  S.portable.aller(dans((h - 0.06) / 0.66, 0, 1));
  const p = plan.getBoundingClientRect();
  plan.style.setProperty('--t', lisse(dans((H * 1.02 - p.top) / Math.min(H * 0.75, p.height + H * 0.18), 0, 1)).toFixed(4));
  if (!main) {
    const k = lisse(dans(avance(lampe) * 1.5 - 0.12, 0, 1)) * 0.9;
    vari.value = k * 100;
    lumiere(k);
  }
  S.voiture.aller(avance(auto));
  const o = porte.getBoundingClientRect();
  S.loquet.aller(dans((H * 0.72 - o.top) / (H * 0.7), 0, 1));
  if (!touche) {
    const r = rabot.getBoundingClientRect();
    S.rabot.aller(dans((H - r.top) / (H + r.height), 0, 1) * 0.42 - 0.12);
  }
};
let prevu = false;
const demander = () => {
  if (prevu) return;
  prevu = true;
  requestAnimationFrame(() => ((prevu = false), suivre()));
};
addEventListener('scroll', demander, { passive: true });
addEventListener('resize', demander);
suivre();

// lien personnalisé : …/portfolio/#pour=Nom de l'entreprise
const mail = document.body.dataset.mail;
let nom = '';
const m = /^#pour=(.+)$/.exec(location.hash);
if (m) {
  nom = m[1];
  try { nom = decodeURIComponent(nom.replace(/\+/g, ' ')); } catch {}
  nom = nom.trim().slice(0, 40);
}
if (nom) {
  const b = $('#bonjour');
  b.textContent = `Bonjour ${nom}. ${b.textContent}`;
}
$('#ecrire').href = `mailto:${mail}?subject=${encodeURIComponent(nom ? `Un site pour ${nom}` : 'Refaire mon site')}&body=${encodeURIComponent('Bonjour Thomas,\n\nMon site actuel : \n\nMerci !')}`;
$('#copier').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(mail);
    b.textContent = 'Adresse copiée';
  } catch {
    getSelection().selectAllChildren($('#ecrire'));
    b.textContent = 'Adresse sélectionnée';
  }
  setTimeout(() => (b.textContent = "Copier l'adresse"), 2200);
});
document.documentElement.classList.add('js');
window.__s = S;
