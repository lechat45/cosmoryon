// Cosmoryon · ce qui bouge dans les pages : barre du haut, voyage, comparaison, figures. Sans bibliothèque ni suivi.
(() => {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], fr = document.documentElement.lang === 'fr';
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borne = (x, a, b) => Math.min(b, Math.max(a, x)), lisse = (t) => { t = borne(t, 0, 1); return t * t * (3 - 2 * t); };
  const nb = (v, d = 0) => v.toLocaleString(fr ? 'fr-FR' : 'en-US', { maximumFractionDigits: d }).replace(/-/g, '−');

  // ---- la barre prend la couleur de ce qu'elle survole (la bande d'aube est sombre dans sa première moitié)
  const barre = $('.barre'), nuits = $$('.nuit'), aubes = $$('.aube');
  const teinte = () => {
    const y = 32, dans = (e, part) => { const r = e.getBoundingClientRect(); return r.top <= y && r.top + r.height * part > y; }, n = nuits.some((e) => dans(e, 1)) || aubes.some((e) => dans(e, 0.5));
    barre.classList.toggle('sombre', n); barre.classList.toggle('haut', n && scrollY < 60);
  };

  // ---- le voyage : faire défiler la page, c'est tourner la molette dans le logiciel. La première étape est l'ouverture du site.
  const voyage = $('.voyage');
  let voyager = () => false, etapeVers = () => false;
  if (voyage && !calme) {
    const scene = $('.scene', voyage), et = $$('.etape', voyage), N = et.length, alti = $('.altimetre'), out = $('output', alti), L = et.map((e) => Math.log(+e.dataset.m)), l0 = L[0], l1 = Math.max(...L), al = 9.4607e15, FIN = 0.9;
    const deux = (v) => { const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
    const dire = (m) => {
      if (m >= 0.1 * al) { const v = deux(m / al); return nb(v, v < 10 ? 1 : 0) + (fr ? (v < 2 ? ' année-lumière' : ' années-lumière') : ' light-years'); }
      const km = m / 1000; if (km < 1) return nb(m < 10 ? m : deux(m)) + ' m';
      if (km >= 1e9) return nb(deux(km / 1e9), 1) + (fr ? (km >= 2e9 ? ' milliards de km' : ' milliard de km') : ' billion km');
      if (km >= 1e6) return nb(deux(km / 1e6), 1) + (fr ? (km >= 2e6 ? ' millions de km' : ' million de km') : ' million km');
      return nb(deux(km), km < 10 ? 1 : 0) + ' km';
    };
    $$('.echelle i', voyage).forEach((e) => e.style.setProperty('--p', (Math.log(+e.dataset.m) - l0) / (l1 - l0)));
    voyage.classList.add('fixe'); voyage.style.setProperty('--n', N - 1 + FIN);
    const pas = () => (voyage.offsetHeight - scene.offsetHeight) / (N - 1 + FIN);       // hauteur de page d'une étape
    let x = -1;
    const poser = () => {
      const i = Math.min(N - 1, Math.floor(x)), u = x - i, der = i === N - 1, k = der ? 0 : lisse((u - 0.5) / 0.5);   // on reste, puis la suivante monte en fondu
      et.forEach((e, j) => {
        const o = j === i ? (der ? 1 - lisse((u - 0.42) / 0.44) : 1) : j === i + 1 ? k : 0, t = j === i ? 1 - lisse((u - (der ? 0.34 : 0.42)) / 0.22) : j === i + 1 ? lisse((u - 0.78) / 0.22) : 0;
        e.style.setProperty('--o', o.toFixed(4)); e.style.setProperty('--t', t.toFixed(4)); e.style.setProperty('--y', `${(j === i ? -28 : 28) * (1 - t)}px`);
        e.style.setProperty('--z', (1.14 - 0.14 * borne((x - j + 0.6) / 1.6, 0, 1)).toFixed(4)); e.classList.toggle('la', t > 0.5); e.style.visibility = o > 0.002 || t > 0.002 ? 'visible' : '';
        if (Math.abs(j - x) < 1.8) for (const m of $$('img', e)) if (m.loading === 'lazy') m.loading = 'eager';
      });
      const v = i + 1 < N ? L[i] + (L[i + 1] - L[i]) * lisse((u - 0.4) / 0.6) : L[i];
      out.textContent = dire(Math.exp(v)); voyage.style.setProperty('--a', (v - l0) / (l1 - l0)); alti.style.opacity = lisse((x - 0.5) / 0.4) * (der ? 1 - lisse((u - 0.4) / 0.3) : 1);
    };
    // la molette avance par à-coups : l'image, elle, rejoint sa place en douceur (rend vrai tant qu'elle bouge)
    voyager = () => {
      const q = voyage.getBoundingClientRect(), but = borne(-q.top / pas(), 0, N - 1 + FIN);
      if ((q.bottom < -200 || q.top > innerHeight + 200) && x === but) return false;
      if (x < 0 || Math.abs(but - x) > 1.6 || Math.abs(but - x) < 0.0008) { if (x === but) return false; x = but; } else x += (but - x) * 0.2;
      poser(); return x !== but;
    };
    // au clavier, un lien d'une étape cachée amène la page à cette étape
    etapeVers = (e) => { const j = et.indexOf(e); if (j < 0) return false; scrollTo({ top: voyage.offsetTop + pas() * (j + (j ? 0.1 : 0)), behavior: 'instant' }); return true; };
    et.forEach((e) => e.addEventListener('focusin', () => { if (!e.classList.contains('la')) etapeVers(e); }));
    if (location.hash) addEventListener('load', () => etapeVers(document.getElementById(decodeURIComponent(location.hash.slice(1)))), { once: true });
  }
  let prevu = false;
  const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; teinte(); if (voyager()) demander(); }); } };
  addEventListener('scroll', demander, { passive: true }); addEventListener('resize', demander); teinte(); if (voyager()) demander();

  // ---- les blocs se lèvent doucement juste AVANT d'arriver à l'écran, pour être déjà là quand on les voit ; en attendant
  // ils restent à moitié visibles, jamais vides. La partie où mène un lien ou un bouton est montrée tout de suite.
  // Les images apparaissent en fondu une fois chargées.
  let montrer = () => {};
  if (!calme && 'IntersectionObserver' in window) {
    const oeil = new IntersectionObserver((l) => { for (const q of l) if (q.isIntersecting) { q.target.classList.remove('attend'); oeil.unobserve(q.target); } }, { rootMargin: '0px 0px 20% 0px' });
    const cible = (() => { try { return location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch { return null; } })();
    for (const e of $$('.vue')) if (e.getBoundingClientRect().top > innerHeight * 1.2 && !(cible && (cible.contains(e) || e.contains(cible)))) { e.classList.add('attend'); oeil.observe(e); }
    // sans transition : la partie visée est entière dès qu'elle paraît
    montrer = (c) => { if (!c) return; for (const e of [c.closest('.vue'), ...$$('.vue', c)]) if (e && e.classList.contains('attend')) { e.style.transition = 'none'; e.classList.remove('attend'); oeil.unobserve(e); void e.offsetWidth; e.style.transition = ''; } };
    for (const m of $$('img[loading="lazy"]')) if (!m.complete) { m.classList.add('vide-image'); m.addEventListener('load', () => m.classList.remove('vide-image'), { once: true }); m.addEventListener('error', () => m.classList.remove('vide-image'), { once: true }); }
  }

  // ---- « Télécharger » : chaque bouton descend vers la section où l'on télécharge pour de bon (le seul vrai bouton,
  // les trois étapes pour démarrer et l'avertissement de Windows). La page part tout de suite d'un peu au-dessus et se
  // pose en douceur, quelle que soit la distance ; sans animations, elle y saute. À l'arrivée, le vrai bouton s'éclaire.
  const prendre = $('#prendre'), zip = $('#zip');
  const haut = () => $('.prendre-carte', prendre).getBoundingClientRect().top + scrollY - 24 - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
  const eclairer = () => { if (!zip || calme) return; zip.classList.remove('arrivee'); void zip.offsetWidth; zip.classList.add('arrivee'); };
  const descendre = () => {
    if (location.hash !== '#prendre') history.pushState(null, '', '#prendre');
    zip?.focus({ preventScroll: true }); montrer(prendre);
    if (calme) { scrollTo({ top: haut(), behavior: 'instant' }); return; }
    const fin = haut(), elan = innerHeight * 0.55, de = Math.abs(fin - scrollY) > elan ? fin + (fin > scrollY ? -elan : elan) : scrollY, t0 = performance.now(), D = 620;
    scrollTo({ top: de, behavior: 'instant' });
    const pas = (t) => { const u = borne((t - t0) / D, 0, 1), v = 1 - (1 - u) ** 3; scrollTo({ top: de + (haut() - de) * v, behavior: 'instant' }); if (u < 1) requestAnimationFrame(pas); else eclairer(); };
    requestAnimationFrame(pas);
  };
  // arrivée depuis une autre page (…/#prendre) : la hauteur du voyage n'est connue qu'une fois le script lancé, on se recale
  if (prendre && location.hash === '#prendre') addEventListener('load', () => { scrollTo({ top: haut(), behavior: 'instant' }); zip?.focus({ preventScroll: true }); eclairer(); }, { once: true });

  // ---- un lien vers une autre partie de la page : un fondu, plutôt qu'un défilement à toute vitesse
  addEventListener('click', (e) => {
    const q = e.target.closest('a[href]'); if (!q || e.ctrlKey || e.metaKey || e.shiftKey || e.button || q.hasAttribute('download')) return;
    const u = new URL(q.href, location.href); if (u.pathname !== location.pathname || u.origin !== location.origin || !u.hash || u.hash === '#contenu') return;
    if (u.hash === '#prendre' && prendre) { e.preventDefault(); descendre(); return; }
    const but = document.getElementById(decodeURIComponent(u.hash.slice(1))); if (!but || calme) return;
    const aller = () => { montrer(but); if (location.hash === u.hash) but.scrollIntoView(); else location.hash = u.hash; etapeVers(but); teinte(); while (voyager()); };
    e.preventDefault(); document.startViewTransition ? document.startViewTransition(aller) : aller();
  });

  // ---- le film d'ouverture ne se charge que s'il est utile : grand écran, animations acceptées, pas d'économie de données
  const film = $('video[data-src]');
  if (film && innerWidth > 760 && !calme && !navigator.connection?.saveData) {
    film.addEventListener('playing', () => film.classList.add('joue'), { once: true });
    film.src = film.dataset.src; film.play().catch(() => {});
    new IntersectionObserver(([q]) => { q.isIntersecting ? film.play().catch(() => {}) : film.pause(); }).observe(film);
  }

  // ---- menu du téléphone : se ferme après un choix, avec Échap, ou en touchant ailleurs
  const menu = $('.menu');
  if (menu) {
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    addEventListener('pointerdown', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  }

  // ---- avant et après : la poignée suit la souris ou le doigt ; au clavier, les flèches. À la première vue, elle glisse une fois.
  const boite = $('.compare'), cur = $('.curseur');
  if (boite && cur) {
    let anime = 0;
    const set = (x = +cur.value) => { boite.style.setProperty('--x', x + '%'); cur.setAttribute('aria-valuetext', cur.dataset.valeur.replace('{n}', Math.round(100 - x))); };
    const tirer = (e) => { if (!e.buttons && e.type !== 'pointerdown') return; const q = boite.getBoundingClientRect(); anime = 0; cur.value = borne(100 * (e.clientX - q.left) / q.width, 0, 100); set(); };
    cur.addEventListener('input', () => { anime = 0; set(); });
    boite.addEventListener('pointerdown', (e) => { try { boite.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ } tirer(e); }); boite.addEventListener('click', () => cur.focus({ preventScroll: true })); boite.addEventListener('pointermove', tirer); set();
    if (!calme && 'IntersectionObserver' in window) {
      set(96);
      const oeil = new IntersectionObserver(([q]) => {
        if (!q.isIntersecting) return; oeil.disconnect(); const t0 = performance.now() + 500; anime = 1;
        const pas = (t) => { if (!anime) return; const u = borne((t - t0) / 1500, 0, 1); set(96 - 46 * lisse(u)); if (u < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas);
      }, { threshold: 0.55 });
      oeil.observe(boite);
    }
  }

  // ---- copier l'empreinte du fichier
  $('.copier')?.addEventListener('click', async (e) => { const b = e.currentTarget, t = b.textContent; try { await navigator.clipboard.writeText($('#sha').textContent); b.textContent = b.dataset.fait; setTimeout(() => { b.textContent = t; }, 1600); } catch { getSelection().selectAllChildren($('#sha')); } });

  // ---- figures : une règle suit la souris (ou les flèches du clavier) et lit les courbes
  const SVG = 'http://www.w3.org/2000/svg', el = (n, a) => { const e = document.createElementNS(SVG, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  for (const f of $$('.fig')) {
    const src = $('.donnees', f), svg = $('.graphe', f), cadre = $('.dessin', f); if (!src || !svg) continue;
    const D = JSON.parse(src.textContent), { l, r, t, b, W, H } = D, lg = (a, v) => (a.log ? Math.log(v / a.min) / Math.log(a.max / a.min) : (v - a.min) / (a.max - a.min));
    const X = (v) => l + (W - l - r) * lg(D.x, v), Y = (v) => H - b + (t - H + b) * lg(D.y, v), inv = (p) => { const u = borne((p - l) / (W - l - r), 0, 1); return D.x.log ? D.x.min * (D.x.max / D.x.min) ** u : D.x.min + (D.x.max - D.x.min) * u; };
    const g = el('g', { visibility: 'hidden' }), tr = el('line', { y1: t, y2: H - b, stroke: '#1b1916', 'stroke-width': 1 }), pts = D.s.map((s) => el('circle', { r: 5, fill: s.c, stroke: '#fff', 'stroke-width': 2 })), bulle = document.createElement('div');
    g.append(tr, ...pts); svg.append(g); bulle.className = 'bulle'; bulle.hidden = true; cadre.append(bulle); svg.tabIndex = 0;
    const lire = (s, x) => { const p = s.p, d = p[0][0] < p.at(-1)[0] ? 1 : -1; if ((x - p[0][0]) * d < -1e-9 || (x - p.at(-1)[0]) * d > 1e-9) return null; let i = p.findIndex((q) => (q[0] - x) * d >= 0); if (i < 1) return p[Math.max(i, 0)][1]; const [x0, y0] = p[i - 1], [x1, y1] = p[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0 || 1); };
    const val = (v, u) => { const a = Math.abs(v); return (a && a < 0.01 ? v.toExponential(1).replace('.', fr ? ',' : '.').replace(/e([+-]\d+)/, (_, e) => ' × 10' + String(+e).replace(/./g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] ?? '⁻')) : nb(v, a >= 1000 ? 0 : a >= 100 ? 0 : a >= 10 ? 1 : 2)) + (u || ''); };
    let x = null;
    const voir = (v) => {
      x = v; const px = X(v); g.setAttribute('visibility', 'visible'); tr.setAttribute('x1', px); tr.setAttribute('x2', px);
      bulle.replaceChildren(); const h = document.createElement('div'); const an = D.x.min > 1500 && D.x.max < 2500 && !D.x.unit; h.textContent = an ? String(Math.floor(v)) : val(v, D.x.unit); bulle.append(h);
      D.s.forEach((s, k) => { const y = lire(s, v); const hors = y === null || y > Math.max(D.y.min, D.y.max) || y < Math.min(D.y.min, D.y.max); pts[k].setAttribute('visibility', hors ? 'hidden' : 'inherit'); if (y === null) return; if (!hors) { pts[k].setAttribute('cx', px); pts[k].setAttribute('cy', Y(y)); } const q = document.createElement('span'), i = document.createElement('i'), w = document.createElement('b'); i.style.background = s.c; w.textContent = val(y, D.y.unit); q.append(i, D.s.length > 1 ? s.n : '', w); bulle.append(q); });
      bulle.hidden = false; const c = cadre.getBoundingClientRect(), z = svg.getBoundingClientRect(), k = z.width / W, gx = z.left - c.left + px * k; bulle.style.top = `${z.top - c.top + t * k}px`; bulle.style.left = `${gx > c.width / 2 ? gx - bulle.offsetWidth - 14 : gx + 14}px`;
    };
    const cacher = () => { g.setAttribute('visibility', 'hidden'); bulle.hidden = true; };
    const pointer = (e) => { const z = svg.getBoundingClientRect(); voir(inv((e.clientX - z.left) / z.width * W)); };
    svg.addEventListener('pointermove', pointer); svg.addEventListener('pointerdown', pointer); svg.addEventListener('pointerleave', cacher); svg.addEventListener('blur', cacher);
    svg.addEventListener('focus', () => { if (svg.matches(':focus-visible')) voir(x ?? inv((l + W - r) / 2)); });
    svg.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); voir(inv(X(x ?? inv((l + W - r) / 2)) + d * 9)); });
  }

  // ---- sommaire : la partie lue est marquée
  const som = $$('.sommaire a');
  if (som.length) {
    const cibles = som.map((q) => document.getElementById(decodeURIComponent(q.hash.slice(1)))), lu = () => { let k = 0; cibles.forEach((c, j) => { if (c && c.getBoundingClientRect().top < innerHeight * 0.35) k = j; }); som.forEach((q, j) => q.classList.toggle('ici', j === k)); };
    addEventListener('scroll', lu, { passive: true }); lu();
  }
})();
