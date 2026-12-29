// Le monde : ciel, lumière du jour qui avance, caméra, rendu.
import { T, temps, atelier, M } from './kit.js';
import { construire, pt, poser, PLACES, nuit } from './rue.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { N8AOPass } from 'n8ao';
import LET from './lettres.json';

const c01 = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, x) => ((x = c01((x - a) / (b - a))), x * x * (3 - 2 * x));
const mix = (a, b, k) => a + (b - a) * k;

// heure, zénith, horizon, lueur, soleil, force, azimut, hauteur, ambiance, brume, nuages
const JOUR = [
  [7.6, '#2f86e0', '#9fd2f8', '#d9ecf7', '#ffe0b8', 3.3, -56, 30, 0.6, '#b4d8f2', '#ffffff'],
  [10, '#2b81de', '#a8d6f6', '#e9f3f5', '#ffeed2', 3.6, -42, 42, 0.62, '#bcdcf1', '#ffffff'],
  [13, '#247cdc', '#a5d6f8', '#e4f1f8', '#fff6e6', 3.7, -18, 54, 0.64, '#b9dbf2', '#ffffff'],
  [16, '#3580d2', '#bcdbec', '#ffeccb', '#ffe9c8', 3.6, 30, 40, 0.6, '#c6dae4', '#fffaf0'],
  [18.2, '#5f86dc', '#ffc6a2', '#ffa556', '#ffc27e', 3.5, 52, 21, 0.5, '#e9c2ab', '#fff1e0'],
  [19.6, '#3f4fa3', '#ffa070', '#ff7a45', '#ff9058', 2.1, 62, 10, 0.36, '#b98291', '#ffc9b2'],
  [20.5, '#262f68', '#a7627f', '#e0604f', '#8ea2e8', 0.35, -40, 40, 0.25, '#604f79', '#8a6a92'],
  [21.6, '#0f1738', '#33406f', '#4a3f6d', '#8fa8f2', 0.75, -40, 46, 0.2, '#26305a', '#4a5486'],
  [27, '#0c1330', '#2b3868', '#3d3d6a', '#8fa8f2', 0.75, -36, 46, 0.2, '#222c54', '#465082'],
  [29.4, '#2f4a93', '#e79a94', '#ff9a6e', '#ffb089', 0.5, -64, 12, 0.3, '#86738f', '#d9b0ae'],
  [30.6, '#4f90e8', '#ffcfc2', '#ffbf9a', '#ffd3a4', 2.9, -60, 21, 0.52, '#dfd8d2', '#fff6ec'],
  [32, '#2f86e0', '#a9d5f5', '#fff0d9', '#ffe0b8', 3.3, -56, 30, 0.6, '#bfdcf0', '#ffffff'],
].map((r) => r.map((x) => (typeof x === 'string' ? new T.Color(x) : x)));

const deg = Math.PI / 180, BLANC = new T.Color('#fff4e6');
// [place, cible locale, direction, cadre (l, h), pour le téléphone : cadre (l, h) et cible]
export const VUES = {
  couvreur: [{ c: [0, 3.6, 0], d: [-0.5, 0.34, 1], b: [13, 10.5] }, { c: [0.2, 3.7, 0], d: [0.3, 0.4, 1], b: [12.4, 10] }],
  serrurier: [{ c: [-0.2, 3.9, 0.6], d: [-0.4, 0.2, 1], b: [12.4, 10.6] }, { c: [1.3, 2.7, 1.2], d: [0.12, 0.14, 1], b: [7.6, 6.2] }],
  pepiniere: [{ c: [0, 2.6, 0], d: [-0.36, 0.34, 1], b: [14.6, 9.4] }, { c: [-0.3, 2.5, 0], d: [0.28, 0.3, 1], b: [13.6, 9] }],
  menuisier: [{ c: [0, 3, 0], d: [-0.42, 0.22, 1], b: [13, 9.6] }, { c: [-0.4, 2, -0.6], d: [0.12, 0.17, 1], b: [9.4, 6.4] }],
  garage: [{ c: [0, 2.3, -1], d: [-0.4, 0.26, 1], b: [13.4, 8.8] }, { c: [0, 1.7, 0], d: [0.3, 0.22, 1], b: [10.4, 6.6] }],
  electricien: [{ c: [0, 2.9, 0], d: [-0.42, 0.25, 1], b: [15, 9.8] }, { c: [-0.4, 2.8, 0], d: [0.24, 0.18, 1], b: [13, 8.8] }],
  thomas: [{ c: [0, 4.6, 0], d: [-0.42, 0.14, 1], b: [11, 12.6], t: { b: [10, 11], y: 0.22, h: 0.42 } }, { c: [-0.1, 4, 1], d: [0.12, 0.05, 1], b: [8.6, 9.4], t: { c: [0, 4, 1], b: [8, 8], y: 0.14 } }],
  seize: [{ c: [0, 4.4, 0], d: [-0.36, 0.28, 1], b: [13.4, 13], t: { b: [11, 11], y: 0.24, h: 0.38 } }, { c: [0, 4.5, 0], d: [0.2, 0.16, 1], b: [12.6, 13], t: { c: [0, 3.9, 0], b: [8.6, 8.6], y: 0.245, h: 0.36 } }],
};

