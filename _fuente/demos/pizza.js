// Horno Social: pizza al corte y para llevar. Se elige un formato y se reparten los gustos; del otro lado, el horno sabe cuánto tiene que hornear de cada gusto.
// Marca inventada. No representa a ningún cliente de NODO.
import { REC, pesos, esc, ahora, suma, plural, bot, cant, radio, conf, listo, pasos, verPanel } from './nucleo.js';
const G = [['muzza', 'Muzzarella', 0], ['fuga', 'Fugazzeta', 400], ['napo', 'Napolitana', 300], ['jamon', 'Jamón y morrones', 500], ['cala', 'Calabresa', 500]];
const COL = { muzza: '#f0c55b', fuga: '#efe0b4', napo: '#d9573b', jamon: '#b2473c', cala: '#8c2f22' };
const F = [['corte', 'Al corte', 'Comé al paso. Desde 1 porción.', 1, 2600], ['media', 'Media plancha', '6 cortes, hasta 3 gustos.', 6, 2300], ['plancha', 'Plancha entera', '12 cortes, hasta 4 gustos.', 12, 2100]];
const X = [['emp', 'Empanadas x6', 'Carne, jamón y queso o humita.', 9600], ['gas', 'Gaseosa 1,5 l', 'Cola, lima o naranja.', 4300], ['agua', 'Agua 500 ml', 'Con o sin gas.', 2200], ['cerv', 'Cerveza rubia 1 l', 'Bien fría.', 5900]];
const gus = id => G.find(g => g[0] === id), fmt = id => F.find(f => f[0] === id), maxG = { corte: 5, media: 3, plancha: 4 };
const cortes = g => suma(Object.values(g), n => n), pre = x => x.x ? X.find(e => e[0] === x.x)[3] : suma(Object.entries(x.g), ([k, n]) => n * (fmt(x.f)[4] + gus(k)[2]));
// Promo: una plancha entera lleva la gaseosa a mitad de precio.
const promo = l => l.some(x => x.f === 'plancha') && l.some(x => x.x === 'gas') ? 2150 : 0, sub = l => suma(l, x => pre(x) * x.n), ENVIO = 1800;
const total = o => sub(o.items) - promo(o.items) + (o.modo === 'envio' ? ENVIO : 0);
const EST = ['Por hornear', 'En el horno', 'Listo', 'Entregado'], gustos = g => Object.entries(g).filter(([, n]) => n).map(([k, n]) => `${n} ${gus(k)[1].toLowerCase()}`).join(', '), nom = x => x.x ? X.find(e => e[0] === x.x)[1] : fmt(x.f)[1];
const nuevo = () => ({ f: null, g: {}, pin: 'muzza', carro: [], abre: false, modo: 'retiro', nota: '', mio: null, ok: false, sig: 73, nuevo: null, pan: 'horno',
  ped: [{ id: 71, hora: ahora(19), quien: 'Seba', modo: 'retiro', e: 1, items: [{ f: 'media', g: { muzza: 4, napo: 2 }, n: 1 }] }, { id: 72, hora: ahora(6), quien: 'Lorena', modo: 'envio', e: 0, nota: 'Bien cocida, por favor.', items: [{ f: 'plancha', g: { muzza: 6, fuga: 6 }, n: 1 }, { x: 'gas', n: 1 }] }] });
const logo = '<span class="zl"><b>HORNO</b><b>SOCIAL</b></span>';

// La plancha se dibuja con los gustos elegidos: cada corte se toca para cambiarlo.
function bandeja(s) {
  const n = fmt(s.f)[3], l = s.cortes;
  return `<div class="zb" data-n="${n}" role="group" aria-label="Cortes de la plancha">${l.map((g, i) => bot(`<span class="sr">Corte ${i + 1}: ${gus(g)[1]}</span>`, 'pintar', { i }, { 'data-g': g, style: `--c:${COL[g]}` })).join('')}</div>`;
}
const cuenta = l => l.reduce((o, g) => (o[g] = (o[g] ?? 0) + 1, o), {});

