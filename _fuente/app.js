// Propuesta H. Sin librerías. Cada bloque se activa solo si su sección está en la página.
const raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];

// Bienvenida: la anima el CSS (se desvanece sola a los 1,7 s). Acá solo se retira cuando termina, o antes si la persona
// toca una tecla o la pantalla. Se busca el div: <html> también lleva data-intro y no hay que confundirlos.
// Seguridad: la cabeza de la página la retira igual a los 4 s aunque este archivo no cargue (ver construir.mjs).
const intro = $('div.intro');
if (intro && raiz.dataset.intro === 'si') {
  const fin = () => { intro.hidden = true; delete raiz.dataset.intro; removeEventListener('keydown', fin); removeEventListener('pointerdown', fin); document.removeEventListener('visibilitychange', fin); };
  setTimeout(fin, 2300); intro.addEventListener('animationend', e => { if (e.animationName === 'intro-fuera') fin(); });
  addEventListener('keydown', fin, { once: true }); addEventListener('pointerdown', fin, { once: true });
  // Si cambia de pestaña en medio de la bienvenida, al volver ya está la portada.
  document.addEventListener('visibilitychange', fin);
} else if (intro) intro.hidden = true;

// Cabecera: una línea aparece cuando la página baja. En el celular, «Hablemos» aparece al pasar los botones de la portada.
const cab = $('[data-cab]');
if (cab) { const v = () => { cab.toggleAttribute('data-baja', scrollY > 8); cab.toggleAttribute('data-pide', scrollY > 480); }; addEventListener('scroll', v, { passive: true }); v(); }

// La N de la cabecera, como en el sitio publicado: flota; en la portada un toque la hace girar y sube al inicio;
// en otra página gira y se da vuelta antes de volver a la portada. Con movimiento reducido, sin giro.
for (const a of $$('[data-sube],[data-vuelve]')) a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const n = $(raiz.dataset.temporada === 'navidad' ? '.marca__nav' : '.marca__n', a), sube = a.hasAttribute('data-sube');
  if (sube) { e.preventDefault(); scrollTo({ top: 0, behavior: quieto.matches ? 'auto' : 'smooth' }); if ($('dialog[open]')) $('dialog[open]').close(); }
  if (quieto.matches) return;
  n.classList.remove('gira', 'vuelve'); void n.offsetWidth; n.classList.add(sube ? 'gira' : 'vuelve');
  if (!sube) { e.preventDefault(); setTimeout(() => { location.href = a.href; }, 450); }
});

