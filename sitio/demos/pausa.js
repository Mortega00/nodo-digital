// Pausa: cafetería de especialidad. Carta, tamaños y leches, pedido y reserva de mesa; del otro lado, la barra.
import { REC, pesos, esc, ahora, plural, suma, nomDia, bot, cant, radio, dias, horas, tabs, conf, listo, pasos, verPanel } from './nucleo.js';
const CATS = [['cafe', 'Café'], ['pan', 'Panadería'], ['sal', 'Salados'], ['frio', 'Fríos']];
// id, foto, nombre, detalle, precio, categoría
const P = [['flat', 'flat', 'Flat white', 'Espresso doble y leche sedosa.', 4200, 'cafe'], ['fil', 'fil', 'Café filtrado', 'Una taza suave, preparada al momento.', 3800, 'cafe'], ['esp', 'esp', 'Espresso', 'Corto e intenso.', 3200, 'cafe'], ['cor', 'cort2', 'Cortado', 'Espresso con un toque de leche.', 3500, 'cafe'], ['cap', 'cap', 'Café con leche', 'Espresso y leche caliente.', 4100, 'cafe'],
  ['med', 'med', 'Medialunas x3', 'De manteca, horneadas en el día.', 3900, 'pan'], ['che', 'cheese', 'Cheesecake', 'Porción horneada, bien cremosa.', 6200, 'pan'], ['cho', 'choc', 'Torta de chocolate', 'Con crema y una cereza.', 6400, 'pan'],
  ['tos', 'tost', 'Tostado', 'Jamón y queso, a la plancha.', 6900, 'sal'], ['pal', 'palta', 'Tostada con palta', 'Pan de campo, palta y huevo.', 7400, 'sal'], ['ice', 'ice', 'Latte frío', 'Espresso, leche y hielo.', 4600, 'frio'], ['cold', 'pour', 'Cold brew', 'Extracción lenta, servido frío.', 4500, 'frio']];
const prod = id => P.find(p => p[0] === id), EST = ['Nuevo', 'En preparación', 'Listo', 'Entregado'];
const H = ['09:00', '10:00', '11:00', '12:30', '13:30', '16:00', '17:00', '18:00'], MESAS = 3;
const unit = x => prod(x.p)[4] + (x.g ? 900 : 0) + (x.av ? 600 : 0), tot = l => suma(l, x => unit(x) * x.n);
const nom = x => `${prod(x.p)[2]}${x.g ? ' grande' : ''}${x.av ? ' con avena' : ''}`, conCafe = id => ['cafe'].includes(prod(id)[5]) && id !== 'esp' && id !== 'fil';
const logo = '<span class="lg">pausa<i>.</i></span>';
const enCarro = (s, p) => suma(s.carro.filter(x => x.p === p), x => x.n);
const libre = (s, d, h) => s.reservas.filter(r => !r.baja && r.dia === +d && r.hora === h).length < MESAS;

const nuevo = () => ({
  pant: 'inicio', cat: 'cafe', ver: null, n: 1, g: false, av: false, carro: [], verCarro: false, pers: 2, dia: 0, hora: null, mio: null, mia: null, pan: 'ped', sig: 3, nuevo: null, ok: null,
  stock: { flat: 14, fil: 9, esp: 20, cor: 12, cap: 11, med: 6, che: 3, cho: 0, tos: 7, pal: 5, ice: 8, cold: 4 },
  pedidos: [{ id: 1, hora: ahora(24), quien: 'Lucía', items: [{ p: 'flat', n: 1, g: true }, { p: 'med', n: 1 }], e: 2 }, { id: 2, hora: ahora(9), quien: 'Mesa 4', items: [{ p: 'pal', n: 1 }, { p: 'ice', n: 1 }], e: 1 }],
  reservas: [{ id: 'r1', dia: 0, hora: '17:00', quien: 'Paula', pers: 4 }, { id: 'r2', dia: 0, hora: '17:00', quien: 'Diego', pers: 2 }, { id: 'r3', dia: 0, hora: '17:00', quien: 'Ana', pers: 3 }, { id: 'r4', dia: 1, hora: '10:00', quien: 'Martín', pers: 2 }],
});

