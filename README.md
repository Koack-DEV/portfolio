# Portfolio de Thomas Olhagaray

Pignon sur rue, même en ligne : une rue de village en 3D que l'on descend en faisant défiler la page, du matin jusqu'au lendemain.

Chaque numéro est un métier. Le toit se nettoie, la clé tourne, les saisons passent, les meubles s'ouvrent, la voiture sort de l'atelier, la nuit tombe. Chaque maison mène à un site complet. Au 14, les tarifs. Au 16, le visiteur écrit le nom de son entreprise et la maison se construit avec son enseigne.

Les entreprises, coordonnées et tarifs des six sites sont **fictifs**.

## Voir le portfolio

En ligne : <https://koack-dev.github.io/portfolio/>

En local, ouvrir `index.html` dans un navigateur suffit, sans serveur ni connexion.

## Ce qu'il y a dedans

| Dossier | Contenu |
| --- | --- |
| `index.html`, `assets/` | L'accueil, déjà généré |
| `concepts/` | Les six sites, un fichier HTML autonome chacun |
| `src/rue/kit.js` | Primitives, matières, feuillages au vent, fusion des pièces fixes |
| `src/rue/rue.js` | Le tracé de la rue, les maisons, les numéros 14 et 16, les nuages |
| `src/rue/monde.js` | Le ciel, la course du soleil, les lampes, la caméra, le rendu |
| `src/rue/page.js` | Le défilement, les curseurs, la rotation à la main, le formulaire |
| `src/accueil.mjs`, `src/accueil.css` | Les textes et l'habillage de l'accueil |
| `src/engine.js`, `src/scenes/` | Le moteur et les scènes des six sites |
| `src/concepts.mjs` | Les textes et les couleurs des six sites |

## Modifier et régénérer

```
npm install
npm run build
```

`npm run rue` refait aussi les images de secours de l'accueil, `npm run images` celles des six sites. Il faut Google Chrome ; son chemin se règle avec la variable `CHROME`.

## Technique

Three.js, sans aucun modèle importé : toutes les maisons sont écrites en code. La qualité s'adapte à la machine, le réglage « réduire les animations » est respecté, et des images prennent le relais sans 3D. Aucun cookie, aucun traceur.

Police : Mona Sans, licence SIL Open Font. Occlusion ambiante : n8ao, licence ISC.

## Contact

thomas.77.olhagaray@gmail.com