// Tema: luna y sol. El tema nuevo se abre en círculo desde el botón; con movimiento reducido cambia sin animación.
const nombreTema = () => raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
const etiquetar = () => $$('[data-tema-btn]').forEach(b => b.setAttribute('aria-label', `Cambiar a tema ${nombreTema()}`));
etiquetar();
for (const b of $$('[data-tema-btn]')) b.addEventListener('click', () => {
  const nuevo = nombreTema();
  const aplicar = () => { raiz.dataset.tema = nuevo; try { localStorage.setItem('nodo-h-tema', nuevo); } catch {} etiquetar(); dispatchEvent(new Event('tema')); };
  if (!document.startViewTransition || quieto.matches) return aplicar();
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, w = innerWidth, h = innerHeight;
  // Coordenadas en porcentaje: en pantallas con escala fraccionaria los píxeles caen corridos (nota de Magic UI, #989).
  const radio = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) / (Math.hypot(w, h) / Math.SQRT2) * 100;
  raiz.dataset.vt = 'tema';
  const t = document.startViewTransition(aplicar);
  t.ready.then(() => raiz.animate({ clipPath: [`circle(0% at ${x / w * 100}% ${y / h * 100}%)`, `circle(${radio}% at ${x / w * 100}% ${y / h * 100}%)`] }, { duration: innerWidth < 768 ? 420 : 560, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  t.finished.catch(() => {}).finally(() => delete raiz.dataset.vt);
});

// Idioma: el enlace lleva a la misma página en el otro idioma, con el filtro, la ficha o la necesidad que esté elegida.
for (const a of $$('[data-idioma]')) a.addEventListener('click', () => { a.search = location.search; });

// Menú de pantalla completa: dialog modal, Escape lo cierra y el foco vuelve al botón.
const menu = $('dialog[data-menu]');
if (menu) {
  // Safari no enfoca el botón al tocarlo: se guarda quién abrió el menú para devolverle el foco al cerrar.
  let abrio = null; $$('[data-abre-menu]').forEach(b => b.addEventListener('click', () => { abrio = b; menu.showModal(); }));
  menu.addEventListener('close', () => { if (abrio?.isConnected && !document.activeElement?.closest('dialog[open]')) abrio.focus({ preventScroll: true }); abrio = null; });
  menu.addEventListener('click', e => { if (e.target.closest('a,[data-cierra]')) menu.close(); });
  matchMedia('(min-width:62rem)').addEventListener('change', e => e.matches && menu.open && menu.close());
}

// Movimiento: un único control, discreto, en el pie de todas las páginas. Pausa los hilos, el título que rota y la cinta,
// y se recuerda entre páginas. El movimiento reducido del sistema ya los detiene sin tocar nada.
const MOV = 'nodo-movimiento';
const pausado = () => raiz.dataset.mov === 'pausa';
try { if (localStorage.getItem(MOV) === 'pausa') raiz.dataset.mov = 'pausa'; } catch {}
const rotularMov = () => $$('[data-movimiento]').forEach(b => { b.setAttribute('aria-pressed', pausado()); b.textContent = pausado() ? 'Reanudar animaciones' : 'Pausar animaciones'; });
rotularMov();
for (const b of $$('[data-movimiento]')) b.addEventListener('click', () => {
  if (pausado()) delete raiz.dataset.mov; else raiz.dataset.mov = 'pausa';
  try { pausado() ? localStorage.setItem(MOV, 'pausa') : localStorage.removeItem(MOV); } catch {}
  rotularMov(); dispatchEvent(new Event('movimiento'));
});

// Portada: palabras que rotan sin cambiar el ancho y los hilos de fondo, que reaccionan al cursor y al dedo.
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
  // Hilos animados en todos los dispositivos con WebGL2, salvo movimiento reducido o ahorro de datos.
  // Si el equipo no llega a dibujarlos con fluidez, se apagan solos y queda la imagen fija, que cuenta lo mismo.
  const puede = () => !quieto.matches && !navigator.connection?.saveData;
  if (puede()) {
    const cargar = () => import('./hilos.js').then(m => m.iniciar($('[data-hilos]', hero), hero)).then(h => { hilos = h; if (hilos && pausado()) hilos.pausar(true); });
    // Se cargan después de la página, para no competir con el texto y las imágenes del primer pantallazo.
    const luego = () => 'requestIdleCallback' in window ? requestIdleCallback(cargar, { timeout: 1200 }) : setTimeout(cargar, 600);
    document.readyState === 'complete' ? luego() : addEventListener('load', luego, { once: true });
  }
  quieto.addEventListener('change', arrancar);
}

// Cintas (frases del inicio y clientes): movimiento continuo, sin botones. Se detienen mientras el cursor está encima
// (CSS, solo con mouse) o mientras el dedo las toca, y siguen desde el mismo punto al soltar. Un toque nunca las deja
// detenidas: se reanudan al levantar el dedo, al empezar a desplazar la página o si el dedo sale. El control del pie las detiene del todo.
$$('[data-cinta]').forEach(cinta => {
  const suelta = () => cinta.removeAttribute('data-tocada');
  cinta.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') cinta.setAttribute('data-tocada', ''); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) cinta.addEventListener(n, e => { if (e.pointerType !== 'mouse') suelta(); });
  addEventListener('pointerup', suelta, { passive: true }); addEventListener('blur', suelta);
});

// Pestañas accesibles: flechas, Inicio y Fin. Se usan en el selector, en el celular de ejemplo y en el panel.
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

// Selector de necesidades.
const sel = $('[data-selector]');
if (sel) {
  pestanas($('[role=tablist]', sel), t => { for (const p of $$('[data-panel]', sel)) p.toggleAttribute('data-oculto', p.id !== t.getAttribute('aria-controls')); });
}

// Detalles de cada solución: abiertos en computadora, plegados en el celular.
const pliegues = $$('details[data-pliega]');
if (pliegues.length) { const ancho = matchMedia('(min-width:48rem)'), v = () => { for (const d of pliegues) d.open = ancho.matches; }; ancho.addEventListener('change', v); v(); }

// Ejemplos: se cargan cuando la sección se acerca.
const demos = $('[data-demos]');
if (demos) {
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); import('./demos/index.js').then(m => m.iniciar(demos, pestanas)); } }, { rootMargin: '600px' });
  o.observe(demos);
  // "Probar un ejemplo" desde el selector abre el ejemplo que corresponde.
  for (const a of $$('[data-ir-demo]')) a.addEventListener('click', () => { demos.dataset.pedir = a.dataset.irDemo; dispatchEvent(new CustomEvent('ir-demo', { detail: a.dataset.irDemo })); });
}

