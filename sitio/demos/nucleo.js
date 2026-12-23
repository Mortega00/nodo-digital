// Motor común de las demos. Cada negocio (pausa.js, barber.js, …) aporta su estado, sus dos vistas y sus acciones;
// acá vive lo que comparten: dibujar sin perder foco ni desplazamiento, el recorrido cliente → negocio, reiniciar,
// el cambio de vista en el celular y la invitación a hablar con NODO.
// Todo vive en memoria y es inventado: no se envía, no se cobra y no se reserva nada.

export const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const REC = '/sitio/recursos/demos';
export const pesos = n => '$\u00a0' + n.toLocaleString('es-AR');
export const esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const ahora = (menos = 0) => new Date(Date.now() - menos * 6e4).toTimeString().slice(0, 5);
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
export const suma = (l, f) => l.reduce((a, x) => a + f(x), 0);

// Próximos cinco días, sin domingos.
export const DIAS = []; for (let d = new Date(); DIAS.length < 5; d.setDate(d.getDate() + 1)) if (d.getDay() !== 0) DIAS.push(new Date(d));
export const nomDia = (i, largo) => i === 0 && DIAS[0].toDateString() === new Date().toDateString() ? (largo ? 'hoy' : 'Hoy') : DIAS[i].toLocaleDateString('es-AR', largo ? { weekday: 'long', day: 'numeric' } : { weekday: 'short' }).replace('.', '');

// --- Piezas de interfaz (texto HTML). `a` es la acción al tocar; `c`, la acción al cambiar un campo. ---
const at = o => Object.entries(o).filter(([, v]) => v !== false && v != null).map(([k, v]) => v === true ? ` ${k}` : ` ${k}="${esc(v)}"`).join('');
export const dt = o => at(Object.fromEntries(Object.entries(o).map(([k, v]) => [`data-${k}`, v])));
export const bot = (texto, a, datos = {}, attrs = {}) => `<button type="button" data-a="${a}"${dt(datos)}${at(attrs)}>${texto}</button>`;
export const cant = (n, a, datos, { min = 1, max = 99, que = '' } = {}) => `<span class="cant">${bot('−', a, { ...datos, d: -1 }, { disabled: n <= min, 'aria-label': `Restar uno${que ? ': ' + que : ''}` })}<output>${n}</output>${bot('+', a, { ...datos, d: 1 }, { disabled: n >= max, 'aria-label': `Sumar uno${que ? ': ' + que : ''}` })}</span>`;
export const radio = (name, valor, activo, cuerpo, { c = 'campo', off = false, aria } = {}) => `<label class="op"><input type="radio" name="${name}" value="${esc(valor)}" data-c="${c}"${activo ? ' checked' : ''}${off ? ' disabled' : ''}${aria ? ` aria-label="${esc(aria)}"` : ''}><span>${cuerpo}</span></label>`;
export const casilla = (name, valor, activo, cuerpo, c = 'campo', off) => `<label class="op"><input type="checkbox" name="${name}" value="${esc(valor)}" data-c="${c}"${activo ? ' checked' : ''}${off ? ' disabled' : ''}><span>${cuerpo}</span></label>`;
export const dias = (name, i, c = 'campo') => `<div class="dias">${DIAS.map((d, k) => radio(name, k, k === +i, `${nomDia(k)}<b>${d.getDate()}</b>`, { c, aria: nomDia(k, true) })).join('')}</div>`;
export const horas = (name, lista, sel, libre, c = 'campo') => `<div class="horas">${lista.map(h => { const ok = libre(h); return radio(name, h, h === sel, h, { c, off: !ok, aria: `${h}${ok ? ', libre' : ', ocupado'}` }); }).join('')}</div>`;
// Pestañas: flechas, Inicio y Fin las maneja el motor.
export const tabs = (rotulo, lista, activo, a, clase = 'seg') => `<div class="${clase}" role="tablist" aria-label="${rotulo}">${lista.map(([id, t, n]) => `<button type="button" role="tab" data-a="${a}" data-v="${id}" data-k="t-${a}-${id}" aria-selected="${id === activo}" tabindex="${id === activo ? 0 : -1}">${t}${n != null && n !== '' ? `<span class="n">${n}</span>` : ''}</button>`).join('')}</div>`;
export const cerrar = (a, que) => bot('×', a, {}, { class: 'x', 'aria-label': `Cerrar ${que}` });
// Confirmación en el lugar: el botón se convierte en "¿Seguro? Sí / No". Una sola abierta por vez (s.conf).
export const conf = (s, clave, etiqueta, pregunta, si, a, datos, aria) => s.conf === clave
  ? `<span class="conf" data-k="cf-${clave}"><span class="conf__p">${pregunta}</span>${bot(si, a, datos, { class: 'conf__si' })}${bot('No', '_no', { clave }, { class: 'conf__no', 'data-foco': true })}</span>`
  : bot(etiqueta, '_conf', { clave }, { class: 'quitar', 'aria-label': aria, 'data-vuelve': clave });
