import { create, cv } from './engine.js';
export function init(scene, X, C) {
  const $ = (q) => document.querySelector(q),
    P = X.els,
    tint = {},
    cart = new Set(),
    pills = $('#pills'),
    card = $('#card'),
    narrow = matchMedia('(max-width:860px)'),
    reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let cur = null,
    api = null,
    moved = false;
  const el = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    if (t === 'button') e.type = 'button';
    return e;
  };
  for (const k in P) {
    tint[k] = 0;
    const b = el('button', 'pill');
    b.dataset.k = k;
    b.setAttribute('aria-expanded', 'false');
    const i = el('i');
    i.setAttribute('aria-hidden', 'true');
    b.append(i, el('span', '', P[k][0]));
    b.onclick = () => pick(cur === k ? null : k);
    pills.append(b);
  }
  const paint = (k) => {
    const s = P[k][2];
    if (s && api) api.tint(k, s[tint[k]][1], s[tint[k]][2]);
  };
  function pick(k) {
    cur = k;
    if (k && C.at && C.at[k] != null) {
      rg.value = C.at[k];
      slide();
    }
    api && api.go(k);
    pills.querySelectorAll('.pill').forEach((b) => b.setAttribute('aria-expanded', b.dataset.k === k));
    draw();
    $('#back').hidden = !k;
    if (k && narrow.matches) {
      const b = $(`.pill[data-k=${k}]`);
      pills.scrollTo({ left: b.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' });
    }
  }
  function place() {
    const b = cur && $(`.pill[data-k=${cur}]`);
    b && !narrow.matches ? b.after(card) : pills.after(card);
  }
  function draw() {
    card.hidden = !cur;
    place();
    if (!cur) return;
    const k = cur,
      p = P[k];
    card.replaceChildren(el('p', '', p[1]));
    let up = () => {};
    if (p[2]) {
      const sw = el('div', 'sw'),
        tn = el('p', 'tn');
      sw.setAttribute('role', 'group');
      sw.setAttribute('aria-label', 'Teinte');
      p[2].forEach(([n, c], i) => {
        const s = el('button');
        s.title = n;
        s.setAttribute('aria-label', n);
        s.style.backgroundColor = c;
        s.onclick = () => {
          tint[k] = i;
          paint(k);
          up();
          cartUI();
        };
        sw.append(s);
      });
      card.append(sw, tn);
      up = () => {
        [...sw.children].forEach((s, i) => s.setAttribute('aria-pressed', i === tint[k]));
        tn.textContent = p[2][tint[k]][0];
      };
    }
    const b = el('button', 'btn');
    b.onclick = () => {
      cart.has(k) ? cart.delete(k) : cart.add(k);
      lab();
      cartUI();
    };
    const lab = () => {
      const on = cart.has(k);
      b.textContent = C.cart[+on];
      b.classList.toggle('sec', on);
    };
    card.append(b);
    up();
    lab();
  }
  const line = (k) => P[k][0] + (P[k][2] ? ', ' + P[k][2][tint[k]][0].toLowerCase() : '');
  function cartUI() {
    const n = cart.size;
    document.querySelectorAll('.cta').forEach((b) => (b.textContent = n ? `${C.cta} (${n})` : C.cta));
    $('#sel').replaceChildren(
      ...[...cart].map((k) => {
        const b = el('button', '', line(k));
        b.setAttribute('aria-label', 'Retirer ' + line(k));
        b.onclick = () => {
          cart.delete(k);
          cartUI();
          draw();
        };
        return b;
      }),
    );
    $('#none').hidden = !!n;
    pills.querySelectorAll('.pill').forEach((b) => b.classList.toggle('in', cart.has(b.dataset.k)));
  }
  const rg = $('#rg'),
    rv = $('#rv'),
    [, mn, mx, , df, fmt] = X.ctl;
  const slide = () => {
    const v = +rg.value;
    rv.textContent = fmt(v);
    rg.setAttribute('aria-valuetext', fmt(v));
    rg.style.setProperty('--p', ((v - mn) / (mx - mn)) * 100 + '%');
    api && api.set(v);
  };
  try {
    api = create($('#view'), scene, { onPick: pick, reduced, side: C.side });
    for (const k in P) paint(k);
  } catch (e) {
    console.error(e);
    $('#view').innerHTML =
      '<p class="nogl">La vue 3D n\'est pas disponible sur cet appareil. Vous pouvez quand même choisir dans la liste.</p>';
  }
  rg.value = df;
  slide();
  rg.oninput = () => {
    moved = true;
    slide();
  };
  narrow.addEventListener('change', place);
  $('#back').onclick = () => pick(null);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cur && !$('#zoom').open) pick(null);
  });
  cartUI();
  const ph = window.PH || {},
    dlg = $('#zoom');
  document.querySelectorAll('img[data-p]').forEach((m) => (m.src = ph[m.dataset.p]));
  dlg.onclick = () => dlg.close();
  const zoom = (s, a) => {
    const m = dlg.querySelector('img');
    m.src = s;
    m.alt = a;
    dlg.showModal();
  };
  document.querySelectorAll('.zoomable').forEach(
    (b) =>
      (b.onclick = () => {
        const m = b.querySelector('img');
        zoom(m.src, m.alt);
      }),
  );
  const tabs = $('#tabs');
  if (tabs && C.gal) {
    const gal = $('#gal'),
      show = (k) => {
        gal.dataset.n = C.gal[k].length;
        [...tabs.children].forEach((b) => b.setAttribute('aria-pressed', b.textContent === k));
        gal.replaceChildren(
          ...C.gal[k].map((n, j) => {
            const b = el('button'),
              m = new Image();
            m.alt = k + ', photo ' + (j + 1);
            m.src = ph[n];
            b.setAttribute('aria-label', 'Agrandir : ' + m.alt);
            b.append(m);
            b.onclick = () => zoom(m.src, m.alt);
            return b;
          }),
        );
      };
    const K = Object.keys(C.gal);
    if (K.length > 1)
      K.forEach((k) => {
        const b = el('button', '', k);
        b.onclick = () => show(k);
        tabs.append(b);
      });
    else tabs.hidden = true;
    show(K[0]);
  }
  document.querySelectorAll('[data-ask]').forEach(
    (b) =>
      (b.onclick = () => {
        const m = $('#msg');
        m.value = b.dataset.ask;
        $('#devis').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        m.focus({ preventScroll: true });
      }),
  );
  $('#photo').onchange = (e) =>
    ($('#pn').textContent = [...e.target.files].map((f) => f.name).join(', ') || 'Aucune photo');
  $('#form').onsubmit = (e) => {
    e.preventDefault();
    const v = (i) => {
        const x = $('#' + i);
        return x ? x.value.trim() : '';
      },
      sel = [...cart].map(line);
    if (moved && C.ctlq) sel.push(X.ctl[0] + ' : ' + fmt(+rg.value));
    const f = $('#photo').files.length;
    $('#m1').textContent = [
      sel.length && 'Sélection : ' + sel.join(' ; '),
      v('msg') && 'Message : ' + v('msg'),
      C.extra && v('ex') && C.extra + ' : ' + v('ex'),
      'Nom : ' + v('nom'),
      'Téléphone : ' + v('tel'),
      'Email : ' + v('mail'),
      v('ville') && 'Ville : ' + v('ville'),
      f && 'Photos jointes : ' + f,
    ]
      .filter(Boolean)
      .join('\n');
    $('#m2').textContent =
      'Bonjour ' +
      v('nom') +
      ',\n\nMerci pour votre message, il est bien arrivé.' +
      (sel.length ? '\n\nVotre sélection : ' + sel.join(' ; ') + '.' : '') +
      '\n\n' +
      C.rep +
      '\n\n' +
      C.name +
      '\n' +
      C.tel;
    $('#out').hidden = false;
    $('#out').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
  };
  window.__demo = { api, pick, P, cart };
}
