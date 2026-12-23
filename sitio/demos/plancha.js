// Punto Plancha: carta digital por QR en la mesa. Se arma la hamburguesa (extras y lo que no querés); del otro lado, las comandas de cocina.
import { REC, pesos, esc, ahora, suma, plural, bot, cant, casilla, conf, listo, pasos, verPanel } from './nucleo.js';
const P = [['doble', 'Doble de la casa', 'Dos medallones, cheddar, cebolla a la plancha y pan de papa.', 12800, 'b', 'Favorita'], ['cheddar', 'Cheddar y panceta', 'Medallón doble, cheddar derretido y panceta crocante.', 13900, 'b'], ['vegetal', 'Burger vegetal', 'Medallón de garbanzos, tomate, lechuga y alioli.', 11600, 'b', 'Sin carne'],
  ['queso', 'Papas con queso', 'Papas crocantes, cheddar y verdeo.', 5400, 'p'], ['rusticas', 'Papas rústicas', 'Con cáscara, sal gruesa y romero.', 5200, 'p'], ['limonada', 'Limonada', 'Con menta y jengibre, 500 ml.', 4200, 'd'], ['agua', 'Agua', 'Con o sin gas, 500 ml.', 2800, 'd']];
const FOTO = { doble: 'doble', cheddar: 'cheddar', vegetal: 'vegetal', queso: 'papas' };
const CATS = [['b', 'Burgers'], ['p', 'Para acompañar'], ['d', 'Bebidas']], EXTRA = [['medallon', 'Medallón extra', 3200], ['cheddar', 'Cheddar extra', 1100], ['panceta', 'Panceta', 1600], ['huevo', 'Huevo a la plancha', 1200]];
const SIN = { doble: ['cebolla', 'cheddar', 'salsa'], cheddar: ['panceta', 'cheddar', 'salsa'], vegetal: ['tomate', 'lechuga', 'alioli'] };
const prod = id => P.find(p => p[0] === id), ex = id => EXTRA.find(e => e[0] === id), unit = x => prod(x.p)[3] + suma(x.ex, e => ex(e)[2]), tot = l => suma(l, x => unit(x) * x.n);
const EST = ['Nueva', 'En plancha', 'Para llevar a la mesa'], nota = x => [...x.ex.map(e => `+ ${ex(e)[1].toLowerCase()}`), ...x.sin.map(e => `sin ${e}`)];
const logo = '<span class="pl" aria-label="Punto Plancha"><b>PUNTO</b><b>PLANCHA</b></span>';

const nuevo = () => ({ pant: 'inicio', cat: 'b', ver: null, ex: [], sin: [], n: 1, carro: [], verCarro: false, nota: '', mio: null, ok: false, sig: 45, nuevo: null, vista: 'com', no: { rusticas: true },
  com: [{ id: 43, mesa: 3, hora: ahora(11), e: 1, items: [{ p: 'doble', n: 2, ex: ['panceta'], sin: [] }, { p: 'queso', n: 1, ex: [], sin: [] }] }, { id: 44, mesa: 9, hora: ahora(4), e: 0, items: [{ p: 'vegetal', n: 1, ex: [], sin: ['alioli'] }, { p: 'limonada', n: 1, ex: [], sin: [] }] }] });

