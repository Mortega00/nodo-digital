// «Probalo acá»: recorrido completo de los ocho ejemplos. Cada uno se usa como cliente y como negocio, en computadora y en celular.
import { B, NAV, rapido, axe, abrir, ok, fallas, cuenta, tarea } from './comun.mjs';
export const IDS = ['pausa', 'barber', 'plancha', 'almas', 'raices', 'mora', 'gomeria', 'pizza'];
// La herramienta desplaza y hace clic enseguida; WebKit puede no haber terminado de mover la página y el clic cae en otro lado. Se desplaza antes y se espera a que quede quieta.
const tocar = async e => { await e.waitFor({ timeout: 6000 }); await e.evaluate(async e => { const q = () => new Promise(f => requestAnimationFrame(f)), r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (!e.contains(document.elementFromPoint(x, y))) e.scrollIntoView({ block: 'center', behavior: 'instant' }); let a; do { a = e.getBoundingClientRect().y; await q(); await q(); } while (a !== e.getBoundingClientRect().y); }); await e.click({ timeout: 6000 }); };
const NOMBRE = { pausa: 'Pausa', barber: 'BarberControl', plancha: 'Punto Plancha', almas: 'Almas Lindas', raices: 'Raíces Urbanas', mora: 'MORA', gomeria: 'Gomería del Sur', pizza: 'Horno Social' };

const elegir = async (p, id) => { await p.locator(`#et-${id}`).click(); await p.waitForSelector(`#dm-${id}[data-lista]:not([hidden])`); };
const entrar = async (w, tema, id, alto) => { const p = await abrir(w, tema); if (alto) await p.setViewportSize({ width: w, height: alto }); await p.goto(`${B}/?demo=${id}#ejemplos`); await p.waitForSelector(`#dm-${id}[data-lista]`); await p.waitForTimeout(250); return p; };
// Texto de las dos vistas sin las horas (cambian con el reloj).
const foto = (p, id) => p.$eval(`#dm-${id} .dm__g`, g => [...g.querySelectorAll('[data-lado]')].map(l => l.textContent + [...l.querySelectorAll('input,select')].map(e => e.type === 'radio' || e.type === 'checkbox' ? +e.checked : e.value).join()).join('¦').replace(/\d\d:\d\d/g, 'h'));

// Mando de una demo: toca del lado del cliente o del negocio y, en el celular, cambia de vista antes.
export const mando = (p, id, d) => {
  const raiz = `#dm-${id} `, cel = p.viewportSize().width < 992;
  const lado = async v => { if (cel && await p.getAttribute(`${raiz}.dm__g`, 'data-ver') !== v) await p.click(`${raiz}[data-vista=${v}]`); };
  const L = v => p.locator(`${raiz}[data-lado=${v}]`);
  const h = {
    p, id, d, cel, C: L('cliente'), N: L('negocio'),
    ok: (c, m) => ok(c, d, m),
    async c(...ss) { await lado('cliente'); for (const s of ss) { const e = L('cliente').locator(s).first(); await tocar(/^input|^select/.test(s) ? e.locator('xpath=ancestor-or-self::label[1]') : e); } await h.medir(ss.at(-1)); },
    async n(...ss) { await lado('negocio'); for (const s of ss) { const e = L('negocio').locator(s).first(); await tocar(/^input|^select/.test(s) ? e.locator('xpath=ancestor-or-self::label[1]') : e); } await h.medir(ss.at(-1)); },
    async cs(s, v) { await lado('cliente'); await L('cliente').locator(s).selectOption(v); }, async ns(s, v) { await lado('negocio'); await L('negocio').locator(s).selectOption(v); },
    async tc(re, m) { const t = (await L('cliente').textContent()).replace(/\n/g, '').replace(/\u00a0/g, ' '); ok(re.test(t), d, `${m} (cliente: «${t.slice(-160)}»)`); }, async tn(re, m) { const t = (await L('negocio').textContent()).replace(/\n/g, '').replace(/\u00a0/g, ' '); ok(re.test(t), d, `${m} (negocio: «${t.slice(0, 200)}»)`); },
    async sin(v, re, m) { ok(!re.test(await L(v).textContent()), d, m); },
    // En cada paso: nada se sale del celular ni de la página, los botones fijos no tapan el contenido y todo se puede tocar.
    async medir(paso) {
      await p.evaluate(raiz => Promise.all(document.querySelector(raiz).getAnimations({ subtree: true }).filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {}))), raiz);
      const r = await p.evaluate(([raiz, cel]) => {
        const g = document.querySelector(raiz), mal = [], vis = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: false });
        if (document.documentElement.scrollWidth > innerWidth) mal.push(`la página desborda ${document.documentElement.scrollWidth - innerWidth}px`);
        // Nada de la pantalla de atrás asoma sobre la capa abierta.
        const capa = [...g.querySelectorAll('.hoja,.listo,.rd,.mf,.za,.ac')].filter(vis).at(-1), tel = g.querySelector('.tel__m');
        if (capa && vis(tel)) { const q = [...tel.querySelectorAll('[inert]')]; q.forEach(e => e.inert = false); for (const e of q.flatMap(x => [...x.querySelectorAll('button')])) { const r = e.getBoundingClientRect(), c = capa.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (y > c.top && y < c.bottom && document.elementFromPoint(x, y) && e.contains(document.elementFromPoint(x, y))) mal.push(`asoma sobre la capa: ${e.className || e.dataset.a}`); } q.forEach(e => e.inert = true); }
        for (const lado of g.querySelectorAll('[data-lado]')) { if (!vis(lado)) continue; const R = lado.getBoundingClientRect();
          for (const e of lado.querySelectorAll('*')) { if (!vis(e) || e.closest('svg,.sr,.oculto')) continue; const r = e.getBoundingClientRect(); if (r.width < 1) continue;
            // Lo que está dentro de una zona que se desplaza a lo ancho puede seguir más allá del borde.
            let q = e.parentElement, desp = false; while (q && q !== lado) { if (/auto|scroll/.test(getComputedStyle(q).overflowX) && q.scrollWidth > q.clientWidth + 1 && !q.matches('.sc,.hoja__c,.nl')) { desp = true; break; } q = q.parentElement; }
            if (!desp && !e.closest('img') && (r.right > R.right + 1.5 || r.left < R.left - 1.5)) mal.push(`se sale: ${e.tagName}.${e.className} ${Math.round(r.left - R.left)}–${Math.round(r.right - R.left)} de ${Math.round(R.width)}`);
            if (e.matches('button,select,textarea,input:not([type=radio]):not([type=checkbox])')) { const mn = !cel ? 24 : e.matches('.ba__t--c') ? 28 : 43.5; /* la agenda va a escala: 30 min son 30 px, y «Próximos» ofrece lo mismo con botones grandes */ if (r.height < mn || r.width < Math.min(mn, 43.5)) mal.push(`chico: ${e.className || e.dataset.a} ${Math.round(r.width)}×${Math.round(r.height)}`); if (e.scrollWidth > e.clientWidth + 2 && e.matches('button') && getComputedStyle(e).overflow !== 'visible') mal.push(`texto cortado: ${e.textContent.slice(0, 30)}`); }
            if (e.matches('label:has(input)') && cel && r.height < 43.5) mal.push(`chico: ${e.textContent.slice(0, 20)} ${Math.round(r.height)}`);
          }
          for (const pie of lado.querySelectorAll('.pie-t,.hoja__p')) { if (!vis(pie)) continue; const r = pie.getBoundingClientRect(), z = pie.previousElementSibling?.getBoundingClientRect(); if (r.bottom > R.bottom + 1.5) mal.push('el botón fijo queda fuera'); if (z && z.bottom > r.top + 1.5 && z.height) mal.push(`el botón fijo tapa ${Math.round(z.bottom - r.top)}px`); } }
        return [...new Set(mal)].slice(0, 5);
      }, [raiz, cel]);
      ok(!r.length, `${d} · ${paso}`, r.join(' | '));
    },
  };
  return h;
};

