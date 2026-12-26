// Base de las pruebas: navegador, contexto limpio por prueba, controles comunes y la cola que las corre a la vez.
import { readFileSync } from 'node:fs';
const LAB = process.env.NODO_LAB ?? 'C:/NODO/nodo-ui-lab';
const pw = await import(`file:///${LAB}/node_modules/playwright/index.mjs`);
const axe = readFileSync(`${LAB}/node_modules/axe-core/axe.min.js`, 'utf8');
export const B = process.env.SITIO ?? 'http://127.0.0.1:4600', NAV = process.env.NAVEGADOR ?? 'chromium', rapido = process.argv.includes('rapido');
export const b = await pw[NAV].launch(), fallas = [], cuenta = { n: 0 };
export { axe };
export const PAGS_ES = ['/', '/soluciones/', '/servicios/', '/servicios/diseno-web/', '/servicios/landing-pages/', '/servicios/tiendas-online/', '/servicios/cartas-digitales/', '/servicios/sistemas-web/', '/servicios/mantenimiento-web/', '/servicios/presencia-local/', '/servicios/rediseno-web/', '/servicios/diseno-web-a-distancia/', '/proyectos/', '/casos/nativa-estetica/', '/como-trabajamos/', '/contacto/', '/preguntas/', '/terminos/', '/privacidad/', '/404.html'];
// Versión en inglés: la misma página en su dirección de /en/.
export const PAGS_EN = Object.values((await import('../idiomas/en.mjs')).RUTAS), PAGS = [...PAGS_ES, ...PAGS_EN];
// Modo de la construcción: en revisión todo lleva noindex; con PRODUCCION=1 (después de construir --produccion) las comerciales no.
export const PROD = !!process.env.PRODUCCION;
export const ANCHOS = rapido ? [1440, 390] : [1920, 1440, 1024, 768, 390, 320];

