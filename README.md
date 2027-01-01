# Portfolio de Thomas Olhagaray

Je refais les sites des artisans et des commerces. Voici le mien, avec six sites d'exemple.

En ligne : <https://koack-dev.github.io/portfolio/>

Les six entreprises, leurs coordonnées et leurs prix sont **inventés**.

## Comment c'est fait

Les objets viennent de [Poly Haven](https://polyhaven.com) (licence CC0). Ils ont été modélisés à la main par Josh Dean, Satyaki Mandal, MP, Charles Nderitu, Rico Cilliers, Tics, Desktoy, BKS et Arrangemonk. La photo de studio qui les éclaire est de Sergej Majboroda.

Ils sont mis en scène et photographiés dans Blender. Le capot du vieux portable, le tour du rabot, la lumière sur la voiture et le loquet sont des suites de photos : le défilement, la souris ou le doigt choisit laquelle afficher. L'ampoule, c'est deux photos superposées, une éteinte et une allumée.

Il n'y a donc pas de 3D à calculer chez le visiteur : la page reste fluide sur un petit téléphone. Elle respecte le réglage « réduire les animations » et ne dépose aucun cookie.

## Ce qu'il y a dedans

| Dossier | Contenu |
| --- | --- |
| `index.html`, `concepts/` | Les pages, déjà générées |
| `assets/photos/`, `assets/suites/` | Les photos et les suites de photos |
| `src/accueil.*` | L'accueil : textes, style, comportement |
| `src/sites.mjs`, `src/site.*` | Les six sites d'exemple |
| `src/seq.js` | Le lecteur de suites de photos |
| `studio/` | Les scènes Blender et l'export des images |

## Modifier

```
npm install
npm run build
```

Pour refaire les photos, il faut Blender 4.1 et une carte graphique NVIDIA :

```
npm run modeles
npm run photos
```

## Un lien avec le nom du client

`https://koack-dev.github.io/portfolio/#pour=Nom%20de%20l'entreprise` salue l'entreprise par son nom dès l'accueil.

## Contact

thomas.77.olhagaray@gmail.com
