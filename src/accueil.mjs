// Le contenu de la page d'accueil.
const MAIL = 'thomas.77.olhagaray@gmail.com', BASE = 'https://koack-dev.github.io/portfolio/';
export const MAISONS = [
  ['couvreur', 2, 'Toiture Valbrune', 'Couvreur', 'toiture-valbrune', "La mousse s'en va, la tuile revient. Sur le site, le client choisit aussi sa tuile et sa gouttière.", 'Nettoyer le toit'],
  ['serrurier', 4, 'Serrurerie Ormelin', 'Serrurier', 'serrurerie-ormelin', "La clé entre, les goupilles se lèvent, la porte s'ouvre. Le client voit enfin ce qu'il paie.", 'Tourner la clé'],
  ['pepiniere', 6, 'Pépinière Solandre', 'Pépiniériste', 'pepiniere-solandre', 'Les fleurs, les fruits, les feuilles qui tombent, puis la neige : une année entière sous le doigt.', "Faire passer l'année"],
  ['menuisier', 8, 'Atelier Tramelin', 'Menuisier', 'atelier-tramelin', "Tiroirs, placards et portes s'ouvrent pour montrer le travail. Sur le site, on change aussi le bois.", 'Ouvrir les meubles'],
  ['garage', 10, 'Garage Vireval', 'Garage automobile', 'garage-vireval', "La voiture sort de l'atelier et tourne sur son plateau. Sur le site, on change aussi sa couleur.", 'Sortir la voiture'],
  ['electricien', 12, 'Nocterra Élec', 'Électricien', 'nocterra-elec', "La nuit tombe et la maison s'allume. Sur le site, on choisit la couleur des lampes.", 'Faire tomber la nuit'],
];
const nb = (s) => s.replace(/ ([:?!;€])/g, '\u00a0$1');
const ICONE = `data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path d='M16 2 31 15v15H1V15z' fill='#17409c'/><path d='M16 6.2 27.6 16.3v10.3H4.4V16.3z' fill='none' stroke='#fff' stroke-width='1.6'/><path d='M12.5 26.6V17h7v9.6z' fill='#f2bd1d'/></svg>")}`;
export const TEINTES = [['Bleu', '#17409c'], ['Rouge', '#b3261e'], ['Vert', '#1c6b47'], ['Orange', '#c2500f'], ['Prune', '#6b2f6f'], ['Noir', '#24262b']];
export { ICONE };