function cliente(s) {
  const tapa = s.ver || s.verCarro || s.ok ? ' inert' : '', m = s.com.find(c => c.id === s.mio), n = suma(s.carro, x => x.n);
  let h;
  if (s.pant === 'inicio') h = `<div class="sc pi" data-k="ini"${tapa}><div class="pi__c">${logo}<span class="pi__m">Mesa 7</span></div><h4>Buenas burgers. Sin vueltas.</h4><img src="${REC}/plancha/portada.webp" width="640" height="560" alt="Hamburguesa doble con cheddar"><div class="pi__b">${bot('Ver menú', 'menu', {}, { class: 'b b--w' })}${m && !m.baja ? bot(`Tu pedido #${m.id}: ${EST[m.e]?.toLowerCase() ?? 'entregado'}`, 'estado', {}, { class: 'b b--li b--w' }) : '<p>Pedís desde la mesa y te lo llevamos.</p>'}</div></div>`;
  else h = `<header class="ph"${tapa}>${bot('<span aria-hidden="true">←</span>', 'inicio', {}, { 'aria-label': 'Volver al inicio', class: 'ph__v' })}${logo}<span class="pi__m">Mesa 7</span></header>
<nav class="pc" aria-label="Categorías"${tapa}>${CATS.map(([id, t]) => bot(t, 'cat', { v: id }, { 'aria-pressed': `${s.cat === id}` })).join('')}</nav>
<div class="sc pm" data-k="m-${s.cat}"${tapa}><h4 class="pt">${CATS.find(c => c[0] === s.cat)[1]}</h4>${P.filter(p => p[4] === s.cat).map(([id, nm, d, pr, , et]) => { const no = s.no[id], f = FOTO[id]; return `<article class="pp" data-k="p-${id}"${no ? ' data-no' : ''}${f ? '' : ' data-tx'}>${f ? `<img src="${REC}/plancha/${f}.webp" width="320" height="320" alt="" loading="lazy">` : ''}<div><h5>${nm}</h5>${et ? `<span class="pe">${et}</span>` : ''}<p>${d}</p><strong>${pesos(pr)}</strong></div>${no ? '<span class="pn">Hoy no hay</span>' : bot(id in SIN ? 'Armar' : 'Sumar', id in SIN ? 'abrir' : 'sumar', { p: id }, { class: 'ps', 'aria-label': `${id in SIN ? 'Armar' : 'Sumar'} ${nm}` })}</article>`; }).join('')}</div>
${n ? `<div class="pie-t"${tapa}>${bot(`<span>Ver pedido (${n})</span><span>${pesos(tot(s.carro))}</span>`, 'carro', {}, { class: 'b b--w b--dos' })}</div>` : ''}`;
  if (s.ver) { const [id, nm] = prod(s.ver), x = { p: id, ex: s.ex };
    h += `<div class="velo" data-k="velo"></div><div class="hoja" data-k="hoja" role="dialog" aria-label="Armar ${nm}"><div class="hoja__c"><div class="pa"><img src="${REC}/plancha/${FOTO[id]}.webp" width="320" height="320" alt=""><h4>${nm}</h4></div><fieldset><legend>Sumale</legend><div class="px">${EXTRA.map(([e, t, p]) => casilla('ex', e, s.ex.includes(e), `${t}<b>+ ${pesos(p)}</b>`, 'lista')).join('')}</div></fieldset><fieldset><legend>Sacale</legend><div class="ops">${SIN[id].map(e => casilla('sin', e, s.sin.includes(e), `Sin ${e}`, 'lista')).join('')}</div></fieldset></div><div class="hoja__p">${cant(s.n, 'n', {}, { max: 9 })}${bot(`Agregar ${pesos(unit(x) * s.n)}`, 'agregar', {}, { class: 'b' })}</div>${bot('×', 'cerrar', {}, { class: 'x', 'aria-label': 'Cerrar', 'data-foco': true })}</div>`; }
  if (s.verCarro) h += `<div class="velo" data-k="velo"></div><div class="hoja" data-k="carro" role="dialog" aria-label="Tu pedido"><div class="hoja__c"><h4 class="pt">Tu pedido</h4><ul class="pk">${s.carro.map((x, k) => `<li data-k="c-${x.p}-${x.ex}-${x.sin}"><span><b>${prod(x.p)[1]}</b>${nota(x).length ? `<small>${nota(x).join(', ')}</small>` : ''}<small>${pesos(unit(x) * x.n)}</small></span>${cant(x.n, 'nc', { i: k }, { min: 0, max: 9, que: prod(x.p)[1] })}</li>`).join('')}</ul><label class="cam"><span>¿Algo más para la cocina?</span><textarea data-txt="nota" rows="2" maxlength="90">${esc(s.nota)}</textarea></label></div><div class="hoja__p">${bot(`<span>Pedir a la mesa</span><span>${pesos(tot(s.carro))}</span>`, 'pedir', {}, { class: 'b b--dos' })}</div>${bot('×', 'cerrar', {}, { class: 'x', 'aria-label': 'Cerrar tu pedido', 'data-foco': true })}</div>`;
  if (s.ok && m) h += m.baja ? listo('Pedido anulado', 'La cocina no lo va a preparar.', bot('Volver al menú', 'seguir', {}, { class: 'b' }))
    : listo(['¡Marchó a la cocina!', 'Ya está en la plancha', '¡Sale para tu mesa!', '¡Buen provecho!'][m.e], `Pedido #${m.id}, mesa 7. ${pesos(tot(m.items))}.`, `${verPanel}${bot('Pedir algo más', 'seguir', {}, { class: 'b' })}${m.e === 0 ? conf(s, 'mio', 'Anular pedido', '¿Anular?', 'Sí, anular', 'anular', { id: m.id }) : ''}`, pasos(['Recibido', 'En plancha', 'A la mesa'], Math.min(m.e, 2)));
  return h;
}