function cliente(s) {
  const tapa = s.ver || s.verCarro || s.ok, mio = s.pedidos.find(p => p.id === s.mio), mia = s.reservas.find(r => r.id === s.mia);
  const nav = t => `<header class="ch">${bot('<span aria-hidden="true">←</span>', 'ir', { v: 'inicio' }, { 'aria-label': 'Volver al inicio', class: 'vo' })}${logo}<span class="vo"></span></header><h4 class="tt">${t}</h4>`;
  let h;
  if (s.pant === 'inicio') h = `<div class="sc ini" data-k="ini"${tapa ? ' inert' : ''}><img src="${REC}/pausa/portada.webp" width="720" height="560" alt=""><div class="ini__t">${logo}<p>Un rato para vos.</p></div><div class="ini__b">
${bot('Ver el menú<span aria-hidden="true">›</span>', 'ir', { v: 'menu' }, { class: 'b b--dos' })}${bot('Reservar una mesa<span aria-hidden="true">›</span>', 'ir', { v: 'mesa' }, { class: 'b b--li b--dos' })}
${mio && !mio.baja ? bot(`Tu pedido: ${EST[mio.e].toLowerCase()}<span aria-hidden="true">›</span>`, 'verOk', { v: 'ped' }, { class: 'seg-p' }) : ''}${mia && !mia.baja ? bot(`Tu mesa: ${nomDia(mia.dia, true)}, ${mia.hora}<span aria-hidden="true">›</span>`, 'verOk', { v: 'mesa' }, { class: 'seg-p' }) : ''}</div><p class="ini__f">Café · Panadería · Almuerzos</p></div>`;
  else if (s.pant === 'menu') {
    const n = suma(s.carro, x => x.n);
    h = `<div class="arr"${tapa ? ' inert' : ''}>${nav('Menú')}${tabs('Categorías', CATS, s.cat, 'cat', 'cats')}</div><div class="sc" data-k="m-${s.cat}" role="tabpanel" aria-label="${CATS.find(c => c[0] === s.cat)[1]}"${tapa ? ' inert' : ''}><ul class="menu-l">${P.filter(p => p[5] === s.cat).map(([id, f, nm, d, pr]) => { const q = s.stock[id], sin = q <= 0, todo = q - enCarro(s, id) <= 0;
      return `<li data-k="p-${id}">${bot(`<img src="${REC}/pausa/${f}.webp" width="140" height="140" alt="" loading="lazy"><span><b>${nm}</b><small>${d}</small><strong>${sin ? 'Hoy no queda' : pesos(pr)}</strong></span>`, 'abrir', { p: id }, { disabled: todo, class: sin ? 'sin' : null })}</li>`; }).join('')}</ul></div>
<div class="pie-t"${tapa ? ' inert' : ''}>${bot(n ? `<span>Ver tu pedido (${n})</span><span>${pesos(tot(s.carro))}</span>` : 'Elegí algo rico para empezar', 'carro', {}, { class: `b b--w${n ? ' b--dos' : ''}`, disabled: !n })}</div>`;
  } else h = `<div class="arr"${tapa ? ' inert' : ''}>${nav('Reservá tu mesa')}</div><div class="sc" data-k="mesa"${tapa ? ' inert' : ''}><div class="form"><fieldset><legend>¿Cuántos son?</legend>${cant(s.pers, 'pers', {}, { max: 8, que: 'personas' })}</fieldset><fieldset><legend>Día</legend>${dias('dia', s.dia, 'dia')}</fieldset><fieldset><legend>Horario</legend>${horas('hora', H, s.hora, x => libre(s, s.dia, x))}</fieldset></div></div>
<div class="pie-t"${tapa ? ' inert' : ''}>${bot(s.hora ? `Reservar para ${s.pers}, ${nomDia(s.dia, true)} ${s.hora}` : 'Elegí un horario', 'reservar', {}, { class: 'b b--w', disabled: !s.hora })}</div>`;
  if (s.ver) {
    const [id, f, nm, d] = prod(s.ver), max = s.stock[id] - enCarro(s, id), x = { p: id, n: s.n, g: s.g, av: s.av };
    h += `<div class="velo" data-k="velo"></div><div class="hoja" data-k="hoja" role="dialog" aria-label="${nm}"><div class="hoja__c"><div class="ficha"><img src="${REC}/pausa/${f}.webp" width="140" height="140" alt=""><div><h4>${nm}</h4><p>${d}</p></div></div>
${conCafe(id) ? `<fieldset><legend>Tamaño</legend><div class="ops">${radio('tam', 'c', !s.g, 'Chico', { c: 'tam' })}${radio('tam', 'g', s.g, 'Grande + $ 900', { c: 'tam' })}</div></fieldset><fieldset><legend>Leche</legend><div class="ops">${radio('leche', 'e', !s.av, 'Entera', { c: 'leche' })}${radio('leche', 'a', s.av, 'De avena + $ 600', { c: 'leche' })}</div></fieldset>` : ''}${max <= 3 ? `<p class="queda">${max === 1 ? 'Queda 1.' : `Quedan ${max}.`}</p>` : ''}</div>
<div class="hoja__p">${cant(s.n, 'n', {}, { max })}${bot(`Agregar ${pesos(unit(x) * s.n)}`, 'agregar', {}, { class: 'b' })}</div>${bot('×', 'cerrar', {}, { class: 'x', 'aria-label': 'Cerrar detalle', 'data-foco': true })}</div>`;
  }
  if (s.verCarro) h += `<div class="velo" data-k="velo"></div><div class="hoja" data-k="carro" role="dialog" aria-label="Tu pedido"><div class="hoja__c"><h4 class="tt">Tu pedido</h4><ul class="car">${s.carro.map((x, k) => `<li data-k="c-${x.p}${+!!x.g}${+!!x.av}"><span><b>${nom(x)}</b><small>${pesos(unit(x) * x.n)}</small></span>${cant(x.n, 'nc', { i: k }, { min: 0, max: x.n + s.stock[x.p] - enCarro(s, x.p), que: nom(x) })}</li>`).join('')}</ul></div><div class="hoja__p">${bot(`<span>Pedir</span><span>${pesos(tot(s.carro))}</span>`, 'pedir', {}, { class: 'b b--dos' })}</div>${bot('×', 'cerrar', {}, { class: 'x', 'aria-label': 'Cerrar tu pedido', 'data-foco': true })}</div>`;
  if (s.ok === 'ped' && mio) h += mio.baja ? listo('Pedido anulado', 'No se cobró nada y lo que habías elegido volvió a la carta.', bot('Volver al menú', 'seguir', { v: 'menu' }, { class: 'b' }))
    : listo(mio.e === 3 ? '¡Que lo disfrutes!' : '¡Pedido en la barra!', `${mio.items.map(x => `${x.n} ${nom(x)}`).join(', ')}. Total ${pesos(tot(mio.items))}.`, `${verPanel}${bot('Seguir mirando', 'seguir', { v: 'menu' }, { class: 'b' })}${mio.e === 0 ? conf(s, 'mio', 'Anular mi pedido', '¿Anular?', 'Sí, anular', 'anular', { id: mio.id }) : ''}`, pasos(['Recibido', 'Preparando', 'Listo'], Math.min(mio.e, 2)));
  if (s.ok === 'mesa' && mia) h += mia.baja ? listo('Reserva cancelada', 'La mesa quedó libre para otra persona.', bot('Volver al inicio', 'seguir', { v: 'inicio' }, { class: 'b' }))
    : listo('Mesa reservada', `Para ${plural(mia.pers, 'persona', 'personas')}, ${nomDia(mia.dia, true)} a las ${mia.hora}.`, `${verPanel}${bot('Listo', 'seguir', { v: 'inicio' }, { class: 'b' })}${conf(s, 'mia', 'Cancelar la reserva', '¿Cancelar?', 'Sí, cancelar', 'cancelar', { id: mia.id })}`);
  return h;
}