// Proyectos: filtro por tipo de solución, que queda en la dirección, y ficha en un diálogo.
const fil = $('form[data-filtros]');
if (fil) {
  const items = $$('[data-item]'), cuenta = $('[data-cuenta]'), vacio = $('[data-vacio]');
  const aplicar = () => {
    const k = fil.elements.cat.value; let n = 0;
    for (const i of items) { i.hidden = !!k && i.dataset.cat !== k; if (!i.hidden) n++; }
    fil.closest('section').querySelector('.tjs').toggleAttribute('data-filtrado', !!k);
    cuenta.textContent = n === 1 ? '1 proyecto' : `${n} proyectos`; vacio.hidden = n > 0;
  };
  const q = new URLSearchParams(location.search);
  if (q.get('cat')) for (const r of fil.elements.cat) r.checked = r.value === q.get('cat');
  fil.addEventListener('change', () => {
    const u = new URLSearchParams([...new FormData(fil)].filter(([, v]) => v));
    history.replaceState(null, '', u.size ? `?${u}` : location.pathname);
    // Si una transición se interrumpe (otro toque rápido), el filtro igual se aplica y no queda un error en la consola.
    if (!document.startViewTransition || quieto.matches) return aplicar();
    const t = document.startViewTransition(aplicar); t.ready.catch(() => {}); t.finished.catch(() => {}); t.updateCallbackDone.catch(() => aplicar());
  });
  $('[data-limpiar]').addEventListener('click', () => { fil.reset(); fil.dispatchEvent(new Event('change')); fil.querySelector('input')?.focus(); });
  aplicar();
}
// Equipo: perfil en un diálogo y la foto original en un visor. Escape, la cruz o tocar afuera los cierran.
const visorD = $('[data-visor]');
for (const b of $$('[data-abre-perfil]')) b.addEventListener('click', () => $(`[data-perfil="${b.dataset.abrePerfil}"]`)?.showModal());
for (const b of $$('[data-cierra-dlg]')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog.dlg,dialog.visor')) d.addEventListener('click', e => { if (e.target === d) d.close(); });
for (const b of $$('[data-abre-foto]')) b.addEventListener('click', () => {
  const im = $('[data-visor-img]', visorD), nombre = $('img', b).alt;
  im.src = b.dataset.original; im.alt = `Foto de ${nombre}`; visorD.showModal();
});
visorD?.addEventListener('click', e => { if (e.target.tagName === 'IMG') visorD.close(); });

const dlg = $('[data-dialogo-ficha]');
if (dlg) {
  const fichas = $('template[data-fichas]').content, cuerpo = $('[data-ficha-cuerpo]', dlg);
  const abrir = id => { const a = fichas.querySelector(`[data-id="${id}"]`); if (!a) return false; cuerpo.replaceChildren(a.cloneNode(true)); dlg.showModal(); dlg.scrollTop = 0; recorrido(); return true; };
  // Recorrido grabado: arranca solo y se detiene mientras el cursor está encima o el dedo lo toca, como las cintas.
  // Con movimiento reducido o con las animaciones pausadas no arranca y muestra los controles del reproductor.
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

// Contacto: el mensaje se arma a la vista. El botón muestra disponible, enviando, enviado o error, sin cambiar de tamaño.
const f = $('form[data-consulta]');
if (f) {
  const sal = $('[data-mensaje]'), n = f.elements.nombre, t = f.elements.detalle, er = $('.er', f), btn = $('.be', f), est = $('[data-f-estado]');
  const q = new URLSearchParams(location.search);
  for (const c of $$('[name=q]', f)) if (q.getAll('q').includes(c.dataset.id)) c.checked = true;
  // Desde una demo se llega con la necesidad marcada y una línea que la nombra. Se puede quitar; al venir de otra demo se reemplaza.
  const ref = $('[data-f-ref]', f); let marcada = null;
  const deDemo = a => {
    if (marcada) marcada.checked = false; marcada = null;
    const c = a && $(`[name=q][data-id="${a.dataset.q}"]`, f); if (c && !c.checked) { c.checked = true; marcada = c; }
    f.dataset.demo = a ? `${a.dataset.ctaDemo}: ${a.dataset.ref}` : ''; ref.hidden = !a; $('span', ref).textContent = a ? `Probaste ${a.dataset.ctaDemo}. Lo sumamos al mensaje.` : ''; ver();
  };
  for (const a of $$('[data-cta-demo]')) a.addEventListener('click', () => { deDemo(a); setTimeout(() => n.focus({ preventScroll: true }), 60); });
  $('button', ref).addEventListener('click', () => { deDemo(null); n.focus(); });
  // En las páginas de servicio el mensaje dice por cuál consulta la persona (data-servicio).
  const msj = () => { const e = $$('[name=q]:checked', f).map(x => x.value); return `Hola, soy ${n.value.trim() ? n.value.trim() + '.' : '…'}${f.dataset.servicio ? `\nConsulto por: ${f.dataset.servicio.toLowerCase()}.` : ''}${f.dataset.demo ? `\nProbé el ejemplo de ${f.dataset.demo}.` : ''}${e.length ? `\nQuiero: ${e.join(', ')}.` : ''}${t.value.trim() ? `\n${t.value.trim()}` : ''}`; };
  const ver = () => { sal.textContent = msj(); f.toggleAttribute('data-vacia', !n.value.trim() && !t.value.trim() && !f.dataset.demo && !$('[name=q]:checked', f)); if (n.value.trim()) { er.textContent = ''; n.removeAttribute('aria-invalid'); } };
  const poner = e => { btn.dataset.estado = e; btn.setAttribute('aria-busy', e === 'enviando'); for (const s of $$('span[data-e]', btn)) s.toggleAttribute('data-ver', s.dataset.e === e); };
  f.addEventListener('input', () => { ver(); if (btn.dataset.estado !== 'listo') poner('listo'); });
  ver();
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (btn.dataset.estado === 'enviando') return;
    if (!n.value.trim()) { er.textContent = 'Decinos tu nombre para saber con quién hablamos.'; n.setAttribute('aria-invalid', 'true'); n.focus(); return; }
    const url = `https://wa.me/5491130700900?text=${encodeURIComponent(msj())}`;
    poner('enviando'); est.textContent = 'Abriendo WhatsApp…';
    // Con noopener el navegador devuelve null aunque se abra: se comprueba si la página perdió el foco.
    let salio = false; const marca = () => { salio = true; }; addEventListener('blur', marca, { once: true });
    const v = window.open(url, '_blank', 'noopener');
    setTimeout(() => {
      removeEventListener('blur', marca);
      if (v || salio) { poner('enviado'); est.textContent = 'Listo. Revisá el mensaje en WhatsApp y envialo. Te respondemos personalmente.'; }
      else { poner('error'); const l = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noreferrer', textContent: 'Abrilo desde acá' }); est.replaceChildren('El navegador no dejó abrir WhatsApp. ', l, '.'); }
    }, 700);
  });
}
