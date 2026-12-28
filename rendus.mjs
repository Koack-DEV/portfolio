// Photographie les scènes 3D pour illustrer les sites concepts (assets/rendus).
import fs from 'fs';
import es from 'esbuild';
import puppeteer from 'puppeteer-core';
// [curseur, élément visé, teintes]
const VUES = {
  couvreur: [
    [0, null, {}],
    [1, null, {}],
    [1, 'velux', { velux: 0 }],
    [1, 'gouttieres', { gouttieres: 1 }],
    [0.5, 'toiture', {}],
    [1, 'facade', { facade: 1 }],
  ],
  serrurier: [
    [0.5, 'goupilles', {}],
    [0, 'cle', {}],
    [0.3, 'cylindre', {}],
    [1, 'pene', {}],
    [1, null, {}],
  ],
  electricien: [
    [0, null, {}],
    [1, null, {}],
    [1, 'eclairage', {}],
    [0.9, 'exterieur', {}],
    [0.75, 'domotique', { domotique: 1 }],
    [1, 'eclairage', { eclairage: 2 }],
  ],
  pepiniere: [
    [0, null, {}],
    [1, null, {}],
    [2, null, {}],
    [3, null, {}],
    [1.6, 'fruitiers', {}],
  ],
  menuisier: [
    [0, null, {}],
    [1, 'dressing', {}],
    [0.5, 'facades', { facades: 1 }],
    [0.6, 'ilot', { ilot: 1 }],
    [0, 'porte', {}],
    [0, 'plan', { plan: 1 }],
  ],
  garage: [
    [325, null, { carrosserie: 0 }],
    [40, null, { carrosserie: 1 }],
    [320, null, { carrosserie: 3, toit: 0 }],
    [325, 'jantes', { carrosserie: 0 }],
  ],
};
const js = (
  await es.build({
    stdin: {
      contents:
        "import {create} from './src/engine.js';import * as S from './src/scenes/index.js';import X from './src/elements.js';window.K={create,S,X}",
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: 'iife',
    minify: true,
    write: false,
  })
).outputFiles[0].text;
const themes = Object.fromEntries((await import('./src/concepts.mjs')).default.map((d) => [d.key, d.v]));
fs.mkdirSync('assets/rendus', { recursive: true });
const b = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'],
});
await Promise.all(
  Object.entries(VUES).map(async ([k, vues]) => {
    const p = await b.newPage();
    await p.setViewport({ width: 1200, height: 900 });
    await p.setContent(
      `<style>body{margin:0}#v{width:1200px;height:900px;background:linear-gradient(color-mix(in oklab,#0a1019 calc(var(--night,0)*100%),${themes[k].g1}),color-mix(in oklab,#1a2230 calc(var(--night,0)*100%),${themes[k].g2}))}canvas{display:block}</style><div id="v"></div>`,
    );
    await p.addScriptTag({ content: js });
    await p.evaluate((k) => {
      window.api = K.create(document.querySelector('#v'), K.S[k], { onPick() {}, reduced: true, side: 0 });
    }, k);
    for (const [i, [v, go, t]] of vues.entries()) {
      await p.evaluate(
        async (k, v, go, t) => {
          const E = K.X[k].els;
          for (const e in E)
            if (E[e][2]) {
              const c = E[e][2][t[e] || 0];
              api.tint(e, c[1], c[2]);
            }
          api.set(v);
          api.go(go);
          for (let n = 0; n < 4; n++) await new Promise(requestAnimationFrame);
        },
        k,
        v,
        go,
        t,
      );
      await p.screenshot({ path: `assets/rendus/${k}-${i}.webp`, type: 'webp', quality: 82 });
    }
    await p.close();
  }),
);
await b.close();
console.log('rendus terminés');