function negocio(s) {
  const act = s.pedidos.filter(p => !p.baja), hoy = s.reservas.filter(r => !r.baja && r.dia === 0), sin = P.filter(p => s.stock[p[0]] <= 0).length;
  const vistas = {
    ped: () => `<ol class="nl" data-k="ped">${[...s.pedidos].reverse().map(p => `<li class="com" data-k="o-${p.id}"${s.nuevo === p.id ? ' data-nuevo' : ''}${p.baja ? ' data-baja' : ''}><time>${p.hora}</time><div class="com__d"><b>${esc(p.quien)}</b><ul>${p.items.map(x => `<li>${x.n} × ${nom(x)}</li>`).join('')}</ul></div><span class="com__t">${pesos(tot(p.items))}</span><div class="com__a">${p.baja ? `<span class="est" data-e="no">Anulado</span>${bot('Deshacer', 'deshacer', { id: p.id }, { class: 'quitar', 'aria-label': `Recuperar el pedido de ${p.quien}` })}` : p.e === 3 ? '<span class="est" data-e="ok">Entregado</span>' : `${bot(EST[p.e], 'avanzar', { id: p.id }, { class: 'est', 'data-e': p.e === 2 ? 'ok' : p.e, 'aria-label': `Pedido de ${p.quien}: ${EST[p.e]}. Pasar a ${EST[p.e + 1]}` })}${conf(s, `o${p.id}`, 'Anular', '¿Anular?', 'Sí, anular', 'anular', { id: p.id }, `Anular el pedido de ${p.quien}`)}`}</div></li>`).join('')}</ol>`,
    res: () => { const l = s.reservas.filter(r => !r.baja).sort((a, b) => a.dia - b.dia || a.hora.localeCompare(b.hora)); return `<ol class="nl" data-k="res">${l.map(r => `<li class="rv" data-k="${r.id}"${s.nuevo === r.id ? ' data-nuevo' : ''}><span class="rv__h">${nomDia(r.dia)}<b>${r.hora}</b></span><span class="com__d"><b>${esc(r.quien)}</b><small>${plural(r.pers, 'persona', 'personas')}</small></span><label class="sw"><input type="checkbox" data-c="llego" data-id="${r.id}"${r.llego ? ' checked' : ''}><i></i>Llegó</label>${conf(s, r.id, 'Cancelar', '¿Cancelar?', 'Sí, cancelar', 'cancelar', { id: r.id }, `Cancelar la reserva de ${r.quien}`)}</li>`).join('') || '<li class="vacio">No hay reservas.</li>'}</ol>`; },
    sto: () => `<ul class="nl sto" data-k="sto">${P.map(([id, f, nm]) => `<li data-k="s-${id}"${s.stock[id] <= 0 ? ' data-sin' : ''}><img src="${REC}/pausa/${f}.webp" width="140" height="140" alt="" loading="lazy"><span><b>${nm}</b><small>${s.stock[id] <= 0 ? 'Sin stock: no se puede pedir' : 'En la carta'}</small></span>${cant(s.stock[id], 'stock', { p: id }, { min: 0, que: nm })}</li>`).join('')}</ul>`,
  };
  return `<div class="nc"><h4>La barra de Pausa</h4><p>Hoy: ${plural(act.length, 'pedido', 'pedidos')} por ${pesos(suma(act, p => tot(p.items)))}</p></div>
${tabs('Secciones del panel', [['ped', 'Pedidos', act.filter(p => p.e < 3).length], ['res', 'Reservas', hoy.length], ['sto', 'Stock', sin ? `${sin} sin` : '']], s.pan, 'pan', 'nt')}<div role="tabpanel" class="np" aria-label="${{ ped: 'Pedidos', res: 'Reservas', sto: 'Stock' }[s.pan]}">${vistas[s.pan]()}</div><p class="na">${{ ped: 'Tocá el estado para avanzar el pedido: el cliente lo ve en su celular.', res: 'Si cancelás una reserva, el horario vuelve a quedar libre en la web.', sto: 'Lo que llega a cero deja de ofrecerse en la carta.' }[s.pan]}</p>`;
}

