// Textes et structure de l'accueil
export const MAIL = 'thomas.77.olhagaray@gmail.com', BASE = 'https://koack-dev.github.io/portfolio/';
export const SITES = [
  ['nocterra-elec', 'Nocterra Élec', 'Électricien'],
  ['atelier-tramelin', 'Atelier Tramelin', 'Menuisier'],
  ['garage-vireval', 'Garage Vireval', 'Garage'],
  ['pepiniere-solandre', 'Pépinière Solandre', 'Pépinière'],
  ['toiture-valbrune', 'Toiture Valbrune', 'Couvreur'],
  ['serrurerie-ormelin', 'Serrurerie Ormelin', 'Serrurier'],
];
export const nb = (t) => t.replace(/ ([€?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (\d{3})/g, '$1\u00a0$2');
// objets à plat : fichier, lien, légende, largeur et hauteur de l'image (m), centre sur ordinateur, centre sur téléphone, désordre (degrés, x, y)
const OBJETS = [
  ['plante', 'pepiniere-solandre', '', 0.651, 0.639, 0.25, 0.27, 0.235, 0.235, 9, -0.05, 0.03],
  ['marteau', 'toiture-valbrune', 'Couvreur', 0.239, 0.44, 0.625, 0.27, 0.6, 0.21, -19, 0.02, -0.05],
  ['cle', 'garage-vireval', 'Garage', 0.197, 0.477, 0.79, 0.27, 0.795, 0.21, 13, -0.01, 0.06],
  ['rabot', 'atelier-tramelin', 'Menuisier', 0.471, 0.338, 1.055, 0.125, 0.235, 0.975, -8, 0.05, -0.04],
  ['loquet', 'serrurerie-ormelin', 'Serrurier', 0.43, 0.272, 1.055, 0.435, 0.68, 0.965, 17, -0.03, 0.05],
  ['arrosoir', 'pepiniere-solandre', 'Pépinière', 0.593, 0.337, 1.49, 0.125, 0.26, 0.635, 11, 0.06, 0.02],
  ['ampoule', 'nocterra-elec', 'Électricien', 0.276, 0.345, 1.5, 0.425, 0.7, 0.635, -24, 0.04, 0.03],
];
const suite = (nom, n, alt, { l = 1600, h = 1200, debut = 0, attr = '', haut = '' } = {}) => {
  const i = String(Math.round(debut * (n - 1))).padStart(2, '0');
  const img = `<img src="assets/suites/${nom}/g/${i}.webp" width="${l}" height="${h}" alt="${alt}"${nom === 'portable' ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  return `<div class="suite" data-seq="${nom}" data-n="${n}" data-debut="${debut}"${haut ? ` data-haut="${haut[0]}" data-haut-n="${haut[1]}"` : ''}${attr ? ' ' + attr : ''}>${haut ? `<picture><source media="(orientation:portrait)" srcset="assets/suites/${haut[0]}/g/${String(Math.round(debut * (haut[1] - 1))).padStart(2, '0')}.webp">${img}</picture>` : img}<canvas aria-hidden="true"></canvas></div>`;
};
const voir = (s, t = 'Voir le site') => `<a class="lien" href="concepts/${s}/index.html">${t}</a>`;

export const accueil = () => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Thomas Olhagaray, sites web pour artisans et commerces</title>
<meta name="description" content="Développeur à Jouarre, je refais en entier les sites des artisans et des commerces. 300 € le site, tout se règle par mail.">
<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="Votre site a pris un coup de vieux ?">
<meta property="og:description" content="Je le refais en entier, pour 300 €. Thomas Olhagaray, développeur à Jouarre.">
<meta property="og:image" content="${BASE}assets/partage.jpg">
<meta property="og:url" content="${BASE}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${BASE}">
<link rel="icon" href="assets/icone.png">
<link rel="stylesheet" href="assets/accueil.css">
</head>
<body data-mail="${MAIL}">
<header><nav aria-label="Navigation"><a class="moi" href="#haut">Thomas Olhagaray</a><a href="#sites">Sites</a><a href="#prix">Prix</a><a class="pilule" href="#contact">M'écrire</a></nav></header>
<main>
<section id="haut" class="epingle"><div class="ecran">
<div class="tete"><h1>${nb('Votre site a pris un coup de vieux ?')}</h1><p class="chapo" id="bonjour">${nb('Je le refais en entier, pour 300 €.')}</p><p class="liens"><a class="pilule" href="#sites">Voir mes sites</a><a class="lien" href="#contact">M'écrire</a></p></div>
<p class="suiteh" aria-hidden="true">On ferme, et on repart de zéro.</p>
${suite('portable', 48, 'Un vieil ordinateur portable beige affiche un site des années 2000, avec un bandeau « Site en construction »', { attr: 'data-y="1" data-reponse=".2"' })}
</div></section>

<section class="parole"><p>Je m'appelle Thomas, je suis développeur à Jouarre, en Seine-et-Marne. <span>${nb("Je refais les sites des artisans et des commerces. Vous m'envoyez l'adresse du vôtre, je prépare une démo, et vous l'essayez chez vous sans rien payer.")}</span></p></section>

<section id="sites" class="table"><div class="intro"><h2>Six métiers, six sites.</h2><p class="chapo">Ces entreprises n'existent pas. Je les ai inventées pour vous montrer ce que je sais faire.</p></div>
<div class="plan">${OBJETS.map(([f, s, n, w, h, x, y, mx, my, a, dx, dy]) => `<a class="objet" href="#${s}"${n ? '' : ' tabindex="-1" aria-hidden="true"'} style="--w:${w};--h:${h};--x:${x};--y:${y};--mx:${mx};--my:${my};--a:${a}deg;--dx:${dx};--dy:${dy}"><img src="assets/photos/p-${f}.webp" width="${Math.round(w * 1400)}" height="${Math.round(h * 1400)}" alt="" loading="lazy">${n ? `<span>${n}</span>` : ''}</a>`).join('')}</div></section>

<section id="nocterra-elec" class="epingle lampe"><div class="ecran">
<img class="fond" src="assets/photos/amp0.webp" width="2400" height="1350" alt="Une ampoule à filament suspendue devant un mur" loading="lazy"><img class="fond allumee" src="assets/photos/amp1.webp" width="2400" height="1350" alt="" loading="lazy"><i class="halo"></i>
<div class="texte"><h2>Nocterra Élec</h2><p class="chapo">Un électricien. Sur son site, la lumière se règle au doigt.</p><label class="var"><span class="sr">Intensité de la lumière</span><input type="range" id="variateur" min="0" max="100" value="0"></label><p class="liens">${voir('nocterra-elec')}</p></div>
</div></section>

<section id="atelier-tramelin" class="rabot"><div class="texte"><h2>Atelier Tramelin</h2><p class="chapo">Un menuisier. Attrapez son rabot et faites-le tourner.</p><p class="liens">${voir('atelier-tramelin')}</p></div>
${suite('rabot', 60, 'Un rabot ancien en métal et en bois', { l: 1400, h: 934, attr: 'data-tour tabindex="0" role="img" aria-label="Un rabot ancien en métal et en bois. Flèches gauche et droite pour le tourner."' })}</section>

<section id="garage-vireval" class="epingle auto"><div class="ecran"><div class="texte"><h2>Garage Vireval</h2><p class="chapo">Un garage. Sa voiture attend sous la bâche.</p><p class="liens">${voir('garage-vireval')}</p></div>
${suite('voiture', 40, 'Une voiture sous une bâche, éclairée par une bande de lumière', { l: 1920, h: 900, debut: 0.4, haut: ['voitureh', 24], attr: 'data-fondu data-y="1"' })}</div></section>

<section id="pepiniere-solandre" class="jardin"><div class="texte"><h2>Pépinière Solandre</h2><p class="chapo">Une pépinière. Chaque mois, l'accueil dit ce qu'il faut planter.</p><p class="liens">${voir('pepiniere-solandre')}</p></div><img src="assets/photos/jar.webp" width="2400" height="1600" alt="Une plante verte dans un pot en terre cuite, un arrosoir en zinc à côté" loading="lazy"></section>

<section class="duo">
<article id="toiture-valbrune"><img src="assets/photos/toit.webp" width="2100" height="1400" alt="Un marteau posé sur un toit en ardoise" loading="lazy"><div class="texte"><h2>Toiture Valbrune</h2><p class="chapo">Un couvreur, en photos pleine page.</p><p class="liens">${voir('toiture-valbrune')}</p></div></article>
<article id="serrurerie-ormelin">${suite('loquet', 24, 'Un loquet en acier sur une porte verte', { l: 1600, h: 1067, attr: 'data-couvre data-xh=".3"' })}<div class="texte"><h2>Serrurerie Ormelin</h2><p class="chapo">Un serrurier, prix affichés dès l'accueil.</p><p class="liens">${voir('serrurerie-ormelin')}</p></div></article>
</section>

<section class="poche"><div class="intro"><h2>Et sur un téléphone ?</h2><p class="chapo">Pareil, sans avoir à zoomer. Touchez un écran pour ouvrir le site.</p></div>
<div class="rang" tabindex="0" role="group" aria-label="Les six sites sur téléphone">${SITES.map(([s, n, m]) => `<a href="concepts/${s}/index.html"><span class="tel"><img src="assets/tel/${s}.webp" width="780" height="1688" alt="${n} sur un téléphone" loading="lazy"></span><b>${n}</b><small>${m}</small></a>`).join('')}</div></section>

<section id="prix" class="prix"><h2>Ce que ça coûte.</h2><dl>
<div><dt>Le site</dt><dd class="n">${nb('300 €')}</dd><dd>Une seule fois. De A à Z, lisible sur téléphone, avec une demande de devis où le client ajoute ses photos.</dd></div>
<div><dt>L'entretien</dt><dd class="n">${nb('30 €')}<small> par mois</small></dd><dd>Si vous voulez. Les demandes arrivent dans votre boîte mail, chaque client reçoit une réponse automatique, et je m'occupe des modifications et du dépannage. Sans engagement.</dd></div></dl></section>

<section id="contact" class="contact"><h2>Écrivez-moi.</h2><p class="chapo">Donnez-moi juste l'adresse de votre site actuel. Je ne téléphone pas et je ne me déplace pas, on fait tout par mail.</p>
<p class="adr"><a id="ecrire" href="mailto:${MAIL}">${MAIL.replace('@', '<wbr>@')}</a></p><p class="liens"><button type="button" id="copier">Copier l'adresse</button></p></section>
</main>
<footer><p>Thomas Olhagaray, Jouarre.</p><p>Les objets ont été modélisés à la main par Josh Dean, Satyaki Mandal, MP, Charles Nderitu, Rico Cilliers, Tics, Desktoy, BKS et Arrangemonk, qui les partagent sur <a href="https://polyhaven.com">Poly Haven</a>. Ce site ne dépose aucun cookie.</p></footer>
<script src="assets/accueil.js"></script>
</body>
</html>
`;
