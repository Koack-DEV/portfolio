// Génère l'accueil et les six sites d'exemple
import fs from 'fs';
import es from 'esbuild';
import { accueil } from './src/accueil.mjs';
import { PAGES, MOIS, page } from './src/sites.mjs';
const V = process.env.SORTIE || '.', css = async (f) => (await es.transform(fs.readFileSync(f, 'utf8'), { loader: 'css', minify: true })).code;
fs.writeFileSync('src/mois.js', '// généré par build.mjs depuis sites.mjs\nexport const MOIS = ' + JSON.stringify(MOIS) + ';\n');
fs.writeFileSync(`${V}/index.html`, accueil());
fs.writeFileSync(`${V}/assets/accueil.css`, await css('src/accueil.css'));
const base = (await css('src/site.css')).trim();
for (const d of PAGES) {
  fs.mkdirSync(`${V}/concepts/${d.slug}`, { recursive: true });
  fs.writeFileSync(`${V}/concepts/${d.slug}/index.html`, page(d, base));
}
await es.build({ entryPoints: { accueil: 'src/accueil.js', site: 'src/site.js' }, outdir: `${V}/assets`, bundle: true, minify: true, format: 'iife', target: 'es2020', charset: 'utf8' });
console.log('site généré');
