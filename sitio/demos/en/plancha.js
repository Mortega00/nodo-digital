// Generado desde _fuente/ por construir.mjs. No editar.
import { REC, pesos, esc, ahora, suma, plural, bot, cant, casilla, conf, listo, pasos, verPanel } from './nucleo.js';
const P = [['doble', 'House double', 'Two patties, cheddar, grilled onions and a potato bun.', 12800, 'b', 'Favorite'], ['cheddar', 'Cheddar and bacon', 'Double patty, melted cheddar and crispy bacon.', 13900, 'b'], ['vegetal', 'Veggie burger', 'Chickpea patty, tomato, lettuce and aioli.', 11600, 'b', 'Meat-free'],
  ['queso', 'Cheese fries', 'Crispy fries, cheddar and scallions.', 5400, 'p'], ['rusticas', 'Rustic fries', 'Skin on, sea salt and rosemary.', 5200, 'p'], ['limonada', 'Lemonade', 'With mint and ginger, 500 ml.', 4200, 'd'], ['agua', 'Water', 'Still or sparkling, 500 ml.', 2800, 'd']];
const FOTO = { doble: 'doble', cheddar: 'cheddar', vegetal: 'vegetal', queso: 'papas' };
const CATS = [['b', 'Burgers'], ['p', 'Sides'], ['d', 'Drinks']], EXTRA = [['medallon', 'Extra patty', 3200], ['cheddar', 'Extra cheddar', 1100], ['panceta', 'Bacon', 1600], ['huevo', 'Fried egg', 1200]];
const SIN = { doble: ['onion', 'cheddar', 'sauce'], cheddar: ['bacon', 'cheddar', 'sauce'], vegetal: ['tomato', 'lettuce', 'aioli'] };
const prod = id => P.find(p => p[0] === id), ex = id => EXTRA.find(e => e[0] === id), unit = x => prod(x.p)[3] + suma(x.ex, e => ex(e)[2]), tot = l => suma(l, x => unit(x) * x.n);
const EST = ['New', 'On the grill', 'Ready for the table'], nota = x => [...x.ex.map(e => `+ ${ex(e)[1].toLowerCase()}`), ...x.sin.map(e => `no ${e}`)];
const logo = '<span class="pl" aria-label="Punto Plancha"><b>PUNTO</b><b>PLANCHA</b></span>';

const nuevo = () => ({ pant: 'inicio', cat: 'b', ver: null, ex: [], sin: [], n: 1, carro: [], verCarro: false, nota: '', mio: null, ok: false, sig: 45, nuevo: null, vista: 'com', no: { rusticas: true },
  com: [{ id: 43, mesa: 3, hora: ahora(11), e: 1, items: [{ p: 'doble', n: 2, ex: ['panceta'], sin: [] }, { p: 'queso', n: 1, ex: [], sin: [] }] }, { id: 44, mesa: 9, hora: ahora(4), e: 0, items: [{ p: 'vegetal', n: 1, ex: [], sin: ['aioli'] }, { p: 'limonada', n: 1, ex: [], sin: [] }] }] });

