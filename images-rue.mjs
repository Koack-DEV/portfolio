// images de secours (sans 3D) et image de partage
import p from 'puppeteer-core';
import path from 'path';
(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  const g = await b.newPage();
  await g.setViewport({ width: 1600, height: 1000 });
  await g.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await g.goto('file:///' + path.resolve('index.html').replace(/\\/g, '/'));
  await g.waitForFunction('document.documentElement.classList.contains("pret")');
  await g.addStyleTag({ content: 'header,main .plaque,#rue,#aide,#mouvement{visibility:hidden!important}' });
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  await att(3200);
  for (const [i, k, n] of [[1, 0.5, 'couvreur'], [2, 0.75, 'serrurier'], [3, 0.4, 'pepiniere'], [4, 0.6, 'menuisier'], [5, 0.65, 'garage'], [6, 0.85, 'electricien'], [7, 0.6, 'thomas'], [8, 1, 'seize']]) {
    await g.evaluate((i, k) => { const s = document.querySelectorAll('main > section')[i]; scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * k, behavior: 'instant' }); }, i, k);
    await att(1300);
    await g.screenshot({ path: `assets/rue/${n}.webp`, type: 'webp', quality: 78 });
  }
  await g.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await g.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await att(1500);
  await g.screenshot({ path: 'assets/rue/partage.jpg', type: 'jpeg', quality: 86 });
  await g.setViewport({ width: 1600, height: 1000 });
  await g.evaluate(() => (__rue.E.lettres = Array(40).fill(0)));
  await g.evaluate(() => { const s = __rue.scene; s.children.filter((o) => o.isGroup && o.children[0]?.isGroup && o.children[0].children[0]?.isMesh && o.userData.W).forEach((o) => (o.traverse((m) => (m.isMesh && (m.layers.mask = 0))))); });
  await att(1200);
  await g.screenshot({ path: 'assets/rue/intro.webp', type: 'webp', quality: 78 });
  await b.close();
})();
