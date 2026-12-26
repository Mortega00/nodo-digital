// Pruebas de la web comercial (rama web-comercial-h).
// Uso: node _fuente/servir.mjs 4600 (en otra terminal) y después node _fuente/pruebas/probar.mjs [rapido]
// El repositorio no tiene dependencias propias: Playwright y axe-core salen de NODO UI Lab (variable NODO_LAB para cambiar la ruta).
// Navegadores: NAVEGADOR=chromium (por defecto), firefox o webkit. SOLO=texto corre las pruebas cuyo nombre coincide. HILOS=6 cuántas van a la vez.
import { writeFileSync, mkdirSync } from 'node:fs';
import { b, B, NAV, PROD, PAGS, ANCHOS, rapido, abrir, ok, revisar, teclado, enlaces, fallas, cuenta, tarea, sola, correr } from './comun.mjs';
import './demos.mjs';
import './ingles.mjs';
import { PAGS_AL, ANCHOS_AL, medir } from './alineacion.mjs';

// 1. Cada página en cada ancho y tema: desborde, imágenes, objetivos táctiles, movimiento reducido, SEO, axe y consola.
for (const w of ANCHOS) for (const t of ['claro', 'oscuro']) for (const r of PAGS) tarea(`página ${r} ${w} ${t}`, async () => { const p = await abrir(w, t); await p.goto(B + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(300); await revisar(p, `${r} ${w} ${t}`, w === 1440 || w === 390); await p.context().close(); });
// 2. Teclado: foco visible en cada parada.
for (const r of PAGS) tarea(`teclado ${r}`, () => teclado(r));

tarea('Selector de necesidades', async () => { // Selector de necesidades
  const d = 'selector', p = await abrir(1440, 'claro'); await p.goto(B + '/'); await p.waitForTimeout(300);
  const visibles = () => p.$$eval('[data-panel]', l => l.filter(x => !x.hasAttribute('data-oculto')).map(x => x.dataset.panel));
  ok((await visibles()).join() === 'encontrar', d, 'arranca con más de un panel');
  await p.focus('#nt-encontrar'); await p.keyboard.press('ArrowDown'); ok((await visibles()).join() === 'mostrar', d, 'la flecha no cambia de opción');
  await p.keyboard.press('End'); await p.waitForTimeout(400); ok((await visibles()).join() === 'nose' && await p.isVisible('#np-nose .nodi'), d, 'Fin no llega a NODI');
  ok(await p.locator('[data-panel] a.btn[href^="/contacto/?q="]').count() === 6, d, 'alguna necesidad no tiene su botón al contacto');
  await p.click('#nt-turnos'); await p.click('#np-turnos [data-ir-demo]'); await p.waitForSelector('#dm-barber[data-lista]'); ok(await p.isVisible('#dm-barber [data-lado=cliente]') && await p.locator('.dm:visible').count() === 1, d, '"Probarlo acá" no abre la barbería');
  await p.context().close();
});
sola('Portada', async () => { // Portada: sin la N giratoria, hilos detrás del contenido y sin botón flotante de pausa
  const d = 'portada', p = await abrir(390, 'oscuro', false); await p.goto(B + '/'); await p.waitForTimeout(2500);
  ok(await p.locator('.hero .n-grande, .hero__n, .hero__pausa, [data-pausa]').count() === 0, d, 'queda la N del hero o el botón flotante');
  const [hi, h1, bt] = await Promise.all([p.locator('.hero__hilos').boundingBox(), p.locator('h1').boundingBox(), p.locator('.hero .btn').last().boundingBox()]);
  ok(hi && hi.y <= h1.y && hi.y + hi.height >= bt.y + bt.height, d, 'los hilos no cubren título y botones en el celular');
  ok(await p.$eval('.hero__hilos', e => getComputedStyle(e).pointerEvents === 'none' || getComputedStyle(e).zIndex < 0), d, 'los hilos pueden tapar toques');
  await p.context().close();
  for (const red of [true]) { const q = await abrir(1440, 'oscuro', red); await q.goto(B + '/'); await q.waitForTimeout(2000); ok(await q.evaluate(() => document.documentElement.dataset.hilos) !== 'vivo' && await q.isVisible('[data-quieto=oscuro]'), 'hilos reducido', 'anima con movimiento reducido o falta la imagen fija'); await q.context().close(); }
});
sola('Control global de movimiento', async () => { // Control global de movimiento: pausa título, cinta y clientes, y se recuerda
  const d = 'pausar animaciones', p = await abrir(1440, 'claro', false); await p.goto(B + '/'); await p.waitForTimeout(400);
  await p.click('[data-movimiento]'); ok(await p.getAttribute('[data-movimiento]', 'aria-pressed') === 'true', d, 'no se anuncia');
  const ver = () => p.$eval('[data-loop] [data-ver]', e => e.textContent); const a = await ver(); await p.waitForTimeout(3200); ok(await ver() === a, d, 'el título sigue rotando');
  ok(await p.$eval('.cinta__v', e => getComputedStyle(e).animationPlayState) === 'paused', d, 'la cinta sigue');
  ok(await p.$eval('.cinta--cli .cinta__v', e => getComputedStyle(e).animationPlayState) === 'paused', d, 'los clientes siguen');
  await p.goto(B + '/proyectos/'); ok(await p.evaluate(() => document.documentElement.dataset.mov) === 'pausa', d, 'no se recuerda al navegar');
  await p.click('[data-movimiento]'); ok(await p.evaluate(() => localStorage.getItem('nodo-movimiento')) === null, d, 'no se puede reanudar');
  await p.context().close();
});
sola('Cintas', async () => { // Cintas: sin botones; se detienen con el cursor (solo mouse) o el dedo, y siguen solas desde el mismo punto
  const d = 'cintas', p = await abrir(1440, 'claro', false); await p.goto(B + '/');
  ok(await p.locator('.cinta button, [data-cinta-btn], [data-recorrido-btn]').count() === 0, d, 'quedan botones de pausa');
  const anim = s => p.locator(s).first().evaluate(e => { const a = e.querySelector('.cinta__v').getAnimations()[0]; return a ? [a.playState, a.currentTime] : ['sin animación', 0]; });
  for (const s of ['.cinta:not(.cinta--cli)', '.cinta--cli']) {
    const c = p.locator(s).first(); await c.scrollIntoViewIfNeeded(); await p.mouse.move(5, 5); await p.waitForTimeout(200);
    ok((await anim(s))[0] === 'running', d, `${s} no arranca sola`);
    await c.hover(); await p.waitForTimeout(150); const [e1, t1] = await anim(s); await p.waitForTimeout(400); const [, t2] = await anim(s);
    ok(e1 === 'paused' && t1 === t2, d, `${s} no se detiene con el cursor`);
    await p.mouse.move(5, 5); await p.waitForTimeout(500); const [e3, t3] = await anim(s);
    ok(e3 === 'running' && t3 > t2 && t3 < t2 + 1500, d, `${s} no sigue desde el mismo punto al retirar el cursor`);
  }
  const visibles = await p.locator('.cinta--cli ul:not([aria-hidden]) > li:not([aria-hidden]) .cli__i').evaluateAll(l => l.map(e => e.getAttribute('aria-label') || e.querySelector('img').alt));
  ok(JSON.stringify(visibles) === JSON.stringify(['NATIVA Estética', 'Gloria Seimandi', 'Almas Lindas', 'CAVA366', 'Al Taglio']), d, `los clientes para lectores de pantalla no son los cinco reales: ${visibles}`);
  ok(await p.locator('.cinta--cli img').evaluateAll(l => l.every(i => /\/clientes\/(nativa|gloria|almas|cava|taglio)\.webp$/.test(i.src))), d, 'hay un logo que no es de un cliente real');
  ok(await p.locator('.cinta--cli img').evaluateAll(l => l.every(i => !i.complete || i.naturalWidth > 0)), d, 'falta un logo');
  ok(await p.locator('.cli__n, .cli__l').count() === 0, d, 'quedan tarjetas con nombre o iniciales');
  await p.context().close();
  // Celular: un toque detiene mientras dura y nunca la deja detenida
  const t = await abrir(390, 'claro', false); await t.goto(B + '/');
  for (const s of ['.cinta:not(.cinta--cli)', '.cinta--cli']) {
    const c = t.locator(s).first(); await c.scrollIntoViewIfNeeded();
    const est = () => c.evaluate(e => e.querySelector('.cinta__v').getAnimations()[0]?.playState);
    await c.evaluate(e => e.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }))); ok(await est() === 'paused', `${d} táctil`, `${s} no se detiene mientras se toca`);
    await c.evaluate(e => e.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true }))); ok(await est() === 'running', `${d} táctil`, `${s} no sigue al levantar el dedo`);
    await c.evaluate(e => e.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }))); await c.evaluate(e => e.dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch', bubbles: true })));
    ok(await est() === 'running', `${d} táctil`, `${s} queda detenida al desplazar`);
    const box = await (s === '.cinta--cli' ? c.locator('span.cli__i').first() : c).boundingBox(); await t.touchscreen.tap(box.x + Math.min(40, box.width / 2), box.y + box.height / 2); await t.waitForTimeout(400);
    ok(await est() === 'running', `${d} táctil`, `${s} queda detenida después de un toque`);
  }
  await t.context().close();
});
sola('Bienvenida', async () => { // Bienvenida: una vez por sesión, solo en la portada, y no bloquea
  const d = 'bienvenida', p = await abrir(1440, 'oscuro', false, { intro: true }); await p.goto(B + '/', { waitUntil: 'commit' }); await p.waitForSelector('[data-intro]', { state: 'attached', timeout: 3000 }).catch(() => {});
  ok(await p.locator('div[data-intro]').count() === 1, d, 'no aparece la primera vez'); await p.waitForTimeout(2600); ok(await p.locator('div[data-intro]:visible').count() === 0, d, 'no se retira sola');
  const usable = pg => pg.evaluate(() => { const h = document.querySelector('h1'), b = document.querySelector('.hero .btn'), r = b.getBoundingClientRect();
    return !document.documentElement.hidden && h.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.btn') === b && getComputedStyle(document.body).overflow !== 'hidden'; });
  ok(await usable(p), d, 'después de la bienvenida la portada no queda visible e interactiva');
  await p.goto(B + '/soluciones/'); await p.goto(B + '/'); ok(await p.locator('div[data-intro]:visible').count() === 0, d, 'se repite al volver');
  await p.context().close();
  { // Si app.js no carga, la cabeza retira la bienvenida igual
    const r = await abrir(390, 'claro', false, { intro: true }); await r.route('**/sitio/app.js', x => x.abort()); await r.goto(B + '/'); await r.waitForTimeout(4600);
    ok(await r.locator('div.intro:visible').count() === 0 && await r.locator('h1').isVisible(), d, 'sin app.js la bienvenida bloquea la portada'); await r.context().close(); }
  { // Carga lenta: app.js tarda 3 s
    const r = await abrir(390, 'oscuro', false, { intro: true }); await r.route('**/sitio/app.js', async x => { await new Promise(f => setTimeout(f, 3000)); await x.continue(); }); await r.goto(B + '/'); await r.waitForTimeout(5000);
    ok(await usable(r), d, 'con carga lenta la portada no queda usable'); await r.context().close(); }
  { // Interrumpirla con un toque o al cambiar de pestaña
    const r = await abrir(1440, 'claro', false, { intro: true }); await r.goto(B + '/'); await r.waitForTimeout(500); await r.mouse.click(700, 450); await r.waitForTimeout(300);
    ok(await r.locator('div.intro:visible').count() === 0 && await usable(r), d, 'un toque no la interrumpe'); await r.context().close();
    const v = await abrir(1440, 'claro', false, { intro: true }); await v.goto(B + '/'); await v.waitForTimeout(400); await v.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await v.waitForTimeout(200);
    ok(await v.locator('div.intro:visible').count() === 0 && await usable(v), d, 'cambiar de pestaña no la retira'); await v.context().close(); }
  const q = await abrir(1440, 'oscuro', true, { intro: true }); await q.goto(B + '/'); ok(await q.locator('div[data-intro]:visible').count() === 0, d, 'aparece con movimiento reducido'); await q.context().close();
});
for (const [u, fecha, espera] of [['/?temporada=ninguna', null, false], ['/?temporada=navidad', null, true], ['/', '2026-12-26T23:59:00-03:00', true], ['/', '2026-12-27T00:00:00-03:00', false], ['/', '2027-01-15T12:00:00-03:00', false]]) tarea('Navidad', async () => { // Navidad: encendido, apagado y fin automático el 27/12 a las 0 (Argentina)
  const d = `navidad ${fecha ?? u}`, p = await abrir(1440, 'claro', true, { init: fecha ? `{const t=Date.parse('${fecha}');Date.now=()=>t}` : undefined }); await p.goto(B + u);
  const s = await p.evaluate(() => ({ t: document.documentElement.dataset.temporada, n: getComputedStyle(document.querySelector('.marca__n')).display, g: getComputedStyle(document.querySelector('.marca__nav')).display }));
  ok((s.t === 'navidad') === espera, d, `temporada ${s.t}`); ok(espera ? s.n === 'none' && s.g !== 'none' : s.n !== 'none' && s.g === 'none', d, `logo equivocado ${JSON.stringify(s)}`);
  await p.context().close();
});
tarea('Portada comercial', async () => { // Un bloque por idea, en este orden, y lo que se mudó sigue en su página
  const d = 'portada comercial', p = await abrir(390, 'claro'); await p.goto(B + '/');
  ok(await p.$$eval('main > section', l => l.map(s => s.id || s.className.split(' ').pop()).join()) === 'hero,necesidad,proyectos,cli,ejemplos,como,contacto', d, 'cambió el orden de los bloques');
  ok(await p.locator('#soluciones').count() === 1 && await p.locator('.trato li').count() === 3, d, 'falta el ancla de soluciones o las tres condiciones');
  // 26/12/2026: la portada medía 18 pantallas de celular. Este tope evita que vuelva a crecer sin que se note.
  const alto = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight); ok(alto < 9.5, d, `la portada volvió a crecer: ${alto.toFixed(1)} pantallas`);
  // «Hablemos» en la cabecera: aparece al bajar, lleva al contacto y no está en la propia página de contacto.
  const cta = p.locator('.cab__cta'); ok(!await cta.isVisible(), d, 'el botón de la cabecera compite con los de la portada'); await p.evaluate(() => scrollTo({ top: 900, behavior: 'instant' })); await p.waitForTimeout(400); ok(await cta.isVisible(), d, 'el contacto de la cabecera no aparece al bajar');
  // La vista previa del mensaje aparece recién cuando hay algo escrito.
  ok(!await p.isVisible('.f__vista'), d, 'la vista previa vacía ocupa lugar'); await p.fill('#nombre', 'Ana'); ok(await p.isVisible('.f__vista'), d, 'la vista previa no aparece');
  await cta.click(); await p.waitForURL('**/contacto/'); ok(!await p.locator('.cab__cta').isVisible(), d, 'se repite en contacto'); await p.context().close();
});
tarea('Soluciones: detalles plegados', async () => {
  const d = 'soluciones plegadas', p = await abrir(390, 'claro'); await p.goto(B + '/soluciones/', { waitUntil: 'networkidle' }); const v = () => p.$$eval('[data-pliega]', l => l.map(x => +x.open).join(''));
  ok(await v() === '00000', d, 'en el celular arrancan abiertos'); await p.locator('[data-pliega] summary').first().click(); ok(await v() === '10000' && await p.getByText('ve que cubris su zona').waitFor({ timeout: 3000 }).then(() => true, () => false), d, 'no se abren');
  await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForTimeout(150); ok(await v() === '11111', d, 'en computadora queda contenido escondido'); await p.context().close();
});
tarea('Menú de celular', async () => { // Menú de celular
  const d = 'menú', p = await abrir(390, 'claro'); await p.goto(B + '/soluciones/'); await p.click('[data-abre-menu]');
  ok(await p.isVisible('dialog[data-menu]') && await p.evaluate(() => document.querySelector('dialog[data-menu]').contains(document.activeElement)), d, 'no abre o el foco no entra');
  ok(await p.getAttribute('dialog[data-menu] a[href="/soluciones/"]', 'aria-current') === 'page', d, 'no marca la página actual');
  await p.keyboard.press('Escape'); ok(await p.isHidden('dialog[data-menu]') && await p.evaluate(() => document.activeElement.matches('[data-abre-menu]')), d, 'Escape no cierra o el foco no vuelve');
  await p.context().close();
});
for (const red of [false, true]) tarea(`Tema${red ? " reducido" : ""}`, async () => { // Tema
  const d = `tema${red ? ' reducido' : ''}`, p = await abrir(390, 'claro', red); await p.goto(B + '/');
  await p.click('[data-tema-btn]'); await p.waitForTimeout(700); ok(await p.evaluate(() => document.documentElement.dataset.tema) === 'oscuro', d, 'no cambia');
  ok(await p.getAttribute('[data-tema-btn]', 'aria-label') === 'Cambiar a tema claro' && await p.evaluate(() => localStorage.getItem('nodo-h-tema')) === 'oscuro', d, 'etiqueta o preferencia');
  await p.goto(B + '/proyectos/', { waitUntil: 'domcontentloaded' }); ok(await p.evaluate(() => document.documentElement.dataset.tema) === 'oscuro', d, 'no se aplica al navegar');
  await p.context().close();
});
sola('Proyectos', async () => { // Proyectos: filtros, ficha, recorrido grabado y origen de cada proyecto
  const d = 'proyectos', p = await abrir(1440, 'claro', false); await p.goto(B + '/proyectos/'); await p.waitForTimeout(300);
  const vis = () => p.locator('[data-item]:visible').count();
  ok(await vis() === 13, d, 'no son 13'); await p.click('.chips--fil label:has([value=sistemas])'); await p.waitForTimeout(500); ok(await vis() === 2 && p.url().includes('cat=sistemas'), d, 'filtro de sistemas');
  await p.click('.chips--fil label:has([value=""])'); await p.waitForTimeout(500);
  await p.click('[data-ficha=gloria]'); ok((await p.textContent('[data-dialogo-ficha]')).includes('Trabajo para un cliente') && p.url().includes('p=gloria'), d, 'ficha de cliente');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(await p.isHidden('[data-dialogo-ficha]') && !p.url().includes('p='), d, 'Escape no cierra');
  for (const id of ['plancha', 'pausa']) { await p.goto(B + `/proyectos/?p=${id}`); await p.waitForTimeout(2000);
    ok(await p.$eval('[data-dialogo-ficha] [data-recorrido]', v => !v.paused && v.readyState >= 2), d, `${id}: el recorrido no se reproduce`);
    await p.hover('[data-dialogo-ficha] [data-recorrido]'); await p.waitForTimeout(200); ok(await p.$eval('[data-dialogo-ficha] [data-recorrido]', v => v.paused), d, `${id}: no se detiene con el cursor`);
    await p.mouse.move(2, 2); await p.waitForTimeout(400); ok(await p.$eval('[data-dialogo-ficha] [data-recorrido]', v => !v.paused), d, `${id}: no sigue al retirar el cursor`);
    ok((await p.textContent('[data-dialogo-ficha]')).includes('Negocio inventado por NODO'), d, `${id}: no dice que es una demo`); }
  await p.goto(B + '/proyectos/?p=horno'); ok(!(await p.textContent('[data-dialogo-ficha]')).match(/taglio/i), d, 'la pizzería no está anonimizada');
  await p.context().close();
  const q = await abrir(1440, 'claro', true); await q.goto(B + '/proyectos/?p=plancha'); await q.waitForTimeout(1200); ok(await q.$eval('[data-recorrido]', v => v.paused), d, 'el recorrido arranca con movimiento reducido'); await q.context().close();
  const r = await abrir(1440, 'claro'); await r.goto(B + '/proyectos/'); ok(!(await r.content()).match(/Fuego Club|Rorden|Almas Lindas|AL TAGLIO/i), d, 'quedan proyectos retirados o sin autorización'); await r.context().close();
});
for (const caso of ['ok', 'bloqueado']) tarea('Contacto', async () => { // Contacto: valida, arma el mensaje y abre WhatsApp
  const d = `contacto ${caso}`, p = await abrir(390, 'claro'); await p.goto(B + '/contacto/?q=turnos');
  ok(await p.isChecked('[data-id=turnos]'), d, 'lo elegido no llega desde la dirección');
  const caja = () => p.$eval('.be', e => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)].join()), c0 = await caja();
  await p.click('.be'); ok(await p.getAttribute('#nombre', 'aria-invalid') === 'true', d, 'no avisa que falta el nombre');
  await p.fill('#nombre', 'Ana'); await p.fill('#detalle', 'Tengo una peluquería.');
  ok((await p.textContent('[data-mensaje]')) === 'Hola, soy Ana.\nQuiero: organizar turnos.\nTengo una peluquería.', d, 'mensaje incorrecto');
  await p.evaluate(c => { window.open = u => { window.__u = u; if (c === 'ok') dispatchEvent(new Event('blur')); return null; }; }, caso);
  await p.click('.be'); await p.waitForTimeout(900); ok(await p.getAttribute('.be', 'data-estado') === (caso === 'ok' ? 'enviado' : 'error') && await caja() === c0, d, 'estado final o tamaño del botón');
  ok((await p.evaluate(() => window.__u)).startsWith('https://wa.me/5491130700900?text='), d, 'WhatsApp con otro número');
  ok(await p.locator('#commercial-contact-form, [data-advisor], #advisor').count() === 0, d, 'quedan el formulario o el asesor anteriores');
  await p.context().close();
});
tarea('Contacto desde una página de servicio', async () => { // Contacto desde una página de servicio: la necesidad llega marcada y el mensaje dice el servicio
  const d = 'contacto servicio', p = await abrir(390, 'claro'); await p.goto(B + '/servicios/tiendas-online/');
  ok(await p.isChecked('[data-id=vender]'), d, 'no llega marcada la necesidad del servicio');
  await p.fill('#nombre', 'Ana');
  ok((await p.textContent('[data-mensaje]')) === 'Hola, soy Ana.\nConsulto por: tiendas online y catálogos digitales.\nQuiero: vender o tomar pedidos.', d, `mensaje incorrecto: ${await p.textContent('[data-mensaje]')}`);
  await p.context().close();
});
tarea('Sin JavaScript las páginas de servicio se leen completas (el contenido no depende de scripts)', async () => { // Sin JavaScript las páginas de servicio se leen completas (el contenido no depende de scripts)
  const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }), p = await c.newPage(); await p.goto(B + '/servicios/cartas-digitales/');
  ok((await p.textContent('h1')).includes('Cartas digitales') && (await p.content()).includes('¿Tengo que cambiar el QR si cambio la carta?') && await p.locator('.mini a').count() === 4, 'sin JS servicio', 'título, preguntas o ejemplos'); await c.close();
});
tarea('Sin JavaScript todo se lee', async () => { // Sin JavaScript todo se lee
  const c = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }), p = await c.newPage(); await p.goto(B + '/');
  ok((await p.textContent('h1')).includes('que tu negocio necesita') && await p.locator('[data-panel]:visible').count() === 6, 'sin JS', 'título o necesidades'); await c.close();
});
tarea('Equipo', async () => { // Equipo: perfil y foto original
  const d = 'equipo', p = await abrir(390, 'claro'); await p.goto(B + '/como-trabajamos/');
  await p.click('main [data-abre-perfil=maximiliano]'); await p.click('[data-perfil=maximiliano] [data-abre-foto]'); await p.waitForTimeout(600);
  ok(await p.$eval('[data-visor-img]', i => i.naturalWidth > 900 && i.src.includes('/assets/team/')), d, 'el visor no muestra el original');
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); ok(await p.isHidden('[data-perfil=maximiliano]'), d, 'Escape no cierra');
  await p.context().close();
});
tarea('Legales', async () => { // Legales, preguntas y rutas heredadas
  const d = 'legales y rutas', p = await abrir(1440, 'claro');
  for (const [pag, k] of [['terminos', 18], ['privacidad', 17]]) { await p.goto(B + `/${pag}/`); ok(await p.locator('.leg section').count() === k, d, pag + ': secciones'); }
  await p.goto(B + '/preguntas/'); ok(await p.locator('.faq details').count() === 9, d, 'preguntas: no son 9');
  await p.goto(B + '/web.html'); await p.waitForURL(B + '/'); ok(true, d, '');
  for (const r of ['/ecosistema.html', '/propuesta.html', '/tarjeta/', '/hola/', '/casos/nativa-estetica/', '/servicios/diseno-web/', '/demos/mora/', '/demos/raices-urbanas/', '/ejemplos/gomeria/', '/ejemplos/cerrajeria/', '/sitemap.xml', '/robots.txt'])
    ok((await p.request.get(B + r)).ok(), d, `${r} no responde`);
  ok((await p.request.get(B + '/_fuente/datos.mjs')).status() === 404, d, 'el código fuente queda publicado');
  ok(!(await (await p.request.get(B + '/sitemap.xml')).text()).includes('admin'), d, 'el sitemap expone herramientas internas');
  await p.goto(B + '/admin.html'); ok((await p.content()).includes('noindex'), d, 'admin sin noindex');
  await p.context().close();
});
tarea('enlaces', async () => { const p = await abrir(1440, 'claro'); await enlaces(p, [...PAGS, '/casos/nativa-estetica/', '/servicios/diseno-web/', '/servicios/presencia-local/', '/en/case-studies/nativa-estetica/']); await p.context().close(); });

for (const w of rapido ? [390, 1440] : ANCHOS_AL) tarea(`alineación ${w}`, async () => { const p = await abrir(w, 'claro'); for (const r of PAGS_AL) { await p.goto(B + r, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(80); const m = await medir(p); ok(!m.length, `${r} ${w} alineación`, m.join(' / ')); } await p.context().close(); });

const t0 = Date.now(); await correr();
mkdirSync(new URL('./resultados/', import.meta.url), { recursive: true });
if (!process.env.SOLO) writeFileSync(new URL(`./resultados/${NAV}${rapido ? '-rapido' : ''}${PROD ? '-produccion' : ''}.json`, import.meta.url), JSON.stringify({ fecha: new Date().toISOString(), navegador: NAV, comprobaciones: cuenta.n, fallas }, null, 1));
for (const f of fallas) console.log('FALLA', f[0], '·', f[1], f[2] ? '\n     ' + [].concat(f[2]).join('\n     ') : '');
console.log(`${NAV}: ${cuenta.n} comprobaciones, ${fallas.length} fallas, ${Math.round((Date.now() - t0) / 1000)} s`); process.exitCode = fallas.length ? 1 : 0;