function cliente(s) {
  const tapa = s.ver || s.verCarro || s.ok ? ' inert' : '', m = s.com.find(c => c.id === s.mio), n = suma(s.carro, x => x.n);
  let h;
  if (s.pant === 'inicio') h = `<div class="sc pi" data-k="ini"${tapa}><div class="pi__c">${logo}<span class="pi__m">Table 7</span></div><h4>Good burgers. No fuss.</h4><img src="${REC}/plancha/portada.webp" width="640" height="560" alt="Double cheeseburger with cheddar"><div class="pi__b">${bot('See menu', 'menu', {}, { class: 'b b--w' })}${m && !m.baja ? bot(`Your order #${m.id}: ${EST[m.e]?.toLowerCase() ?? 'served'}`, 'estado', {}, { class: 'b b--li b--w' }) : '<p>Order from your table and we’ll bring it over.</p>'}</div></div>`;
  else h = `<header class="ph"${tapa}>${bot('<span aria-hidden="true">←</span>', 'inicio', {}, { 'aria-label': 'Back to start', class: 'ph__v' })}${logo}<span class="pi__m">Table 7</span></header>
<nav class="pc" aria-label="Categories"${tapa}>${CATS.map(([id, t]) => bot(t, 'cat', { v: id }, { 'aria-pressed': `${s.cat === id}` })).join('')}</nav>
<div class="sc pm" data-k="m-${s.cat}"${tapa}><h4 class="pt">${CATS.find(c => c[0] === s.cat)[1]}</h4>${P.filter(p => p[4] === s.cat).map(([id, nm, d, pr, , et]) => { const no = s.no[id], f = FOTO[id]; return `<article class="pp" data-k="p-${id}"${no ? ' data-no' : ''}${f ? '' : ' data-tx'}>${f ? `<img src="${REC}/plancha/${f}.webp" width="320" height="320" alt="" loading="lazy">` : ''}<div><h5>${nm}</h5>${et ? `<span class="pe">${et}</span>` : ''}<p>${d}</p><strong>${pesos(pr)}</strong></div>${no ? '<span class="pn">Not available today</span>' : bot(id in SIN ? 'Build' : 'Add', id in SIN ? 'abrir' : 'sumar', { p: id }, { class: 'ps', 'aria-label': `${id in SIN ? 'Build' : 'Add'} ${nm}` })}</article>`; }).join('')}</div>
${n ? `<div class="pie-t"${tapa}>${bot(`<span>See order (${n})</span><span>${pesos(tot(s.carro))}</span>`, 'carro', {}, { class: 'b b--w b--dos' })}</div>` : ''}`;
  if (s.ver) { const [id, nm] = prod(s.ver), x = { p: id, ex: s.ex };
    h += `<div class="velo" data-k="velo"></div><div class="hoja" data-k="hoja" role="dialog" aria-label="Build ${nm}"><div class="hoja__c"><div class="pa"><img src="${REC}/plancha/${FOTO[id]}.webp" width="320" height="320" alt=""><h4>${nm}</h4></div><fieldset><legend>Add</legend><div class="px">${EXTRA.map(([e, t, p]) => casilla('ex', e, s.ex.includes(e), `${t}<b>+ ${pesos(p)}</b>`, 'lista')).join('')}</div></fieldset><fieldset><legend>Leave out</legend><div class="ops">${SIN[id].map(e => casilla('sin', e, s.sin.includes(e), `No ${e}`, 'lista')).join('')}</div></fieldset></div><div class="hoja__p">${cant(s.n, 'n', {}, { max: 9 })}${bot(`Add ${pesos(unit(x) * s.n)}`, 'agregar', {}, { class: 'b' })}</div>${bot('×', 'cerrar', {}, { class: 'x', 'aria-label': 'Close', 'data-foco': true })}</div>`; }
  if (s.verCarro) h += `<div class="velo" data-k="velo"></div><div class="hoja" data-k="carro" role="dialog" aria-label="Your order"><div class="hoja__c"><h4 class="pt">Your order</h4><ul class="pk">${s.carro.map((x, k) => `<li data-k="c-${x.p}-${x.ex}-${x.sin}"><span><b>${prod(x.p)[1]}</b>${nota(x).length ? `<small>${nota(x).join(', ')}</small>` : ''}<small>${pesos(unit(x) * x.n)}</small></span>${cant(x.n, 'nc', { i: k }, { min: 0, max: 9, que: prod(x.p)[1] })}</li>`).join('')}</ul><label class="cam"><span>Anything else for the kitchen?</span><textarea data-txt="nota" rows="2" maxlength="90">${esc(s.nota)}</textarea></label></div><div class="hoja__p">${bot(`<span>Order to the table</span><span>${pesos(tot(s.carro))}</span>`, 'pedir', {}, { class: 'b b--dos' })}</div>${bot('×', 'cerrar', {}, { class: 'x', 'aria-label': 'Close your order', 'data-foco': true })}</div>`;
  if (s.ok && m) h += m.baja ? listo('Order canceled', 'The kitchen won’t make it.', bot('Back to the menu', 'seguir', {}, { class: 'b' }))
    : listo(['Off to the kitchen!', 'It’s on the grill', 'On its way to your table!', 'Enjoy your meal!'][m.e], `Order #${m.id}, table 7. ${pesos(tot(m.items))}.`, `${verPanel}${bot('Order something else', 'seguir', {}, { class: 'b' })}${m.e === 0 ? conf(s, 'mio', 'Cancel order', 'Cancel it?', 'Yes, cancel', 'anular', { id: m.id }) : ''}`, pasos(['Received', 'On the grill', 'To the table'], Math.min(m.e, 2)));
  return h;
}