export const listo = (titulo, texto, acciones, extra = '') => `<div class="listo" data-k="listo" tabindex="-1" data-foco><span class="listo__ok" aria-hidden="true"></span><h4>${titulo}</h4><p>${texto}</p>${extra}<div class="listo__a">${acciones}</div></div>`;
// Seguimiento: el cliente ve el estado que el negocio marca en su panel.
export const pasos = (lista, i) => `<ol class="etapas" aria-label="Estado">${lista.map((t, k) => `<li${k <= i ? ' data-si' : ''}${k === i ? ' aria-current="step"' : ''}>${t}</li>`).join('')}</ol>`;
const PANEL = bot('Ver cómo lo recibe el negocio', '_panel', {}, { class: 'b b--li solo-cel' });
export const verPanel = PANEL;

// --- Dibujar: actualiza solo lo que cambió, así no se pierden foco, desplazamiento, imágenes ni animaciones. ---
function igualar(viejo, nuevo) {
  const claves = new Map(); for (const n of viejo.children) if (n.dataset.k) claves.set(n.dataset.k, n);
  let ref = viejo.firstChild;
  for (const n of [...nuevo.childNodes]) {
    const k = n.dataset?.k, m = k ? claves.get(k) : ref && !ref.dataset?.k && ref.nodeName === n.nodeName ? ref : null;
    if (m && m.nodeName === n.nodeName) { if (m === ref) ref = ref.nextSibling; else viejo.insertBefore(m, ref); pasar(m, n); } else viejo.insertBefore(n, ref);
  }
  while (ref) { const s = ref.nextSibling; ref.remove(); ref = s; }
}
function pasar(m, n) {
  if (m.nodeType !== 1) { if (m.nodeValue !== n.nodeValue) m.nodeValue = n.nodeValue; return; }
  for (const a of [...m.attributes]) if (!n.hasAttribute(a.name)) m.removeAttribute(a.name);
  for (const a of n.attributes) if (m.getAttribute(a.name) !== a.value) m.setAttribute(a.name, a.value);
  if (m.nodeName === 'INPUT') { if (/radio|checkbox/.test(m.type)) m.checked = n.hasAttribute('checked'); else if (m.value !== n.value) m.value = n.value; return; }
  if (m.nodeName === 'TEXTAREA') { if (m.value !== n.value) m.value = n.value; return; }
  igualar(m, n);
  if (m.nodeName === 'SELECT') { const o = [...m.options].findIndex(o => o.hasAttribute('selected')); m.selectedIndex = Math.max(0, o); }
}
const poner = (caja, html) => { const t = document.createElement('template'); t.innerHTML = html; igualar(caja, t.content); };

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const enDosColumnas = () => innerWidth >= 992;