function cliente(s) {
  const n = suma(s.carro, x => x.n), m = s.ped.find(p => p.id === s.mio), tapa = s.f || s.abre || s.ok ? ' inert' : '';
  let h = `<div class="sc zi" data-k="ini"${tapa}><header>${logo}<p>Al paso, al corte, al horno.</p></header><img src="${REC}/pizza/bandeja.webp" width="760" height="460" alt="Pizza en plancha recién horneada"><h4>¿Cuánta hambre hay?</h4><div class="zf">${F.map(([id, t, d, c, p]) => bot(`<i data-f="${id}" aria-hidden="true"></i><b>${t}</b><small>${d}</small><strong>Desde ${pesos(p * c)}</strong>`, 'fmt', { f: id })).join('')}</div><p class="zp"><b>Promo:</b> con una plancha entera, la gaseosa va a mitad de precio.</p><h4>Para acompañar</h4><ul class="ze">${X.map(([id, t, d, p]) => `<li data-k="x-${id}"><span><b>${t}</b><small>${d}</small><strong>${pesos(p)}</strong></span>${bot('+', 'mas', { x: id }, { class: 'zm', 'aria-label': `Sumar ${t}` })}</li>`).join('')}</ul></div>
${n || (m && !m.baja) ? `<div class="pie-t"${tapa}>${n ? bot(`<span>Tu pedido (${n})</span><span>${pesos(sub(s.carro) - promo(s.carro))}</span>`, 'carro', {}, { class: 'b b--w b--dos' }) : bot(`<span>Pedido #${m.id}</span><span>${EST[m.e]}</span>`, 'mio', {}, { class: 'b b--li b--w b--dos' })}</div>` : ''}`;
  if (s.f) { const f = fmt(s.f), g = s.f === 'corte' ? s.g : cuenta(s.cortes), c = cortes(g), x = { f: s.f, g }, k = Object.keys(g).filter(k => g[k]).length;
    h += `<div class="za" data-k="armar" role="dialog" aria-label="Armar ${f[1].toLowerCase()}"><h4>${f[1]}</h4><div class="sc" data-k="as">${s.f === 'corte' ? `<p>Sumá las porciones que quieras de cada gusto.</p><ul class="zg">${G.map(([id, t, e]) => `<li data-k="g-${id}"><i style="--c:${COL[id]}"></i><span><b>${t}</b><small>${pesos(f[4] + e)}</small></span>${cant(s.g[id] ?? 0, 'porc', { g: id }, { min: 0, max: 9, que: t })}</li>`).join('')}</ul>`
      : `<p>Elegí un gusto y tocá los cortes. Hasta ${maxG[s.f]} gustos.</p><div class="zk" role="group" aria-label="Gusto">${G.map(([id, t]) => bot(`<i style="--c:${COL[id]}"></i>${t}`, 'pin', { g: id }, { 'aria-pressed': `${s.pin === id}`, disabled: !g[id] && k >= maxG[s.f] })).join('')}</div>${bandeja(s)}<div class="zr">${bot('Toda de este gusto', 'toda', {}, { class: 'quitar' })}${bot('Mitad y mitad', 'mitad', {}, { class: 'quitar', disabled: s.pin === s.cortes[0] || !(k < maxG[s.f] || g[s.pin]) })}</div><p class="zt" role="status">${gustos(g)}</p>`}</div><div class="pie-t">${bot(c ? `<span>Sumar al pedido</span><span>${pesos(pre(x))}</span>` : 'Elegí al menos una porción', 'sumar', {}, { class: `b b--w${c ? ' b--dos' : ''}`, disabled: !c })}</div>${bot('×', 'cerrar', {}, { class: 'x', 'aria-label': 'Volver', 'data-foco': true })}</div>`; }
  if (s.abre) { const o = { items: s.carro, modo: s.modo }; h += `<div class="za" data-k="carro" role="dialog" aria-label="Tu pedido"><h4>Tu pedido</h4><div class="sc" data-k="cs"><ul class="zc">${s.carro.map((x, i) => `<li data-k="c-${i}-${x.x ?? x.f}"><span><b>${nom(x)}</b>${x.g ? `<small>${gustos(x.g)}</small>` : ''}<small>${pesos(pre(x) * x.n)}</small></span>${cant(x.n, 'nc', { i }, { min: 0, max: 9, que: nom(x) })}</li>`).join('')}</ul><fieldset><legend>¿Cómo lo querés?</legend><div class="ops">${radio('modo', 'retiro', s.modo === 'retiro', 'Paso a buscarlo')}${radio('modo', 'envio', s.modo === 'envio', `Envío + ${pesos(ENVIO)}`)}</div></fieldset><label class="cam"><span>Nota para el horno</span><textarea data-txt="nota" rows="2" maxlength="90" placeholder="Bien cocida, sin aceitunas…">${esc(s.nota)}</textarea></label>${promo(s.carro) ? `<p class="zp"><b>Promo aplicada:</b> − ${pesos(promo(s.carro))}</p>` : ''}</div><div class="pie-t">${bot(`<span>Confirmar</span><span>${pesos(total(o))}</span>`, 'pedir', {}, { class: 'b b--w b--dos' })}</div>${bot('×', 'cerrar', {}, { class: 'x', 'aria-label': 'Cerrar tu pedido', 'data-foco': true })}</div>`; }
  if (s.ok && m) h += m.baja ? listo('Pedido anulado', 'El horno ya no lo tiene.', bot('Volver a empezar', 'seguir', {}, { class: 'b' })) : listo(['¡Pedido tomado!', '¡Está en el horno!', m.modo === 'envio' ? '¡Va para tu casa!' : '¡Pasá a buscarlo!', '¡A comer!'][m.e], `Pedido #${m.id}, ${m.modo === 'envio' ? 'con envío' : 'para retirar'}. ${pesos(total(m))}.`, `${verPanel}${bot('Seguir mirando', 'seguir', {}, { class: 'b' })}${m.e === 0 ? conf(s, 'mio', 'Anular pedido', '¿Anular?', 'Sí, anular', 'anular', { id: m.id }) : ''}`, pasos(['Tomado', 'En el horno', m.modo === 'envio' ? 'En camino' : 'Listo'], Math.min(m.e, 2)));
  return h;
}
function negocio(s) {
  const viva = s.ped.filter(p => !p.baja), act = viva.filter(p => p.e < 3), hechos = viva.filter(p => p.e === 3), prod = {};
  for (const p of act.filter(p => p.e === 0)) for (const x of p.items) if (x.g) for (const [k, n] of Object.entries(x.g)) if (n) prod[k] = (prod[k] ?? 0) + n * x.n;
  const max = Math.max(1, ...Object.values(prod)), l = [...(s.pan === 'horno' ? act : hechos)].reverse();
  return `<div class="nc">${logo}<p>${plural(act.length, 'pedido en curso', 'pedidos en curso')}</p><div class="zv" role="group" aria-label="Qué ver">${[['horno', 'Pendientes', act.length], ['hechos', 'Terminados', hechos.length]].map(([v, t, n]) => bot(`${t} <span class="n">${n}</span>`, 'pan', { v }, { 'aria-pressed': `${s.pan === v}` })).join('')}</div></div>
${s.pan === 'horno' ? `<section class="zh" aria-label="Próxima horneada"><h5>Próxima horneada</h5>${Object.keys(prod).length ? `<ul>${Object.entries(prod).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li data-k="h-${k}"><span>${gus(k)[1]}</span><i style="--c:${COL[k]};--w:${n / max}"></i><b>${plural(n, 'corte', 'cortes')}</b></li>`).join('')}</ul>` : '<p>Todo lo pedido ya está en el horno.</p>'}</section>` : ''}
<ol class="nl zo" data-k="l-${s.pan}">${l.map(p => `<li data-k="o-${p.id}" data-e="${p.e}"${s.nuevo === p.id ? ' data-nuevo' : ''}><div class="zo__c"><b>#${p.id}</b><span>${esc(p.quien)}</span><em>${p.modo === 'envio' ? 'Envío' : 'Retira'}</em><time>${p.hora}</time></div><ul>${p.items.map(x => `<li><b>${x.n} × ${nom(x)}</b>${x.g ? `<span>${gustos(x.g)}</span>` : ''}</li>`).join('')}</ul>${p.nota ? `<p>${esc(p.nota)}</p>` : ''}<div class="zo__a"><strong>${pesos(total(p))}</strong>${p.e === 3 ? '<span class="est" data-e="ok">Entregado</span>' : `${p.e === 0 ? conf(s, `o${p.id}`, 'Anular', '¿Anular?', 'Sí', 'anular', { id: p.id }, `Anular el pedido ${p.id}`) : ''}${bot(['Al horno', 'Sacar del horno', p.modo === 'envio' ? 'Enviado y entregado' : 'Entregar'][p.e], 'avanzar', { id: p.id }, { class: 'est', 'data-e': '0', 'aria-label': `Pedido ${p.id}: ${['meter al horno', 'sacar del horno', 'entregar'][p.e]}` })}`}</div></li>`).join('') || `<li class="vacio">${s.pan === 'horno' ? 'No hay pedidos pendientes.' : 'Todavía no se entregó ninguno.'}</li>`}</ol>`;
}
export default {
  tel: 'Celular del cliente de Horno Social', pan: 'Panel del horno', nuevo, cliente, negocio,
  acciones: {
    fmt(d, a) { const s = a.s; Object.assign(s, { f: d.f, g: { muzza: 1 }, pin: 'muzza', cortes: Array(fmt(d.f)[3]).fill('muzza') }); },
    porc(d, a) { const s = a.s; s.g = { ...s.g, [d.g]: (s.g[d.g] ?? 0) + +d.d }; }, pin(d, a) { a.s.pin = d.g; },
    pintar(d, a) { const s = a.s; s.cortes = s.cortes.map((g, i) => i === +d.i ? s.pin : g); }, toda(d, a) { a.s.cortes = a.s.cortes.map(() => a.s.pin); }, mitad(d, a) { const s = a.s, q = s.cortes[0]; s.cortes = s.cortes.map((g, i, l) => i < l.length / 2 ? q : s.pin); },
    cerrar(d, a) { const s = a.s; a.foco(s.f ? `[data-a=fmt][data-f=${s.f}]` : '[data-a=carro]'); s.f = null; s.abre = false; },
    sumar(d, a) { const s = a.s; s.carro.push({ f: s.f, g: s.f === 'corte' ? s.g : cuenta(s.cortes), n: 1 }); s.f = null; a.foco('[data-a=carro]'); a.avisar('Sumado al pedido.'); },
    mas(d, a) { const s = a.s, y = s.carro.find(x => x.x === d.x); y ? y.n = Math.min(9, y.n + 1) : s.carro.push({ x: d.x, n: 1 }); a.avisar(`${X.find(e => e[0] === d.x)[1]} sumado al pedido.`); },
    carro(d, a) { a.s.abre = true; }, nc(d, a) { const s = a.s; s.carro[d.i].n += +d.d; s.carro = s.carro.filter(x => x.n); if (!s.carro.length) { s.abre = false; a.foco('[data-a=fmt]'); } },
    pedir(d, a) { const s = a.s, p = { id: s.sig++, hora: ahora(), quien: 'Vos', modo: s.modo, nota: s.nota.trim(), e: 0, items: s.carro }; s.ped.push(p); Object.assign(s, { carro: [], nota: '', abre: false, mio: p.id, ok: true, nuevo: p.id, pan: 'horno' }); a.enviar('Pedido tomado. El horno ya lo tiene.'); },
    mio(d, a) { a.s.ok = true; }, seguir(d, a) { a.s.ok = false; }, pan(d, a) { a.s.pan = d.v; },
    avanzar(d, a) { const p = a.s.ped.find(p => p.id === +d.id); p.e++; const t = `Pedido ${p.id}: ${EST[p.e].toLowerCase()}.`; p.id === a.s.mio ? a.responder(t) : a.avisar(t); },
    anular(d, a) { a.s.ped.find(p => p.id === +d.id).baja = true; a.avisar(`Pedido ${d.id} anulado.`); },
  },
};
