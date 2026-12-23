// Gestor de «Probalo acá»: selector, carga de cada demo recién cuando se elige, reinicio e invitación a hablar con NODO.
import { $, $$, montar } from './nucleo.js';
const MODULOS = { pausa: () => import('./pausa.js'), barber: () => import('./barber.js'), plancha: () => import('./plancha.js'), almas: () => import('./almas.js'), raices: () => import('./raices.js'), mora: () => import('./mora.js'), gomeria: () => import('./gomeria.js'), pizza: () => import('./pizza.js') };
const hoja = n => new Promise((ok, mal) => { if ($(`link[href="/sitio/demos/${n}.css"]`)) return ok(); document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `/sitio/demos/${n}.css`, onload: ok, onerror: mal })); });

export function iniciar(raiz, pestanas) {
  const lista = $('.sel', raiz), hechas = {};
  const base = hoja('base');
  const centrar = t => { if (lista.scrollWidth > lista.clientWidth) lista.scrollTo({ left: t.offsetLeft - (lista.clientWidth - t.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const abrir = async id => {
    const p = $(`#dm-${id}`, raiz), caja = $('.dm__caja', p);
    if (hechas[id]) return;
    hechas[id] = 'cargando'; caja.setAttribute('aria-busy', 'true');
    try {
      const [m] = await Promise.all([MODULOS[id](), base, hoja(id)]);
      const cta = $('.dm__cta', p), re = $('[data-reiniciar]', p);
      hechas[id] = montar(caja, m.default, { avisarCTA: si => { cta.hidden = !si; re.disabled = !si; } });
      re.addEventListener('click', () => { hechas[id].reiniciar(); $('[data-lado=cliente]', caja).focus({ preventScroll: true }); });
      p.dataset.lista = '';
    } catch (e) {
      delete hechas[id]; caja.innerHTML = '<p class="dm__mal">No pudimos cargar este ejemplo. <button type="button" class="btn btn--li btn--s">Probar de nuevo</button></p>';
      $('button', caja).addEventListener('click', () => { caja.replaceChildren(); abrir(id); });
    } finally { caja.removeAttribute('aria-busy'); }
  };
  const elegir = pestanas(lista, t => {
    const id = t.dataset.demo; for (const p of $$('.dm', raiz)) p.hidden = p.id !== `dm-${id}`;
    centrar(t); abrir(id);
  });
  const ids = $$('[role=tab]', lista).map(t => t.dataset.demo);
  const ir = id => { const k = ids.indexOf(id); if (k >= 0) elegir(k); };
  addEventListener('ir-demo', e => ir(e.detail));
  // Una demo puede venir pedida desde otra página (/?demo=mora#ejemplos) o desde el selector de necesidades.
  const pedida = raiz.dataset.pedir ?? new URLSearchParams(location.search).get('demo');
  ir(ids.includes(pedida) ? pedida : ids[0]);
}