// Hilos entre el celular y el panel: un brillo los recorre hacia el negocio (o de vuelta, cuando el negocio responde).
const HILOS = ['M0 40 C34 40 40 96 80 96', 'M0 110 C30 110 50 110 80 110', 'M0 180 C34 180 40 124 80 124'];
const hilo = `<div class="dm__hilo" aria-hidden="true"><svg viewBox="0 0 80 220" width="80" height="220">${HILOS.map(d => `<path d="${d}"/><path class="luz" d="${d}" pathLength="100"/>`).join('')}</svg></div>`;

/** Monta una demo dentro de `caja`. `def` = { id, tel, pan, nuevo, cliente, negocio, acciones, cambios, novedades }. */
export function montar(caja, def, { avisarCTA }) {
  let s, espera = 0;
  caja.innerHTML = `<div class="dm__vistas" role="group" aria-label="Qué lado ver"><button type="button" data-vista="cliente" aria-pressed="true">Lo que ve tu cliente</button><button type="button" data-vista="negocio" aria-pressed="false">Lo que ves vos <span class="n" data-nov hidden></span></button></div>
<div class="dm__g" data-ver="cliente"><div class="tel" role="region" aria-label="${esc(def.tel)}"><div class="tel__m" data-lado="cliente" tabindex="-1"></div></div>${hilo}<div class="neg" role="region" aria-label="${esc(def.pan)}" data-lado="negocio" tabindex="-1"></div></div>
<p class="oculto" role="status" data-aviso></p>`;
  const g = $('.dm__g', caja), cli = $('[data-lado=cliente]', caja), neg = $('[data-lado=negocio]', caja), aviso = $('[data-aviso]', caja), nov = $('[data-nov]', caja);

  const pintarCli = () => poner(cli, def.cliente(s));
  const pintarNeg = () => { poner(neg, def.negocio(s)); };
  const pintar = () => { pintarCli(); if (!espera) pintarNeg(); };
  // Lo que acaba de llegar tiene que verse: se desplaza solo la lista del panel, nunca la página.
  const mostrarNuevo = () => { const e = $('[data-nuevo]', neg); if (!e) return; let c = e.parentElement; while (c !== neg && !(c.scrollHeight > c.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(c).overflowY))) c = c.parentElement; if (c === neg) return; const r = e.getBoundingClientRect(), q = c.getBoundingClientRect(); if (r.top < q.top || r.bottom > q.bottom) c.scrollTo({ top: c.scrollTop + r.top - q.top - Math.max(8, (q.height - r.height) / 2), behavior: quieto.matches ? 'auto' : 'smooth' }); };
  const verNov = n => { nov.hidden = !n; nov.textContent = n ? `${n}` : ''; if (n) nov.setAttribute('aria-label', plural(n, 'novedad', 'novedades')); };
  let novedades = 0;

  const correr = vuelta => {
    if (quieto.matches || !enDosColumnas()) return 0;
    $$('.luz', g).forEach((p, i) => p.animate([{ strokeDashoffset: vuelta ? -100 : 22, opacity: 1 }, { strokeDashoffset: vuelta ? 22 : -100, opacity: 1 }], { duration: 620, delay: i * 70, easing: 'cubic-bezier(.4,0,.2,1)' }));
    return 460;
  };
  const vista = (v, foco) => {
    g.dataset.ver = v; for (const b of $$('[data-vista]', caja)) b.setAttribute('aria-pressed', b.dataset.vista === v);
    if (v === 'negocio') { if (novedades) mostrarNuevo(); novedades = 0; verNov(0); }
    if (!enDosColumnas()) { const t = $('.dm__vistas', caja), cab = 72, y = t.getBoundingClientRect().top; if (y < cab || foco) scrollTo({ top: scrollY + y - cab - 8, behavior: quieto.matches ? 'auto' : 'smooth' }); }
    if (foco) (v === 'negocio' ? neg : cli).focus({ preventScroll: true });
  };

  const api = {
    get s() { return s; },
    avisar: t => { aviso.textContent = ''; aviso.textContent = t; },
    // Algo sale del celular: la confirmación se ve enseguida; el panel lo recibe cuando el hilo llega.
    enviar(texto) {
      const ms = correr(false); clearTimeout(espera); espera = 0;
      if (ms) espera = setTimeout(() => { espera = 0; pintarNeg(); mostrarNuevo(); }, ms); else queueMicrotask(mostrarNuevo);
      if (g.dataset.ver === 'cliente') { novedades++; verNov(novedades); nov.classList.remove('late'); void nov.offsetWidth; nov.classList.add('late'); }
      api.avisar(texto); s.probado = true; avisarCTA(true);
    },
    // El negocio responde y el cliente lo ve en su celular.
    responder(texto) { correr(true); if (texto) api.avisar(texto); s.probado = true; avisarCTA(true); },
    foco: sel => { s.foco = sel; },
  };
  const propias = {
    _conf: d => { s.conf = d.clave; }, _no: d => { s.conf = null; s.foco = `[data-vuelve="${d.clave}"]`; },
    _panel: () => vista('negocio', true),
  };
  const tras = (lado, antes) => {
    pintar();
    const dest = s.foco && $(s.foco, caja); s.foco = null;
    const nuevoFoco = $$('[data-foco]', lado).find(e => !antes.has(e));
    if (dest) dest.focus({ preventScroll: false }); else if (nuevoFoco) nuevoFoco.focus({ preventScroll: true });
    else if (!document.activeElement || document.activeElement === document.body) lado.focus({ preventScroll: true });
  };
  const hacer = (f, e, el) => {
    const lado = el.closest('[data-lado]'), antes = new Set($$('[data-foco]', lado));
    const n = el.dataset.a ?? el.dataset.c; if (!/^_/.test(n)) s.conf = null;
    f(el.dataset, api, el, s); tras(lado, antes);
  };
  g.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const f = propias[b.dataset.a] ?? def.acciones[b.dataset.a]; if (f) hacer(f, e, b);
  });
  g.addEventListener('change', e => { const f = e.target.dataset.c && (def.cambios?.[e.target.dataset.c] ?? (e.target.dataset.c === 'campo' ? (d, a, el) => { s[el.name] = el.type === 'checkbox' ? el.checked : el.value; } : null)); if (f) hacer(f, e, e.target); });
  // Los textos se guardan mientras se escriben, sin redibujar.
  g.addEventListener('input', e => { const n = e.target.dataset.txt; if (n) { s[n] = e.target.value; def.escribir?.(n, s, e.target); } });
  g.addEventListener('submit', e => { e.preventDefault(); const b = $('[data-a][data-env]', e.target); b?.click(); });
  g.addEventListener('keydown', e => {
    const t = e.target.closest('[role=tab]');
    if (t) {
      const l = $$('[role=tab]', t.closest('[role=tablist]')), k = l.indexOf(t), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      const n = d ? l[(k + d + l.length) % l.length] : e.key === 'Home' ? l[0] : e.key === 'End' ? l.at(-1) : null;
      if (n) { e.preventDefault(); const kk = n.dataset.k; n.click(); $(`[data-k="${kk}"]`, g)?.focus(); }
    }
    if (e.key === 'Escape') {
      if (s.conf) { const c = s.conf; s.conf = null; s.foco = `[data-vuelve="${c}"]`; tras(e.target.closest('[data-lado]') ?? cli, new Set()); e.stopPropagation(); }
      else { const x = $('.x', e.target.closest('[data-lado]') ?? cli); if (x) { x.click(); e.stopPropagation(); } }
    }
  });
  for (const b of $$('[data-vista]', caja)) b.addEventListener('click', () => vista(b.dataset.vista));

  const reiniciar = () => { clearTimeout(espera); espera = 0; s = { conf: null, foco: null, ...def.nuevo() }; novedades = 0; verNov(0); cli.replaceChildren(); neg.replaceChildren(); pintar(); vista('cliente'); avisarCTA(false); };
  s = { conf: null, foco: null, ...def.nuevo() }; pintar();
  return { reiniciar: () => { reiniciar(); api.avisar('El ejemplo volvió a empezar.'); }, probado: () => !!s.probado };
}
