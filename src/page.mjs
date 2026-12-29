import fs from 'fs';
import es from 'esbuild';
import X from './elements.js';
import { ICONE } from './accueil.mjs';
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/(\d) (?=\d{3})/g, '$1\u202f')
    .replace(/ ([?!:;»€%])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')
    .replace(/(\d) (h|m|km|m²|ans|cm|min|avis|hectares|logements|jours)\b/g, '$1\u00a0$2');
const TH = {
  light: {
    bg: '#ffffff',
    ink: '#15171a',
    soft: '#5d6168',
    s1: '#f4f5f6',
    s2: '#e5e7ea',
    line: '#d8dbdf',
    bd: '#83888f',
    g1: '#e6ebf0',
    g2: '#f2f2f1',
    pb: '#ffffffdd',
    pi: '#15171a',
    cb: '#fffffff5',
    dk: '#111317',
  },
  warm: {
    bg: '#fcf9f4',
    ink: '#1f1a15',
    soft: '#665c51',
    s1: '#f3ede3',
    s2: '#e7ded0',
    line: '#ddd3c4',
    bd: '#8d8172',
    g1: '#e8dfd0',
    g2: '#f4efe6',
    pb: '#ffffffdd',
    pi: '#1f1a15',
    cb: '#fffffff5',
    dk: '#1c1814',
  },
  dark: {
    bg: '#0d0e11',
    ink: '#f2f3f5',
    soft: '#a7abb3',
    s1: '#181a1f',
    s2: '#2a2d34',
    line: '#2e3138',
    bd: '#777c86',
    g1: '#8d929b',
    g2: '#b9bdc4',
    pb: '#15171cdd',
    pi: '#f2f3f5',
    cb: '#15171cf7',
    dk: '#17191e',
  },
};
export { esc };
const pairs = (a, cls) =>
    `<dl class="${cls}">${a.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`,
  nums = (a, cls, k) =>
    `<dl class="${cls}"${k ? ` style="--k:${k}"` : ''}>${a.map(([t, d]) => `<div><dt class="n">${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`,
  P = (p, c = 'lead') => (p ? `<p class="${c}">${esc(p)}</p>` : ''),
  price = (r) =>
    `<ul class="price">${r.map((x) => (x.length > 2 ? `<li><b>${esc(x[0])}</b>${x[1] ? `<span>${esc(x[1])}</span>` : ''}<div class="n">${esc(x[2])}</div></li>` : `<li><b>${esc(x[0])}</b><div class="n">${esc(x[1])}</div></li>`)).join('')}</ul>`;
const R = {
  big: (s) => `<div class="big"><p><em>${esc(s.em)}</em> ${esc(s.rest)}</p></div>`,
  list: (s) => `<h2>${esc(s.h)}</h2>${pairs(s.items, 'do')}`,
  side: (s) => `<div class="side"><h2>${esc(s.h)}</h2>${pairs(s.items, 'do')}</div>`,
  facts: (s) => nums(s.items, 'facts', s.k),
  nums: (s) => `<h2>${esc(s.h)}</h2>${nums(s.items, 'nums')}`,
  price: (s) => `<h2>${esc(s.h)}</h2>${P(s.p)}${price(s.rows)}${P(s.note, 'note')}`,
  price2: (s) =>
    `<h2>${esc(s.h)}</h2><div class="p2">${[s.a, s.b].map(([t, r]) => `<div><h3>${esc(t)}</h3>${price(r)}</div>`).join('')}</div>`,
  steps: (s) =>
    `<h2>${esc(s.h)}</h2><ol class="steps" style="--k:${s.k}">${s.items.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>`,
  time: (s) =>
    `<h2>${esc(s.h)}</h2><ol class="time">${s.items.map(([t, d]) => `<li><div class="n">${esc(t)}</div><p>${esc(d)}</p></li>`).join('')}</ol>`,
  gal: (s) =>
    `<h2>${esc(s.h)}</h2><div id="tabs" role="group" aria-label="Type de photo"></div><div id="gal" class="${s.ly}"></div>`,
  cards: (s) =>
    `<h2>${esc(s.h)}</h2><ul class="cards" style="--k:${s.k}">${s.items.map(([i, t, d]) => `<li><img data-p="${i}" alt="${esc(t)}"><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ul>`,
  trio: (s) =>
    `<h2>${esc(s.h)}</h2><ul class="cards" style="--k:3">${s.cols.map(([t, l]) => `<li><div><h3>${esc(t)}</h3>${l.map((x) => `<p>${esc(x)}</p>`).join('')}</div></li>`).join('')}</ul>`,
  split: (s) =>
    `<div class="sp${s.flip ? ' flip' : ''}" style="--ra:${s.ra || '4/3'};--op:${s.op || 'center'}"><figure><button type="button" class="zoomable" aria-label="Agrandir la photo"><img data-p="${s.img}" alt="${esc(s.al)}"></button></figure><div><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>${s.li ? `<ul>${s.li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div></div>`,
  quotes: (s) =>
    `<h2>${esc(s.h)}</h2><div class="avis" style="--k:${s.k}">${s.items.map(([q, a]) => `<blockquote><p>${esc(q)}</p><cite>${esc(a)}</cite></blockquote>`).join('')}</div>`,
  note: (s) =>
    `<div class="sp"><div><div class="goo">${s.v}</div><p>sur 5, d'après ${s.c} avis Google.</p></div><div class="big"><p><em>${esc(s.p)}</em></p></div></div>`,
  faq: (s) =>
    `<h2>${esc(s.h)}</h2><div class="faq">${s.items.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`,
  cars: (s) =>
    `<h2>${esc(s.h)}</h2><ul class="cars">${s.items.map(([i, t, d, p]) => `<li><img data-p="${i}" alt="${esc(t)}"><h3>${esc(t)}</h3><p>${esc(d)}</p><div class="r"><div class="n">${esc(p)}</div><button type="button" data-ask="Bonjour, la ${esc(t)} à ${esc(p)} est-elle toujours disponible ?">Demander</button></div></li>`).join('')}</ul>${P(s.note, 'note')}`,
  zone: (s, d) =>
    `<div class="zone"><h2>${esc(s.h)}</h2><div><p>${esc(s.p)}</p>${/\d{5} \S/.test(d.addr) ? `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.name + ' ' + d.addr)}" target="_blank" rel="noopener">Voir sur la carte</a>` : ''}</div></div>`,
};
export function css(d) {
  const v = { ...TH[d.th], ...(d.v || {}) };
  v.ac = d.ac;
  v.on = d.on || '#fff';
  v.lk = d.lk || d.ac;
  v.r = d.r + 'px';
  v.br = d.br + 'px';
  v.hw = d.hw;
  v.tr = d.tr;
  const serif = /fraunces|playfair|lora|syne/.test(d.font);
  v.hs = d.font === 'syne' ? 0.84 : 1;
  v.disp = `"${d.font}",${serif && d.font !== 'syne' ? 'Georgia,serif' : 'system-ui,sans-serif'}`;
  v.body = serif
    ? '-apple-system,"Segoe UI Variable Text","Segoe UI",Roboto,sans-serif'
    : `"${d.font}",-apple-system,"Segoe UI",sans-serif`;
  v.fm = d.th === 'dark' ? v.bg : '#fff';
  return (
    `@font-face{font-family:"${d.font}";src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource-variable/${d.font}/files/${d.font}-latin-wght-normal.woff2`).toString('base64')}) format("woff2");font-weight:100 900;font-display:swap}\n${d.th === 'dark' ? ':root{color-scheme:dark}' : ''}:root{${Object.entries(
      v,
    )
      .map(([k, x]) => `--${k}:${x}`)
      .join(';')}}\n` + fs.readFileSync('src/page.css', 'utf8').replace(':root{--r:28px}', '')
  );
}
export async function bundle(key, cfg) {
  const x = X[key],
    code = `import {init} from './src/ui.js';import scene from './src/scenes/${key}.js';init(scene,{ctl:[${x.ctl.map((c) => (typeof c === 'function' ? c.toString() : JSON.stringify(c))).join(',')}],els:${JSON.stringify(x.els)}},${JSON.stringify(cfg)})`;
  const r = await es.build({
    stdin: { contents: code, resolveDir: process.cwd() },
    bundle: true,
    format: 'iife',
    minify: true,
    write: false,
    charset: 'utf8',
    legalComments: 'none',
  });
  return r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
}
export async function page(d) {
  const cta = d.cta || 'Devis gratuit',
    cart = d.cart || ['Ajouter au devis', 'Retirer du devis'],
    g = d.s.find((s) => s.t === 'gal'),
    ids = new Set();
  if (g)
    Object.values(g.tabs)
      .flat()
      .forEach((i) => ids.add(i));
  d.s.forEach((s) => {
    if (s.img != null) ids.add(s.img);
    if (/cards|cars/.test(s.t)) s.items.forEach((i) => ids.add(i[0]));
  });
  const ph = {};
  for (const i of ids) {
    const f = `assets/rendus/${d.key}-${i}.webp`;
    if (!fs.existsSync(f)) {
      console.log(d.key, 'photo absente', i);
      continue;
    }
    ph[i] = 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64');
  }
  const cfg = {
      cta,
      cart,
      name: d.full || d.name,
      tel: d.tel,
      rep: d.rep || 'Nous revenons vers vous pour étudier votre projet. Le devis est gratuit.',
      ctlq: !!d.ctlq,
      at: d.at,
      side: d.ly === 'split' ? 0 : d.side === 'right' ? -1 : 1,
      gal: g ? g.tabs : null,
    },
    js = await bundle(d.key, cfg),
    x = X[d.key].ctl,
    nav = d.s.filter((s) => s.n).slice(0, 4),
    T = (t) => 'tel:+33' + t.replace(/\D/g, '').slice(1);
  let prev = null;
  const secs = d.s
    .map((s, i) => {
      const c = s.t === 'nums' ? 'ink' : s.alt ? 'alt' : '';
      const cls = [c, !c && prev === '' && i ? 'tight' : '', c && c === prev ? 'tight' : ''].filter(Boolean).join(' ');
      prev = c;
      return `<section${cls ? ` class="${cls}"` : ''}${s.n ? ` id="s${i}"` : ''}><div class="wrap">${R[s.t](s, d)}</div></section>`;
    })
    .join('\n');
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>${esc(d.name)}, site concept</title><meta name="description" content="${esc(d.desc)}"><meta name="theme-color" content="${(d.v && d.v.bg) || TH[d.th].bg}">
<link rel="icon" href="${ICONE}">
<style>${css(d)}</style></head><body class="b-${d.ly}">
<p class="fic">Site concept, entreprise fictive. <a href="../../index.html#${d.slug}">Revenir dans la rue</a></p>
<nav aria-label="Navigation"><div class="wrap"><b>${esc(d.name)}</b>${nav.map((s) => `<a href="#s${d.s.indexOf(s)}">${esc(s.n)}</a>`).join('')}<a class="btn cta" href="#devis">${esc(cta)}</a></div></nav>
<main><div class="hero ${d.ly}${d.side ? ' ' + d.side : ''}${d.flip ? ' flip' : ''}"><div class="head"><h1>${esc(d.h1)}</h1><div><p>${esc(d.sub)}</p><div class="acts"><a class="btn cta" href="#devis">${esc(cta)}</a><a href="${T(d.tel)}">${d.tel}</a></div></div></div>
<div class="deck"><div class="stage"><div id="view" role="img" aria-label="${esc(d.view)}"></div><div class="ctl"><label for="rg">${esc(x[0])}<output id="rv" for="rg"></output></label><input type="range" id="rg" min="${x[1]}" max="${x[2]}" step="${x[3]}"></div><button id="back" type="button" hidden>${esc(d.back)}</button></div><div class="panel"><div id="pills"></div><div id="card" hidden></div></div></div></div>
${secs}
<section class="quote" id="devis"><div class="wrap"><div class="l"><h2>${esc(d.dt || 'Parlons de votre projet.')}</h2><p>${esc(d.ds || 'Devis gratuit, sans engagement.')}</p><address><a href="${T(d.tel)}">${d.tel}</a>${d.tel2 ? `<br><a href="${T(d.tel2)}">${d.tel2}</a>` : ''}<br><a href="mailto:${d.mail}">${d.mail}</a><br>${esc(d.addr)}</address></div>
<form id="form"><div class="f"><div id="sel"></div><p id="none">Rien de sélectionné pour l'instant. <a href="#view">Choisir sur la vue 3D</a></p></div>
<label class="f">Votre demande<textarea id="msg" rows="3" placeholder="${esc(d.ph)}"></textarea></label><label class="f up"><input type="file" id="photo" accept="image/*" multiple>Ajouter des photos <span id="pn">Aucune photo</span></label><label>Nom<input id="nom" autocomplete="name" required></label><label>Téléphone<input id="tel" type="tel" autocomplete="tel" required></label><label>Email<input id="mail" type="email" autocomplete="email" required></label><label>Ville<input id="ville" autocomplete="address-level2"></label><label class="f ck"><input type="checkbox" required>J'accepte que mes informations servent à traiter ma demande.</label><button class="btn f">Envoyer ma demande</button><div id="out" class="f" role="status" hidden><p>Démonstration : rien n'a été envoyé. Voici les deux mails qui partiraient.</p><div class="mail"><b>1. La demande reçue par ${esc(d.full || d.name)}</b><pre id="m1"></pre></div><div class="mail"><b>2. La réponse automatique au client</b><pre id="m2"></pre></div></div></form></div></section>
</main><dialog id="zoom" aria-label="Photo agrandie"><img src="data:," alt=""></dialog>
<footer><div class="wrap"><div>Site concept de Thomas Olhagaray. L'entreprise, ses coordonnées et ses tarifs sont fictifs. Rien n'est envoyé depuis cette page.<br>Les images viennent de la scène 3D.</div></div></footer>
<script>window.PH=${JSON.stringify(ph)}</script><script>${js}</script></body></html>`;
}
