// Generado desde _fuente/ por construir.mjs. No editar.
import { REC, pesos, esc, suma, plural, nomDia, bot, radio, dias, horas, tabs, conf, listo, pasos, verPanel } from './nucleo.js';
const SERV = [['corte', 'Haircut', 45, 12000, 'Scissors or clippers, wash included.'], ['barba', 'Beard trim', 30, 7000, 'Razor and hot towel.'], ['combo', 'Haircut and beard', 60, 17000, 'The full service.']];
const sv = id => SERV.find(x => x[0] === id), PROS = { sofia: 'Sofía', tomas: 'Tomás' }, EST = ['Requested', 'Confirmed', 'In the chair', 'Done'];
const H = []; for (let m = 600; m < 1140; m += 30) H.push(`${Math.floor(m / 60)}:${m % 60 ? '30' : '00'}`);
const min = h => +h.split(':')[0] * 60 + +h.split(':')[1], hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const choca = (s, pro, dia, h, dur, salvo) => { const a = min(h), b = a + dur; return b > 1140 || s.turnos.some(t => !t.baja && t.id !== salvo && t.pro === pro && t.dia === +dia && min(t.h) < b && a < min(t.h) + sv(t.serv)[2]); };
const quien = (s, dia, h, dur, salvo) => (s.pro === 'igual' ? Object.keys(PROS) : [s.pro]).filter(p => !choca(s, p, dia, h, dur, salvo));
const mio = s => s.turnos.find(t => t.id === s.mio);
const cuando = t => `${nomDia(t.dia, true)} at ${t.h}`;

const nuevo = () => ({
  paso: 1, serv: 'corte', pro: 'igual', dia: 0, h: null, mio: null, edita: false, ok: false, pan: 'age', vdia: '0', sig: 20, nuevo: null, historia: [],
  turnos: [[1, 'sofia', 0, '10:00', 'Martín', 'corte', 3], [2, 'sofia', 0, '11:30', 'Bruno', 'combo', 2], [3, 'sofia', 0, '15:00', 'Lucas', 'corte', 1], [4, 'tomas', 0, '10:30', 'Nico', 'barba', 3], [5, 'tomas', 0, '12:00', 'Fede', 'corte', 1], [6, 'tomas', 0, '16:00', 'Julián', 'combo', 0], [7, 'sofia', 1, '11:00', 'Ramiro', 'combo', 1], [8, 'tomas', 1, '14:00', 'Pablo', 'corte', 0], [9, 'sofia', 2, '17:00', 'Ezequiel', 'corte', 1]]
    .map(([id, pro, dia, h, q, serv, e]) => ({ id, pro, dia, h, quien: q, serv, e })),
});

