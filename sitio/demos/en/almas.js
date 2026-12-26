// Generado desde _fuente/ por construir.mjs. No editar.
import { REC, esc, ahora, plural, bot, casilla, tabs, conf, listo, pasos, verPanel } from './nucleo.js';
const C = [['pelu', 'Complete Professional Hairdressing', 'curso', 'pelo', 'From zero to working in a salon: cutting, color, styling and treatments.', [['9 months', '1 class a week'], ['4 and a half months', '2 classes a week']]],
  ['barb', 'Barbering Level 1', 'curso', 'pelo', 'The basics of men’s cuts, clippers and beards.', [['1 month', '2 classes a week']]],
  ['colo', 'Introduction to Hair Color', 'curso', 'color', 'Color theory, lightening levels and first techniques.', [['4 months', '1 class a week']]],
  ['mast', 'Advanced Hair Color Master', 'curso', 'color', 'For those who already color hair and want to take on complex work.', [['4 months', '1 class a week']]],
  ['cosm', 'Introduction to Skincare', 'curso', 'piel', 'Cleansing, skin types and treatment room protocols.', [['6 months', '1 class a week']]],
  ['trat', 'Hair Treatments', 'taller', 'pelo', 'Diagnosis and treatments for every hair type.', [['1 month', '1 class a week']]],
  ['alis', 'Photonic Laser Straightening', 'taller', 'pelo', 'The full technique, with guided practice.', [['6 hours', 'over two sessions']]],
  ['ceja', 'Brows', 'taller', 'piel', 'Design, shaping and work on models.', [['1 day', 'intensive'], ['2 sessions', 'in different weeks']]]];
const AREAS = [['todas', 'All'], ['pelo', 'Hair'], ['color', 'Color'], ['piel', 'Beauty']], curso = id => C.find(c => c[0] === id);
const DUDAS = { insc: 'Enrollment', fecha: 'Dates', arancel: 'Fees' }, EST = ['New', 'Contacted', 'Interested', 'Enrolled'];
const firma = `<img src="${REC}/marcas/almas-firma.svg" class="af" alt="Almas Lindas" width="170" height="60">`;
const nuevo = () => ({ area: 'todas', tipo: 'todos', ver: null, mod: 0, form: false, dudas: ['insc'], nombre: '', falta: false, mia: null, ok: false, filtro: 'todas', abierta: null, nuevo: null, sig: 9,
  cons: [{ id: 1, c: 'pelu', mod: 0, quien: 'Carla M.', dudas: ['insc', 'arancel'], hora: ahora(180), e: 2 }, { id: 2, c: 'pelu', mod: 1, quien: 'Romina S.', dudas: ['fecha'], hora: ahora(95), e: 0 }, { id: 3, c: 'colo', mod: 0, quien: 'Belén A.', dudas: ['fecha', 'arancel'], hora: ahora(70), e: 1 }, { id: 4, c: 'ceja', mod: 1, quien: 'Daiana P.', dudas: ['insc'], hora: ahora(22), e: 0 }] });