export async function creer(toile, { qualite } = {}) {
  const tel = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  let Q = qualite ?? (tel ? 1 : 2), faible = false; // 2 : tout ; 1 : sans occlusion ; 0 : léger
  const R = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' });
  // les puces graphiques modestes démarrent un cran plus bas, la suite s'ajuste en direct
  try {
    const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info');
    faible = /intel|uhd|iris|swiftshader|basic render|mali-[gt][1-6]\d?\b|adreno \(tm\) [1-5]|vega [3-8]\b/i.test(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '');
    if (qualite === undefined && faible) Q = Math.min(Q, 1);
  } catch {}
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFShadowMap;
  R.toneMapping = T.NeutralToneMapping;
  R.toneMappingExposure = 1;
  R.localClippingEnabled = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(27, 1, 1, 600);
  scene.fog = new T.Fog('#cfe0ea', 60, 230);

  // ---- ciel ----
  const cu = { zen: { value: new T.Color() }, hor: { value: new T.Color() }, lue: { value: new T.Color() }, nuit: { value: 0 }, uT: temps, k: { value: 1 }, lune: { value: new T.Vector3(-0.2, 0.14, -0.97).normalize() } };
  const cielM = new T.ShaderMaterial({
    uniforms: cu, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 zen,hor,lue;uniform float nuit,uT,k;uniform vec3 lune;
    float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    void main(){vec3 n=normalize(d);float y=n.y;
      vec3 c=mix(hor,zen,pow(clamp(y*2.5+.015,0.,1.),.66));
      float g=max(0.,dot(normalize(n.xz),normalize(vec2(.86,-.5))));
      c=mix(c,lue,pow(g,3.)*exp(-abs(y)*5.5)*.75);
      c=mix(c,mix(hor,zen,.45),clamp(-y*1.8,0.,1.));
      if(nuit>.01){
        vec3 q=n*120.;vec3 i=floor(q);float s=h1(i);
        float r=length(fract(q)-.5);
        c+=vec3(.9,.94,1.)*step(.982,s)*smoothstep(.34,.0,r)*(.35+.65*fract(s*77.))*(.65+.35*sin(uT*1.6+s*900.))*nuit*1.5*smoothstep(-.02,.22,y);
        vec3 m=lune;float a=dot(n,m);
        float dm=smoothstep(.99968,.99977,a);
        c+=vec3(.95,.97,1.)*dm*nuit*.92+vec3(.38,.46,.8)*pow(max(a,0.),420.)*nuit*.28+vec3(.2,.26,.5)*pow(max(a,0.),24.)*nuit*.22;
      }
      gl_FragColor=vec4(c*k,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(300, 48, 32), cielM);
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  scene.add(dome);
  // reflets et lumière d'ambiance : le même ciel, avec un sol
  const amb = new T.Scene(), am = cielM.clone();
  am.uniforms = { ...cu, nuit: { value: 0 } };
  amb.add(new T.Mesh(new T.SphereGeometry(50, 32, 24), am));
  const solA = new T.Mesh(new T.CircleGeometry(48, 24), new T.MeshBasicMaterial({ color: '#8a8472' }));
  solA.rotation.x = -Math.PI / 2;
  solA.position.y = -3;
  amb.add(solA);
  const pm = new T.PMREMGenerator(R);
  let envT = null, envH = -99, envQ = 0;

  // ---- lumières ----
  const sun = new T.DirectionalLight('#fff', 3), hemi = new T.HemisphereLight('#cfe4ff', '#a58c6a', 0.5);
  scene.add(sun, sun.target, hemi);
  sun.castShadow = true;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.2;
  const NL = tel ? 4 : 7, pool = [];
  for (let i = 0; i < NL; i++) {
    const l = new T.PointLight('#fff', 0, 6, 1.6);
    scene.add(l);
    pool.push(l);
  }

  // ---- la rue ----
  const monde = new T.Group();
  scene.add(monde);
  const { At, cle, ciel } = await construire(monde, { leger: tel });

  // ---- le titre, en volume ----
  const lettres = new T.Group();
  scene.add(lettres);
  const lm = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55, envMapIntensity: 1.25, fog: false, emissive: '#dfeaff', emissiveIntensity: 0.22 });
  const lb = new T.MeshStandardMaterial({ color: '#17409c', roughness: 0.6, fog: false, emissive: '#17409c', emissiveIntensity: 0.12 });
  const formes = {};
  const forme = (c) => {
    if (formes[c]) return formes[c];
    const p = new T.ShapePath();
    LET.g[c].c.forEach(([k, ...a]) => {
      if (k === 'M') p.moveTo(...a);
      else if (k === 'L') p.lineTo(...a);
      else if (k === 'Q') p.quadraticCurveTo(...a);
      else if (k === 'C') p.bezierCurveTo(...a);
    });
    return (formes[c] = new T.ExtrudeGeometry(p.toShapes(), { depth: 0.2, bevelEnabled: false, curveSegments: 7 }));
  };
  const titre = (lignes) => {
    lettres.clear();
    let W = 0;
    const L = lignes.map((t) => {
      let x = 0;
      const g = new T.Group();
      for (const c of t) {
        if (c === ' ') {
          x += 0.25;
          continue;
        }
        const m = new T.Mesh(forme(c), [lm, lb]);
        m.position.x = x;
        m.castShadow = m.receiveShadow = false;
        x += LET.g[c].a - 0.022;
        g.add(m);
      }
      W = Math.max(W, x);
      g.userData.l = x;
      return g;
    });
    L.forEach((g, i) => {
      g.position.set(-W / 2, -i * 0.98, 0);
      lettres.add(g);
    });
    lettres.userData = { W, H: 0.72 + (lignes.length - 1) * 0.98 + 0.12 };
  };

  // ---- rendu ----
  let comp, ao, bloom, flou;
  const TILT = {
    uniforms: { tDiffuse: { value: null }, r: { value: new T.Vector2() }, f: { value: 0.5 }, l: { value: 0.24 }, s: { value: 1 }, v: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 r;uniform float f,l,s,v;
    void main(){float k=smoothstep(l,l+.42,abs(u.y-f))*s;vec4 c=vec4(0.);float w=0.;
      if(k<.02){c=texture2D(tDiffuse,u);w=1.;}
      else for(int i=0;i<22;i++){float a=float(i)*2.39996,q=sqrt(float(i)/22.);vec4 t=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*q*k*r);float b=1.+min(4.,max(t.r,max(t.g,t.b)))*.35;c+=t*b;w+=b;}
      c/=w;gl_FragColor=vec4(c.rgb,1.);}`,
  };
  let LW = 0, LH = 0, dpr = 1;
  const monte = () => {
    comp?.dispose?.();
    comp = null;
    if (Q < 1) return;
    const rt = new T.WebGLRenderTarget(LW * dpr, LH * dpr, { type: T.HalfFloatType, samples: Q > 1 ? 0 : 4 });
    comp = new EffectComposer(R, rt);
    comp.setPixelRatio(dpr);
    comp.setSize(LW, LH);
    if (Q > 1) {
      ao = new N8AOPass(scene, cam, LW * dpr, LH * dpr);
      ao.setSize(LW * dpr, LH * dpr);
      Object.assign(ao.configuration, { aoRadius: 1.5, distanceFalloff: 1, intensity: 2.6, gammaCorrection: false, halfRes: true, depthAwareUpsampling: true });
      ao.configuration.color = new T.Color('#1b1626');
      ao.configuration.transparencyAware = false;
      ao.configuration.autoDetectTransparency = false;
      ao.setQualityMode('Medium');
      if (ao.beautyRenderTarget) ao.beautyRenderTarget.samples = 4;
      comp.addPass(ao);
    } else comp.addPass(new RenderPass(scene, cam));
    bloom = new UnrealBloomPass(new T.Vector2(LW / 2, LH / 2), 0.3, 0.55, 1);
    comp.addPass(bloom);
    flou = new ShaderPass(TILT);
    comp.addPass(flou);
    comp.addPass(new OutputPass());
  };

  // ---- caméra : une clé au début et à la fin de chaque arrêt ----
  let cles = [];
  const sph = new T.Spherical();
  const ORDRE = Object.keys(VUES);
  const v3 = () => new T.Vector3();
  let decal = { x: 0, y: 0 };
  const cadre = () => {
    const asp = LW / LH, etroit = asp < 0.95, tn = Math.tan((cam.fov * deg) / 2);
    // part de l'écran laissée à la scène
    const libre = etroit ? { w: 0.96, h: 0.52 } : { w: 0.6, h: 0.86 };
    decal = etroit ? { x: 0, y: 0.17 } : { x: Math.min(0.17, 0.09 + asp * 0.045), y: -0.02 };
    cles = [];
    const intro = etroit ? { p: pt(-29, -50, 17), c: pt(22, 4, 11.5) } : { p: pt(-26, -40, 13.5), c: pt(24, 4, 8.6) };
    cles.push(intro);
    for (const k of ORDRE) {
      const g = At[k].group;
      for (const v of VUES[k]) {
        const o = etroit && v.t ? { ...v, ...v.t } : v, c = v3().set(...o.c).applyMatrix4(g.matrixWorld), d = v3().set(...o.d).normalize().transformDirection(g.matrixWorld);
        const D = Math.max(o.b[1] / 2 / tn / (o.h || libre.h), o.b[0] / 2 / (tn * asp) / libre.w);
        cles.push({ c, p: c.clone().addScaledVector(d, D), y: o.y ?? decal.y });
      }
    }
    cles.forEach((k) => {
      sph.setFromVector3(v3().subVectors(k.p, k.c));
      k.s = { x: sph.theta, y: sph.phi, z: Math.log(sph.radius) };
      k.y ??= decal.y;
    });
    // titre : posé dans le ciel, derrière les toits, face à la première vue
    titre(etroit ? ['Pignon', 'sur rue,', 'même', 'en ligne.'] : ['Pignon sur rue,', 'même en ligne.']);
    const dir = intro.c.clone().sub(intro.p).normalize(), Dt = 128, dr = v3().crossVectors(dir, new T.Vector3(0, 1, 0)).normalize(), up = v3().crossVectors(dr, dir);
    const hv = 2 * tn * Dt, wv = hv * asp, U = lettres.userData;
    const s = Math.min((wv * (etroit ? 0.86 : 0.8)) / U.W, (hv * (etroit ? 0.36 : 0.275)) / U.H);
    lettres.position.copy(intro.p).addScaledVector(dir, Dt).addScaledVector(up, hv * (0.5 - (etroit ? 0.1 : 0.115)) - 0.72 * s);
    if (!etroit) lettres.position.addScaledVector(dr, 0);
    lettres.lookAt(lettres.position.clone().sub(dir));
    lettres.scale.setScalar(s);
    lettres.userData.base = lettres.position.clone();
  };
  const herm = (a, b, c, d, k, o) => {
    const k2 = k * k, k3 = k2 * k;
    for (const i of ['x', 'y', 'z']) {
      const m0 = (c[i] - a[i]) / 2, m1 = (d[i] - b[i]) / 2;
      o[i] = (2 * k3 - 3 * k2 + 1) * b[i] + (k3 - 2 * k2 + k) * m0 + (-2 * k3 + 3 * k2) * c[i] + (k3 - k2) * m1;
    }
    return o;
  };

  // ---- état ----
  const E = { arr: 1, u: 0, h: 7.6, v: { couvreur: 0, serrurier: 0, pepiniere: 0, menuisier: 0, garage: 0, electricien: 0, thomas: 0, seize: 0 }, orbx: 0, orby: 0, px: 0, py: 0, zoom: 1 };
  const P = v3(), C = v3(), sd = v3(), t1 = v3(), t2 = v3(), m4 = new T.Matrix4();
  const ray = new T.Raycaster(), BOITE = new T.Box3(new T.Vector3(-4.6, 0, -3.5), new T.Vector3(4.6, 7.5, 3.8));
  let tSec = 0;
  const lumiere = () => {
    const h = E.h;
    let i = 0;
    while (i < JOUR.length - 2 && JOUR[i + 1][0] < h) i++;
    const a = JOUR[i], b = JOUR[i + 1], k = c01((h - a[0]) / (b[0] - a[0]));
    cu.zen.value.lerpColors(a[1], b[1], k);
    cu.hor.value.lerpColors(a[2], b[2], k);
    cu.lue.value.lerpColors(a[3], b[3], k);
    sun.color.lerpColors(a[4], b[4], k);
    let f = mix(a[5], b[5], k), az = mix(a[6], b[6], k), el = mix(a[7], b[7], k);
    // le soleil laisse la place à la lune (et inversement) quand il n'éclaire plus
    for (const [de, a2, m] of [[19.6, 20.5, 0.6], [27, 29.4, 0.6]]) if (h > de && h < a2) {
      const q = (h - de) / (a2 - de), A = q < m ? JOUR.find((r) => r[0] === de) : JOUR.find((r) => r[0] === a2);
      f = q < m ? mix(A[5], 0, q / m) : mix(0, A[5], (q - m) / (1 - m));
      az = A[6];
      el = A[7];
      sun.color.copy(A[4]);
    }
    sun.intensity = f;
    sd.set(Math.sin(az * deg) * Math.cos(el * deg), Math.sin(el * deg), Math.cos(az * deg) * Math.cos(el * deg));
    scene.environmentIntensity = mix(a[8], b[8], k);
    scene.fog.color.lerpColors(a[9], b[9], k);
    ciel.matiere.color.lerpColors(a[10], b[10], k);
    ciel.matiere.emissive.copy(ciel.matiere.color);
    const n = ss(19.4, 21.4, h) * (1 - ss(28, 30, h)), soir = ss(18.6, 20.1, h) * (1 - ss(29.2, 30.4, h));
    cu.nuit.value = n;
    ciel.matiere.emissiveIntensity = mix(0.14, 0.03, n);
    ciel.fumee.opacity = mix(0.42, 0.14, n);
    ciel.fumee.color.copy(ciel.matiere.color);
    hemi.color.copy(cu.hor.value).lerp(BLANC, 0.45 * (1 - n));
    hemi.groundColor.set('#a58c6a').multiplyScalar(mix(1, 0.25, n));
    hemi.intensity = mix(1.15, 0.8, soir);
    nuit.fenetres.forEach(([m, [on, off]]) => (m.emissiveIntensity = 2.1 * ss(on - 0.25, on + 0.25, h) * (1 - ss(off - 0.2, off + 0.2, h))));
    nuit.enseignes.forEach(([m, e]) => (m.emissiveIntensity = e * soir));
    nuit.lampes.emissiveIntensity = 5.5 * soir;
    nuit.halos.opacity = 0.62 * soir;
    nuit.thomas.forEach(([m, i, z = 0]) => (m.emissiveIntensity = mix(z, i, soir)));
    E.soir = soir;
    E.nuit = n;
    // ciel réfléchi : recalculé par petits pas
    const now = performance.now();
    if (!envT || (Math.abs(h - envH) > (tel ? 0.55 : 0.28) && now - envQ > 90)) {
      const o = envT;
      cu.k.value = 1;
      solA.material.color.set('#8f8a78').multiplyScalar(mix(0.95, 0.06, n) * mix(1, 0.6, soir));
      envT = pm.fromScene(amb, 0.02, 0.1, 100, { size: 128 });
      scene.environment = envT.texture;
      o?.dispose();
      envH = h;
      envQ = now;
    }
  };
  const lampes = (foc) => {
    const L = [];
    for (const k of ['garage', 'electricien', 'thomas']) {
      const g = At[k];
      const w = 1 - ss(9, 15, Math.abs(g.group.position.x - foc.x));
      if (w > 0) g.lights.forEach((l) => L.push([l.intensity * w * (k === 'thomas' ? E.soir : 1), l, g.group]));
    }
    L.sort((a, b) => b[0] - a[0]);
    pool.forEach((p, i) => {
      const s = L[i];
      p.intensity = s ? s[0] : 0;
      if (!s) return;
      p.position.copy(s[1].position).applyMatrix4(s[2].matrixWorld);
      p.color.copy(s[1].color);
      p.distance = s[1].distance;
    });
  };
  const image = (dt) => {
    tSec += E.fixe ? 0 : dt;
    temps.value = tSec;
    const n = cles.length - 1, u = Math.min(n - 1e-6, Math.max(0, E.u)), i = Math.floor(u), k = u - i;
    const K = (j) => cles[Math.min(n, Math.max(0, j))];
    herm(K(i - 1).s, K(i).s, K(i + 1).s, K(i + 2).s, k, P);
    herm(K(i - 1).c, K(i).c, K(i + 1).c, K(i + 2).c, k, C);
    sph.set(Math.exp(P.z), P.y, P.x);
    sph.theta += E.orbx + E.px;
    sph.phi = Math.min(1.5, Math.max(0.25, sph.phi + E.orby + E.py));
    sph.radius *= E.zoom;
    if (E.arr < 1) {
      const q = 1 - E.arr;
      sph.radius *= 1 + q * 0.55;
      sph.phi -= q * 0.42;
      sph.theta -= q * 0.5;
    }
    cam.position.setFromSpherical(sph).add(C);
    cam.lookAt(C);
    const w = ss(0, 1, u); // le décalage pour le texte n'existe pas sur la première vue
    cam.setViewOffset(LW, LH, -decal.x * LW * w, mix(K(i).y, K(i + 1).y, k) * LH * w, LW, LH);
    dome.position.copy(cam.position);
    lettres.visible = u < 0.95 && (!E.lettres || E.lettres.some((x) => x > 0));
    if (E.lettres) {
      let j = 0;
      lettres.children.forEach((g) => g.children.forEach((m) => {
        const x = E.lettres[j++] ?? 1;
        m.position.y = (x - 1) * 1.5;
        m.scale.setScalar(Math.max(0.001, Math.min(1, x * 1.6)));
        m.visible = x > 0.01;
      }));
    }
    lettres.position.copy(lettres.userData.base).addScaledVector(cam.up, u * u * 42);
    lumiere();
    // ombres : une fenêtre qui suit le regard, calée sur la grille pour ne pas scintiller
    const loin = mix(46, 19, ss(0, 0.9, u)), sc = sun.shadow.camera;
    if (sc.right !== loin) {
      sc.left = sc.bottom = -loin;
      sc.right = sc.top = loin;
      sc.near = 1;
      sc.far = 190;
      sc.updateProjectionMatrix();
    }
    t1.copy(C);
    if (u < 1) t1.lerpVectors(pt(26, 4), C, ss(0.2, 1, u));
    t1.y = 0;
    const pas = (loin * 2) / sun.shadow.mapSize.x;
    m4.lookAt(sd, t2.set(0, 0, 0), new T.Vector3(0, 1, 0));
    const inv = m4.clone().invert();
    t1.applyMatrix4(inv);
    t1.x = Math.round(t1.x / pas) * pas;
    t1.y = Math.round(t1.y / pas) * pas;
    t1.applyMatrix4(m4);
    sun.target.position.copy(t1);
    sun.position.copy(t1).addScaledVector(sd, 95);
    sun.target.updateMatrixWorld();
    lampes(C);
    for (const q in At) {
      const a = At[q];
      if (q === 'rue') continue;
      a.group.visible = u < 1.6 || Math.abs(a.group.position.x - C.x) < 52;
      if (a.group.visible) {
        if (E.v[q] !== undefined) a.set(E.v[q]);
        a.anime(dt, tSec);
      }
    }
    if (At.thomas.queue) At.thomas.queue.rotation.z = Math.sin(tSec * 1.3) * 0.22;
    ciel.pas(tSec, 1 - ss(18.5, 20, E.h) * (1 - ss(30, 31, E.h)));
    if (comp) {
      if (bloom) {
        bloom.strength = mix(0.1, 0.3, E.soir);
        bloom.threshold = mix(1.5, 1.05, E.soir);
      }
      flou.uniforms.s.value = 1;
      flou.uniforms.l.value = mix(0.34, 0.27, w);
      flou.uniforms.r.value.set(0.011 / cam.aspect, 0.011);
      comp.render(dt);
    } else R.render(scene, cam);
  };
  const taille = (w, h, d) => {
    LW = w;
    LH = h;
    dpr = d;
    R.setPixelRatio(d);
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const m = Q > 1 ? 3072 : Q ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== m) {
      sun.shadow.mapSize.set(m, m);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    scene.updateMatrixWorld(true);
    cadre();
    monte();
  };
  return {
    E, R, scene, cam, At, taille, image, tel, faible,
    lettres: () => lettres.children.reduce((n, g) => n + g.children.length, 0),
    cles: () => cles,
    parcelle(x, y) {
      ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), cam);
      let b = null, bd = 1e9;
      for (const k in PLACES) {
        m4.copy(At[k].group.matrixWorld).invert();
        const r = ray.ray.clone().applyMatrix4(m4), p = r.intersectBox(BOITE, t1);
        if (p) {
          const d = p.distanceTo(r.origin);
          if (d < bd) (bd = d), (b = k);
        }
      }
      return b;
    },
    get qualite() { return Q; },
    set qualite(q) { Q = q; taille(LW, LH, dpr); },
    set dpr(d) { taille(LW, LH, d); },
    info: () => R.info.render,
  };
}
