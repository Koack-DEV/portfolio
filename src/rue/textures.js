let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const canvas = (w, h, d) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  d(c.getContext('2d'), w, h);
  return c;
};
function grain(g, x, y, w, h, s) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = `hsl(34 24% ${s}%)`;
  g.fillRect(x, y, w, h);
  for (let i = 0; i < h * 0.7; i++) {
    const yy = y + rnd() * h,
      a = rnd() * 5,
      f = 0.004 + rnd() * 0.008,
      p = rnd() * 9;
    g.strokeStyle = `hsla(26,38%,${rnd() < 0.75 ? 34 : 92}%,${0.05 + rnd() * 0.13})`;
    g.lineWidth = 0.5 + rnd() * 1.6;
    g.beginPath();
    for (let xx = x; xx <= x + w; xx += 16) g.lineTo(xx, yy + Math.sin(xx * f + p) * a);
    g.stroke();
  }
  g.restore();
}
const C = {
  wood: () => canvas(1024, 256, (g, w, h) => grain(g, 0, 0, w, h, 84)),
  plank: () =>
    canvas(1024, 1024, (g, w, h) => {
      const n = 8,
        ph = h / n;
      for (let r = 0; r < n; r++) {
        for (let x = (r % 3) * -230 - 60; x < w; x += 512) {
          grain(g, x, r * ph, 512, ph, 76 + rnd() * 13);
          g.fillStyle = 'rgba(50,28,12,.5)';
          g.fillRect(x, r * ph, 2, ph);
        }
        g.fillRect(0, r * ph, w, 2);
      }
    }),
  tile: () =>
    canvas(1024, 1024, (g, w, h) => {
      const n = 16,
        s = h / n;
      for (let r = 0; r < n; r++)
        for (let c = -1; c < n; c++) {
          const x = c * s + ((r % 2) * s) / 2,
            l = 62 + rnd() * 24;
          g.fillStyle = `hsl(${14 + rnd() * 10} 16% ${l}%)`;
          g.fillRect(x, r * s, s, s);
          const q = g.createLinearGradient(0, r * s, 0, r * s + s);
          q.addColorStop(0, 'rgba(0,0,0,.42)');
          q.addColorStop(0.25, 'rgba(0,0,0,0)');
          q.addColorStop(1, 'rgba(255,255,255,.12)');
          g.fillStyle = q;
          g.fillRect(x, r * s, s, s);
          g.fillStyle = 'rgba(20,10,5,.45)';
          g.fillRect(x, r * s, 2, s);
        }
    }),
  noise: () =>
    canvas(512, 512, (g, w, h) => {
      const d = g.createImageData(w, h);
      for (let i = 0; i < d.data.length; i += 4) {
        d.data[i] = d.data[i + 1] = d.data[i + 2] = 205 + rnd() * 50;
        d.data[i + 3] = 255;
      }
      g.putImageData(d, 0, 0);
    }),
  brick: () =>
    canvas(1024, 1024, (g, w, h) => {
      g.fillStyle = '#d9d4cb';
      g.fillRect(0, 0, w, h);
      const n = 12,
        bh = h / n,
        bw = w / 5;
      for (let r = 0; r < n; r++)
        for (let c = -1; c < 5; c++) {
          g.fillStyle = `hsl(${28 + rnd() * 8} 10% ${70 + rnd() * 14}%)`;
          g.fillRect(c * bw + ((r % 2) * bw) / 2 + 5, r * bh + 5, bw - 10, bh - 10);
        }
    }),
  marble: () =>
    canvas(1024, 1024, (g, w, h) => {
      g.fillStyle = '#f6f5f3';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) {
        let x = rnd() * w,
          y = rnd() * h,
          a = 0.6 + rnd() * 0.5;
        g.strokeStyle = `rgba(90,94,102,${0.08 + rnd() * 0.3})`;
        g.lineWidth = 0.6 + rnd() * rnd() * 7;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 26; k++) {
          a += (rnd() - 0.5) * 0.6;
          x += Math.cos(a) * 22;
          y += Math.sin(a) * 22;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    }),
  square: () =>
    canvas(512, 512, (g, w, h) => {
      g.fillStyle = '#8f8a80';
      g.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++) {
          g.fillStyle = `hsl(40 8% ${92 + rnd() * 7}%)`;
          g.fillRect(c * 128 + 3, r * 128 + 3, 122, 122);
        }
    }),
};
const cc = {};
export const cv = (k) => cc[k] || (cc[k] = C[k]());