const mover = (s, p, signo) => { for (const x of p.items) s.stock[x.p] = Math.max(0, s.stock[x.p] + signo * x.n); };
export default {
  tel: 'Celular del cliente de Pausa', pan: 'Panel de Pausa', nuevo, cliente, negocio,
  acciones: {
    ir(d, a) { a.s.pant = d.v; }, cat(d, a) { a.s.cat = d.v; }, pan(d, a) { a.s.pan = d.v; },
    abrir(d, a) { Object.assign(a.s, { ver: d.p, n: 1, g: false, av: false }); }, n(d, a) { a.s.n += +d.d; },
    cerrar(d, a) { const s = a.s; if (s.ver) a.foco(`[data-a=abrir][data-p=${s.ver}]`); else a.foco('[data-a=carro]'); s.ver = null; s.verCarro = false; },
    agregar(d, a) { const s = a.s, y = s.carro.find(x => x.p === s.ver && x.g === s.g && x.av === s.av); y ? y.n += s.n : s.carro.push({ p: s.ver, n: s.n, g: s.g, av: s.av }); s.ver = null; a.foco('[data-a=carro]'); a.avisar('Agregado a tu pedido.'); },
    carro(d, a) { a.s.verCarro = true; },
    nc(d, a) { const s = a.s; s.carro[d.i].n += +d.d; s.carro = s.carro.filter(x => x.n); if (!s.carro.length) { s.verCarro = false; a.foco('[role=tab][aria-selected=true]'); } },
    pedir(d, a) { const s = a.s, p = { id: s.sig++, hora: ahora(), quien: 'Vos', items: s.carro, e: 0 }; s.pedidos.push(p); mover(s, p, -1); Object.assign(s, { carro: [], verCarro: false, mio: p.id, ok: 'ped', nuevo: p.id, pan: 'ped' }); a.enviar('Pedido recibido. Ya está en el panel del negocio.'); },
    pers(d, a) { a.s.pers += +d.d; },
    reservar(d, a) { const s = a.s, r = { id: `r${s.sig++}x`, dia: +s.dia, hora: s.hora, quien: 'Vos', pers: s.pers }; s.reservas.push(r); Object.assign(s, { mia: r.id, ok: 'mesa', hora: null, nuevo: r.id, pan: 'res' }); a.enviar('Mesa reservada. Ya está en el panel del negocio.'); },
    verOk(d, a) { a.s.ok = d.v; }, seguir(d, a) { a.s.ok = null; a.s.pant = d.v; },
    avanzar(d, a) { const p = a.s.pedidos.find(p => p.id === +d.id); p.e++; p.quien === 'Vos' ? a.responder(`Tu pedido: ${EST[p.e].toLowerCase()}.`) : a.avisar(`Pedido de ${p.quien}: ${EST[p.e].toLowerCase()}.`); },
    anular(d, a) { const p = a.s.pedidos.find(p => p.id === +d.id); p.baja = true; mover(a.s, p, 1); a.avisar(`Pedido anulado (${p.quien}). El stock volvió a la carta.`); a.foco(`[data-a=deshacer][data-id="${p.id}"]`); },
    deshacer(d, a) { const p = a.s.pedidos.find(p => p.id === +d.id); p.baja = false; mover(a.s, p, -1); a.avisar(`Pedido recuperado (${p.quien}).`); },
    cancelar(d, a) { const r = a.s.reservas.find(r => r.id === d.id); r.baja = true; a.avisar(`Reserva cancelada (${r.quien}). El horario quedó libre.`); },
    stock(d, a) { a.s.stock[d.p] += +d.d; },
  },
  cambios: { tam(d, a, el) { a.s.g = el.value === 'g'; }, leche(d, a, el) { a.s.av = el.value === 'a'; }, dia(d, a, el) { a.s.dia = +el.value; if (a.s.hora && !libre(a.s, el.value, a.s.hora)) a.s.hora = null; }, llego(d, a, el) { a.s.reservas.find(r => r.id === d.id).llego = el.checked; } },
};
