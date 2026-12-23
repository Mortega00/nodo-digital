// BarberControl: turnos de una barbería. Tres pasos para reservar, «Mi turno» para cambiarlo o cancelarlo; del otro lado, la agenda por profesional.
import { REC, pesos, esc, suma, plural, nomDia, bot, radio, dias, horas, tabs, conf, listo, pasos, verPanel } from './nucleo.js';
const SERV = [['corte', 'Corte de pelo', 45, 12000, 'A tijera o máquina, con lavado.'], ['barba', 'Perfilado de barba', 30, 7000, 'Navaja y toalla caliente.'], ['combo', 'Corte y barba', 60, 17000, 'El turno completo.']];
const sv = id => SERV.find(x => x[0] === id), PROS = { sofia: 'Sofía', tomas: 'Tomás' }, EST = ['Pedido', 'Confirmado', 'En el sillón', 'Listo'];
// La jornada va de 10 a 19, en bloques de 30 minutos.
const H = []; for (let m = 600; m < 1140; m += 30) H.push(`${Math.floor(m / 60)}:${m % 60 ? '30' : '00'}`);
const min = h => +h.split(':')[0] * 60 + +h.split(':')[1], hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const choca = (s, pro, dia, h, dur, salvo) => { const a = min(h), b = a + dur; return b > 1140 || s.turnos.some(t => !t.baja && t.id !== salvo && t.pro === pro && t.dia === +dia && min(t.h) < b && a < min(t.h) + sv(t.serv)[2]); };
const quien = (s, dia, h, dur, salvo) => (s.pro === 'igual' ? Object.keys(PROS) : [s.pro]).filter(p => !choca(s, p, dia, h, dur, salvo));
const mio = s => s.turnos.find(t => t.id === s.mio);
const cuando = t => `${nomDia(t.dia, true)} a las ${t.h}`;

const nuevo = () => ({
  paso: 1, serv: 'corte', pro: 'igual', dia: 0, h: null, mio: null, edita: false, ok: false, pan: 'age', vdia: '0', sig: 20, nuevo: null, historia: [],
  turnos: [[1, 'sofia', 0, '10:00', 'Martín', 'corte', 3], [2, 'sofia', 0, '11:30', 'Bruno', 'combo', 2], [3, 'sofia', 0, '15:00', 'Lucas', 'corte', 1], [4, 'tomas', 0, '10:30', 'Nico', 'barba', 3], [5, 'tomas', 0, '12:00', 'Fede', 'corte', 1], [6, 'tomas', 0, '16:00', 'Julián', 'combo', 0], [7, 'sofia', 1, '11:00', 'Ramiro', 'combo', 1], [8, 'tomas', 1, '14:00', 'Pablo', 'corte', 0], [9, 'sofia', 2, '17:00', 'Ezequiel', 'corte', 1]]
    .map(([id, pro, dia, h, q, serv, e]) => ({ id, pro, dia, h, quien: q, serv, e })),
});