export const accueil = () => `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Thomas Olhagaray, sites web pour artisans et commerces</title>
<meta name="description" content="Développeur à Jouarre, je refais les sites des artisans et des commerces, avec leur métier en 3D. 300 € le site, tout se fait par mail.">
<meta name="theme-color" content="#3f94e4">
<meta property="og:title" content="Pignon sur rue, même en ligne. Thomas Olhagaray, sites web"><meta property="og:type" content="website"><meta property="og:url" content="${BASE}"><meta property="og:image" content="${BASE}assets/rue/partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${ICONE}">
<link rel="stylesheet" href="assets/portfolio.css"></head>
<body data-mail="${MAIL}">
<canvas id="monde" aria-hidden="true"></canvas>
<header><a class="nom" href="#haut" data-vers="intro">Thomas Olhagaray</a><a class="poste" href="#seize" data-vers="seize">M'écrire</a></header>
<main id="haut">
<section class="intro" data-k="intro"><div class="ecran">
<h1>Pignon sur rue, même en ligne.</h1>
<div class="plaque"><p id="mot">${nb("Je suis développeur à Jouarre. Je refais les sites des artisans et des commerces, de A à Z, pour 300 €.")}</p><div class="boutons"><a class="b" id="suite" href="#toiture-valbrune" data-vers="couvreur">Descendre la rue</a><a class="b clair" href="#tarif" data-vers="thomas">Voir les prix</a></div></div>
</div></section>
${MAISONS.map(([k, n, nom, metier, slug, txt, geste]) => `<section class="arret" data-k="${k}" id="${slug}" style="--f:url(rue/${k}.webp)"><div class="ecran"><article class="plaque maison">
<div class="titre"><span class="num" aria-hidden="true">${n}</span><div><h2>${nom}</h2><p>${metier}</p></div></div>
<a class="vue entrer" href="concepts/${slug}/index.html" tabindex="-1" aria-hidden="true"><img src="assets/apercus/${slug}.webp" width="1440" height="900" alt="" loading="lazy"></a>
<p class="txt">${nb(txt)}</p>
<label class="jauge"><span>${geste}</span><input type="range" min="0" max="100" step="any" value="0" aria-label="${geste}"></label>
<a class="b entrer" href="concepts/${slug}/index.html" aria-label="Visiter le site de ${nom}">Visiter le site</a>
</article></div></section>`).join('\n')}
<section class="chez" data-k="thomas" id="tarif" style="--f:url(rue/thomas.webp)">
<div class="ecran"><article class="plaque large"><div class="titre"><span class="num" aria-hidden="true">14</span><div><h2>Chez moi</h2><p>Et ce que ça coûte</p></div></div>
<dl class="prix"><div><dt>Le site</dt><dd><strong>${nb('300 €')}</strong><span>une seule fois</span></dd><dd class="d">De A à Z, lisible sur téléphone, avec votre métier en 3D et une demande de devis où le client ajoute ses photos.</dd></div>
<div><dt>L'entretien</dt><dd><strong>${nb('30 €')}</strong><span>par mois, facultatif</span></dd><dd class="d">Les demandes arrivent dans votre boîte mail, chaque client reçoit une réponse automatique, je m'occupe des modifications et du dépannage. Sans engagement.</dd></div></dl></article></div>
<div class="ecran"><article class="plaque large"><h2>Tout se fait par mail</h2>
<p class="txt">${nb("Vous m'envoyez l'adresse de votre site actuel. Je prépare une démo, vous l'essayez chez vous sans rien payer.")}</p>
<p class="txt">${nb("Vous me dites ce qu'il faut changer : textes, photos, couleurs. Quand elle vous plaît, je la mets en ligne.")}</p>
<p class="txt">Votre nom de domaine reste le vôtre.</p></article></div>
</section>
<section class="arret libre" data-k="seize" id="seize" style="--f:url(rue/seize.webp)"><div class="ecran"><article class="plaque large"><div class="titre"><span class="num" aria-hidden="true">16</span><div><h2>${nb('Et vous ?')}</h2><p>La place est libre</p></div></div>
<label class="champ" for="nom"><span>Le nom de votre entreprise</span><input id="nom" type="text" maxlength="32" autocomplete="organization" enterkeyhint="done" placeholder="Écrivez-le, il va sur l'enseigne"></label>
<fieldset><legend>La couleur de la devanture</legend><div class="teintes">${TEINTES.map(([n, c], i) => `<label style="--c:${c}"><input type="radio" name="teinte" value="${c}"${i ? '' : ' checked'}><span class="h">${n}</span></label>`).join('')}</div></fieldset>
<a class="b" id="ecrire" href="mailto:${MAIL}">Écrire à Thomas</a>
<p class="adr"><span id="adresse">${MAIL}</span><button type="button" id="copier">Copier l'adresse</button></p>
<p class="petit">Les six entreprises de la rue sont inventées. Ce site ne dépose aucun cookie.</p></article></div></section>
</main>
<nav id="rue" aria-label="Les numéros de la rue">${[...MAISONS.map(([, n, nom, , slug]) => [n, slug, nom]), [14, 'tarif', 'Chez Thomas, les tarifs'], [16, 'seize', 'Votre place, le contact']].map(([n, id, t]) => `<a href="#${id}" aria-label="Numéro ${n}, ${t}"><span>${n}</span></a>`).join('')}</nav>
<p id="aide" aria-hidden="true">Faites glisser pour tourner autour</p>
<button type="button" id="mouvement">Mettre la rue en mouvement</button>
<div id="voile"></div>
<script src="assets/portfolio.js" defer></script></body></html>`;