function negocio(s) {
  const viva = s.com.filter(c => !c.baja && c.e < 3), hechas = s.com.filter(c => !c.baja && c.e === 3).length;
  const ficha = c => `<article class="kt" data-k="k-${c.id}"${s.nuevo === c.id ? ' data-nuevo' : ''} aria-label="Comanda ${c.id}, mesa ${c.mesa}"><header><b>Mesa ${c.mesa}</b><span>#${c.id} · ${c.hora}</span></header><ul>${c.items.map(x => `<li><b>${x.n}</b><span>${prod(x.p)[1]}${nota(x).map(t => `<em>${t}</em>`).join('')}</span></li>`).join('')}</ul>${c.nota ? `<p class="kt__n">${esc(c.nota)}</p>` : ''}<footer>${bot(['A la plancha', 'Lista', 'Entregada'][c.e], 'avanzar', { id: c.id }, { class: 'kt__b', 'aria-label': `Comanda ${c.id}: pasar a ${['en plancha', 'lista', 'entregada'][c.e]}` })}${c.e === 0 ? conf(s, `k${c.id}`, 'Anular', '¿Anular?', 'Sí', 'anular', { id: c.id }, `Anular la comanda ${c.id}`) : ''}</footer></article>`;
  return `<div class="nc"><h4>Cocina</h4><p>${plural(viva.length, 'comanda abierta', 'comandas abiertas')}${hechas ? ` · ${plural(hechas, 'entregada', 'entregadas')}` : ''}</p><div class="kv" role="group" aria-label="Qué ver">${bot('Comandas', 'vista', { v: 'com' }, { 'aria-pressed': `${s.vista === 'com'}` })}${bot('Carta', 'vista', { v: 'car' }, { 'aria-pressed': `${s.vista === 'car'}` })}</div></div>
${s.vista === 'com' ? `<div class="kc" data-k="com" tabindex="0" role="group" aria-label="Comandas por estado">${EST.map((t, e) => { const l = viva.filter(c => c.e === e); return `<section data-k="e${e}" aria-label="${t}"><h5>${['Nuevas', 'En plancha', 'Listas'][e]} <span class="n">${l.length}</span></h5>${l.map(ficha).join('') || '<p class="kn">Nada por acá</p>'}</section>`; }).join('')}</div>` : `<ul class="nl kl" data-k="car">${P.map(([id, n, , p]) => `<li data-k="d-${id}"><span><b>${n}</b><small>${pesos(p)}</small></span><label class="sw"><input type="checkbox" data-c="hay" data-p="${id}"${s.no[id] ? '' : ' checked'} aria-label="${n} disponible"><i></i>${s.no[id] ? 'No hay' : 'Hay'}</label></li>`).join('')}</ul><p class="na">Si apagás un producto, la mesa lo ve como «Hoy no hay» al instante.</p>`}`;
}
export default {
  tel: 'Celular en la mesa de Punto Plancha', pan: 'Pantalla de cocina de Punto Plancha', nuevo, cliente, negocio,
  acciones: {
    menu(d, a) { a.s.pant = 'menu'; a.foco('.pc [aria-pressed=true]'); }, inicio(d, a) { a.s.pant = 'inicio'; }, cat(d, a) { a.s.cat = d.v; }, vista(d, a) { a.s.vista = d.v; }, estado(d, a) { a.s.ok = true; },
    abrir(d, a) { Object.assign(a.s, { ver: d.p, ex: [], sin: [], n: 1 }); }, n(d, a) { a.s.n += +d.d; },
    cerrar(d, a) { const s = a.s; a.foco(s.ver ? `[data-a=abrir][data-p=${s.ver}]` : '[data-a=carro]'); s.ver = null; s.verCarro = false; },
    sumar(d, a) { meter(a.s, { p: d.p, n: 1, ex: [], sin: [] }); a.avisar(`${prod(d.p)[1]} sumado al pedido.`); },
    agregar(d, a) { const s = a.s; meter(s, { p: s.ver, n: s.n, ex: s.ex, sin: s.sin }); s.ver = null; a.foco('[data-a=carro]'); a.avisar('Sumado al pedido.'); },
    carro(d, a) { a.s.verCarro = true; }, nc(d, a) { const s = a.s; s.carro[d.i].n += +d.d; s.carro = s.carro.filter(x => x.n); if (!s.carro.length) { s.verCarro = false; a.foco('.pc [aria-pressed=true]'); } },
    pedir(d, a) { const s = a.s, c = { id: s.sig++, mesa: 7, hora: ahora(), e: 0, items: s.carro, nota: s.nota.trim() }; s.com.push(c); Object.assign(s, { carro: [], nota: '', verCarro: false, ok: true, mio: c.id, nuevo: c.id, vista: 'com' }); a.enviar('Pedido enviado. La comanda ya está en la cocina.'); },
    seguir(d, a) { a.s.ok = false; a.s.pant = 'menu'; },
    avanzar(d, a) { const c = a.s.com.find(c => c.id === +d.id); c.e++; const t = `Comanda ${c.id}: ${['', 'en plancha', 'lista para la mesa', 'entregada'][c.e]}.`; c.id === a.s.mio ? a.responder(t) : a.avisar(t); if (c.e < 3) a.foco(`[data-k="k-${c.id}"] [data-a=avanzar]`); },
    anular(d, a) { const c = a.s.com.find(c => c.id === +d.id); c.baja = true; a.avisar(`Comanda ${c.id} anulada.`); },
  },
  cambios: {
    lista(d, a, el) { const s = a.s; s[el.name] = el.checked ? [...s[el.name], el.value] : s[el.name].filter(x => x !== el.value); },
    hay(d, a, el) { const s = a.s, p = d.p; s.no[p] = !el.checked; if (s.no[p]) { s.carro = s.carro.filter(x => x.p !== p); if (s.ver === p) s.ver = null; if (!s.carro.length) s.verCarro = false; } a.responder(`${prod(p)[1]}: ${el.checked ? 'disponible' : 'no hay'}.`); },
  },
};
function meter(s, x) { const y = s.carro.find(c => c.p === x.p && c.ex + '' === x.ex + '' && c.sin + '' === x.sin + ''); y ? y.n += x.n : s.carro.push(x); }