export const abrir = async (w, tema, reducido = true, { intro = false, init } = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: w > 800 ? 900 : 844 }, reducedMotion: reducido ? 'reduce' : 'no-preference', hasTouch: w < 800 });
  await c.addInitScript(([t, i]) => { if (!sessionStorage.getItem('prueba')) { sessionStorage.setItem('prueba', '1'); localStorage.setItem('nodo-h-tema', t); if (!i) sessionStorage.setItem('nodo_intro_seen', 'true'); } }, [tema, intro]);
  if (init) await c.addInitScript(init);
  const p = await c.newPage(); p.malos = []; p.externos = [];
  // Independencia: navegar la web comercial no pide nada a otros dominios (ni Supabase, ni analítica, ni fuentes externas).
  p.on('request', r => { const u = r.url(); if (/^https?:/.test(u) && new URL(u).origin !== new URL(B).origin) p.externos.push(u); });
  p.on('console', m => m.type() === 'error' && p.malos.push(m.text())); p.on('pageerror', e => p.malos.push(e.message)); p.on('response', r => r.status() >= 400 && p.malos.push(`${r.status()} ${r.url()}`));
  return p;
};
export const ok = (c, d, m) => { cuenta.n++; if (!c) fallas.push([d, m]); };
export const revisar = async (p, donde, conAxe) => {
  const h = await p.evaluate(() => document.body.scrollHeight); for (let y = 0; y < h; y += 700) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(30); } await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(250);
  const r = await p.evaluate(min => {
    const vis = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }), nom = e => `${e.tagName.toLowerCase()}.${e.className?.baseVal ?? e.className} "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30)}"`;
    return { desborde: document.documentElement.scrollWidth - innerWidth, rotas: [...document.images].filter(i => i.complete && !i.naturalWidth && vis(i)).map(i => i.src),
      chicos: [...document.querySelectorAll('a,button,select,summary,input,textarea,[role=tab]')].filter(e => { if (!vis(e) || e.closest('.saltar')) return false; const q = e.closest('label') ?? e, r = q.getBoundingClientRect(); return r.width > 1 && (r.height < min || r.width < min) && getComputedStyle(e).display !== 'inline'; }).map(nom),
      vivas: document.getAnimations().filter(a => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length, h1: document.querySelectorAll('h1').length,
      titulo: document.title, desc: document.querySelector('meta[name=description]')?.content ?? '', canon: document.querySelector('link[rel=canonical]')?.href ?? '', robots: document.querySelector('meta[name=robots]')?.content ?? '' };
  }, p.viewportSize().width > 800 ? 24 : 43.5);
  if (r.desborde > 0) fallas.push([donde, `desborde horizontal de ${r.desborde}px`]);
  if (r.rotas.length) fallas.push([donde, 'imágenes rotas', r.rotas]);
  if (r.chicos.length) fallas.push([donde, 'objetivos chicos', [...new Set(r.chicos)].slice(0, 6)]);
  if (r.vivas) fallas.push([donde, `${r.vivas} animaciones infinitas con movimiento reducido`]);
  if (r.h1 !== 1) fallas.push([donde, `${r.h1} h1`]);
  const excluida = donde.startsWith('/404.html');
  if (!r.titulo || r.desc.length < 40 || (!excluida && !r.canon.startsWith('https://nododigital.com.ar/')) || /noindex/.test(r.robots) !== (!PROD || excluida)) fallas.push([donde, 'SEO: título, descripción, canónica o indexación', [r.titulo, r.desc.length, r.canon, r.robots]]);
  if (conAxe) { await p.evaluate(axe); const v = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(x => [x.id, x.impact, x.nodes.slice(0, 3).map(n => `${n.target.join(' ')} ${n.any[0]?.data?.contrastRatio ?? ''}`)]))); for (const x of v) fallas.push([donde, `axe ${x[0]} (${x[1]})`, x[2]]); }
  if (p.malos.length) fallas.push([donde, 'consola o red', [...new Set(p.malos)].slice(0, 4)]);
  if (p.externos.length) fallas.push([donde, 'pedidos a otros dominios', [...new Set(p.externos)].slice(0, 4)]);
  cuenta.n++;
};
// WebKit imita a Safari: con Tab solo recorre botones y campos, no enlaces (Opción+Tab, que Playwright no reproduce en Windows). Ahí se exige menos paradas; el foco visible se controla igual.
export const teclado = async r => {
  const p = await abrir(1440, 'claro'); await p.goto(B + r, { waitUntil: 'networkidle' }); const vistos = [], sin = [];
  for (let i = 0; i < 60; i++) { await p.keyboard.press('Tab'); const q = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; e.__i ??= Math.random(); const o = e.matches('.ops input') && e.nextElementSibling || e, et = e.closest('label') ?? e, ve = s => s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; return { i: e.__i, f: ve(getComputedStyle(et)) || ve(getComputedStyle(o)) || ve(getComputedStyle(o, '::after')), t: e.tagName + ' ' + (e.textContent || e.ariaLabel || '').trim().slice(0, 25) }; }); if (!q || vistos.includes(q.i)) break; vistos.push(q.i); if (!q.f) sin.push(q.t); }
  ok(vistos.length > (NAV === 'webkit' ? 2 : 5), r, `teclado: solo ${vistos.length} paradas`); ok(!sin.length, r, `sin foco visible: ${sin.slice(0, 4).join(' / ')}`); await p.context().close();
};
const cache = new Map();
export const enlaces = async (p, lista) => { for (const r of lista) { await p.goto(B + r); for (const u of await p.$$eval('a[href]', l => [...new Set(l.map(a => a.href))])) {
  if (u.startsWith('https://wa.me/')) { ok(/^https:\/\/wa\.me\/5491130700900(\?text=|$)/.test(u), r, `WhatsApp con otro número: ${u}`); continue; }
  if (!u.startsWith(B)) continue; const [x, h] = u.split('#'); if (!cache.has(x)) { const q = await p.request.get(x); cache.set(x, q.ok() ? await q.text() : null); } const t = cache.get(x); ok(t !== null && (!h || t.includes(`id="${h}"`)), r, `enlace roto ${u}`); } } };

const cola = [], solas = [], filtro = process.env.SOLO;
export const tarea = (nombre, f, sola) => { if (!filtro || new RegExp(filtro).test(nombre)) (sola ? solas : cola).push([nombre, f]); };
export const sola = (nombre, f) => tarea(nombre, f, true);
const uno = async ([nombre, f]) => { try { await f(); } catch (e) { fallas.push([nombre, 'se interrumpió', e.message.split('\n').slice(0, 6)]); } };
export const correr = async () => {
  const hilos = +(process.env.HILOS ?? 6), l = [...cola];
  await Promise.all(Array.from({ length: hilos }, async () => { while (l.length) await uno(l.shift()); }));
  await Promise.all(Array.from({ length: +(process.env.HILOS_SOLAS ?? 2) }, async () => { while (solas.length) await uno(solas.shift()); }));
  await b.close();
};
