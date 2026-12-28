// Génère le portfolio (index.html, assets/) et les six sites concepts (concepts/).
import fs from 'fs';
import es from 'esbuild';
import concepts from './src/concepts.mjs';
import { page, esc } from './src/page.mjs';

const MAIL = 'thomas.77.olhagaray@gmail.com';
const href = (d) => `concepts/${d.slug}/index.html`;

for (const d of concepts) {
  fs.mkdirSync(`concepts/${d.slug}`, { recursive: true });
  fs.writeFileSync(`concepts/${d.slug}/index.html`, await page({ ...d, fic: 1 }));
}

fs.mkdirSync('assets', { recursive: true });
fs.copyFileSync(
  'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2',
  'assets/bricolage-grotesque.woff2',
);
await es.build({
  entryPoints: ['src/folio.js'],
  bundle: true,
  format: 'iife',
  minify: true,
  charset: 'utf8',
  legalComments: 'none',
  outfile: 'assets/portfolio.js',
});
const css = (
  await es.transform(
    '@font-face{font-family:"bricolage-grotesque";src:url(bricolage-grotesque.woff2) format("woff2");font-weight:200 800;font-display:swap}' +
      fs.readFileSync('src/folio.css', 'utf8'),
    { loader: 'css', minify: true },
  )
).code;
fs.writeFileSync('assets/portfolio.css', css);

// Couleur d'accent de l'accueil : celle du site, assombrie quand elle est trop claire sur du blanc.
const ton = { serrurier: '#1f6fae', electricien: '#b8560f', garage: '#c8391a' };
const fond = { serrurier: ['#dfe5eb', '#bcc4cd'], garage: ['#c5cad0', '#eceef0'] };
const data = concepts.map((d) => ({
  key: d.key,
  name: d.name,
  href: href(d),
  ton: ton[d.key] || d.ac,
  g1: fond[d.key]?.[0] || d.v.g1,
  g2: fond[d.key]?.[1] || d.v.g2,
}));

fs.writeFileSync(
  'index.html',
  `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Thomas Olhagaray, sites web pour artisans et commerces</title>
<meta name="description" content="Jeune développeur à Jouarre. Je crée des sites pour les artisans et les commerces, avec leur métier en 3D. 300 € le site, tout se fait par mail.">
<meta property="og:title" content="Thomas Olhagaray, sites web pour artisans et commerces"><meta property="og:type" content="website"><meta property="og:image" content="https://koack-dev.github.io/portfolio/assets/apercus/toiture-valbrune.webp">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2314171a'/%3E%3Cpath d='M8 9h16v4h-6v11h-4V13H8z' fill='%23fff'/%3E%3C/svg%3E">
<link rel="stylesheet" href="assets/portfolio.css"></head><body>
<nav aria-label="Navigation"><div class="w"><a class="marque" href="#haut">Thomas Olhagaray</a><a href="#sites">Sites</a><a href="#tarif">Tarif</a><a href="#etapes">Étapes</a><a class="c" href="#contact">Contact</a></div></nav>
<main id="haut"><div class="w tete"><h1>Des sites qu'on a envie de toucher.</h1><p>Je suis un jeune développeur de Jouarre. Je crée des sites pour les artisans et les commerces, avec leur métier en 3D. Choisissez un métier et bougez le curseur.</p></div>
<div id="scene"><div class="ctl"><label for="rg"><span id="rl"></span><output id="rv" for="rg"></output></label><input type="range" id="rg"></div><div id="metiers" role="group" aria-label="Métier">${concepts.map((d) => `<button type="button" data-k="${d.key}" aria-pressed="false">${esc({ pepiniere: 'Pépinière', garage: 'Garage' }[d.key] || d.trade)}</button>`).join('')}</div></div>
<div class="w sous"><p>Faites aussi tourner la scène avec la souris ou le doigt.</p><a id="ouvrir" href="${href(concepts[0])}">Ouvrir le site</a></div>
<section id="sites"><div class="w"><h2>Six métiers, six sites à essayer.</h2><p class="intro">Les entreprises sont fictives, mais tout se manipule : la 3D, les teintes, les galeries et la demande de devis.</p>
<ul class="sites">${concepts.map((d) => `<li><a href="${href(d)}"><figure><img loading="lazy" src="assets/apercus/${d.slug}.webp" width="1440" height="900" alt="Accueil du site ${esc(d.name)}"></figure><h3>${esc(d.name)}</h3><p>${esc(d.trade)}. ${esc(d.essai)}</p></a></li>`).join('')}</ul></div></section>
<section class="offre" id="tarif"><div class="w"><h2>Un prix simple, annoncé tout de suite.</h2><dl>
<div><dt>Création du site</dt><dd><div class="prix">300 €</div><p>Une seule fois.</p><ul><li>De A à Z, selon vos envies</li><li>Lisible sur ordinateur et sur téléphone</li><li>Une scène 3D sur votre métier</li><li>Une demande de devis avec ajout de photos</li></ul></dd></div>
<div><dt>Entretien</dt><dd><div class="prix">30 € <small>par mois</small></div><p>Facultatif et sans engagement.</p><ul><li>Les demandes arrivent dans votre boîte mail</li><li>Chaque client reçoit une réponse automatique</li><li>Vos nouvelles photos sont ajoutées</li><li>Les petites modifications et le dépannage</li></ul></dd></div></dl></div></section>
<section id="etapes"><div class="w"><h2>Tout se fait par mail.</h2><ol class="etapes"><li><h3>Vous m'écrivez</h3><p>L'adresse de votre site actuel suffit.</p></li><li><h3>Je prépare une démo</h3><p>Vous l'essayez chez vous, sans payer.</p></li><li><h3>On ajuste</h3><p>Textes, photos, couleurs : vous me dites, je modifie.</p></li><li><h3>Je mets en ligne</h3><p>Votre nom de domaine reste le vôtre.</p></li></ol></div></section>
<section class="fin" id="contact"><div class="w"><h2>Parlons de votre site.</h2><a class="mail" href="mailto:${MAIL}">${MAIL}</a><br><button class="b" id="copier" type="button" data-mail="${MAIL}">Copier l'adresse</button></div></section></main>
<footer><div class="w">Thomas Olhagaray, Jouarre. Les entreprises présentées sont fictives. Ce site ne dépose aucun cookie.</div></footer>
<script>window.CONCEPTS=${JSON.stringify(data)}</script><script src="assets/portfolio.js"></script></body></html>`,
);
console.log('portfolio généré');
