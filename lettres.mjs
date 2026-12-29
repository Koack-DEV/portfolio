// Contours des lettres du titre, tirés de la police, pour en faire des volumes : node lettres.mjs
import fs from 'fs';
import * as fk from 'fontkit';
const TITRE = 'Pignon sur rue, même en ligne.';
const f = fk.openSync('assets/mona-sans.woff2').getVariation({ wght: 800, wdth: 112 });
const r = (n) => Math.round((n / f.unitsPerEm) * 1e4) / 1e4, K = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }, g = {};
for (const c of new Set(TITRE.replace(/ /g, ''))) {
  const { advanceWidth, path } = f.layout(c).glyphs[0];
  g[c] = { a: r(advanceWidth), c: path.commands.map(({ command, args }) => [K[command], ...args.map(r)]) };
}
fs.writeFileSync('src/rue/lettres.json', JSON.stringify({ g }));