const cab = (s, t) => `<header class="bc"><span class="bc__m" aria-hidden="true">E8</span><span><b>Estudio 08</b><small>Signature barbershop</small></span>${mio(s) && !mio(s).baja && !s.ok ? bot('My booking', 'mio', {}, { class: 'bc__t' }) : ''}</header>${t}`;
function cliente(s) {
  const x = sv(s.serv), m = mio(s), salvo = s.edita ? s.mio : 0;
  const donde = `<ol class="bp" aria-label="Booking steps">${['Service', 'Barber', 'Time'].map((t, i) => `<li${i + 1 === s.paso ? ' aria-current="step"' : ''}${i + 1 < s.paso ? ' data-si' : ''}>${i + 1 < s.paso ? bot(t, 'paso', { n: i + 1 }, { 'aria-label': `Back to ${t}` }) : `<span>${t}</span>`}</li>`).join('')}</ol>`;
  let cuerpo, pie;
  if (s.paso === 1) {
    cuerpo = `<h4 class="tt">${s.edita ? 'Change your booking' : 'A good cut starts with good timing.'}</h4><fieldset class="bs"><legend class="sr">Service</legend>${SERV.map(([id, n, d, p, t]) => radio('serv', id, id === s.serv, `<b>${n}</b><strong>${pesos(p)}</strong><small>${t}</small><small>${d} min</small>`)).join('')}</fieldset>`;
    pie = bot('Choose a barber', 'paso', { n: 2 }, { class: 'b b--w' });
  } else if (s.paso === 2) {
    cuerpo = `<h4 class="tt">Who with?</h4><fieldset class="bq"><legend class="sr">Barber</legend>${[['sofia', 'S', 'Sofía', 'Classic cuts and scissors'], ['tomas', 'T', 'Tomás', 'Fades and beards'], ['igual', '✓', 'No preference', 'We’ll show you every available time']].map(([id, i, n, t]) => radio('pro', id, id === s.pro, `<i aria-hidden="true">${i}</i><b>${n}</b><small>${t}</small>`, { c: 'pro' })).join('')}</fieldset>`;
    pie = bot('See times', 'paso', { n: 3 }, { class: 'b b--w' });
  } else {
    cuerpo = `<h4 class="tt">When are you coming?</h4><p class="br">${x[1]}, ${x[2]} min, with ${s.pro === 'igual' ? 'whoever is free' : PROS[s.pro]}</p><fieldset><legend>Day</legend>${dias('dia', s.dia, 'dia')}</fieldset><fieldset><legend>Time</legend>${horas('h', H, s.h, h => quien(s, s.dia, h, x[2], salvo).length > 0)}</fieldset>`;
    pie = bot(s.h ? `${s.edita ? 'Save change' : 'Book'}: ${nomDia(s.dia, true)} ${s.h}` : 'Pick a time', 'reservar', {}, { class: 'b b--w', disabled: !s.h });
  }
  const tapa = s.ok ? ' inert' : '';
  let h = `<div${tapa}>${cab(s, donde)}</div><div class="sc bb" data-k="p${s.paso}"${tapa}>${cuerpo}</div><div class="pie-t"${tapa}>${pie}</div>`;
  if (s.ok && m) h += m.baja ? listo('Booking canceled', 'That time is free for someone else.', bot('Make another booking', 'otro', {}, { class: 'b' }))
    : listo(['Booking requested!', 'Booking confirmed', 'You’re in the chair', 'Looking sharp!'][m.e], `${sv(m.serv)[1]} with ${PROS[m.pro]}, ${cuando(m)}.`, `${verPanel}${m.e < 2 ? `${bot('Change booking', 'cambiar', {}, { class: 'b' })}${conf(s, 'mio', 'Cancel booking', 'Cancel it?', 'Yes, cancel', 'cancelar', { id: m.id })}` : bot('Make another booking', 'otro', {}, { class: 'b' })}`, pasos(['Requested', 'Confirmed', 'In the chair'], Math.min(m.e, 2)));
  return h;
}

