import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const h = { 'User-Agent': 'model-browser/1.0' }, D = process.argv[2], j = (u) => fetch(u, { headers: h, signal: AbortSignal.timeout(20000) }).then((r) => r.json());
let tot = 0;
const prendre = async (u, md5, dest) => {
  if (!new URL(u).hostname.endsWith('polyhaven.org')) throw new Error('hôte inattendu ' + u);
  const b = Buffer.from(await (await fetch(u, { headers: h, signal: AbortSignal.timeout(60000) })).arrayBuffer());
  if (crypto.createHash('md5').update(b).digest('hex') !== md5) throw new Error('md5 ' + u);
  const p = path.resolve(dest);
  if (!p.startsWith(path.resolve(D))) throw new Error('chemin ' + p);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, b);
  tot += b.length;
};
await Promise.all('lightbulb_01 hand_plane_no4 covered_car watering_can_metal_01 potted_plant_02 cross_pein_hammer gate_latch_01 combination_wrench classic_laptop'.split(' ').map(async (id) => {
  const g = (await j('https://api.polyhaven.com/files/' + id)).gltf['2k'].gltf;
  await prendre(g.url, g.md5, `${D}/${id}/${id}.gltf`);
  for (const [n, x] of Object.entries(g.include)) await prendre(x.url, x.md5, `${D}/${id}/${n}`);
}));
const hd = (await j('https://api.polyhaven.com/files/studio_small_09')).hdri['2k'].hdr;
await prendre(hd.url, hd.md5, D + '/studio/studio_small_09_2k.hdr');
console.log('reçu', (tot / 1e6).toFixed(1), 'Mo, empreintes vérifiées');
