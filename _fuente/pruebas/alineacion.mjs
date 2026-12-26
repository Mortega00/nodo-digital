// Alineación: el contenido de cada sección empieza en el mismo eje (el del contenedor) y termina dentro de él.
// Uso: node _fuente/pruebas/alineacion.mjs   (con el servidor en marcha). Lo corre también probar.mjs.
import { RUTAS } from '../idiomas/en.mjs';
const EN_AL = Object.values(RUTAS).filter(r => !/terms|privacy/.test(r));
export const PAGS_AL = ['/', '/soluciones/', '/servicios/', '/servicios/diseno-web/', '/servicios/landing-pages/', '/servicios/tiendas-online/', '/servicios/cartas-digitales/', '/servicios/sistemas-web/', '/servicios/mantenimiento-web/', '/servicios/presencia-local/', '/servicios/rediseno-web/', '/servicios/diseno-web-a-distancia/', '/proyectos/', '/casos/nativa-estetica/', '/como-trabajamos/', '/contacto/', '/preguntas/', ...EN_AL];
export const ANCHOS_AL = [320, 390, 768, 1024, 1280, 1366, 1440, 1600, 1920];
export const medir = p => p.evaluate(() => {
  const raiz = getComputedStyle(document.documentElement), aPx = v => { const e = document.createElement('div'); e.style.cssText = `position:absolute;width:${v}`; document.body.append(e); const w = e.getBoundingClientRect().width; e.remove(); return w; };
  const W = document.documentElement.clientWidth, ancho = aPx(raiz.getPropertyValue('--ancho')), m = aPx(raiz.getPropertyValue('--m'));
  const izq = Math.max(m, (W - ancho) / 2), der = W - izq, mal = [];
  for (const s of document.querySelectorAll('main .sec')) {
    // Los textos legales y las preguntas usan a propósito una columna de lectura centrada.
    if (s.matches('.leg,.cli')) continue;
    for (const h of s.children) {
      if (!h.checkVisibility() || h.matches('.faq,script,template,dialog') || getComputedStyle(h).position === 'absolute') continue;
      const r = h.getBoundingClientRect(); if (r.width < 2) continue;
      const col = s.matches('.per,.solp'), corrido = col ? r.left < izq - 1.5 : Math.abs(r.left - izq) > 1.5;
      if (corrido || r.right > der + 1.5) mal.push(`${s.id || s.className} > ${h.tagName.toLowerCase()}.${h.className}: ${Math.round(r.left)}–${Math.round(r.right)} (esperado ${Math.round(izq)}–${Math.round(der)})`);
    }
  }
  return mal;
});
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  const pw = await import(`file:///${process.env.NODO_LAB ?? 'C:/NODO/nodo-ui-lab'}/node_modules/playwright/index.mjs`), b = await pw.chromium.launch(); let f = 0;
  await Promise.all(ANCHOS_AL.map(async w => { const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }); for (const r of PAGS_AL) { await p.goto((process.env.SITIO ?? 'http://127.0.0.1:4600') + r, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(80); const m = await medir(p); f += m.length; if (m.length) console.log(w, r, '\n  ' + m.join('\n  ')); } }));
  await b.close(); console.log(f ? `${f} elementos fuera de eje` : 'todo alineado');
}