function fila(s, t, conDia) {
  return `<li class="bt" data-k="u-${t.id}"${s.nuevo === t.id ? ' data-nuevo' : ''}><span class="bt__h">${conDia ? nomDia(t.dia) : ''}<b>${t.h}</b></span><span class="bt__q"><b>${esc(t.quien)}</b><small>${sv(t.serv)[1]} with ${PROS[t.pro]}${t.movido ? '. Time changed' : ''}</small></span><span class="bt__a">${t.e === 3 ? '<span class="est" data-e="ok">Done</span>' : bot(EST[t.e], 'avanzar', { id: t.id }, { class: 'est', 'data-e': t.e, 'aria-label': `Booking for ${t.quien}: ${EST[t.e]}. Move to ${EST[t.e + 1]}` })}${t.e < 2 ? conf(s, `u${t.id}`, 'Cancel', 'Cancel it?', 'Yes', 'cancelar', { id: t.id }, `Cancel the booking for ${t.quien}`) : ''}</span></li>`;
}
function negocio(s) {
  const d = +s.vdia, l = s.turnos.filter(t => !t.baja && t.dia === d), ocup = suma(l, t => sv(t.serv)[2]), sel = l.find(t => t.id === s.sel);
  const col = p => `<div class="ba__c" role="group" aria-label="Schedule for ${PROS[p]}"><h5><i aria-hidden="true">${PROS[p][0]}</i>${PROS[p]}</h5><div class="ba__g">${H.map(h => `<span class="ba__l" aria-hidden="true"></span>`).join('')}${l.filter(t => t.pro === p).sort((a, b) => min(a.h) - min(b.h)).map(t => bot(`<b>${esc(t.quien)}</b><small>${t.h} to ${hora(min(t.h) + sv(t.serv)[2])}</small>`, 'ver', { id: t.id }, { class: sv(t.serv)[2] > 30 ? 'ba__t' : 'ba__t ba__t--c', 'data-k': `a-${t.id}`, 'data-e': t.e, 'data-nuevo': s.nuevo === t.id, 'aria-pressed': `${s.sel === t.id}`, style: `top:${(min(t.h) - 600) / 5.4}%;height:${sv(t.serv)[2] / 5.4}%` })).join('')}</div></div>`;
  const prox = s.turnos.filter(t => !t.baja && t.e < 3).sort((a, b) => a.dia - b.dia || min(a.h) - min(b.h));
  return `<div class="nc"><h4 class="bm"><img src="${REC}/marcas/barbercontrol.svg" alt="" width="28" height="28">BarberControl</h4><p>${plural(l.length, 'booking', 'bookings')} · ${Math.round(ocup / 10.8)}% booked</p></div>
${tabs('Dashboard sections', [['age', 'Schedule'], ['pro', 'Upcoming', prox.length]], s.pan, 'pan', 'nt')}
${s.pan === 'age' ? `<div role="tabpanel" aria-label="Schedule" class="ba" data-k="age"><fieldset class="ba__d"><legend class="sr">Schedule day</legend>${dias('vdia', s.vdia)}</fieldset><div class="ba__s" tabindex="0" role="group" aria-label="Times for the day"><div class="ba__h" aria-hidden="true">${H.filter((h, i) => i % 2 === 0).map(h => `<span>${h}</span>`).join('')}</div>${col('sofia')}${col('tomas')}</div>${sel ? `<ul class="ba__f">${fila(s, sel)}</ul>` : '<p class="na">Tap a booking to confirm it, move it along or cancel it. The gaps are the times your customer sees.</p>'}</div>`
    : `<div class="np" role="tabpanel" aria-label="Upcoming bookings" data-k="tp"><ol class="nl" data-k="pro">${prox.map(t => fila(s, t, true)).join('') || '<li class="vacio">No bookings left.</li>'}</ol></div><p class="na">Everything coming up, for every barber, in order.</p>`}`;
}
export default {
  tel: 'Barbershop customer’s phone', pan: 'Barbershop schedule', nuevo, cliente, negocio,
  acciones: {
    paso(d, a) { a.s.paso = +d.n; if (+d.n === 3) ajustar(a.s); a.foco('.sc input:checked'); }, pan(d, a) { a.s.pan = d.v; }, ver(d, a) { a.s.sel = a.s.sel === +d.id ? null : +d.id; },
    mio(d, a) { a.s.ok = true; a.s.edita = false; },
    reservar(d, a) {
      const s = a.s, dur = sv(s.serv)[2], pro = quien(s, s.dia, s.h, dur, s.edita ? s.mio : 0)[0]; let t = s.edita && mio(s);
      if (t) Object.assign(t, { serv: s.serv, pro, dia: +s.dia, h: s.h, e: 0, movido: true }); else s.turnos.push(t = { id: s.sig++, pro, dia: +s.dia, h: s.h, quien: 'You', serv: s.serv, e: 0 });
      const era = s.edita; Object.assign(s, { mio: t.id, sel: t.id, nuevo: t.id, vdia: `${t.dia}`, ok: true, edita: false, pan: 'age' }); a.enviar(era ? 'Booking changed. The schedule is up to date.' : 'Booking requested. It’s already on the business schedule.');
    },
    cambiar(d, a) { const s = a.s, t = mio(s); Object.assign(s, { edita: true, ok: false, paso: 3, serv: t.serv, pro: t.pro, dia: t.dia, h: t.h }); a.foco('.sc input:checked'); },
    otro(d, a) { Object.assign(a.s, { ok: false, edita: false, paso: 1, h: null, mio: mio(a.s)?.baja || mio(a.s)?.e === 3 ? null : a.s.mio }); },
    cancelar(d, a, el) { const s = a.s, t = s.turnos.find(t => t.id === +d.id); t.baja = true; if (s.sel === t.id) s.sel = null; const tx = `Booking for ${t.quien} canceled. That time is free again.`; t.id !== s.mio ? a.avisar(tx) : el.closest('[data-lado]').dataset.lado === 'cliente' ? a.enviar(tx) : a.responder(tx); },
    avanzar(d, a) { const t = a.s.turnos.find(t => t.id === +d.id); t.e++; const tx = `Booking for ${t.quien}: ${EST[t.e].toLowerCase()}.`; t.id === a.s.mio ? a.responder(tx) : a.avisar(tx); },
  },
  cambios: { pro(d, a, el) { a.s.pro = el.value; ajustar(a.s); }, dia(d, a, el) { a.s.dia = +el.value; ajustar(a.s); } },
};
function ajustar(s) { if (s.h && !quien(s, s.dia, s.h, sv(s.serv)[2], s.edita ? s.mio : 0).length) s.h = null; }
