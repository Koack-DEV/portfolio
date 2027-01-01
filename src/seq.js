// Suites d'images : une photo par position. Le défilement, la souris ou le doigt choisit laquelle.
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const racine = document.documentElement.dataset.racine || '';
const dans = (v, a, b) => Math.min(b, Math.max(a, v));
const toutes = new Set();
let dernier = 0;

const boucle = (t) => {
  const dt = Math.min(0.05, (t - dernier) / 1000 || 0.016);
  dernier = t;
  let encore = false;
  for (const s of toutes) encore = s.pas(dt) || encore;
  enRoute = encore;
  if (encore) requestAnimationFrame(boucle);
};
let enRoute = false;
export const reveiller = () => {
  if (enRoute) return;
  enRoute = true;
  dernier = performance.now();
  requestAnimationFrame(boucle);
};

export class Suite {
  constructor(el) {
    const d = el.dataset;
    this.el = el;
    this.toile = el.querySelector('canvas');
    this.c = this.toile.getContext('2d');
    this.n = +d.n;
    this.tour = 'tour' in d;
    this.couvre = 'couvre' in d;
    this.fondu = 'fondu' in d;
    this.im = Array(this.n);
    this.x = this.but = +(d.debut || 0);
    this.v = 0;
    this.vu = -1;
    this.raideur = 1 / (d.reponse || 0.28);
    new ResizeObserver(() => this.taille()).observe(el);
    new IntersectionObserver((e, o) => e.some((x) => x.isIntersecting) && (o.disconnect(), this.charger()), { rootMargin: '120% 0px' }).observe(el);
    toutes.add(this);
  }
  taille() {
    const r = this.el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio);
    const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (!w || (this.toile.width === w && this.toile.height === h)) return;
    this.toile.width = w;
    this.toile.height = h;
    this.vu = -1;
    this.pas(0);
  }
  charger() {
    const petit = innerWidth * Math.min(2, devicePixelRatio) < 1000;
    const nom = (innerWidth < innerHeight && this.el.dataset.haut) || this.el.dataset.seq;
    if (nom === this.el.dataset.haut) this.n = +this.el.dataset.hautN;
    const ordre = [], deja = new Set();
    for (const p of [16, 8, 4, 2, 1]) for (let i = 0; i < this.n; i += p) if (!deja.has(i)) deja.add(i), ordre.push(i);
    const pos = this.tour ? Math.floor((((this.x % 1) + 1) % 1) * this.n) : Math.round(this.x * (this.n - 1));
    ordre.unshift(pos);
    let k = 0;
    const suivante = async () => {
      while (k < ordre.length) {
        const i = ordre[k++];
        if (this.im[i]) continue;
        const m = new Image();
        m.src = `${racine}assets/suites/${nom}/${petit ? 'p' : 'g'}/${String(i).padStart(2, '0')}.webp`;
        try {
          await m.decode();
          this.im[i] = m;
          this.vu = -1;
          reveiller();
          if (!this.pret) (this.pret = true), this.el.classList.add('pret');
        } catch {}
      }
    };
    for (let j = 0; j < 6; j++) suivante();
  }
  proche(i) {
    for (let d = 0; d < this.n; d++) {
      const a = this.tour ? (i - d + this.n) % this.n : i - d, b = this.tour ? (i + d) % this.n : i + d;
      if (this.im[a]) return a;
      if (this.im[b]) return b;
    }
    return -1;
  }
  // x va de 0 à 1 (ou tourne sans fin si « tour »)
  aller(x, v) {
    this.but = this.tour ? x : dans(x, 0, 1);
    if (v !== undefined) this.v = v;
    reveiller();
  }
  poser(x) {
    this.x = this.but = this.tour ? x : dans(x, 0, 1);
    this.v = 0;
    reveiller();
  }
  pas(dt) {
    if (calme) (this.x = this.but), (this.v = 0);
    else {
      // ressort amorti critique : pas de rebond, toujours interruptible
      const w = 2 * Math.PI * this.raideur * 0.5, e = this.x - this.but, k = this.v + w * e, f = Math.exp(-w * dt);
      this.x = this.but + (e + k * dt) * f;
      this.v = (this.v - w * k * dt) * f;
    }
    const fixe = Math.abs(this.x - this.but) < 0.0004 && Math.abs(this.v) < 0.002;
    if (fixe) this.x = this.but;
    const p = this.tour ? (((this.x % 1) + 1) % 1) * this.n : this.x * (this.n - 1), i = Math.floor(p + (this.fondu ? 0 : 0.5)) % this.n, f = this.fondu ? p - i : 0;
    const cle = this.fondu ? Math.round(p * 20) : i;
    if (cle !== this.vu && this.toile.width) {
      const a = this.proche(i);
      if (a >= 0) {
        this.vu = cle;
        this.c.clearRect(0, 0, this.toile.width, this.toile.height);
        this.dessiner(this.im[a], 1);
        if (f > 0.02 && this.im[i + 1] && a === i) this.dessiner(this.im[i + 1], f);
      }
    }
    return !fixe;
  }
  dessiner(m, a) {
    const { width: w, height: h } = this.toile, k = Math[this.couvre ? 'max' : 'min'](w / m.naturalWidth, h / m.naturalHeight), l = m.naturalWidth * k, H = m.naturalHeight * k;
    this.c.globalAlpha = a;
    this.c.drawImage(m, (w - l) * ((innerWidth < innerHeight && this.el.dataset.xh) || 0.5), (h - H) * (this.el.dataset.y ?? 0.5), l, H);
    this.c.globalAlpha = 1;
  }
}

// Tourner un objet à la main : suit le doigt, puis continue sur son élan
export const tourner = (s, sens = 1) => {
  const el = s.el;
  let d = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    d = { x: e.clientX, y: e.clientY, x0: s.x, h: [[e.timeStamp, e.clientX]], pris: e.pointerType === 'mouse' };
    if (d.pris) el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.pris) {
      if (Math.abs(dx) < 8) return;
      d.pris = true;
      el.setPointerCapture(e.pointerId);
    }
    d.h.push([e.timeStamp, e.clientX]);
    if (d.h.length > 6) d.h.shift();
    s.poser(d.x0 + (sens * dx) / (el.clientWidth * 0.9));
    el.classList.add('touche');
  });
  const fin = (e) => {
    if (!d) return;
    const [t, x] = d.h[0], dt = e.timeStamp - t, pris = d.pris;
    d = null;
    if (!pris || calme || dt < 8) return;
    const v = (sens * (e.clientX - x)) / dt / (el.clientWidth * 0.9); // tours par ms
    if (Math.abs(v) < 0.0001) return;
    s.aller(s.x + v * 190, v * 1000);
  };
  el.addEventListener('pointerup', fin);
  el.addEventListener('pointercancel', () => (d = null));
  el.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (k) e.preventDefault(), s.aller(s.but + k / 12);
  });
};
// progression d'une section épinglée, de 0 à 1
export const avance = (sec) => {
  const r = sec.getBoundingClientRect();
  return dans(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
};
export { dans };
