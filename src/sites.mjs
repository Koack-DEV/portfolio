// Les six sites d'exemple. Entreprises, coordonnées et prix fictifs (numéros réservés à la fiction, adresses example.com).
import { nb } from './accueil.mjs';
const A = '../../assets/', P = A + 'photos/';
const tel = (t) => `<a href="tel:+33${t.replace(/\D/g, '').slice(1)}">${t.replace(/ /g, '\u00a0')}</a>`;
const img = (f, w, h, alt, c = '', plus = ' loading="lazy"') => `<img${c ? ` class="${c}"` : ''} src="${P}${f}.webp" width="${w}" height="${h}" alt="${alt}"${plus}>`;
const suite = (nom, n, w, h, alt, attr = '', debut = 0, haut) => {
  const i = (m) => String(Math.round(debut * (m - 1))).padStart(2, '0'), im = `<img src="${A}suites/${nom}/g/${i(n)}.webp" width="${w}" height="${h}" alt="${alt}">`;
  return `<div class="suite" data-seq="${nom}" data-n="${n}" data-debut="${debut}"${haut ? ` data-haut="${haut[0]}" data-haut-n="${haut[1]}"` : ''} ${attr}>${haut ? `<picture><source media="(orientation:portrait)" srcset="${A}suites/${haut[0]}/g/${i(haut[1])}.webp">${im}</picture>` : im}<canvas aria-hidden="true"></canvas></div>`;
};
const liste = (L, c = '') => `<ul class="liste ${c}">${L.map(([a, b, d]) => `<li><b>${a}</b><span>${nb(b)}</span>${d ? `<em>${nb(d)}</em>` : ''}</li>`).join('')}</ul>`;
const devis = (d, titre, mot) => `<section class="devis" id="devis"><div><h2>${titre}</h2><p>${nb(mot)}</p><p class="coord">${tel(d.tel)}<br><a href="mailto:${d.mail}">${d.mail}</a></p></div>
<form id="form" data-nom="${d.nom}" data-tel="${d.tel}"><label for="msg">Votre demande<textarea id="msg" rows="4" required placeholder="${d.ph}"></textarea></label>
<label class="photo" for="photo"><span id="pn">Ajouter des photos</span><input type="file" id="photo" accept="image/*" multiple></label>
<div class="deux"><label for="nom">Nom<input id="nom" autocomplete="name" required></label><label for="mail">Mail<input id="mail" type="email" autocomplete="email" required></label></div>
<button>Envoyer ma demande</button></form>
<div id="recu" hidden tabindex="-1"><p><b>Voilà ce qui partirait.</b> C'est un exemple, rien n'a été envoyé.</p><div class="deux"><div><small>Dans la boîte mail de l'entreprise</small><pre id="m1"></pre></div><div><small>La réponse automatique au client</small><pre id="m2"></pre></div></div></div></section>`;

// conseils du mois pour la pépinière
export const MOIS = [
  ['janvier', 'Plantez les arbres et les haies à racines nues.', "Choisissez un jour sans gel, et trempez les racines dans la boue avant de mettre en terre."],
  ['février', 'Taillez les pommiers et les poiriers.', "Avant que les bourgeons gonflent. Gardez les branches qui laissent entrer la lumière."],
  ['mars', 'Dernier moment pour les racines nues.', "Après, on passe aux plants en pot, qui se mettent en terre presque toute l'année."],
  ['avril', 'Plantez les vivaces et les arbustes en pot.', "Arrosez bien à la plantation, même s'il pleut."],
  ['mai', 'Sortez les plantes frileuses.', "Attendez la mi-mai pour les tomates, les géraniums et les dahlias."],
  ['juin', 'Paillez au pied des plantations.', "Quelques centimètres suffisent pour garder la fraîcheur du sol."],
  ['juillet', 'Arrosez le soir, moins souvent mais longtemps.', "L'eau descend, et les racines avec."],
  ['août', 'Taillez les haies, sans toucher au vieux bois des conifères.', "Il ne repart pas."],
  ['septembre', 'Semez la pelouse.', "La terre est encore chaude et la pluie revient."],
  ['octobre', 'Plantez les bulbes de printemps.', "Deux à trois fois leur hauteur en profondeur, pointe vers le haut."],
  ['novembre', "C'est le meilleur mois pour planter un arbre.", "Il fait ses racines tout l'hiver et démarre mieux au printemps."],
  ['décembre', 'Protégez les pots du gel.', "Serrez-les contre un mur, et surélevez-les pour que l'eau s'écoule."],
];

