// Verificación SEO y de independencia antes de publicar. Lee los archivos generados (no necesita servidor).
// Uso: node _fuente/verificar-publicacion.mjs            → comprueba el modo revisión (todo con noindex)
//      node _fuente/verificar-publicacion.mjs --produccion → comprueba lo que se va a publicar (comerciales indexables)
// Termina con código 1 si algo falla.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { publicadas } from './construir.mjs';

const RAIZ = resolve(import.meta.dirname, '..'), SITIO = 'https://nododigital.com.ar';
const PROD = process.argv.includes('--produccion');
const fallas = [], avisos = [];
const mal = (m) => fallas.push(m), ojo = (m) => avisos.push(m);
const leer = f => readFileSync(`${RAIZ}/${f}`, 'utf8');
const archivoDe = p => p.archivo ?? (p.ruta === '/' ? 'index.html' : `${p.ruta.slice(1)}index.html`);
const dec = t => t.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<');

const titulos = new Map(), descs = new Map();
const alternas = new Map();
for (const [, p, L] of publicadas()) {
  const f = archivoDe(p); if (!existsSync(`${RAIZ}/${f}`)) { mal(`${f}: no existe`); continue; }
  const h = leer(f);
  const t = dec(h.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''), d = dec(h.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const robots = h.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
  const canon = h.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!t) mal(`${f}: sin title`); if (t.length > 65) ojo(`${f}: title de ${t.length} caracteres`);
  if (d.length < 70 || d.length > 165) ojo(`${f}: description de ${d.length} caracteres`);
  if (titulos.has(t)) mal(`${f}: title repetido con ${titulos.get(t)}`); titulos.set(t, f);
  if (descs.has(d)) mal(`${f}: description repetida con ${descs.get(d)}`); descs.set(d, f);
  const h1 = (h.match(/<h1[\s>]/g) ?? []).length; if (h1 !== 1) mal(`${f}: ${h1} h1`);
  const quiere = p.indexar !== false && PROD;
  if (quiere && /noindex/.test(robots)) mal(`${f}: tiene noindex y debería indexarse`);
  if (!quiere && !/noindex/.test(robots)) mal(`${f}: falta noindex (${PROD ? 'página excluida' : 'modo revisión'})`);
  if (p.indexar !== false && canon !== `${SITIO}${p.ruta}`) mal(`${f}: canonical ${canon}`);
  // Idioma: lang correcto y pares hreflang recíprocos (se cruzan abajo).
  if (!h.includes(`<html lang="${L.lang}">`)) mal(`${f}: lang equivocado`);
  if (p.indexar !== false) { const a = Object.fromEntries([...h.matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)"/g)].map(m => [m[1], m[2]])); if (a[L.id] !== canon || a['x-default'] !== a.en) mal(`${f}: hreflang ${JSON.stringify(a)}`); alternas.set(canon, a); }
  for (const m of h.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) mal(`${f}: imagen sin alt ${m[0].slice(0, 80)}`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { mal(`${f}: JSON-LD inválido (${e.message})`); } }
  if (/supabase\.co|web\/web\.js|gtag\(|googletagmanager/i.test(h)) mal(`${f}: referencia a Supabase, al asesor anterior o a analítica`);
  for (const m of h.matchAll(/href="(\/[^"#?]*)/g)) { const u = m[1]; const destino = u.endsWith('/') ? `${u.slice(1)}index.html` : u.slice(1); if (u !== '/' && !existsSync(`${RAIZ}/${destino}`)) mal(`${f}: enlace roto ${u}`); }
}
for (const [u, a] of alternas) for (const k of ['es', 'en']) if (JSON.stringify(alternas.get(a[k])) !== JSON.stringify(a)) mal(`hreflang sin vuelta: ${u} → ${a[k]}`);
for (const f of ['sitio/app.js', 'sitio/app.en.js', 'sitio/hilos.js', 'sitio/hilos-trabajo.js', ...readdirSync(`${RAIZ}/sitio/demos`, { recursive: true }).filter(f => /\.\w+$/.test(f)).map(f => `sitio/demos/${f}`)]) if (/supabase|fetch\(|XMLHttpRequest|sendBeacon/i.test(leer(f))) mal(`${f}: hace pedidos de red o nombra Supabase`);

const sm = leer('sitemap.xml'), locs = [...sm.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
const esperadas = publicadas().map(([, p]) => p).filter(p => p.indexar !== false).map(p => `${SITIO}${p.ruta}`);
for (const u of esperadas) if (!locs.includes(u)) mal(`sitemap: falta ${u}`);
for (const u of locs) if (!esperadas.includes(u)) mal(`sitemap: sobra ${u}`);
if (PROD && !/<lastmod>/.test(sm)) ojo('sitemap: sin lastmod (¿construido sin --produccion?)');
const rb = leer('robots.txt'); if (/Disallow:\s*\/\s*$/m.test(rb)) mal('robots.txt bloquea todo el sitio'); if (!rb.includes(`${SITIO}/sitemap.xml`)) mal('robots.txt sin sitemap');
for (const f of ['admin.html', 'propuesta.html']) if (!/noindex/.test(leer(f))) mal(`${f}: herramienta interna sin noindex`);

console.log(`Modo comprobado: ${PROD ? 'producción' : 'revisión'} · ${publicadas().length} páginas · ${locs.length} URLs en el sitemap`);
for (const a of avisos) console.log('  aviso:', a);
for (const m of fallas) console.log('  FALLA:', m);
console.log(fallas.length ? `${fallas.length} fallas` : '0 fallas');
process.exit(fallas.length ? 1 : 0);