export const RECORRIDOS = {
  async pausa(h) {
    await h.c('[data-a=ir][data-v=menu]', '[data-a=cat][data-v=pan]'); await h.tc(/Hoy no queda/, 'la torta sin stock no avisa'); h.ok(await h.C.locator('[data-a=abrir][data-p=cho]').isDisabled(), 'deja pedir lo que no hay');
    await h.c('[data-a=cat][data-v=cafe]', '[data-a=abrir][data-p=flat]', 'input[name=tam][value=g]', 'input[name=leche][value=a]', '.hoja .cant button:last-child'); await h.tc(/Agregar \$ 11\.400/, 'el precio no suma tamaño, leche y cantidad');
    await h.c('[data-a=agregar]', '[data-a=carro]', '[data-a=nc][data-d="1"]'); await h.tc(/Pedir\$ 17\.100/, 'el total no se recalcula');
    await h.c('[data-a=pedir]'); await h.tc(/¡Pedido en la barra!/, 'no confirma'); await h.tn(/Vos3 × Flat white grande con avena\$ 17\.100/, 'el pedido no llega al panel');
    await h.n('[data-a=pan][data-v=sto]'); h.ok(await h.N.locator('[data-k=s-flat] output').textContent() === '11', 'el stock no baja');
    await h.n('[data-a=pan][data-v=ped]', '[data-k=o-3] [data-a=avanzar]'); h.ok(await h.C.locator('.etapas [aria-current]').textContent() === 'Preparando', 'el cliente no ve el avance');
    await h.n('[data-k=o-3] [data-a=_conf]', '[data-k=o-3] .conf__si'); await h.tc(/Pedido anulado/, 'el cliente no ve la anulación'); await h.n('[data-k=o-3] [data-a=deshacer]'); await h.tc(/¡Pedido en la barra!/, 'no se puede deshacer');
    await h.c('[data-a=seguir]', '[data-a=ir][data-v=inicio]', '[data-a=ir][data-v=mesa]'); h.ok(await h.C.locator('input[name=hora][value="17:00"]').isDisabled(), 'ofrece un horario completo');
    await h.c('[data-a=pers][data-d="1"]', 'input[name=dia][value="1"]', 'input[name=hora][value="11:00"]', '[data-a=reservar]'); await h.tc(/Para 3 personas/, 'la reserva no confirma'); h.ok(await h.N.locator('.rv', { hasText: 'Vos' }).count() === 1, 'la reserva no llega');
    await h.c('[data-a=_conf]', '.conf__si'); await h.tc(/Reserva cancelada/, 'no cancela la reserva'); h.ok(await h.N.locator('.rv', { hasText: 'Vos' }).count() === 0, 'la reserva cancelada sigue en el panel');
    await h.n('[data-a=pan][data-v=sto]'); for (let i = 0; i < 3; i++) await h.n('[data-k=s-che] [data-d="-1"]'); await h.c('[data-a=seguir]', '[data-a=ir][data-v=menu]', '[data-a=cat][data-v=pan]'); h.ok(await h.C.locator('[data-a=abrir][data-p=che]').isDisabled(), 'el stock en cero no sale de la carta');
  },
  async barber(h) {
    await h.c('input[value=corte]', '[data-a=paso][data-n="2"]', 'input[value=tomas]', '[data-a=paso][data-n="3"]', 'input[name=dia][value="0"]'); h.ok(await h.C.locator('input[name=h][value="10:30"]').isDisabled() && await h.C.locator('input[name=h][value="10:00"]').isDisabled(), 'ofrece un horario ocupado o que se pisa');
    await h.c('input[name=h][value="11:00"]', '[data-a=reservar]'); await h.tc(/¡Turno pedido!Corte de pelo con Tomás, .* a las 11:00/, 'no confirma'); h.ok(await h.N.locator('[aria-label="Agenda de Tomás"] .ba__t', { hasText: 'Vos' }).count() === 1, 'el turno no llega a la agenda');
    await h.n('.ba__f [data-a=avanzar]'); await h.tc(/Turno confirmado/, 'el cliente no ve la confirmación');
    await h.c('[data-a=cambiar]', 'input[name=dia][value="1"]', 'input[name=h][value="16:30"]', '[data-a=reservar]'); await h.tc(/a las 16:30/, 'no cambia'); await h.tn(/Cambió el horario/, 'la agenda no marca el cambio'); h.ok(await h.N.locator('.ba__t', { hasText: 'Vos' }).count() === 1, 'el turno cambiado queda duplicado');
    await h.n('[data-a=pan][data-v=pro]'); h.ok(await h.N.locator('.bt', { hasText: 'Vos' }).count() === 1, 'no figura en próximos'); await h.n('[data-a=pan][data-v=age]', 'input[name=vdia][value="0"]'); h.ok(await h.N.locator('.ba__t', { hasText: 'Vos' }).count() === 0, 'sigue en el día anterior');
    await h.c('[data-a=_conf]', '.conf__si'); await h.tc(/Turno cancelado/, 'no cancela'); await h.n('input[name=vdia][value="1"]'); h.ok(await h.N.locator('.ba__t', { hasText: 'Vos' }).count() === 0, 'cancelado sigue en la agenda');
    await h.c('[data-a=otro]', 'input[value=barba]', '[data-a=paso][data-n="2"]', 'input[value=igual]', '[data-a=paso][data-n="3"]', 'input[name=dia][value="0"]'); h.ok(await h.C.locator('input[name=h][value="10:30"]').isDisabled(), '«me da igual» ofrece un horario sin nadie libre');
    await h.c('input[name=h][value="12:00"]').then(() => h.ok(false, 'dejó elegir un horario ocupado por los dos')).catch(() => {}); await h.c('input[name=h][value="13:30"]', '[data-a=reservar]'); await h.tc(/Perfilado de barba con (Sofía|Tomás)/, 'no asigna a quien esté libre');
    await h.n('input[name=vdia][value="0"]', '.ba__t:has-text("Julián")'); await h.tn(/JuliánCorte y barba con Tomás/, 'no abre el detalle del turno'); await h.n('.ba__f [data-a=_conf]', '.ba__f .conf__si'); await h.sin('negocio', /Julián/, 'el negocio no puede cancelar');
  },
  async plancha(h) {
    await h.c('[data-a=menu]', '[data-a=abrir][data-p=doble]', 'input[value=panceta]', 'input[value=huevo]', 'input[value=cebolla]', '.hoja .cant button:last-child'); await h.tc(/Agregar \$ 31\.200/, 'los extras no suman');
    await h.c('[data-a=agregar]', '[data-a=cat][data-v=p]'); await h.tc(/Hoy no hay/, 'no avisa lo que falta'); await h.c('[data-a=sumar][data-p=queso]', '[data-a=cat][data-v=d]', '[data-a=sumar][data-p=limonada]', '[data-a=carro]', '[data-k^=c-limonada] [data-d="-1"]'); await h.tc(/Pedir a la mesa\$ 36\.600/, 'el total no se recalcula');
    await h.C.locator('textarea').fill('Una bien cocida'); await h.c('[data-a=pedir]'); await h.tc(/¡Marchó a la cocina!Pedido #45, mesa 7/, 'no confirma'); await h.tn(/Mesa 7#45.*2Doble de la casa\+ panceta\+ huevo a la planchasin cebolla.*Una bien cocida/, 'la comanda no llega con sus detalles');
    await h.n('[data-k=k-45] [data-a=avanzar]'); await h.tc(/Ya está en la plancha/, 'el cliente no ve el avance'); await h.n('[data-k=k-45] [data-a=avanzar]', '[data-k=k-45] [data-a=avanzar]'); await h.tc(/¡Buen provecho!/, 'no llega a entregada'); await h.tn(/1 entregada/, 'no cuenta la entregada');
    await h.n('[data-a=vista][data-v=car]', 'input[data-p=vegetal]'); await h.c('[data-a=seguir]', '[data-a=cat][data-v=b]'); h.ok(await h.C.locator('[data-k=p-vegetal] .pn').count() === 1, 'lo apagado sigue en la carta');
    await h.c('[data-a=abrir][data-p=cheddar]', '[data-a=agregar]', '[data-a=carro]', '[data-a=pedir]', '[data-a=_conf]', '.conf__si'); await h.tc(/Pedido anulado/, 'no anula'); await h.sin('negocio', /#46/, 'la comanda anulada sigue en cocina');
  },
  async almas(h) {
    await h.tn(/Una demostración conceptual de lo que podríamos desarrollar/, 'el panel no se identifica como conceptual'); h.ok(!/\$|\b20[2-9]\d\b/.test(await h.C.textContent()) && await h.C.locator('img:not([src*=firma])').count() === 0, 'muestra precios, fechas o fotos');
    await h.c('[data-a=area][data-v=color]'); await h.tc(/2 propuestas/, 'no filtra por área'); await h.c('[data-a=area][data-v=todas]', '[data-a=tipo][data-v=taller]'); await h.tc(/3 propuestas/, 'no filtra talleres');
    await h.c('[data-a=ver][data-c=ceja]', 'input[name=mod][value="1"]', '[data-a=form]', '.pie-t [data-a=enviar]'); await h.tc(/Escribí un nombre/, 'no avisa que falta el nombre'); h.ok(await h.C.locator('[data-txt=nombre]').getAttribute('aria-invalid') === 'true', 'el campo no se marca');
    await h.c('input[value=fecha]', 'input[value=arancel]'); await h.C.locator('[data-txt=nombre]').fill('Mica'); await h.C.locator('[data-txt=nombre]').press('Enter'); await h.tc(/¡Consulta enviada!Cejas\. Preguntaste por inscripción, fechas y aranceles/, 'no confirma'); h.ok(/Mica.*2 encuentros.*Inscripción.*Fechas.*Aranceles/.test(await h.N.locator('[data-k=g-ceja]').textContent()), 'la consulta no llega a su curso');
    await h.ns('select[data-id="9"]', '2'); await h.tc(/¡Qué bueno que te interese!/, 'el cliente no ve el seguimiento'); await h.n('[data-a=filtro][data-v="2"]'); h.ok(await h.N.locator('[data-k^=x-]').count() === 2, 'no filtra por seguimiento');
    await h.c('[data-a=_conf]', '.conf__si'); await h.tc(/Consulta retirada/, 'no se puede retirar'); await h.sin('negocio', /Mica/, 'la retirada sigue en el panel');
  },
  async raices(h) {
    await h.cs('[data-c=amb]', '4'); await h.tc(/2 propiedades/, 'no filtra por ambientes'); await h.cs('[data-c=tope]', '300000'); await h.tc(/1 propiedad/, 'no filtra por precio'); await h.cs('[data-c=zona]', 'Palermo'); await h.tc(/No hay propiedades con esos filtros/, 'no avisa que no hay'); await h.c('[data-a=limpiar]'); await h.tc(/6 propiedades/, 'no quita filtros');
    await h.c('[data-a=ope][data-v=alquiler]'); await h.tc(/2 propiedades.*por mes/, 'no filtra alquiler'); await h.c('[data-a=ope][data-v=venta]', '[data-a=fav][data-p=urquiza]', '[data-a=solo]'); await h.tc(/Tus guardadas1 propiedad/, 'no guarda');
    await h.c('[data-a=ver][data-p=urquiza]', '[data-a=pide][data-v=visita]'); h.ok(await h.C.locator('input[name=h][value="11:30"]').isDisabled(), 'ofrece una visita ya tomada'); await h.c('input[name=h][value="15:00"]', '[data-a=enviar]'); await h.tc(/Visita pedidaPH con patio, Villa Urquiza/, 'no confirma'); await h.tn(/Vos quiere visitar PH con patio/, 'la visita no llega unida a la propiedad');
    await h.n('[data-k=c-9] [data-a=avanzar]'); await h.tc(/¡Visita confirmada!/, 'el cliente no ve la confirmación'); await h.c('[data-a=_conf]', '.conf__si'); await h.tc(/Visita cancelada/, 'no cancela'); await h.sin('negocio', /Vos quiere/, 'la cancelada sigue en el panel');
    await h.c('[data-a=seguir]', '[data-a=solo]', '[data-a=ver][data-p=belgrano]'); h.ok(await h.C.locator('[data-a=pide][data-v=visita]').isDisabled(), 'la reservada acepta visitas'); await h.c('[data-a=pide][data-v=info]', 'input[value=mascotas]', '[data-a=enviar]'); await h.tn(/Vos pregunta por Piso con balcónBelgrano · ¿Aceptan mascotas\?/, 'la consulta no llega'); await h.n('[data-k=c-10] [data-a=avanzar]'); await h.tc(/¡Te respondieron!/, 'no se responde');
    await h.n('[data-a=pan][data-v=prop]'); await h.ns('select[data-p=canning]', 'no'); await h.c('[data-a=seguir]'); h.ok(await h.C.locator('[data-k=p-canning]').count() === 0, 'la no disponible sigue en la búsqueda');
  },
  async mora(h) {
    await h.c('[data-a=cat][data-v=chicos]'); h.ok(await h.C.locator('article').count() === 3, 'no filtra por categoría'); await h.c('[data-a=cat][data-v=todo]', '[data-a=ver][data-p=tote]'); h.ok(await h.C.locator('[data-a=sumar]').isDisabled(), 'deja sumar sin elegir tamaño');
    await h.c('input[name=c][value=arena]'); h.ok(await h.C.locator('input[name=t][value=Chico]').isDisabled(), 'ofrece un tamaño agotado'); await h.c('input[name=c][value=bordo]', 'input[name=t][value=Grande]'); await h.tc(/Quedan 2\./, 'no dice cuántas quedan'); await h.c('[data-a=sumar]', '[data-a=nb][data-d="1"]'); h.ok(await h.C.locator('[data-a=nb][data-d="1"]').isDisabled(), 'deja pasar el stock'); await h.tc(/no se cobra nada.*Comprar\$ 96\.000/, 'el total no se recalcula');
    await h.c('input[value=local]', '[data-a=comprar]'); await h.tc(/¡Gracias por tu compra!Pedido #1043: 2 productos, \$ 96\.000/, 'no confirma'); await h.tn(/#1043.*VosRetiro2 × Tote AlmaBordó, grande/, 'la venta no llega con su variante');
    await h.n('[data-k=o-1043] [data-a=avanzar]'); await h.tc(/La estamos preparando/, 'el cliente no ve el avance'); await h.n('[data-a=pan][data-v=st]'); h.ok(await h.N.locator('[data-k="v-tote|bordo|Grande"] output').textContent() === '0', 'el stock de la variante no baja');
    await h.c('[data-a=_conf]', '.conf__si'); await h.tc(/Compra cancelada/, 'no cancela'); h.ok(await h.N.locator('[data-k="v-tote|bordo|Grande"] output').textContent() === '2', 'el stock no vuelve');
    for (let i = 0; i < 2; i++) await h.n('[data-k="v-lazo|coral|70 cm"] [data-d="-1"]'); await h.n('[data-k="v-lazo|coral|50 cm"] [data-d="1"]');
    const nora = +(await h.N.locator('[data-k="v-nora|negro|"] output').textContent()); for (let i = 0; i < nora; i++) await h.n('[data-k="v-nora|negro|"] [data-d="-1"]'); await h.c('[data-a=seguir]'); h.ok(/Agotado/.test(await h.C.locator('[data-k=p-nora]').textContent()), 'la tienda no marca agotado');
  },
  async gomeria(h) {
    await h.tc(/3 opciones en 195\/65 R15/, 'la búsqueda inicial no muestra opciones'); await h.c('[data-a=tipo][data-v=usada]'); await h.tc(/1 opción/, 'no filtra usadas'); await h.c('[data-a=tipo][data-v=todas]'); await h.cs('[data-n=an]', '265'); await h.tc(/No tenemos 265\/65 R15 publicada/, 'no avisa que no está'); await h.c('[data-a=usar][data-m="205/55 R16"]'); await h.tc(/2 opciones en 205\/55 R16/, 'no usa la medida sugerida'); h.ok(await h.C.locator('[data-a=pide][data-c=g8]').isDisabled(), 'cotiza sin stock');
    await h.c('[data-a=pide][data-c=g7]', '.hoja .cant button:last-child', '[data-a=cotizar]'); await h.tc(/Cotización pedida3 × 205\/55 R16/, 'no confirma'); await h.tn(/205\/55 R16Vos pide 3 cubiertas/, 'la cotización no llega');
    await h.N.locator('input[data-id="9"]').evaluate(e => e.scrollIntoView({ block: 'center' })); if (h.cel) await h.p.click(`#dm-${h.id} [data-vista=negocio]`); await h.N.locator('input[data-id="9"]').fill('100.000'); await h.N.locator('input[data-id="9"]').blur(); await h.n('[data-k=q-9] [data-a=responder]'); await h.tc(/¡Te respondieron!.*Total \$ 300\.000/, 'el cliente no ve el precio');
    await h.c('[data-a=aceptar]'); await h.tn(/\$ 300\.000Aceptada/, 'no queda aceptada'); await h.c('input[name=dia][value="0"]'); h.ok(await h.C.locator('input[name=h][value="10:30"]').isDisabled(), 'ofrece un horario con los dos boxes ocupados'); await h.c('input[name=h][value="15:00"]', '[data-a=turno]'); await h.tc(/Turno pedidoCambio de cubiertas/, 'no confirma el turno'); await h.tn(/15:00Cambio de cubiertasVos/, 'el turno no llega');
    await h.n('[data-k=t10] [data-a=avanzar]'); await h.tc(/Turno confirmado/, 'el cliente no ve la confirmación'); await h.c('[data-a=_conf]', '.conf__si'); await h.tc(/Turno cancelado/, 'no cancela'); h.ok(await h.N.locator('[data-k=t10]').count() === 0, 'cancelado sigue en la agenda');
    await h.n('[data-a=pan][data-v=st]'); await h.tn(/205\/55 R16 2 consultas/, 'no cuenta las medidas consultadas'); h.ok(await h.N.locator('[data-k=k-g7] output').textContent() === '1', 'aceptar no reserva stock');
    await h.c('[data-a=seguir]', '[data-a=vista][data-v=cub]', '[data-a=pide][data-c=g7]', '[data-a=cotizar]', '[data-a=_conf]', '.conf__si'); await h.tc(/Pedido retirado/, 'no se puede retirar la cotización');
  },
  async pizza(h) {
    await h.c('[data-a=fmt][data-f=corte]', '[data-a=porc][data-g=napo][data-d="1"]'); await h.tc(/Sumar al pedido\$ 5\.500/, 'las porciones no suman'); await h.c('[data-a=sumar]', '[data-a=fmt][data-f=plancha]', '[data-a=pin][data-g=fuga]', '[data-a=mitad]', '[data-a=pin][data-g=cala]', '.zb button:last-child'); await h.tc(/6 muzzarella, 5 fugazzeta, 1 calabresa/, 'los gustos no se reparten');
    await h.c('[data-a=sumar]', '[data-a=mas][data-x=gas]', '[data-a=carro]'); await h.tc(/Promo aplicada: − \$ 2\.150/, 'la promo no se aplica'); await h.c('input[value=envio]'); await h.C.locator('textarea').fill('Sin aceitunas'); await h.tc(/Confirmar\$ 37\.150/, 'el total con promo y envío no cierra');
    await h.c('[data-k^=c-0-corte] [data-d="-1"]'); await h.tc(/Confirmar\$ 31\.650/, 'quitar no recalcula'); await h.c('[data-a=pedir]'); await h.tc(/¡Pedido tomado!Pedido #73, con envío/, 'no confirma'); await h.tn(/#73VosEnvío.*Sin aceitunas/, 'el pedido no llega con su nota'); h.ok(/12 cortes/.test(await h.N.locator('[data-k=h-muzza]').textContent()), 'la horneada no suma los gustos');
    await h.n('[data-k=o-73] [data-a=avanzar]'); await h.tc(/¡Está en el horno!/, 'el cliente no ve el avance'); h.ok(/6 cortes/.test(await h.N.locator('[data-k=h-muzza]').textContent()), 'lo que entró al horno sigue pendiente'); await h.n('[data-k=o-73] [data-a=avanzar]', '[data-k=o-73] [data-a=avanzar]', '[data-a=pan][data-v=hechos]'); await h.tn(/#73/, 'no pasa a terminados');
    await h.c('[data-a=seguir]', '[data-a=mas][data-x=emp]', '[data-a=carro]', '[data-a=pedir]', '[data-a=_conf]', '.conf__si'); await h.tc(/Pedido anulado/, 'no anula'); await h.n('[data-a=pan][data-v=horno]'); await h.sin('negocio', /#74/, 'anulado sigue pendiente');
  },
};

const conAxe = async (p, d) => { await p.evaluate(axe); const v = await p.evaluate(() => window.axe.run('#ejemplos', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(x => [x.id, x.nodes.slice(0, 3).map(n => `${n.target.join(' ')} ${n.any[0]?.data?.contrastRatio ?? ''}`)]))); for (const x of v) fallas.push([d, `axe ${x[0]}`, x[1]]); cuenta.n++; };

const MEDIDAS = rapido ? [[1440, 'claro'], [390, 'oscuro', 844]] : [[1440, 'claro'], [1024, 'oscuro', 768], [768, 'claro', 1024], [390, 'oscuro', 844], [390, 'claro', 667], [320, 'claro', 568]];
for (const id of IDS) for (const [w, tema, alto] of MEDIDAS) tarea(`demo ${id} ${w}x${alto ?? 900}`, async () => {
  const d = `demo ${id} ${w}×${alto ?? 900}`, p = await entrar(w, tema, id, alto), h = mando(p, id, d), g = `#dm-${id} `;
  await h.medir('inicio'); await conAxe(p, `${d} inicio`);
  ok(await p.isHidden(`${g}.dm__cta`) && await p.isDisabled(`${g}[data-reiniciar]`), d, 'invita o deja reiniciar antes de usarla'); const antes = await foto(p, id);
  // El celular entero entra en la pantalla junto con el cambio de vista.
  if (h.cel) { const [t, v] = [await p.locator(`${g}.tel`).boundingBox(), await p.locator(`${g}.dm__vistas`).boundingBox()]; ok(t.height + v.height <= (alto ?? 900) - 60, d, `el celular no entra: ${Math.round(t.height)}+${Math.round(v.height)} en ${alto}`); }
  await RECORRIDOS[id](h); await conAxe(p, `${d} usada`);
  ok(await p.isVisible(`${g}.dm__cta`), d, 'no invita a hablar después de usarla');
  // Cambio de tema: no pierde lo hecho.
  const usada = await foto(p, id); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.click('[data-tema-btn]'); await p.waitForTimeout(300); ok(await foto(p, id) === usada, d, 'cambiar de tema pierde lo hecho'); await conAxe(p, `${d} otro tema`);
  // Ir a otro ejemplo y volver: sigue donde estaba.
  const otro = IDS[(IDS.indexOf(id) + 1) % 8]; await elegir(p, otro); ok(await p.locator('.dm:visible').count() === 1 && await p.getAttribute(`#et-${otro}`, 'aria-selected') === 'true', d, 'el selector no cambia'); await elegir(p, id); ok(await foto(p, id) === usada, d, 'volver pierde lo hecho');
  await p.click(`${g}[data-reiniciar]`); await p.waitForTimeout(100); ok(await foto(p, id) === antes, d, 'reiniciar no vuelve al principio'); ok(await p.isHidden(`${g}.dm__cta`), d, 'la invitación queda después de reiniciar');
  // Contacto con el ejemplo en el mensaje.
  const h2 = mando(p, id, d); await RAPIDO[id](h2);
  if (h.cel) await p.click(`${g}[data-vista=negocio]`); await p.waitForTimeout(80); ok(await h2.N.locator('[data-nuevo]').first().evaluate(e => { const r = e.getBoundingClientRect(); for (let c = e.parentElement; !c.matches('.neg'); c = c.parentElement) if (/auto|scroll/.test(getComputedStyle(c).overflowY)) { const q = c.getBoundingClientRect(); if (r.top < q.top - 1 || Math.min(r.bottom, r.top + 60) > q.bottom + 1) return false; } return true; }), d, 'lo recién recibido queda fuera de la vista del panel'); const cta = p.locator(`${g}[data-cta-demo]`), q = await cta.getAttribute('data-q'); await cta.click(); await p.waitForTimeout(500);
  ok(await p.isChecked(`#contacto [data-id=${q}]`), d, 'la necesidad no llega marcada'); await p.fill('#nombre', 'Ana'); const m = await p.textContent('[data-mensaje]'); ok(m.startsWith(`Hola, soy Ana.\nProbé el ejemplo de ${NOMBRE[id]}: ${await cta.getAttribute('data-ref')}.\nQuiero: `), d, `mensaje: ${m}`);
  await p.evaluate(() => { window.open = u => { window.__u = u; dispatchEvent(new Event('blur')); return null; }; }); await p.click('.be'); await p.waitForTimeout(300); ok(decodeURIComponent(await p.evaluate(() => window.__u ?? '')) === `https://wa.me/5491130700900?text=${m}`, d, 'WhatsApp no recibe el mismo mensaje');
  await p.click('[data-f-ref] button'); ok(!(await p.textContent('[data-mensaje]')).includes('Probé'), d, 'no se puede quitar el ejemplo del mensaje');
  ok(!p.malos.length && !p.externos.length, d, `consola o red: ${[...p.malos, ...p.externos].slice(0, 3).join(' / ')}`); await p.context().close();
});
// La interacción más corta que termina en algo recibido por el negocio.
export const RAPIDO = {
  pausa: h => h.c('[data-a=ir][data-v=menu]', '[data-a=abrir]', '[data-a=agregar]', '[data-a=carro]', '[data-a=pedir]'), barber: h => h.c('[data-a=paso]', '.pie-t [data-a=paso]', 'input[name=dia][value="1"]', 'input[name=h][value="16:00"]', '[data-a=reservar]'),
  plancha: h => h.c('[data-a=menu]', '[data-a=abrir]', '[data-a=agregar]', '[data-a=carro]', '[data-a=pedir]'), almas: async h => { await h.c('[data-a=ver]', '[data-a=form]'); await h.C.locator('[data-txt=nombre]').fill('Sol'); await h.c('.pie-t [data-a=enviar]'); },
  raices: h => h.c('[data-a=ver]', '[data-a=pide][data-v=info]', '[data-a=enviar]'), mora: h => h.c('[data-a=ver][data-p=vera]', '[data-a=sumar]', '[data-a=comprar]'), gomeria: h => h.c('[data-a=pide]', '[data-a=cotizar]'), pizza: h => h.c('[data-a=mas]', '[data-a=carro]', '[data-a=pedir]'),
};

tarea('demos: aislamiento y carga', async () => {
  const d = 'demos: aislamiento', p = await abrir(1440, 'claro'), pedidos = []; p.on('request', r => { const m = r.url().match(/\/sitio\/demos\/(\w+)\.(js|css)/); if (m) pedidos.push(m[1]); });
  await p.goto(B + '/'); await p.waitForTimeout(500); ok(!pedidos.some(x => IDS.includes(x) && x !== 'pausa'), d, `carga ejemplos que nadie pidió: ${pedidos}`);
  await p.locator('#ejemplos').scrollIntoViewIfNeeded(); await p.waitForSelector('#dm-pausa[data-lista]'); await elegir(p, 'mora'); ok(pedidos.includes('mora') && !pedidos.includes('pizza'), d, 'la carga por ejemplo no funciona');
  for (const id of IDS) await elegir(p, id); const limpio = {}; for (const id of IDS) limpio[id] = await foto(p, id);
  for (const id of IDS) { await elegir(p, id); await RAPIDO[id](mando(p, id, d)); ok(await foto(p, id) !== limpio[id], d, `${id} no cambia`); for (const o of IDS) if (o !== id) ok(await foto(p, o) === limpio[o], d, `${id} contamina ${o}`); await p.click(`#dm-${id} [data-reiniciar]`); }
  for (const id of IDS) ok(await foto(p, id) === limpio[id], d, `${id} no quedó como al principio`);
  await p.context().close();
});
tarea('demos: selector', async () => { // Teclado, desplazamiento táctil y selección a la vista
  const d = 'demos: selector', p = await entrar(1440, 'claro', 'pausa'); await p.focus('#et-pausa'); await p.keyboard.press('ArrowRight'); await p.waitForSelector('#dm-barber[data-lista]:not([hidden])'); await p.keyboard.press('End'); await p.waitForSelector('#dm-pizza[data-lista]:not([hidden])'); await p.keyboard.press('ArrowRight'); ok(await p.getAttribute('#et-pausa', 'aria-selected') === 'true' && await p.evaluate(() => document.activeElement.id) === 'et-pausa', d, 'las flechas no recorren el selector'); await p.context().close();
  for (const w of [390, 320]) { const q = await entrar(w, 'claro', 'gomeria', 700), r = await q.evaluate(() => { const l = document.querySelector('.sel'), t = document.querySelector('#et-gomeria').getBoundingClientRect(), R = l.getBoundingClientRect(); return [l.scrollWidth > l.clientWidth, t.left >= R.left - 1 && t.right <= R.right + 1, R.height, document.documentElement.scrollWidth <= innerWidth]; }); ok(r[0] && r[1] && r[2] < 220 && r[3], d, `${w}: el selector no se desplaza, no muestra lo elegido o es una lista gigante: ${r}`); await q.context().close(); }
});
// Toques de persona, sin la ayuda de la herramienta: con la parte de arriba del celular fuera de la pantalla, tocar no mueve la página ni pierde el toque.
for (const id of IDS) tarea(`demos: toque quieto ${id}`, async () => {
  const p = await entrar(390, 'claro', id, 667), d = `demos: toque quieto ${id}`;
  for (const lado of ['cliente', 'negocio']) {
    if (lado === 'negocio') await p.click(`#dm-${id} [data-vista=negocio]`);
    const q = await p.evaluate(([id, lado]) => {
      const L = document.querySelector(`#dm-${id} [data-lado=${lado}]`); scrollTo({ top: L.getBoundingClientRect().top + scrollY + (id === 'pausa' ? 40 : 150), behavior: 'instant' });
      const v = [...L.querySelectorAll('button:not([disabled])')].map(b => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, b]; }).filter(([x, y, b]) => y > 110 && y < innerHeight - 90 && b.contains(document.elementFromPoint(x, y))), r = L.getBoundingClientRect();
      window.__toques = 0; document.addEventListener('click', e => { if (e.target.closest(`#dm-${id} [data-lado=${lado}] button`)) window.__toques++; }, true);
      return { y: scrollY, b: v[0]?.slice(0, 2), fondo: [r.x + 3, innerHeight / 2] };
    }, [id, lado]);
    await p.mouse.click(...q.fondo); await p.waitForTimeout(60); ok(Math.abs(await p.evaluate(() => scrollY) - q.y) < 2, d, `tocar el fondo mueve la página (${lado})`);
    ok(!!q.b || (id === 'almas' && lado === 'negocio'), d, `sin botón a la vista para probar (${lado})`); if (!q.b) continue; // el panel de Almas usa listas, no botones
    await p.mouse.move(...q.b); await p.mouse.down(); await p.waitForTimeout(60); ok(Math.abs(await p.evaluate(() => scrollY) - q.y) < 2, d, `tocar un botón mueve la página (${lado})`); await p.mouse.up(); ok(await p.evaluate(() => window.__toques) === 1, d, `el toque se pierde (${lado})`);
  }
  await p.context().close();
});
tarea('demos: teclado, carga fallida y movimiento', async () => {
  const d = 'demos: teclado', p = await entrar(1440, 'claro', 'pausa'), a = () => p.evaluate(() => document.activeElement?.outerHTML.slice(0, 120)); await p.locator('#dm-pausa [data-a=ir][data-v=menu]').press('Enter'); await p.locator('#dm-pausa [data-a=abrir]').first().press('Enter');
  ok(/x"/.test(await a()), d, `el foco no entra al detalle: ${await a()}`); await p.keyboard.press('Escape'); ok(await p.locator('#dm-pausa .hoja').count() === 0 && /data-a="abrir"/.test(await a()), d, `Escape no cierra o el foco no vuelve: ${await a()}`);
  await p.locator('#dm-pausa [data-a=cat][data-v=cafe]').press('ArrowRight'); ok(/data-v="pan"/.test(await a()), d, 'las flechas no cambian de categoría'); await p.context().close();
  const q = await abrir(390, 'claro'); await q.route('**/demos/mora.js', r => r.abort()); await q.goto(B + '/?demo=mora#ejemplos'); await q.waitForSelector('.dm__mal'); await q.unroute('**/demos/mora.js'); ok(await q.isVisible('.dm__mal button'), d, 'no ofrece probar de nuevo'); await q.context().close();
  // Con movimiento, la confirmación del cliente aparece enseguida; el panel la recibe antes de un segundo.
  const r = await abrir(1440, 'claro', false); await r.goto(B + '/?demo=pizza#ejemplos'); await r.waitForSelector('#dm-pizza[data-lista]'); await r.click('#dm-pizza [data-a=mas]'); await r.click('#dm-pizza [data-a=carro]');
  const [c, n] = await r.evaluate(async () => { const t = performance.now(); document.querySelector('#dm-pizza [data-a=pedir]').click(); const c = !!document.querySelector('#dm-pizza .listo') ? performance.now() - t : 9999; while (!/#73/.test(document.querySelector('#dm-pizza [data-lado=negocio]').textContent) && performance.now() - t < 3000) await new Promise(f => setTimeout(f, 20)); return [c, performance.now() - t]; }); ok(c < 100 && n > 200 && n < 1200, 'demos: conexión', `cliente ${Math.round(c)} ms, negocio ${Math.round(n)} ms`); await r.context().close();
});
