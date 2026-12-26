// Generado desde _fuente/ por construir.mjs. No editar.
const raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const intro = $('div.intro');
if (intro && raiz.dataset.intro === 'si') {
  const fin = () => { intro.hidden = true; delete raiz.dataset.intro; removeEventListener('keydown', fin); removeEventListener('pointerdown', fin); document.removeEventListener('visibilitychange', fin); };
  setTimeout(fin, 2300); intro.addEventListener('animationend', e => { if (e.animationName === 'intro-fuera') fin(); });
  addEventListener('keydown', fin, { once: true }); addEventListener('pointerdown', fin, { once: true });
  document.addEventListener('visibilitychange', fin);
} else if (intro) intro.hidden = true;
const cab = $('[data-cab]');
if (cab) { const v = () => { cab.toggleAttribute('data-baja', scrollY > 8); cab.toggleAttribute('data-pide', scrollY > 480); }; addEventListener('scroll', v, { passive: true }); v(); }
for (const a of $$('[data-sube],[data-vuelve]')) a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const n = $(raiz.dataset.temporada === 'navidad' ? '.marca__nav' : '.marca__n', a), sube = a.hasAttribute('data-sube');
  if (sube) { e.preventDefault(); scrollTo({ top: 0, behavior: quieto.matches ? 'auto' : 'smooth' }); if ($('dialog[open]')) $('dialog[open]').close(); }
  if (quieto.matches) return;
  n.classList.remove('gira', 'vuelve'); void n.offsetWidth; n.classList.add(sube ? 'gira' : 'vuelve');
  if (!sube) { e.preventDefault(); setTimeout(() => { location.href = a.href; }, 450); }
});
const nombreTema = () => raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
const etiquetar = () => $$('[data-tema-btn]').forEach(b => b.setAttribute('aria-label', `Switch to ${nombreTema() === 'claro' ? 'light' : 'dark'} theme`));
etiquetar();
for (const b of $$('[data-tema-btn]')) b.addEventListener('click', () => {
  const nuevo = nombreTema();
  const aplicar = () => { raiz.dataset.tema = nuevo; try { localStorage.setItem('nodo-h-tema', nuevo); } catch {} etiquetar(); dispatchEvent(new Event('tema')); };
  if (!document.startViewTransition || quieto.matches) return aplicar();
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, w = innerWidth, h = innerHeight;
  const radio = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) / (Math.hypot(w, h) / Math.SQRT2) * 100;
  raiz.dataset.vt = 'tema';
  const t = document.startViewTransition(aplicar);
  t.ready.then(() => raiz.animate({ clipPath: [`circle(0% at ${x / w * 100}% ${y / h * 100}%)`, `circle(${radio}% at ${x / w * 100}% ${y / h * 100}%)`] }, { duration: innerWidth < 768 ? 420 : 560, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  t.finished.catch(() => {}).finally(() => delete raiz.dataset.vt);
});
for (const a of $$('[data-idioma]')) a.addEventListener('click', () => { a.search = location.search; });
const menu = $('dialog[data-menu]');
if (menu) {
  let abrio = null; $$('[data-abre-menu]').forEach(b => b.addEventListener('click', () => { abrio = b; menu.showModal(); }));
  menu.addEventListener('close', () => { if (abrio?.isConnected && !document.activeElement?.closest('dialog[open]')) abrio.focus({ preventScroll: true }); abrio = null; });
  menu.addEventListener('click', e => { if (e.target.closest('a,[data-cierra]')) menu.close(); });
  matchMedia('(min-width:62rem)').addEventListener('change', e => e.matches && menu.open && menu.close());
}
const MOV = 'nodo-movimiento';
const pausado = () => raiz.dataset.mov === 'pausa';
try { if (localStorage.getItem(MOV) === 'pausa') raiz.dataset.mov = 'pausa'; } catch {}
const rotularMov = () => $$('[data-movimiento]').forEach(b => { b.setAttribute('aria-pressed', pausado()); b.textContent = pausado() ? 'Resume animations' : 'Pause animations'; });
rotularMov();
for (const b of $$('[data-movimiento]')) b.addEventListener('click', () => {
  if (pausado()) delete raiz.dataset.mov; else raiz.dataset.mov = 'pausa';
  try { pausado() ? localStorage.setItem(MOV, 'pausa') : localStorage.removeItem(MOV); } catch {}
  rotularMov(); dispatchEvent(new Event('movimiento'));
});
const hero = $('[data-hero]');
if (hero) {
  const loop = $('[data-loop]', hero), palabras = $$('span', loop);
  let i = 0, timer = 0, hilos = null, enVista = true;
  const girar = () => {
    const a = palabras[i]; i = (i + 1) % palabras.length; const b = palabras[i];
    a.removeAttribute('data-ver'); a.setAttribute('data-sale', '');
    setTimeout(() => a.removeAttribute('data-sale'), 650);
    b.setAttribute('data-ver', '');
  };
  const arrancar = () => { clearInterval(timer); timer = 0; if (enVista && !document.hidden && !pausado() && !quieto.matches) timer = setInterval(girar, 2600); };
  new IntersectionObserver(([e]) => { enVista = e.isIntersecting; arrancar(); }).observe(hero);
  document.addEventListener('visibilitychange', arrancar);
  addEventListener('movimiento', () => { arrancar(); hilos?.pausar(pausado()); });
  const puede = () => !quieto.matches && !navigator.connection?.saveData;
  if (puede()) {
    const cargar = () => import('./hilos.js').then(m => m.iniciar($('[data-hilos]', hero), hero)).then(h => { hilos = h; if (hilos && pausado()) hilos.pausar(true); });
    const luego = () => 'requestIdleCallback' in window ? requestIdleCallback(cargar, { timeout: 1200 }) : setTimeout(cargar, 600);
    document.readyState === 'complete' ? luego() : addEventListener('load', luego, { once: true });
  }
  quieto.addEventListener('change', arrancar);
}
$$('[data-cinta]').forEach(cinta => {
  const suelta = () => cinta.removeAttribute('data-tocada');
  cinta.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') cinta.setAttribute('data-tocada', ''); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) cinta.addEventListener(n, e => { if (e.pointerType !== 'mouse') suelta(); });
  addEventListener('pointerup', suelta, { passive: true }); addEventListener('blur', suelta);
});
export function pestanas(lista, alCambiar) {
  const tabs = $$('[role=tab]', lista);
  const elegir = (t, foco) => {
    for (const x of tabs) { const si = x === t; x.setAttribute('aria-selected', si); x.tabIndex = si ? 0 : -1; }
    alCambiar(t, tabs.indexOf(t)); if (foco) t.focus();
  };
  lista.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) elegir(t); });
  lista.addEventListener('keydown', e => {
    const k = tabs.indexOf(document.activeElement); if (k < 0) return;
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const n = d ? (k + d + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
    if (n >= 0) { e.preventDefault(); elegir(tabs[n], true); }
  });
  return i => elegir(tabs[i]);
}
const sel = $('[data-selector]');
if (sel) {
  pestanas($('[role=tablist]', sel), t => { for (const p of $$('[data-panel]', sel)) p.toggleAttribute('data-oculto', p.id !== t.getAttribute('aria-controls')); });
}
const pliegues = $$('details[data-pliega]');
if (pliegues.length) { const ancho = matchMedia('(min-width:48rem)'), v = () => { for (const d of pliegues) d.open = ancho.matches; }; ancho.addEventListener('change', v); v(); }
const demos = $('[data-demos]');
if (demos) {
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); import('./demos/en/index.js').then(m => m.iniciar(demos, pestanas)); } }, { rootMargin: '600px' });
  o.observe(demos);
  for (const a of $$('[data-ir-demo]')) a.addEventListener('click', () => { demos.dataset.pedir = a.dataset.irDemo; dispatchEvent(new CustomEvent('ir-demo', { detail: a.dataset.irDemo })); });
}
const fil = $('form[data-filtros]');
if (fil) {
  const items = $$('[data-item]'), cuenta = $('[data-cuenta]'), vacio = $('[data-vacio]');
  const aplicar = () => {
    const k = fil.elements.cat.value; let n = 0;
    for (const i of items) { i.hidden = !!k && i.dataset.cat !== k; if (!i.hidden) n++; }
    fil.closest('section').querySelector('.tjs').toggleAttribute('data-filtrado', !!k);
    cuenta.textContent = n === 1 ? '1 project' : `${n} projects`; vacio.hidden = n > 0;
  };
  const q = new URLSearchParams(location.search);
  if (q.get('cat')) for (const r of fil.elements.cat) r.checked = r.value === q.get('cat');
  fil.addEventListener('change', () => {
    const u = new URLSearchParams([...new FormData(fil)].filter(([, v]) => v));
    history.replaceState(null, '', u.size ? `?${u}` : location.pathname);
    if (!document.startViewTransition || quieto.matches) return aplicar();
    const t = document.startViewTransition(aplicar); t.ready.catch(() => {}); t.finished.catch(() => {}); t.updateCallbackDone.catch(() => aplicar());
  });
  $('[data-limpiar]').addEventListener('click', () => { fil.reset(); fil.dispatchEvent(new Event('change')); fil.querySelector('input')?.focus(); });
  aplicar();
}
const visorD = $('[data-visor]');
for (const b of $$('[data-abre-perfil]')) b.addEventListener('click', () => $(`[data-perfil="${b.dataset.abrePerfil}"]`)?.showModal());
for (const b of $$('[data-cierra-dlg]')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog.dlg,dialog.visor')) d.addEventListener('click', e => { if (e.target === d) d.close(); });
for (const b of $$('[data-abre-foto]')) b.addEventListener('click', () => {
  const im = $('[data-visor-img]', visorD), nombre = $('img', b).alt;
  im.src = b.dataset.original; im.alt = `Photo of ${nombre}`; visorD.showModal();
});
visorD?.addEventListener('click', e => { if (e.target.tagName === 'IMG') visorD.close(); });

const dlg = $('[data-dialogo-ficha]');
if (dlg) {
  const fichas = $('template[data-fichas]').content, cuerpo = $('[data-ficha-cuerpo]', dlg);
  const abrir = id => { const a = fichas.querySelector(`[data-id="${id}"]`); if (!a) return false; cuerpo.replaceChildren(a.cloneNode(true)); dlg.showModal(); dlg.scrollTop = 0; recorrido(); return true; };
  const recorrido = () => { const v = $('[data-recorrido]', cuerpo); if (!v) return;
    const controles = () => { v.controls = true; };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || pausado()) return controles();
    const sigue = () => v.play().catch(controles);
    v.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') v.pause(); });
    v.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') sigue(); });
    v.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') v.pause(); });
    for (const n of ['pointerup', 'pointercancel']) v.addEventListener(n, e => { if (e.pointerType !== 'mouse') sigue(); });
    sigue(); };
  const conP = id => { const u = new URL(location); id ? u.searchParams.set('p', id) : u.searchParams.delete('p'); history.replaceState(null, '', u); };
  document.addEventListener('click', e => { const a = e.target.closest('[data-ficha]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; if (abrir(a.dataset.ficha)) { e.preventDefault(); conP(a.dataset.ficha); } });
  $('[data-cierra-ficha]', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { $('[data-recorrido]', cuerpo)?.pause(); conP(null); });
  const p = new URLSearchParams(location.search).get('p'); if (p) abrir(p);
}
const f = $('form[data-consulta]');
if (f) {
  const sal = $('[data-mensaje]'), n = f.elements.nombre, t = f.elements.detalle, er = $('.er', f), btn = $('.be', f), est = $('[data-f-estado]');
  const q = new URLSearchParams(location.search);
  for (const c of $$('[name=q]', f)) if (q.getAll('q').includes(c.dataset.id)) c.checked = true;
  const ref = $('[data-f-ref]', f); let marcada = null;
  const deDemo = a => {
    if (marcada) marcada.checked = false; marcada = null;
    const c = a && $(`[name=q][data-id="${a.dataset.q}"]`, f); if (c && !c.checked) { c.checked = true; marcada = c; }
    f.dataset.demo = a ? `${a.dataset.ctaDemo}: ${a.dataset.ref}` : ''; ref.hidden = !a; $('span', ref).textContent = a ? `You tried ${a.dataset.ctaDemo}. We’ve added it to your message.` : ''; ver();
  };
  for (const a of $$('[data-cta-demo]')) a.addEventListener('click', () => { deDemo(a); setTimeout(() => n.focus({ preventScroll: true }), 60); });
  $('button', ref).addEventListener('click', () => { deDemo(null); n.focus(); });
  const msj = () => { const e = $$('[name=q]:checked', f).map(x => x.value); return `Hi, I’m ${n.value.trim() ? n.value.trim() + '.' : '…'}${f.dataset.servicio ? `\nI’m asking about: ${f.dataset.servicio.toLowerCase()}.` : ''}${f.dataset.demo ? `\nI tried an example, ${f.dataset.demo}.` : ''}${e.length ? `\nWhat I need: ${e.join(', ')}.` : ''}${t.value.trim() ? `\n${t.value.trim()}` : ''}`; };
  const ver = () => { sal.textContent = msj(); f.toggleAttribute('data-vacia', !n.value.trim() && !t.value.trim() && !f.dataset.demo && !$('[name=q]:checked', f)); if (n.value.trim()) { er.textContent = ''; n.removeAttribute('aria-invalid'); } };
  const poner = e => { btn.dataset.estado = e; btn.setAttribute('aria-busy', e === 'enviando'); for (const s of $$('span[data-e]', btn)) s.toggleAttribute('data-ver', s.dataset.e === e); };
  f.addEventListener('input', () => { ver(); if (btn.dataset.estado !== 'listo') poner('listo'); });
  ver();
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (btn.dataset.estado === 'enviando') return;
    if (!n.value.trim()) { er.textContent = 'Tell us your name so we know who we’re talking to.'; n.setAttribute('aria-invalid', 'true'); n.focus(); return; }
    const url = `https://wa.me/5491130700900?text=${encodeURIComponent(msj())}`;
    poner('enviando'); est.textContent = 'Opening WhatsApp…';
    let salio = false; const marca = () => { salio = true; }; addEventListener('blur', marca, { once: true });
    const v = window.open(url, '_blank', 'noopener');
    setTimeout(() => {
      removeEventListener('blur', marca);
      if (v || salio) { poner('enviado'); est.textContent = 'Done. Check the message in WhatsApp and send it. We’ll reply personally.'; }
      else { poner('error'); const l = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noreferrer', textContent: 'Open it here' }); est.replaceChildren('Your browser blocked WhatsApp. ', l, '.'); }
    }, 700);
  });
}