export const PAGES = [
  {
    slug: 'nocterra-elec', nom: 'Nocterra Élec', police: 'outfit', fond: '#000', tel: '06 39 98 21 46', mail: 'nocterra@example.com', ph: 'Exemple : remplacer un vieux tableau électrique',
    desc: "Site d'exemple pour un électricien : l'éclairage se règle au doigt dès l'accueil.",
    html: (d) => `<section class="une"><img class="fond" src="${P}amp0.webp" width="2400" height="1350" alt="Une ampoule à filament suspendue devant un mur"><img class="fond allumee" src="${P}amp1.webp" width="2400" height="1350" alt=""><i class="halo"></i>
<div class="bas"><h1>Électricien,<br>de la prise au tableau.</h1><div class="var"><label for="variateur">Intensité</label><input type="range" id="variateur" min="0" max="100" value="72"><div class="teinte" role="group" aria-label="Couleur de la lumière"><button type="button" aria-pressed="true" data-f="">Chaude</button><button type="button" aria-pressed="false" data-f="froide">Blanche</button></div></div></div></section>
<section class="travaux" id="travaux"><h2>Ce qu'on fait.</h2>${liste([['Éclairage', 'Suspensions, spots, variateurs, bornes de jardin.'], ['Tableau électrique', 'Remplacement, mise aux normes, protection des circuits.'], ['Prises et réseau', 'Ajout de prises, internet dans chaque pièce.'], ['Dépannage', 'Recherche de panne et remise en service.']])}</section>
<figure>${img('ampz', 2400, 1350, 'Le filament allumé, vu de près')}</figure>
<section class="faq" id="questions"><h2>On nous demande souvent.</h2><details open><summary>${nb('Mon tableau est-il à changer ?')}</summary><p>Envoyez une photo du tableau ouvert, on vous répond avec un premier avis.</p></details><details><summary>${nb('Peut-on ajouter une prise sans refaire le mur ?')}</summary><p>Souvent oui, en passant par une plinthe ou un doublage existant.</p></details><details><summary>${nb('Vous intervenez le week-end ?')}</summary><p>Pour une panne, oui. Écrivez-nous ou appelez, on vous dit quand on peut passer.</p></details></section>
${devis(d, 'Un devis ?', 'Décrivez le problème avec vos mots. Une photo aide souvent plus qu\'une longue explication.')}`,
    nav: [['#travaux', 'Travaux'], ['#questions', 'Questions']],
    css: `:root{--f:#000;--e:#f5f2ec;--g:#a39d93;--l:#2b2824;--b:#ffb765;--bt:#1a1005;--c:#15130f}
.haut{position:absolute;inset:34px 0 auto}.une{position:relative;height:calc(100svh - 34px);min-height:600px;overflow:hidden}
.halo{position:absolute;left:50%;top:44%;width:120vh;aspect-ratio:1;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgb(255 190 110/.5),rgb(255 150 60/.16) 28%,transparent 70%);opacity:calc(var(--k,.72)*var(--k,.72));mix-blend-mode:screen;pointer-events:none}
.allumee{opacity:var(--k,.72);mix-blend-mode:plus-lighter}.une,.halo,.allumee{transition:filter .5s}.froide .allumee,.froide .halo{filter:saturate(.12) brightness(1.25)}
.bas{position:absolute;inset:auto var(--m) clamp(30px,6vh,60px);display:flex;justify-content:space-between;align-items:end;gap:30px;flex-wrap:wrap}
h1{font-weight:500;font-size:clamp(40px,5.4vw,78px)}h2{font-weight:500}.var{width:min(330px,100%)}.var label{font-size:15px;color:var(--g)}
.teinte{display:flex;gap:8px}.teinte button{flex:1;background:rgb(255 255 255/.1);color:var(--e);font-weight:400}.teinte [aria-pressed=true]{background:var(--e);color:#000}
.travaux{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:30px}figure{height:72vh;overflow:hidden}figure img{width:100%;height:100%;object-fit:cover}
.faq{max-width:none}.faq h2{margin-bottom:30px}details{border-top:1px solid var(--l);max-width:780px}summary{padding:20px 0;font-size:21px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:20px}summary::after{content:"+";color:var(--b)}[open] summary::after{content:"–"}details p{padding:0 40px 22px 0;color:var(--g)}
@media(max-width:760px){.travaux{grid-template-columns:1fr}figure{height:52vh}}`,
  },
  {
    slug: 'atelier-tramelin', nom: 'Atelier Tramelin', police: 'fraunces', fond: '#fff', tel: '04 65 71 52 18', mail: 'tramelin@example.com', ph: 'Exemple : dressing sous pente, 3 m de large',
    desc: "Site d'exemple pour un menuisier : un rabot ancien que l'on fait tourner à la main.",
    html: (d) => `<section class="une"><h1>Menuiserie sur mesure, faite à l'atelier.</h1>${suite('rabot', 60, 1400, 934, 'Un rabot ancien en métal et en bois', 'data-tour tabindex="0" role="img" aria-label="Un rabot ancien. Flèches gauche et droite pour le tourner."')}<p class="legende">Le rabot sert encore. Attrapez-le pour en faire le tour.</p></section>
<section class="metier" id="atelier"><p>On dessine, on scie, on assemble et on pose. Les mêmes mains du début à la fin, et un seul interlocuteur.</p></section>
<section class="macro" id="travaux">${img('rabm', 2400, 1600, 'La lame et la molette en laiton du rabot, de près')}<div><h2>Ce qui sort de l'atelier</h2>${liste([['Cuisines', 'Caissons, façades et plan de travail.'], ['Dressings et placards', 'Sous pente, en angle, du sol au plafond.'], ['Portes et escaliers', 'Neufs, ou refaits à l\'identique.'], ['Meubles', 'Une table, une bibliothèque, un banc d\'entrée.']])}</div></section>
<section class="etapes"><ol><li><b>On mesure</b>Chez vous, au millimètre.</li><li><b>On dessine</b>Vous validez le plan et le bois.</li><li><b>On fabrique</b>Le meuble est monté à blanc à l'atelier.</li><li><b>On pose</b>Et on repart avec les copeaux.</li></ol></section>
${devis(d, 'Parlez-nous de la pièce.', 'Ses dimensions, même approximatives, et une photo suffisent pour commencer.')}`,
    nav: [['#atelier', "L'atelier"], ['#travaux', 'Travaux']],
    css: `:root{--f:#fff;--e:#241f1a;--g:#766d63;--l:#e4dfd8;--b:#7a3e1d;--bt:#fff;--c:#f6f4f1}
h1{font-weight:400;font-size:clamp(38px,5vw,74px);text-align:center;max-width:14em;margin:auto}h2{font-weight:400}
.une{padding-top:clamp(40px,8vh,90px);padding-bottom:0;overflow:clip;text-align:center}.une .suite{width:min(1040px,124vw);aspect-ratio:1400/934;left:50%;transform:translateX(-50%);margin-top:-3vw;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}.une .suite:active{cursor:grabbing}.une img{pointer-events:none}.legende{color:var(--g);font-size:16px;margin-top:-1vw}
.metier p{font-size:clamp(26px,3.1vw,44px);line-height:1.25;letter-spacing:-.02em;max-width:22em;margin:auto}
.macro{display:grid;grid-template-columns:1fr 1fr;padding:0;align-items:center}.macro img{width:100%;height:clamp(480px,90vh,860px);object-fit:cover}.macro>div{padding:clamp(40px,6vw,96px)}.macro .liste{margin-top:26px}
ol{list-style:none;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(20px,3vw,50px);color:var(--g)}ol b{display:block;color:var(--e);font-weight:400;font-size:26px;margin-bottom:6px;letter-spacing:-.02em}
@media(max-width:860px){.macro{grid-template-columns:1fr}.macro img{height:60vh}ol{grid-template-columns:1fr 1fr}}`,
  },
  {
    slug: 'garage-vireval', nom: 'Garage Vireval', police: 'mona-sans', fond: '#000', tel: '05 36 49 60 12', mail: 'vireval@example.com', ph: 'Exemple : révision avant les vacances, Clio de 2014',
    desc: "Site d'exemple pour un garage : une voiture sous sa bâche, révélée par la lumière.",
    html: (d) => `<section class="une">${suite('voiture', 40, 1920, 900, 'Une voiture sous une bâche, éclairée par une bande de lumière', 'data-fondu data-y="1" data-reponse=".5"', 0.4, ['voitureh', 24])}<div class="bas"><h1>Garage Vireval</h1><p>Entretien, réparation, et quelques voitures à vendre.</p></div></section>
<section class="tarifs" id="tarifs"><h2>Les prix, tout de suite.</h2>${liste([['Vidange et filtre à huile', 'Huile comprise, contrôle des niveaux.', '89 €'], ['Plaquettes avant', 'Pièces et pose, essai compris.', '120 €'], ['Deux pneus montés', 'Équilibrage et valves, hors pneus.', '38 €'], ['Diagnostic', 'Déduit si on fait la réparation.', '45 €']], 'prix')}<p class="note">Prix fictifs, pour montrer la mise en page.</p></section>
<section class="cle" id="garage">${img('p-cle', 275, 668, 'Une clé plate')}<div><h2>On vous montre la pièce avant de la changer.</h2><p>${nb("Et si elle peut encore tenir un an, on vous le dit aussi. Le devis arrive par mail, avec les photos de ce qu'on a trouvé.")}</p></div></section>
<figure>${img('auto', 2400, 1350, 'La voiture bâchée, de profil')}<figcaption><h2>Sous la bâche</h2><p>Une occasion en préparation. Laissez votre mail, vous serez prévenu quand elle sera prête.</p><a class="btn" href="#devis" data-msg="Prévenez-moi quand la voiture sous la bâche sera prête.">Être prévenu</a></figcaption></figure>
${devis(d, 'Un bruit, un voyant, un doute ?', "Dites-nous le modèle, l'année, et ce que vous entendez. On vous répond avec un prix.")}`,
    nav: [['#tarifs', 'Tarifs'], ['#garage', 'Le garage']],
    css: `:root{--f:#000;--e:#f3f3f1;--g:#9b9b97;--l:#2a2a29;--b:#e9e4d8;--bt:#111;--c:#141413}
h1{font-weight:700;font-stretch:125%;font-size:clamp(44px,8.6vw,136px);line-height:.95}h2{font-weight:650;font-stretch:112%}
.haut{position:absolute;inset:34px 0 auto;z-index:2}.une{position:relative;height:calc(100svh - 34px);min-height:600px;overflow:hidden;padding:0}.une .suite{position:absolute;inset:0 0 clamp(150px,25vh,260px)}.une .suite img{object-position:50% 100%}.bas{position:absolute;inset:auto var(--m) clamp(26px,5vh,50px)}.bas p{color:var(--g);font-size:clamp(18px,1.7vw,23px);margin-top:12px}
.tarifs .liste{margin-top:34px}.note{color:var(--g);font-size:14px;margin-top:16px}
.cle{background:#efeeea;color:#161615;display:grid;grid-template-columns:minmax(0,2fr) minmax(0,5fr);align-items:center;gap:clamp(20px,5vw,80px);overflow:hidden}.cle img{width:auto;height:clamp(300px,64vh,600px);margin:auto;transform:rotate(14deg)}.cle p{color:#5d5d59;max-width:30em;margin-top:18px;font-size:20px}
figure{position:relative}figure img{width:100%;height:clamp(560px,92vh,900px);object-fit:cover}figcaption{position:absolute;inset:clamp(40px,8vh,90px) var(--m) auto;max-width:34em}figcaption p{color:var(--g);margin:10px 0 20px}
@media(max-width:760px){.cle{grid-template-columns:1fr}.cle img{height:44vh}figure img{object-fit:contain;height:auto;padding:270px 0 40px}}`,
  },
  {
    slug: 'pepiniere-solandre', nom: 'Pépinière Solandre', police: 'literata', fond: '#eef1ea', tel: '02 61 91 08 33', mail: 'solandre@example.com', ph: 'Exemple : haie persistante de 20 m, exposition nord',
    desc: "Site d'exemple pour une pépinière : le conseil change chaque mois.",
    html: (d) => `<section class="une"><div><p class="mois" id="mois"></p><h1 id="conseil">Plantez au bon moment.</h1><p class="chapo" id="detail"></p><p class="choix"><button type="button" id="avant" aria-label="Mois précédent">←</button><button type="button" id="apres" aria-label="Mois suivant">→</button><a class="btn" href="#devis">Demander conseil</a></p></div>${img('jar', 2400, 1600, 'Une plante verte dans un pot en terre cuite, un arrosoir en zinc à côté', '', '')}</section>
<section class="rayons" id="vegetaux"><h2>Ce qui pousse chez nous</h2>${liste([['Haies', 'Persistantes, fleuries ou champêtres.'], ['Fruitiers', 'Pommiers, poiriers, cerisiers, petits fruits.'], ['Arbres', "D'ornement ou d'ombrage."], ['Plantes en pot', 'Pour la terrasse, le balcon, la maison.']])}</section>
<figure>${img('jarm', 2400, 1600, 'Les feuilles nervurées, de près')}</figure>
<section class="venir" id="venir"><h2>Venez avec une photo de votre jardin.</h2><p>On regarde l'exposition, la place et la terre, et on vous dit ce qui a une chance d'y vivre longtemps. Parfois la réponse est : rien de plus cette année.</p></section>
${devis(d, 'Une question avant de planter ?', "Dites-nous où c'est, à quelle heure il y a du soleil, et la place que vous avez.")}`,
    nav: [['#vegetaux', 'Végétaux'], ['#venir', 'Venir']],
    css: `:root{--f:#eef1ea;--e:#1f2a1d;--g:#5f6b5b;--l:#cfd6c8;--b:#2f5a2b;--bt:#fff;--c:#fff}
h1{font-weight:500;font-size:clamp(36px,4.3vw,62px)}h2{font-weight:500}
.une{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,8fr);align-items:center;min-height:calc(100svh - 110px);padding-block:20px;overflow:clip}.une img{width:130%;max-width:none;margin-left:-12%}.une>div{position:relative;z-index:1;min-height:360px}
.mois{font-size:19px;color:var(--b);margin-bottom:10px}.mois::first-letter{text-transform:uppercase}.chapo{font-size:20px;color:var(--g);margin-top:16px;max-width:25em}.choix{display:flex;gap:10px;margin-top:28px;align-items:center}.choix button{width:48px;padding:0;height:48px;background:#fff;color:var(--e)}.choix .btn{margin-left:8px}
.rayons{background:#fff;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:30px}figure{height:86vh;overflow:hidden;background:#fff}figure img{width:100%;height:100%;object-fit:cover}
.venir{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,5vw,80px)}.venir p{font-size:20px;color:var(--g)}
@media(max-width:860px){.une,.rayons,.venir{grid-template-columns:1fr}.une{padding-top:36px}.une>div{min-height:330px}.une img{width:150%;margin:0 0 0 -25%}figure{height:54vh}}`,
  },
  {
    slug: 'toiture-valbrune', nom: 'Toiture Valbrune', police: 'archivo', fond: '#16181c', tel: '01 99 00 14 20', mail: 'valbrune@example.com', ph: 'Exemple : une fuite près de la cheminée, toit en ardoise',
    desc: "Site d'exemple pour un couvreur : ses ardoises en pleine page et une demande de devis avec photos.",
    html: (d) => `<section class="une">${img('toit', 2100, 1400, 'Un marteau posé sur un toit en ardoise', 'fond', '')}<div class="bas"><h1>On monte voir, et on vous dit.</h1><p>Couvreur zingueur. Ardoise, tuile et zinc.</p><a class="btn" href="#devis">Envoyer une photo du toit</a></div></section>
<section class="deuxcol" id="travaux"><h2>Du faîtage aux gouttières.</h2>${liste([['Fuites', "On cherche d'où ça vient avant de remplacer quoi que ce soit."], ['Réfection', 'Dépose, liteaux, écran sous toiture, couverture neuve.'], ['Démoussage', 'Brossage à la main, pas de haute pression sur les ardoises.'], ['Zinguerie', 'Gouttières, noues, tours de cheminée.'], ['Fenêtres de toit', 'Pose, remplacement, raccords étanches.']])}</section>
<section class="chantier" id="chantier">${img('toitm', 2100, 1400, 'La tête du marteau sur les ardoises, de près')}<div><h2>Comment ça se passe.</h2><ol><li>Vous envoyez des photos prises du sol.</li><li>On passe voir le toit, et vous recevez les photos de là-haut.</li><li>Le devis détaille chaque poste.</li><li>À la fin, on vous montre le résultat, photos à l'appui.</li></ol></div></section>
${devis(d, 'Montrez-nous le toit.', "Une photo depuis le trottoir, une autre de la tache au plafond s'il y en a une.")}`,
    nav: [['#travaux', 'Travaux'], ['#chantier', 'Le chantier']],
    css: `:root{--f:#fff;--e:#16181c;--g:#62666e;--l:#dcdee2;--b:#16181c;--bt:#fff;--c:#f1f2f4}
h1{font-weight:640;font-size:clamp(44px,6.6vw,104px);line-height:.98;max-width:9em}h2{font-weight:640}
.haut{position:absolute;inset:34px 0 auto;color:#fff;z-index:2}.haut .btn{background:#fff;color:#16181c}.une{position:relative;height:calc(100svh - 34px);min-height:600px;color:#fff;overflow:hidden;background:#16181c}.une .fond{object-position:60% 50%}.une::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgb(8 9 11/.78),transparent 62%)}.bas{position:absolute;z-index:1;inset:auto var(--m) clamp(34px,7vh,70px)}.bas p{font-size:clamp(19px,1.8vw,24px);margin:16px 0 26px;color:#d5d8dd}.bas .btn{background:#fff;color:#16181c}
.deuxcol{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:30px}
.chantier{display:grid;grid-template-columns:3fr 2fr;padding:0;background:#16181c;color:#fff;align-items:center}.chantier img{width:100%;height:clamp(480px,88vh,840px);object-fit:cover}.chantier>div{padding:clamp(36px,5vw,80px)}ol{padding:0 0 0 1.3em;margin-top:24px;font-size:19px;color:#c6c9cf}li+li{margin-top:12px}.liste li+li{margin:0}
@media(max-width:760px){.une .fond{object-position:83% 50%}}@media(max-width:860px){.deuxcol,.chantier{grid-template-columns:1fr}.chantier img{height:52vh}}`,
  },
  {
    slug: 'serrurerie-ormelin', nom: 'Serrurerie Ormelin', police: 'manrope', fond: '#14302b', tel: '01 99 00 37 05', mail: 'ormelin@example.com', ph: 'Exemple : changer le cylindre après une perte de clés',
    desc: "Site d'exemple pour un serrurier : un loquet qui s'ouvre au doigt et des prix affichés.",
    html: (d) => `<section class="une">${suite('loquet', 24, 1600, 1067, 'Un loquet en acier sur une porte verte', 'data-couvre data-xh=".31"')}<div class="bas"><h1>La porte est claquée ?</h1><p class="grand">${tel(d.tel)}</p><label for="verrou">Glissez pour ouvrir</label><input type="range" id="verrou" min="0" max="100" value="0"></div></section>
<section class="tarifs" id="tarifs"><h2>Le prix avant qu'on se déplace.</h2>${liste([['Porte claquée', 'Ouverture sans perçage.', '90 €'], ['Cylindre standard', 'Fourni et posé, trois clés.', '140 €'], ['Serrure trois points', 'Fournie et posée.', '390 €'], ['Double de clé', 'Pendant que vous attendez.', '9 €']], 'prix')}<p class="note">Prix fictifs, pour montrer la mise en page. Déplacement compris, pas de supplément découvert sur place.</p></section>
<section class="metal">${img('loqm', 2100, 1400, 'Le mécanisme du loquet, de près')}<div><h2>${nb('Clés perdues ?')}</h2><p>On change le cylindre, pas la serrure. C'est l'affaire d'une demi-heure, et vos anciennes clés ne servent plus à personne.</p></div></section>
${devis(d, "Rien d'urgent ?", 'Envoyez une photo de la serrure, on vous répond avec un prix ferme.')}`,
    nav: [['#tarifs', 'Tarifs']],
    css: `:root{--f:#fff;--e:#10231f;--g:#5b6c67;--l:#d8e0dd;--b:#14433a;--bt:#fff;--c:#eef3f1}
h1{font-weight:700;font-size:clamp(40px,5.6vw,84px)}h2{font-weight:700}
.haut{position:absolute;inset:34px 0 auto;color:#fff;z-index:2}.haut .btn{background:#fff;color:#10231f}.une{position:relative;height:calc(100svh - 34px);min-height:620px;color:#fff;overflow:hidden;background:#14302b}.une .suite{position:absolute;inset:0 0 auto;height:72%}.une::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0d211d 26%,transparent 58%);pointer-events:none}.bas{position:absolute;z-index:1;inset:auto var(--m) clamp(26px,5vh,50px);display:grid;grid-template-columns:1fr minmax(0,330px);gap:4px 40px;align-items:end}.grand{grid-row:2;font-size:clamp(28px,3.4vw,48px);font-weight:500;letter-spacing:-.03em;color:#bfe3d8}.bas label{grid-column:2;grid-row:1;font-size:15px;color:#b5cbc4}.bas input{grid-column:2;grid-row:2}
.tarifs .liste{margin-top:34px}.note{color:var(--g);font-size:14px;margin-top:16px}
.metal{padding:0;position:relative;color:#fff;background:#14302b}.metal img{width:100%;height:clamp(520px,92vh,860px);object-fit:cover}.metal>div{position:absolute;inset:auto var(--m) clamp(36px,7vh,70px) auto;max-width:25em}.metal p{margin-top:12px;color:#d6e4df;font-size:19px}
@media(max-width:760px){.bas{grid-template-columns:1fr}.bas>*{grid-column:1!important;grid-row:auto!important}.bas label{margin-top:12px}.metal img{height:56vh}.metal>div{position:static;padding:36px var(--m)}}`,
  },
];
const PX = { outfit: 'outfit', fraunces: 'fraunces', 'mona-sans': 'mona-sans', literata: 'literata', archivo: 'archivo', manrope: 'manrope' };
export const page = (d, base) => `<!DOCTYPE html>
<html lang="fr" data-racine="../../"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${d.nom}, site d'exemple</title><meta name="description" content="${d.desc}"><meta name="theme-color" content="${d.fond}"><link rel="icon" href="${A}icone.png">
<style>@font-face{font-family:P;src:url(${A}polices/${PX[d.police]}.woff2) format("woff2");font-weight:100 900;${d.police === 'mona-sans' ? 'font-stretch:75% 125%;' : ''}font-display:swap}
${base}${d.css.replace(/\n/g, '')}</style></head>
<body class="${d.slug}"><p class="exemple">Site d'exemple, entreprise inventée. <a href="../../index.html#${d.slug}">Revenir chez Thomas</a></p>
<header class="haut"><b>${d.nom}</b><nav aria-label="Navigation">${d.nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a class="btn" href="#devis">Devis</a></nav></header>
<main>${d.html(d)}</main>
<footer><p>${d.nom}, ${tel(d.tel)}. Entreprise, coordonnées et prix inventés.</p><p>Site fait par <a href="../../index.html#${d.slug}">Thomas Olhagaray</a>, à Jouarre.</p></footer>
<script src="${A}site.js"></script></body></html>
`;