function cliente(s) {
  const m = s.cons.find(c => c.id === s.mia), tapa = s.ver || s.ok ? ' inert' : '', l = C.filter(c => (s.area === 'todas' || c[3] === s.area) && (s.tipo === 'todos' || c[2] === s.tipo));
  let h = `<div class="sc al" data-k="lista"${tapa}><div class="al__t">${firma}<h4>Learn a trade you’ll enjoy.</h4></div>${tabs('Area', AREAS, s.area, 'area', 'al__a')}<div class="al__f"><span>${plural(l.length, 'option', 'options')}</span>${[['curso', 'Courses'], ['taller', 'Workshops']].map(([v, t]) => bot(t, 'tipo', { v }, { 'aria-pressed': `${s.tipo === v}` })).join('')}</div>
<ul class="al__l">${l.map(c => `<li data-k="c-${c[0]}">${bot(`<b>${c[1]}</b><span>${c[5][0][0]}, ${c[5][0][1]}</span><em>${c[2] === 'curso' ? 'Course' : 'Workshop'}</em>`, 'ver', { c: c[0] })}</li>`).join('') || '<li class="vacio">No workshops in this area right now.</li>'}</ul></div>
${m && !m.baja ? `<div class="pie-t"${tapa}>${bot(`<span>Your inquiry</span><span>${EST[m.e]}</span>`, 'mia', {}, { class: 'b b--li b--w b--dos' })}</div>` : ''}`;
  if (s.ver) { const c = curso(s.ver);
    h += `<div class="ac" data-k="ficha" role="dialog" aria-label="${c[1]}"><header>${bot('<span aria-hidden="true">←</span>', 'volver', {}, { class: 'ac__v', 'aria-label': s.form ? 'Back to the course' : 'Back to the courses', 'data-foco': true })}<span>${c[2] === 'curso' ? 'Course' : 'Workshop'}</span></header>
${s.form ? `<div class="sc" data-k="form"><form class="form" id="al-f"><h4>Ask for details</h4><p class="ac__q">${c[1]}, ${c[5][s.mod].join(', ')}</p><fieldset><legend>What would you like to know?</legend><div class="ops">${Object.entries(DUDAS).map(([k, t]) => casilla('dudas', k, s.dudas.includes(k), t, 'duda')).join('')}</div></fieldset><label class="cam"><span>Your name</span><input data-txt="nombre" value="${esc(s.nombre)}" maxlength="30" autocomplete="off" placeholder="It can be made up"${s.falta ? ' aria-invalid="true" aria-describedby="al-e"' : ''}></label>${s.falta ? '<p class="ac__e" id="al-e" role="alert">Enter a name to send your inquiry.</p>' : ''}<p class="ac__n">This is an example: nobody receives it.</p><button type="button" data-a="enviar" data-env hidden></button></form></div><div class="pie-t">${bot('Send inquiry', 'enviar', {}, { class: 'b b--w', disabled: !s.dudas.length })}</div>`
      : `<div class="sc" data-k="det"><div class="ac__c"><h4>${c[1]}</h4><p>${c[4]}</p><fieldset><legend>${c[5].length > 1 ? 'Choose a schedule' : 'Schedule'}</legend>${c[5].map((o, i) => `<label class="op"><input type="radio" name="mod" value="${i}" data-c="mod"${i === s.mod ? ' checked' : ''}><span><b>${o[0]}</b>${o[1]}</span></label>`).join('')}</fieldset><p class="ac__n">The Almas Lindas team shares dates and fees when you get in touch.</p></div></div><div class="pie-t">${bot('Ask for details', 'form', {}, { class: 'b b--w' })}</div>`}</div>`; }
  if (s.ok && m) h += m.baja ? listo('Inquiry withdrawn', 'It’s no longer on the dashboard.', bot('See the courses', 'seguir', {}, { class: 'b' })) : listo(['Inquiry sent!', 'They’ve written back', 'Glad you’re interested!', 'See you in class!'][m.e], `${curso(m.c)[1]}. You asked about ${m.dudas.map(d => DUDAS[d].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`, `${verPanel}${bot('Keep looking', 'seguir', {}, { class: 'b' })}${m.e < 3 ? conf(s, 'mia', 'Withdraw inquiry', 'Withdraw it?', 'Yes, withdraw', 'retirar') : ''}`, pasos(['Sent', 'Contacted', 'Interested', 'Enrolled'], m.e));
  return h;
}
function negocio(s) {
  const viva = s.cons.filter(c => !c.baja), ids = [...new Set(viva.map(c => c.c))], f = s.filtro === 'todas' ? viva : viva.filter(c => c.e === +s.filtro), grupos = C.filter(c => ids.includes(c[0]) && f.some(x => x.c === c[0]));
  return `<p class="ap__c">A concept demo of what we could build. Almas Lindas doesn’t have this dashboard today.</p><div class="nc"><h4>Interested people</h4><p>${plural(viva.filter(c => !c.e).length, 'unanswered inquiry', 'unanswered inquiries')}</p></div>
<div class="ap__e" role="group" aria-label="Filter by follow-up">${[['todas', 'All', viva.length], ...EST.map((t, i) => [`${i}`, t, viva.filter(c => c.e === i).length])].map(([v, t, n]) => bot(`<b>${n}</b>${t}`, 'filtro', { v }, { 'aria-pressed': `${s.filtro === v}` })).join('')}</div>
<div class="nl ap" data-k="grupos">${grupos.map(c => { const l = f.filter(x => x.c === c[0]); return `<section data-k="g-${c[0]}" aria-label="${c[1]}"><h5>${c[1]} <span>${plural(l.length, 'person', 'people')}</span></h5><ul>${[...l].reverse().map(x => `<li data-k="x-${x.id}"${s.nuevo === x.id ? ' data-nuevo' : ''}><i aria-hidden="true">${esc(x.quien[0].toUpperCase())}</i><span class="ap__q"><b>${esc(x.quien)}</b><small>${x.hora} · ${curso(x.c)[5][x.mod][0]}</small></span><span class="ap__d">${x.dudas.map(d => `<span>${DUDAS[d]}</span>`).join('')}</span><label class="ap__s"><span class="sr">Follow-up for ${esc(x.quien)}</span><select data-c="est" data-id="${x.id}">${EST.map((t, i) => `<option value="${i}"${i === x.e ? ' selected' : ''}>${t}</option>`).join('')}</select></label></li>`).join('')}</ul></section>`; }).join('') || '<p class="vacio">Nobody at this stage.</p>'}</div>`;
}
export default {
  tel: 'Phone of someone interested in Almas Lindas', pan: 'Concept inquiry dashboard', nuevo, cliente, negocio,
  acciones: {
    area(d, a) { a.s.area = d.v; }, tipo(d, a) { a.s.tipo = a.s.tipo === d.v ? 'todos' : d.v; }, filtro(d, a) { a.s.filtro = d.v; }, mia(d, a) { a.s.ok = true; },
    ver(d, a) { Object.assign(a.s, { ver: d.c, mod: 0, form: false, falta: false }); }, form(d, a) { a.s.form = true; a.foco('[data-c=duda]'); },
    volver(d, a) { const s = a.s; if (s.form) { s.form = false; a.foco('[data-a=form]'); } else { a.foco(`[data-a=ver][data-c=${s.ver}]`); s.ver = null; } },
    enviar(d, a) { const s = a.s; if (!s.nombre.trim()) { s.falta = true; a.foco('[data-txt=nombre]'); return; } const c = { id: s.sig++, c: s.ver, mod: s.mod, quien: s.nombre.trim(), dudas: s.dudas, hora: ahora(), e: 0 }; s.cons.push(c); Object.assign(s, { mia: c.id, nuevo: c.id, ok: true, ver: null, form: false, falta: false, filtro: 'todas' }); a.enviar('Inquiry sent. It’s already on the dashboard, under its course.'); },
    seguir(d, a) { a.s.ok = false; }, retirar(d, a) { a.s.cons.find(c => c.id === a.s.mia).baja = true; a.enviar('Inquiry withdrawn.'); },
  },
  cambios: { mod(d, a, el) { a.s.mod = +el.value; }, duda(d, a, el) { const s = a.s; s.dudas = el.checked ? [...s.dudas, el.value] : s.dudas.filter(x => x !== el.value); },
    est(d, a, el) { const c = a.s.cons.find(c => c.id === +d.id); c.e = +el.value; const t = `${c.quien}: ${EST[c.e].toLowerCase()}.`; c.id === a.s.mia ? a.responder(t) : a.avisar(t); } },
};
