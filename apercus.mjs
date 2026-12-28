// Photographie l'accueil de chaque site concept (assets/apercus).
import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';
import concepts from './src/concepts.mjs';
const ETAT = { couvreur: 0.5, serrurier: 0.52, electricien: 0.92, pepiniere: 2, menuisier: 0.9, garage: 322 };
fs.mkdirSync('assets/apercus', { recursive: true });
const b = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'],
});
await Promise.all(
  concepts.map(async (d) => {
    const p = await b.newPage();
    const err = [];
    p.on('pageerror', (e) => err.push(e.message));
    await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await p.setViewport({ width: 1440, height: 900 });
    await p.goto('file:///' + path.resolve(`concepts/${d.slug}/index.html`).replace(/\\/g, '/'));
    await p.addStyleTag({ content: '.fic{display:none}' });
    await p.evaluate((v) => {
      const r = document.querySelector('#rg');
      r.value = v;
      r.dispatchEvent(new Event('input'));
    }, ETAT[d.key]);
    await new Promise((r) => setTimeout(r, 1800));
    await p.screenshot({ path: `assets/apercus/${d.slug}.webp`, type: 'webp', quality: 82 });
    if (err.length) console.log(d.slug, err.join(' ; '));
  }),
);
await b.close();
console.log('aperçus terminés');