function negocio(s) {
  const viva = s.com.filter(c => !c.baja && c.e < 3), hechas = s.com.filter(c => !c.baja && c.e === 3).length;
  const ficha = c => `<article class="kt" data-k="k-${c.id}"${s.nuevo === c.id ? ' data-nuevo' : ''} aria-label="Ticket ${c.id}, table ${c.mesa}"><header><b>Table ${c.mesa}</b><span>#${c.id} · ${c.hora}</span></header><ul>${c.items.map(x => `<li><b>${x.n}</b><span>${prod(x.p)[1]}${nota(x).map(t => `<em>${t}</em>`).join('')}</span></li>`).join('')}</ul>${c.nota ? `<p class="kt__n">${esc(c.nota)}</p>` : ''}<footer>${bot(['To the grill', 'Ready', 'Served'][c.e], 'avanzar', { id: c.id }, { class: 'kt__b', 'aria-label': `Ticket ${c.id}: move to ${['on the grill', 'ready', 'served'][c.e]}` })}${c.e === 0 ? conf(s, `k${c.id}`, 'Cancel', 'Cancel it?', 'Yes', 'anular', { id: c.id }, `Cancel ticket ${c.id}`) : ''}</footer></article>`;
  return `<div class="nc"><h4>Kitchen</h4><p>${plural(viva.length, 'open ticket', 'open tickets')}${hechas ? ` · ${plural(hechas, 'served', 'served')}` : ''}</p><div class="kv" role="group" aria-label="What to show">${bot('Tickets', 'vista', { v: 'com' }, { 'aria-pressed': `${s.vista === 'com'}` })}${bot('Menu', 'vista', { v: 'car' }, { 'aria-pressed': `${s.vista === 'car'}` })}</div></div>
${s.vista === 'com' ? `<div class="kc" data-k="com" tabindex="0" role="group" aria-label="Tickets by status">${EST.map((t, e) => { const l = viva.filter(c => c.e === e); return `<section data-k="e${e}" aria-label="${t}"><h5>${['New', 'On the grill', 'Ready'][e]} <span class="n">${l.length}</span></h5>${l.map(ficha).join('') || '<p class="kn">Nothing here</p>'}</section>`; }).join('')}</div>` : `<ul class="nl kl" data-k="car">${P.map(([id, n, , p]) => `<li data-k="d-${id}"><span><b>${n}</b><small>${pesos(p)}</small></span><label class="sw"><input type="checkbox" data-c="hay" data-p="${id}"${s.no[id] ? '' : ' checked'} aria-label="${n} available"><i></i>${s.no[id] ? 'Off' : 'On'}</label></li>`).join('')}</ul><p class="na">Switch an item off and the table sees “Not available today” right away.</p>`}`;
}
export default {
  tel: 'Phone at a Punto Plancha table', pan: 'Punto Plancha kitchen screen', nuevo, cliente, negocio,
  acciones: {
    menu(d, a) { a.s.pant = 'menu'; a.foco('.pc [aria-pressed=true]'); }, inicio(d, a) { a.s.pant = 'inicio'; }, cat(d, a) { a.s.cat = d.v; }, vista(d, a) { a.s.vista = d.v; }, estado(d, a) { a.s.ok = true; },
    abrir(d, a) { Object.assign(a.s, { ver: d.p, ex: [], sin: [], n: 1 }); }, n(d, a) { a.s.n += +d.d; },
    cerrar(d, a) { const s = a.s; a.foco(s.ver ? `[data-a=abrir][data-p=${s.ver}]` : '[data-a=carro]'); s.ver = null; s.verCarro = false; },
    sumar(d, a) { meter(a.s, { p: d.p, n: 1, ex: [], sin: [] }); a.avisar(`${prod(d.p)[1]} added to your order.`); },
    agregar(d, a) { const s = a.s; meter(s, { p: s.ver, n: s.n, ex: s.ex, sin: s.sin }); s.ver = null; a.foco('[data-a=carro]'); a.avisar('Added to your order.'); },
    carro(d, a) { a.s.verCarro = true; }, nc(d, a) { const s = a.s; s.carro[d.i].n += +d.d; s.carro = s.carro.filter(x => x.n); if (!s.carro.length) { s.verCarro = false; a.foco('.pc [aria-pressed=true]'); } },
    pedir(d, a) { const s = a.s, c = { id: s.sig++, mesa: 7, hora: ahora(), e: 0, items: s.carro, nota: s.nota.trim() }; s.com.push(c); Object.assign(s, { carro: [], nota: '', verCarro: false, ok: true, mio: c.id, nuevo: c.id, vista: 'com' }); a.enviar('Order sent. The ticket is already in the kitchen.'); },
    seguir(d, a) { a.s.ok = false; a.s.pant = 'menu'; },
    avanzar(d, a) { const c = a.s.com.find(c => c.id === +d.id); c.e++; const t = `Ticket ${c.id}: ${['', 'on the grill', 'ready for the table', 'served'][c.e]}.`; c.id === a.s.mio ? a.responder(t) : a.avisar(t); if (c.e < 3) a.foco(`[data-k="k-${c.id}"] [data-a=avanzar]`); },
    anular(d, a) { const c = a.s.com.find(c => c.id === +d.id); c.baja = true; a.avisar(`Ticket ${c.id} canceled.`); },
  },
  cambios: {
    lista(d, a, el) { const s = a.s; s[el.name] = el.checked ? [...s[el.name], el.value] : s[el.name].filter(x => x !== el.value); },
    hay(d, a, el) { const s = a.s, p = d.p; s.no[p] = !el.checked; if (s.no[p]) { s.carro = s.carro.filter(x => x.p !== p); if (s.ver === p) s.ver = null; if (!s.carro.length) s.verCarro = false; } a.responder(`${prod(p)[1]}: ${el.checked ? 'available' : 'not available'}.`); },
  },
};
function meter(s, x) { const y = s.carro.find(c => c.p === x.p && c.ex + '' === x.ex + '' && c.sin + '' === x.sin + ''); y ? y.n += x.n : s.carro.push(x); }
