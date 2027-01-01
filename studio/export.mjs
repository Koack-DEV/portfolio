// export.mjs photos | <suite>… : PNG de Blender vers webp légers
import sharp from 'sharp';
import fs from 'fs';
const F = 'studio/final', V = 'assets';
sharp.concurrency(2);
const lis = (x) => x * x * (3 - 2 * x), pr = (v) => Math.min(1, Math.max(0, v));
// adoucit les ombres et les efface vers les bords, pour que l'image se fonde dans la page
const ombre = async (f, bord, force, fin) => {
  const { data: d, info: { width: w, height: h } } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const B = Math.round(Math.min(w, h) * bord);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    let a = d[i + 3];
    if (!a) continue;
    const e = Math.min(x, y, w - 1 - x, h - 1 - y), noir = d[i] + d[i + 1] + d[i + 2] < 40 && a < 246;
    if (noir) a = Math.max(0, (a - fin) * (255 / (255 - fin))) * force;
    if (e < B && noir) a *= lis(pr(e / B));
    d[i + 3] = a;
  }
  return sharp(d, { raw: { width: w, height: h, channels: 4 } });
};
// éteint les bords des images sombres
const nuit = async (f) => {
  const { data: d, info: { width: w, height: h, channels: c } } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0, i = 0; y < h; y++) {
    const ky = lis(pr((h - 1 - y) / (h * 0.2))), lx = w * (0.04 + 0.24 * lis(pr((y / h - 0.6) / 0.2)));
    for (let x = 0; x < w; x++, i += c) {
      const k = ky * lis(pr(Math.min(x, w - 1 - x) / lx));
      if (k < 1) for (let j = 0; j < c; j++) d[i + j] *= k;
    }
  }
  return sharp(d, { raw: { width: w, height: h, channels: c } });
};
const q = { quality: 82, alphaQuality: 88, effort: 5 };
const tous = async (L, f) => { const p = [...L]; await Promise.all(Array.from({ length: 5 }, async () => { while (p.length) await f(p.shift()); })); };
for (const quoi of process.argv.slice(2)) {
  const t = Date.now();
  if (quoi === 'photos') {
    fs.mkdirSync(V + '/photos', { recursive: true });
    await tous(fs.readdirSync(F + '/img'), async (n) => {
      const s = `${F}/img/${n}`, o = `${V}/photos/${n.replace('.png', '.webp')}`;
      if (n.startsWith('p-')) { const m = await sharp(s).metadata(); await (await ombre(s, 0.2, 0.62, 16)).resize(Math.round(m.width * (n.includes('ampoule') || n.includes('loquet') ? 1 : 0.7))).webp(q).toFile(o); }
      else if (/^(jar|rab)\./.test(n)) await (await ombre(s, 0.2, 0.8, 10)).webp(q).toFile(o);
      else if (/^(jarm|rabm)\./.test(n)) await sharp(s).flatten({ background: '#ffffff' }).webp(q).toFile(o);
      else if (n === 'auto.png') await (await nuit(s)).webp({ quality: 90, effort: 6 }).toFile(o);
      else await sharp(s).webp({ quality: 90, effort: 6 }).toFile(o);
    });
  } else {
    const a = /portable|rabot/.test(quoi);
    for (const k of ['g', 'p']) fs.mkdirSync(`${V}/suites/${quoi}/${k}`, { recursive: true });
    await tous(fs.readdirSync(`${F}/${quoi}`), async (n) => {
      const s = a ? await ombre(`${F}/${quoi}/${n}`, 0.16, 0.8, 10) : /^voiture/.test(quoi) ? await nuit(`${F}/${quoi}/${n}`) : sharp(`${F}/${quoi}/${n}`), b = await s.png({ compressionLevel: 0 }).toBuffer(), w = (await sharp(b).metadata()).width, o = n.replace('.png', '.webp');
      await sharp(b).webp({ ...q, quality: 72, alphaQuality: 80 }).toFile(`${V}/suites/${quoi}/g/${o}`);
      await sharp(b).resize(Math.round(w / 2)).webp({ ...q, quality: 70, alphaQuality: 80 }).toFile(`${V}/suites/${quoi}/p/${o}`);
    });
  }
  console.log(quoi, ((Date.now() - t) / 1000).toFixed(1), 's');
}
