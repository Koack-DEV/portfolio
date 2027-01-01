import { Suite, tourner, calme } from './seq.js';
import { MOIS } from './mois.js';
const $ = (s) => document.querySelector(s), S = {};
for (const e of document.querySelectorAll('.suite')) S[e.dataset.seq] = new Suite(e);

if (S.rabot) {
  S.rabot.poser(-0.12);
  tourner(S.rabot);
  if (!calme) setTimeout(() => S.rabot.aller(0, 0.25), 500);
}
if (S.voiture) {
  // la lumière suit la souris ou le doigt
  const z = S.voiture.el.closest('section'), va = (e) => S.voiture.aller(0.12 + (0.76 * e.clientX) / innerWidth);
  z.addEventListener('pointermove', va);
  z.addEventListener('pointerdown', va);
  z.addEventListener('pointerleave', () => S.voiture.aller(0.4));
  if (!calme) S.voiture.poser(0.02), setTimeout(() => S.voiture.aller(0.4), 700);
}
const ver = $('#verrou');
if (ver) ver.addEventListener('input', () => S.loquet.aller(ver.value / 100));
const vari = $('#variateur');
if (vari) {
  vari.addEventListener('input', () => document.body.style.setProperty('--k', vari.value / 100));
  for (const b of document.querySelectorAll('.teinte button'))
    b.addEventListener('click', () => {
      document.querySelectorAll('.teinte button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      $('.une').classList.toggle('froide', !!b.dataset.f);
    });
}
if ($('#mois')) {
  let m = new Date().getMonth();
  const mettre = () => {
    const [n, c, d] = MOIS[m];
    $('#mois').textContent = `en ${n}`;
    $('#conseil').textContent = c;
    $('#detail').textContent = d;
  };
  $('#avant').addEventListener('click', () => ((m = (m + 11) % 12), mettre()));
  $('#apres').addEventListener('click', () => ((m = (m + 1) % 12), mettre()));
  mettre();
}
for (const b of document.querySelectorAll('[data-msg]')) b.addEventListener('click', () => ($('#msg').value = b.dataset.msg));
$('#photo').addEventListener('change', (e) => {
  const n = e.target.files.length;
  $('#pn').textContent = n ? (n > 1 ? `${n} photos ajoutées` : `${e.target.files[0].name} ajoutée`) : 'Ajouter des photos';
});
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.currentTarget, v = (i) => $('#' + i).value.trim(), n = $('#photo').files.length;
  $('#m1').textContent = `Nouvelle demande de ${v('nom')}\n\n${v('msg')}\n\n${n ? `${n} photo${n > 1 ? 's' : ''} jointe${n > 1 ? 's' : ''}\n` : ''}Répondre à : ${v('mail')}`;
  $('#m2').textContent = `Bonjour ${v('nom')},\n\nVotre demande est bien arrivée${n ? ', avec vos photos' : ''}. On la regarde et on vous répond par mail.\n\n${f.dataset.nom}\n${f.dataset.tel}`;
  const r = $('#recu');
  r.hidden = false;
  r.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' });
  r.focus({ preventScroll: true });
});
window.__s = S;
