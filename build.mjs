// Génère l'accueil (index.html, assets/) et les six sites (concepts/).
import fs from 'fs';
import path from 'path';
import es from 'esbuild';
import concepts from './src/concepts.mjs';
import { page } from './src/page.mjs';
import { accueil } from './src/accueil.mjs';

for (const d of concepts) {
  fs.mkdirSync(`concepts/${d.slug}`, { recursive: true });
  fs.writeFileSync(`concepts/${d.slug}/index.html`, await page({ ...d, fic: 1 }));
}
fs.writeFileSync('index.html', accueil());
fs.writeFileSync('assets/portfolio.css', (await es.transform(fs.readFileSync('src/accueil.css', 'utf8'), { loader: 'css', minify: true })).code);
await es.build({
  entryPoints: ['src/rue/page.js'],
  outfile: 'assets/portfolio.js',
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  charset: 'utf8',
  legalComments: 'none',
  // n8ao propose aussi une version pour cette bibliothèque, dont on ne se sert pas
  alias: { postprocessing: path.resolve('src/rue/vide.js') },
});
console.log('portfolio généré');