const cab = (s, t) => `<header class="bc"><span class="bc__m" aria-hidden="true">E8</span><span><b>Estudio 08</b><small>Barbería de autor</small></span>${mio(s) && !mio(s).baja && !s.ok ? bot('Mi turno', 'mio', {}, { class: 'bc__t' }) : ''}</header>${t}`;
function cliente(s) {
  const x = sv(s.serv), m = mio(s), salvo = s.edita ? s.mio : 0;
  const donde = `<ol class="bp" aria-label="Pasos de la reserva">${['Servicio', 'Profesional', 'Horario'].map((t, i) => `<li${i + 1 === s.paso ? ' aria-current="step"' : ''}${i + 1 < s.paso ? ' data-si' : ''}>${i + 1 < s.paso ? bot(t, 'paso', { n: i + 1 }, { 'aria-label': `Volver a ${t}` }) : `<span>${t}</span>`}</li>`).join('')}</ol>`;
  let cuerpo, pie;
  if (s.paso === 1) {
    cuerpo = `<h4 class="tt">${s.edita ? 'Cambiá tu turno' : 'Un buen corte empieza con tiempo.'}</h4><fieldset class="bs"><legend class="sr">Servicio</legend>${SERV.map(([id, n, d, p, t]) => radio('serv', id, id === s.serv, `<b>${n}</b><strong>${pesos(p)}</strong><small>${t}</small><small>${d} min</small>`)).join('')}</fieldset>`;
    pie = bot('Elegir profesional', 'paso', { n: 2 }, { class: 'b b--w' });
  } else if (s.paso === 2) {
    cuerpo = `<h4 class="tt">¿Con quién?</h4><fieldset class="bq"><legend class="sr">Profesional</legend>${[['sofia', 'S', 'Sofía', 'Cortes clásicos y tijera'], ['tomas', 'T', 'Tomás', 'Degradé y barba'], ['igual', '✓', 'Me da igual', 'Te mostramos todos los horarios']].map(([id, i, n, t]) => radio('pro', id, id === s.pro, `<i aria-hidden="true">${i}</i><b>${n}</b><small>${t}</small>`, { c: 'pro' })).join('')}</fieldset>`;
    pie = bot('Ver horarios', 'paso', { n: 3 }, { class: 'b b--w' });
  } else {
    cuerpo = `<h4 class="tt">¿Cuándo venís?</h4><p class="br">${x[1]}, ${x[2]} min, con ${s.pro === 'igual' ? 'quien esté libre' : PROS[s.pro]}</p><fieldset><legend>Día</legend>${dias('dia', s.dia, 'dia')}</fieldset><fieldset><legend>Horario</legend>${horas('h', H, s.h, h => quien(s, s.dia, h, x[2], salvo).length > 0)}</fieldset>`;
    pie = bot(s.h ? `${s.edita ? 'Guardar cambio' : 'Reservar'}: ${nomDia(s.dia, true)} ${s.h}` : 'Elegí un horario', 'reservar', {}, { class: 'b b--w', disabled: !s.h });
  }
  const tapa = s.ok ? ' inert' : '';
  let h = `<div${tapa}>${cab(s, donde)}</div><div class="sc bb" data-k="p${s.paso}"${tapa}>${cuerpo}</div><div class="pie-t"${tapa}>${pie}</div>`;
  if (s.ok && m) h += m.baja ? listo('Turno cancelado', 'El horario quedó libre para otra persona.', bot('Reservar otro turno', 'otro', {}, { class: 'b' }))
    : listo(['¡Turno pedido!', 'Turno confirmado', 'Te están atendiendo', '¡Quedó impecable!'][m.e], `${sv(m.serv)[1]} con ${PROS[m.pro]}, ${cuando(m)}.`, `${verPanel}${m.e < 2 ? `${bot('Cambiar turno', 'cambiar', {}, { class: 'b' })}${conf(s, 'mio', 'Cancelar turno', '¿Cancelar?', 'Sí, cancelar', 'cancelar', { id: m.id })}` : bot('Reservar otro turno', 'otro', {}, { class: 'b' })}`, pasos(['Pedido', 'Confirmado', 'En el sillón'], Math.min(m.e, 2)));
  return h;
}

