# Portfolio de Thomas Olhagaray

Des sites pour les artisans et les commerces, avec leur métier en 3D.

L'accueil présente six métiers dans une scène 3D à manipuler. Chacun mène à un site complet : couvreur, serrurier, électricien, pépinière, menuisier, garage.

Les entreprises, coordonnées et tarifs des six sites sont **fictifs**. Les images sont des rendus de mes scènes 3D.

## Voir le portfolio

En ligne : <https://koack-dev.github.io/portfolio/>

En local, ouvrir `index.html` dans un navigateur suffit, sans serveur ni connexion.

## Ce qu'il y a dedans

| Dossier | Contenu |
| --- | --- |
| `index.html`, `assets/` | L'accueil, déjà généré |
| `concepts/` | Les six sites, un fichier HTML autonome chacun |
| `src/engine.js` | Le moteur commun : lumière, matières, caméra, clics sur les éléments |
| `src/scenes/` | Une scène 3D par métier, construite en code, sans modèle importé |
| `src/concepts.mjs` | Les textes et les couleurs de chaque site |
| `build.mjs` | Le générateur |

## Modifier et régénérer

```
npm install
npm run build
```

`npm run images` refait les rendus et les aperçus. Il faut Google Chrome ; son chemin se règle avec la variable `CHROME`.

## Technique

Three.js pour la 3D, esbuild pour l'assemblage, HTML et CSS sans framework. Les animations respectent le réglage « réduire les animations » du système. Aucun cookie, aucun traceur.

## Contact

thomas.77.olhagaray@gmail.com
