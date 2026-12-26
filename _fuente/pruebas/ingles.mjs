// Versión en inglés: el idioma se cambia sin perder el lugar, el contacto arma el mensaje en inglés y los ocho ejemplos no muestran castellano.
import { B, abrir, ok, tarea } from './comun.mjs';
import { IDS, mando } from './demos.mjs';
import { RUTAS } from '../idiomas/en.mjs';
const ES = /\b(el|la|los|las|una|con|que|del|por|tu|se|más|sin|cómo|para|pedidos?|turnos?|hoy|cancelar|mesa|grande|chico|usada|nueva|listo|desde|quiero|hola|proyectos?|cerrar|volver|elegí|ver|sumar)\b|[¿¡«]/i;
const PROPIO = /Gomería del Sur|GOMERÍA|^DEL SUR$|^hola@|Versión en español|en español|Agencia de Acceso a la Información Pública/;
const textos = e => [...e.querySelectorAll('*')].filter(x => !x.closest('script,style')).flatMap(x => [...[...x.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue.trim()), x.getAttribute('aria-label'), x.getAttribute('alt'), x.getAttribute('placeholder')]).filter(Boolean);

tarea('inglés: textos', async () => {
  const p = await abrir(1440, 'claro');
  for (const r of Object.values(RUTAS)) { await p.goto(B + r, { waitUntil: 'domcontentloaded' }); const mal = (await p.locator('html').evaluate(textos)).filter(t => ES.test(t.replace('Los Angeles', '')) && !PROPIO.test(t)); ok(!mal.length, `inglés ${r}`, `queda castellano: ${mal.slice(0, 4).join(' / ')}`); ok(await p.evaluate(() => document.documentElement.lang) === 'en', `inglés ${r}`, 'lang'); }
  await p.context().close();
});
tarea('inglés: cambio de idioma', async () => {
  const d = 'cambio de idioma';
  for (const w of [1440, 390, 320]) { const p = await abrir(w, 'claro');
    for (const [es, en] of Object.entries(RUTAS)) { await p.goto(B + es, { waitUntil: 'domcontentloaded' }); const v = p.locator('.cab .idi'); ok(await v.isVisible() && new URL(await v.evaluate(a => a.href)).pathname === en, d, `${w} ${es} no lleva a ${en}`); if (w === 1440) { await p.goto(B + en, { waitUntil: 'domcontentloaded' }); ok(new URL(await v.evaluate(a => a.href)).pathname === es, d, `${en} no vuelve a ${es}`); } }
    await p.goto(B + '/proyectos/?cat=sistemas'); await p.click('.cab .idi'); await p.waitForURL('**/en/projects/?cat=sistemas'); ok(await p.locator('[data-item]:visible').count() === 2 && /2 projects/.test(await p.textContent('[data-cuenta]')), d, `${w} pierde el filtro`);
    if (w < 800) { await p.click('[data-abre-menu]'); await p.click('.menu .idi-l'); await p.waitForURL('**/proyectos/?cat=sistemas'); ok(true, d, ''); }
    await p.context().close(); }
  const q = await abrir(390, 'claro'); await q.goto(B + '/'); await q.evaluate(() => scrollTo({ top: 900, behavior: 'instant' })); await q.waitForTimeout(400); ok(!await q.isVisible('.cab .idi') && await q.isVisible('.cab__cta'), d, 'en el celular compite con «Hablemos»'); await q.context().close();
});
tarea('inglés: contacto', async () => {
  const d = 'inglés contacto', p = await abrir(390, 'claro'), msj = () => p.textContent('[data-mensaje]');
  await p.goto(B + '/en/services/online-stores/'); await p.click('.be'); ok(/^Tell us your name/.test(await p.textContent('#er-nombre')), d, 'aviso de nombre');
  await p.fill('#nombre', 'Ana'); await p.fill('#detalle', 'I run a bakery.'); let m = await msj(); ok(/^Hi, I[’']m Ana\.\nI[’']m asking about: [a-z ]+\.\nWhat I need: sell or take orders\.\nI run a bakery\.$/.test(m), d, `mensaje: ${m}`);
  await p.evaluate(() => { window.open = u => { window.__u = u; dispatchEvent(new Event('blur')); return null; }; }); await p.click('.be'); await p.waitForTimeout(900); ok((await p.evaluate(() => decodeURIComponent(window.__u))).endsWith(m) && /^Done\./.test(await p.textContent('[data-f-estado]')), d, 'envío');
  ok((await p.$$eval('a[href^="https://wa.me/"]', l => l.map(a => decodeURIComponent(a.href)))).every(u => u.includes('text=Hi Maxi')), d, 'saludo de WhatsApp en castellano');
  await p.goto(B + '/en/?demo=pausa#ejemplos'); const h = mando(p, 'pausa', d); await p.waitForSelector('#dm-pausa[data-lista]');
  await h.c('[data-a=ir][data-v=menu]', '[data-a=abrir][data-p=flat]', '[data-a=agregar]', '[data-a=carro]', '[data-a=pedir]'); await h.tc(/Your order is at the bar!.*ARS 4,200/, 'pedido'); await h.n('[data-a=avanzar]'); await h.tn(/You.*Flat white/, 'el panel no lo recibe');
  await p.click('#dm-pausa [data-cta-demo]'); await p.fill('#nombre', 'Ana'); m = await msj(); ok(/I tried an example, Pausa: /.test(m) && !ES.test(m), d, `mensaje de la demo: ${m}`); await p.context().close();
});
// Uso intensivo de cada ejemplo: muchos toques, con las mismas medidas que en castellano (los textos en inglés miden distinto).
for (const id of IDS) for (const w of [390, 1440]) tarea(`inglés: ejemplo ${id} ${w}`, async () => {
  const d = `inglés ${id} ${w}`, p = await abrir(w, 'claro'); await p.goto(`${B}/en/?demo=${id}#ejemplos`); await p.waitForSelector(`#dm-${id}[data-lista]`); const h = mando(p, id, d), g = p.locator(`#dm-${id}`), vistos = new Set();
  for (let i = 0; i < 60; i++) {
    for (const t of await g.evaluate(textos)) vistos.add(t);
    if (w < 992 && i % 12 === 11) await g.locator(`[data-vista=${i % 24 === 11 ? 'negocio' : 'cliente'}]`).click();
    await g.evaluate((e, i) => { const l = [...e.querySelectorAll('[data-lado] button,[data-lado] label')].filter(b => b.checkVisibility() && !b.disabled && !b.closest('[inert]')); l[(i * 7 + 3) % l.length]?.click(); const n = e.querySelector('[data-txt=nombre]'); if (n && !n.value) { n.value = 'Ana'; n.dispatchEvent(new Event('input', { bubbles: true })); } }, i);
    if (i % 3 === 0) await h.medir(`toque ${i}`);
  }
  const mal = [...vistos].filter(t => ES.test(t) && !PROPIO.test(t)); ok(!mal.length, d, `queda castellano: ${mal.slice(0, 5).join(' / ')}`); ok(!p.malos.length, d, `consola: ${p.malos[0]}`); await p.context().close();
});