function fila(s, t, conDia) {
  return `<li class="bt" data-k="u-${t.id}"${s.nuevo === t.id ? ' data-nuevo' : ''}><span class="bt__h">${conDia ? nomDia(t.dia) : ''}<b>${t.h}</b></span><span class="bt__q"><b>${esc(t.quien)}</b><small>${sv(t.serv)[1]} con ${PROS[t.pro]}${t.movido ? '. Cambió el horario' : ''}</small></span><span class="bt__a">${t.e === 3 ? '<span class="est" data-e="ok">Listo</span>' : bot(EST[t.e], 'avanzar', { id: t.id }, { class: 'est', 'data-e': t.e, 'aria-label': `Turno de ${t.quien}: ${EST[t.e]}. Pasar a ${EST[t.e + 1]}` })}${t.e < 2 ? conf(s, `u${t.id}`, 'Cancelar', '¿Cancelar?', 'Sí', 'cancelar', { id: t.id }, `Cancelar el turno de ${t.quien}`) : ''}</span></li>`;
}
function negocio(s) {
  const d = +s.vdia, l = s.turnos.filter(t => !t.baja && t.dia === d), ocup = suma(l, t => sv(t.serv)[2]), sel = l.find(t => t.id === s.sel);
  const col = p => `<div class="ba__c" role="group" aria-label="Agenda de ${PROS[p]}"><h5><i aria-hidden="true">${PROS[p][0]}</i>${PROS[p]}</h5><div class="ba__g">${H.map(h => `<span class="ba__l" aria-hidden="true"></span>`).join('')}${l.filter(t => t.pro === p).sort((a, b) => min(a.h) - min(b.h)).map(t => bot(`<b>${esc(t.quien)}</b><small>${t.h} a ${hora(min(t.h) + sv(t.serv)[2])}</small>`, 'ver', { id: t.id }, { class: sv(t.serv)[2] > 30 ? 'ba__t' : 'ba__t ba__t--c', 'data-k': `a-${t.id}`, 'data-e': t.e, 'data-nuevo': s.nuevo === t.id, 'aria-pressed': `${s.sel === t.id}`, style: `top:${(min(t.h) - 600) / 5.4}%;height:${sv(t.serv)[2] / 5.4}%` })).join('')}</div></div>`;
  const prox = s.turnos.filter(t => !t.baja && t.e < 3).sort((a, b) => a.dia - b.dia || min(a.h) - min(b.h));
  return `<div class="nc"><h4 class="bm"><img src="${REC}/marcas/barbercontrol.svg" alt="" width="28" height="28">BarberControl</h4><p>${plural(l.length, 'turno', 'turnos')} · ${Math.round(ocup / 10.8)}% ocupado</p></div>
${tabs('Secciones del panel', [['age', 'Agenda'], ['pro', 'Próximos', prox.length]], s.pan, 'pan', 'nt')}
${s.pan === 'age' ? `<div role="tabpanel" aria-label="Agenda" class="ba" data-k="age"><fieldset class="ba__d"><legend class="sr">Día de la agenda</legend>${dias('vdia', s.vdia)}</fieldset><div class="ba__s" tabindex="0" role="group" aria-label="Horarios del día"><div class="ba__h" aria-hidden="true">${H.filter((h, i) => i % 2 === 0).map(h => `<span>${h}</span>`).join('')}</div>${col('sofia')}${col('tomas')}</div>${sel ? `<ul class="ba__f">${fila(s, sel)}</ul>` : '<p class="na">Tocá un turno para confirmarlo, avanzarlo o cancelarlo. Los huecos son los horarios que ve el cliente.</p>'}</div>`
    : `<div class="np" role="tabpanel" aria-label="Próximos turnos" data-k="tp"><ol class="nl" data-k="pro">${prox.map(t => fila(s, t, true)).join('') || '<li class="vacio">No quedan turnos pendientes.</li>'}</ol></div><p class="na">Todo lo que viene, de cualquier profesional y en orden.</p>`}`;
}
export default {
  tel: 'Celular del cliente de la barbería', pan: 'Agenda de la barbería', nuevo, cliente, negocio,
  acciones: {
    paso(d, a) { a.s.paso = +d.n; if (+d.n === 3) ajustar(a.s); a.foco('.sc input:checked'); }, pan(d, a) { a.s.pan = d.v; }, ver(d, a) { a.s.sel = a.s.sel === +d.id ? null : +d.id; },
    mio(d, a) { a.s.ok = true; a.s.edita = false; },
    reservar(d, a) {
      const s = a.s, dur = sv(s.serv)[2], pro = quien(s, s.dia, s.h, dur, s.edita ? s.mio : 0)[0]; let t = s.edita && mio(s);
      if (t) Object.assign(t, { serv: s.serv, pro, dia: +s.dia, h: s.h, e: 0, movido: true }); else s.turnos.push(t = { id: s.sig++, pro, dia: +s.dia, h: s.h, quien: 'Vos', serv: s.serv, e: 0 });
      const era = s.edita; Object.assign(s, { mio: t.id, sel: t.id, nuevo: t.id, vdia: `${t.dia}`, ok: true, edita: false, pan: 'age' }); a.enviar(era ? 'Turno cambiado. La agenda ya se actualizó.' : 'Turno pedido. Ya está en la agenda del negocio.');
    },
    cambiar(d, a) { const s = a.s, t = mio(s); Object.assign(s, { edita: true, ok: false, paso: 3, serv: t.serv, pro: t.pro, dia: t.dia, h: t.h }); a.foco('.sc input:checked'); },
    otro(d, a) { Object.assign(a.s, { ok: false, edita: false, paso: 1, h: null, mio: mio(a.s)?.baja || mio(a.s)?.e === 3 ? null : a.s.mio }); },
    cancelar(d, a, el) { const s = a.s, t = s.turnos.find(t => t.id === +d.id); t.baja = true; if (s.sel === t.id) s.sel = null; const tx = `Turno de ${t.quien} cancelado. El horario quedó libre.`; t.id !== s.mio ? a.avisar(tx) : el.closest('[data-lado]').dataset.lado === 'cliente' ? a.enviar(tx) : a.responder(tx); },
    avanzar(d, a) { const t = a.s.turnos.find(t => t.id === +d.id); t.e++; const tx = `Turno de ${t.quien}: ${EST[t.e].toLowerCase()}.`; t.id === a.s.mio ? a.responder(tx) : a.avisar(tx); },
  },
  cambios: { pro(d, a, el) { a.s.pro = el.value; ajustar(a.s); }, dia(d, a, el) { a.s.dia = +el.value; ajustar(a.s); } },
};
function ajustar(s) { if (s.h && !quien(s, s.dia, s.h, sv(s.serv)[2], s.edita ? s.mio : 0).length) s.h = null; }
