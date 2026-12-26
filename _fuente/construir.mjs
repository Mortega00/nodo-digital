// Arma la web comercial de NODO Digital a partir de _fuente/ (propuesta H refinada).
// Escribe las páginas en sus URLs de siempre (/, /soluciones/, /proyectos/, …) y copia CSS y JS a /sitio/.
// Los recursos (imágenes, fuente, NODI) viven en /sitio/recursos y se editan ahí. No toca el ecosistema, /hola,
// /propuesta, /admin, /tarjeta ni las demos: esas rutas siguen con sus propios archivos.
// Uso: node _fuente/construir.mjs   (GitHub Pages no publica carpetas que empiezan con "_", así que _fuente queda privada).
import { mkdir, writeFile, copyFile, readdir, readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { paginas, marco } from './paginas.mjs';
import { ESTACIONAL } from './estacional.mjs';
import { traductor, traducirFuentes } from './idiomas.mjs';
import * as INGLES from './idiomas/en.mjs';
import { COMUN, DEMOS as DEMOS_EN, APP as APP_EN } from './idiomas/demos-en.mjs';

const SITIO = 'https://nododigital.com.ar';
const ORG = `${SITIO}/#organizacion`;

// Modo de construcción.
// - revision (por defecto): todas las páginas llevan noindex. Es lo que se usa para revisar en local o en una vista previa.
// - produccion (--produccion): páginas comerciales indexables y sitemap con fecha. Solo para publicar, con la aprobación de NODO.
// Antes de publicar: node _fuente/construir.mjs --produccion && node _fuente/verificar-publicacion.mjs
export const MODO = process.argv.includes('--produccion') ? 'produccion' : 'revision';

// Rutas viejas que ya no tienen página propia. GitHub Pages no hace redirecciones del servidor: cada una queda como una
// página mínima con canonical, noindex y refresh hacia su reemplazo. Así ninguna ruta comercial carga el asesor anterior
// (web/web.js, que escribía en Supabase). Los archivos originales siguen en el historial de git.
const REDIRECCIONES = {
  'web.html': '/',
  'demos/index.html': '/proyectos/',
  'proyectos/bloc/index.html': '/proyectos/?p=bloc',
  'proyectos/movia/index.html': '/proyectos/',
  'proyectos/planner/index.html': '/proyectos/',
  'proyectos/rorden/index.html': '/proyectos/',
  'proyectos/start/index.html': '/proyectos/',
};

// Idiomas. El castellano es el original y vive en las direcciones de siempre; el inglés se genera desde él en /en/.
// Las demos, el ecosistema y los sitios de los proyectos siguen en castellano.
const igual = t => t;
const ES = { id: 'es', lang: 'es-AR', og: 'es_AR', app: 'app.js', texto: igual, html: igual, ruta: igual };
const tr = traductor(INGLES);
const EN = { id: 'en', lang: 'en', og: 'en_US', app: 'app.en.js', ...tr };
const enIngles = p => ({ ...p, ruta: INGLES.RUTAS[p.ruta], original: p.ruta, titulo: tr.texto(p.titulo), descripcion: tr.texto(p.descripcion),
  migas: p.migas?.map(([t, h]) => [tr.texto(t), ...(h ? [tr.ruta(h)] : [])]), faq: p.faq?.map(([q, a]) => [tr.html(q), tr.html(a)]),
  servicio: p.servicio && { nombre: tr.texto(p.servicio.nombre), tipo: tr.texto(p.servicio.tipo) } });
// Todas las páginas que se publican, con su idioma: las usan el sitemap, el verificador y las pruebas.
export const publicadas = () => Object.entries(paginas).flatMap(([id, p]) => [[id, p, ES], ...(INGLES.RUTAS[p.ruta] ? [[id, enIngles(p), EN]] : [])]);

export async function construir(raiz) {
  const src = `${raiz}/_fuente`;
  await mkdir(`${raiz}/sitio`, { recursive: true });
  for (const f of ['estilo.css', 'app.js', 'hilos.js', 'hilos-trabajo.js']) await copyFile(`${src}/${f}`, `${raiz}/sitio/${f}`);
  await mkdir(`${raiz}/sitio/demos`, { recursive: true });
  for (const f of await readdir(`${src}/demos`)) await copyFile(`${src}/demos/${f}`, `${raiz}/sitio/demos/${f}`);
  await writeFile(`${raiz}/sitio/recursos/hilos-claro.svg`, hilosSvg(['#5f48ba', '#b9a7f2']));
  await writeFile(`${raiz}/sitio/recursos/hilos-oscuro.svg`, hilosSvg(['#8f7ae6', '#d9cffb']));
  await traducirScripts(src, raiz);
  const todas = publicadas(), docs = [];
  for (const [id, p, L] of todas) {
    const archivo = p.archivo ?? (p.ruta === '/' ? 'index.html' : `${p.ruta.slice(1)}index.html`);
    docs.push([archivo, doc(id, p, L)]);
  }
  if (tr.faltan.size) throw new Error(`Faltan ${tr.faltan.size} textos en _fuente/idiomas/en.mjs:\n${[...tr.faltan].join('\n')}`);
  for (const [archivo, h] of docs) { await mkdir(dirname(`${raiz}/${archivo}`), { recursive: true }); await writeFile(`${raiz}/${archivo}`, h); }
  for (const [archivo, a] of Object.entries(REDIRECCIONES)) await writeFile(`${raiz}/${archivo}`, redireccion(a));
  await writeFile(`${raiz}/sitemap.xml`, sitemap());
  await writeFile(`${raiz}/robots.txt`, ROBOTS);
  console.log(`web comercial (${MODO}):`, todas.length, 'páginas,', Object.keys(REDIRECCIONES).length, 'redirecciones');
}

async function traducirScripts(src, raiz) {
  const leer = async l => Object.fromEntries(await Promise.all(l.map(async f => [f.split('/').pop(), await readFile(`${src}/${f}`, 'utf8')])));
  const d = traducirFuentes(await leer((await readdir(`${src}/demos`)).filter(f => f.endsWith('.js')).map(f => `demos/${f}`)), DEMOS_EN, COMUN), a = traducirFuentes(await leer(['app.js']), { 'app.js': APP_EN });
  const sueltos = [...d.sueltos, ...a.sueltos];
  if (sueltos.length) throw new Error(`No coinciden con _fuente/idiomas/demos-en.mjs:\n${sueltos.join('\n')}`);
  await mkdir(`${raiz}/sitio/demos/en`, { recursive: true });
  for (const [f, c] of Object.entries(d.salida)) await writeFile(`${raiz}/sitio/demos/en/${f}`, c);
  await writeFile(`${raiz}/sitio/app.en.js`, a.salida['app.js']);
}

const indexable = p => MODO === 'produccion' && p.indexar !== false;
const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const texto = t => String(t).replace(/<[^>]+>/g, '');

// Datos estructurados: solo lo que el sitio muestra y NODO confirmó. Sin dirección física (no hay oficina a la calle), sin
// reseñas, calificaciones ni precios. Por eso Organization y no ProfessionalService/LocalBusiness, que piden domicilio.
const organizacion = {
  '@type': 'Organization', '@id': ORG, name: 'NODO Digital', alternateName: 'NODO', url: `${SITIO}/`,
  logo: { '@type': 'ImageObject', url: `${SITIO}/assets/logo.png` }, image: `${SITIO}/assets/nodo-social-preview.png`,
  description: 'Diseño y desarrollo de páginas web, tiendas online, cartas digitales y sistemas a medida para negocios y profesionales.',
  email: 'hola@nododigital.com.ar', telephone: '+54 9 11 3070-0900',
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: '+54 9 11 3070-0900', availableLanguage: ['es', 'en'] },
  // Zona confirmada por NODO el 23/12/2026: encuentros en CABA y Gran Buenos Aires; a distancia con el resto de la Argentina y otros países. Sin oficina abierta al público.
  areaServed: [{ '@type': 'Country', name: 'Argentina' }, { '@type': 'City', name: 'Ciudad Autónoma de Buenos Aires' }, { '@type': 'AdministrativeArea', name: 'Gran Buenos Aires' },
    ...['España', 'Estados Unidos', 'México', 'Uruguay', 'Chile', 'Colombia', 'Perú', 'Reino Unido', 'Irlanda', 'Canadá'].map(name => ({ '@type': 'Country', name }))],
  knowsAbout: ['Diseño web', 'Desarrollo web', 'Rediseño web', 'Tiendas online', 'Cartas digitales', 'Sistemas web a medida', 'SEO local'],
};
function grafo(id, p, L) {
  const url = `${SITIO}${p.ruta}`, g = [], t = L.texto, org = { ...organizacion, description: t(organizacion.description), areaServed: organizacion.areaServed.map(a => ({ ...a, name: t(a.name) })), knowsAbout: organizacion.knowsAbout.map(t) };
  if (id === 'index') g.push(org, { '@type': 'WebSite', '@id': `${SITIO}/#sitio`, url: `${SITIO}/`, name: 'NODO Digital', alternateName: 'NODO', inLanguage: ['es-AR', 'en'], publisher: { '@id': ORG } });
  g.push({ '@type': p.faq && id === 'preguntas' ? 'FAQPage' : 'WebPage', '@id': `${url}#pagina`, url, name: p.titulo, description: p.descripcion, inLanguage: L.lang, isPartOf: { '@id': `${SITIO}/#sitio` }, ...(id === 'index' ? { about: { '@id': ORG } } : {}),
    ...(p.servicio ? { mainEntity: { '@id': `${url}#servicio` } } : {}), ...(p.migas ? { breadcrumb: { '@id': `${url}#migas` } } : {}),
    ...(p.faq && id === 'preguntas' ? { mainEntity: p.faq.map(preguntaLd) } : {}) });
  if (p.migas) g.push({ '@type': 'BreadcrumbList', '@id': `${url}#migas`, itemListElement: [[t('Inicio'), L.ruta('/')], ...p.migas].map(([t, h], i) => ({ '@type': 'ListItem', position: i + 1, name: t, ...(h || i === p.migas.length ? { item: `${SITIO}${h ?? p.ruta}` } : {}) })) });
  if (p.servicio) g.push({ '@type': 'Service', '@id': `${url}#servicio`, name: p.servicio.nombre, serviceType: p.servicio.tipo, description: p.descripcion, url, provider: { '@id': ORG }, areaServed: org.areaServed, availableChannel: { '@type': 'ServiceChannel', serviceUrl: `${SITIO}${L.ruta('/contacto/')}`, servicePhone: { '@type': 'ContactPoint', telephone: '+54 9 11 3070-0900' } } },
    { '@type': 'FAQPage', '@id': `${url}#preguntas`, url, mainEntity: p.faq.map(preguntaLd) });
  if (p.caso) g.push({ '@type': 'CreativeWork', '@id': `${url}#caso`, name: t('Sitio web de NATIVA Estética'), url, image: `${SITIO}/sitio/recursos/p/nativa-1200.webp`, creator: { '@id': ORG }, inLanguage: 'es-AR', about: { '@type': 'Organization', name: p.caso.nombre, url: p.caso.url } });
  return { '@context': 'https://schema.org', '@graph': g };
}
const preguntaLd = ([q, a]) => ({ '@type': 'Question', name: texto(q), acceptedAnswer: { '@type': 'Answer', text: texto(a) } });
// "<" escapado: el JSON queda dentro de un <script> y ningún texto puede cerrarlo antes de tiempo.
const ldJson = (id, p, L) => p.indexar === false ? '' : `<script type="application/ld+json">${JSON.stringify(grafo(id, p, L)).replace(/</g, '\\u003c')}</script>`;

// Selector de idioma: el mismo enlace, corto en la cabecera y completo en el menú y el pie. Apunta a la página equivalente.
const idioma = (h, p, L) => {
  const otro = L.id === 'en' ? { href: p.original, l: 'es', corto: 'ES', largo: 'Versión en español', aria: 'Ver esta página en español' } : { href: INGLES.RUTAS[p.ruta] ?? '/en/', l: 'en', corto: 'EN', largo: 'English version', aria: 'View this page in English' };
  const a = (cls, t, aria) => `<a class="${cls}" href="${otro.href}" hreflang="${otro.l}" lang="${otro.l}"${aria ? ` aria-label="${t}. ${aria}"` : ''} data-idioma>${t}</a>`;
  return h.replaceAll('%%IDIOMA_LARGO%%', a('idi-l', otro.largo)).replaceAll('%%IDIOMA%%', a('idi', otro.corto, otro.aria));
};
// Términos y privacidad en inglés avisan que son una traducción y enlazan el original.
const avisoLegal = (id, L) => L.id === 'en' && ['terminos', 'privacidad'].includes(id) ? `<p class="leg__nota">This is an English translation of the original text in Spanish. <a href="${paginas[id].ruta}" hreflang="es" data-idioma>Read the original</a>.</p>` : '';
// x-default va al inglés: es lo que Google muestra a quien no busca en castellano ni en inglés (por ejemplo, en Alemania o Francia).
const alternas = p => { const es = p.original ?? p.ruta, en = INGLES.RUTAS[es]; return en ? [['es', es], ['en', en], ['x-default', en]] : []; };

const doc = (id, p, L) => `<!doctype html>
<html lang="${L.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.titulo)}</title><meta name="description" content="${esc(p.descripcion)}">${indexable(p) ? '' : '<meta name="robots" content="noindex,nofollow">'}
${p.indexar === false ? '' : `<link rel="canonical" href="${SITIO}${p.ruta}">${alternas(p).map(([l, r]) => `<link rel="alternate" hreflang="${l}" href="${SITIO}${r}">`).join('')}`}
<meta property="og:site_name" content="NODO Digital"><meta property="og:title" content="${esc(p.titulo)}"><meta property="og:description" content="${esc(p.descripcion)}"><meta property="og:type" content="website"><meta property="og:url" content="${SITIO}${p.ruta}">
<meta property="og:image" content="${SITIO}/assets/nodo-social-preview.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${L.texto('NODO Digital: diseño y desarrollo web para negocios')}"><meta property="og:locale" content="${L.og}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0c0b10" media="(prefers-color-scheme: dark)">
<link rel="icon" type="image/png" href="/assets/logo.png"><link rel="apple-touch-icon" href="/assets/logo.png"><link rel="preload" href="/sitio/recursos/inter.woff2" as="font" type="font/woff2" crossorigin>
${ldJson(id, p, L)}
<script>${cabeza()}</script>
<link rel="stylesheet" href="/sitio/estilo.css"></head>
<body class="p-${id.replace(/\//g, '-')}"><a class="saltar" href="#contenido">${L.texto('Ir al contenido')}</a>
${id === 'index' ? INTRO : ''}${idioma(L.html(marco(p.act, p.cuerpo)), p, L).replace('<article class="sec sec--top0 leg">', m => m + avisoLegal(id, L))}
<script type="module" src="/sitio/${L.app}"></script>
</body></html>
`;

// Antes de pintar: tema, movimiento pausado, edición de temporada y si corresponde la bienvenida (una vez por sesión, solo en la portada).
const cabeza = () => `(function(){var d=document.documentElement,t,m;try{t=localStorage.getItem('nodo-h-tema');m=localStorage.getItem('nodo-movimiento')}catch(e){}d.dataset.tema=t||(matchMedia('(prefers-color-scheme: dark)').matches?'oscuro':'claro');if(m==='pausa')d.dataset.mov='pausa';try{if((location.pathname==='/'||location.pathname==='/en/')&&!sessionStorage.getItem('nodo_intro_seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='si';sessionStorage.setItem('nodo_intro_seen','true');setTimeout(function(){delete d.dataset.intro},4000)}}catch(e){}d.classList.add('js');var E=${JSON.stringify(ESTACIONAL)},q=new URLSearchParams(location.search).get('temporada'),a=Date.now();for(var k in E){var e=E[k];if(q===k||(q!=='ninguna'&&e.activa&&a>=Date.parse(e.desde)&&a<Date.parse(e.hasta))){d.dataset.temporada=k;break}}})()`;

// Bienvenida: la N oficial aparece entre los hilos, toma profundidad y se abre hacia la portada (unos 1,7 s).
// Es solo CSS: si un script falla, igual termina sola. Una vez por sesión, solo en la portada y nunca con movimiento reducido.
// En la edición navideña cambia la N por la del gorrito y suma una guirnalda de luces muy suave.
const INTRO = `<div class="intro" data-intro aria-hidden="true"><div class="intro__hilos"></div>
<div class="intro__luces"><i style="--x:3.0%;--y:4.0vh;--i:0"></i><i style="--x:8.2%;--y:5.0vh;--i:1"></i><i style="--x:13.4%;--y:6.0vh;--i:2"></i><i style="--x:18.7%;--y:6.8vh;--i:3"></i><i style="--x:23.9%;--y:7.5vh;--i:4"></i><i style="--x:29.1%;--y:8.0vh;--i:5"></i><i style="--x:34.3%;--y:8.4vh;--i:6"></i><i style="--x:39.6%;--y:8.8vh;--i:7"></i><i style="--x:44.8%;--y:8.9vh;--i:8"></i><i style="--x:50.0%;--y:9.0vh;--i:9"></i><i style="--x:55.2%;--y:8.9vh;--i:10"></i><i style="--x:60.4%;--y:8.8vh;--i:11"></i><i style="--x:65.7%;--y:8.4vh;--i:12"></i><i style="--x:70.9%;--y:8.0vh;--i:13"></i><i style="--x:76.1%;--y:7.5vh;--i:14"></i><i style="--x:81.3%;--y:6.8vh;--i:15"></i><i style="--x:86.6%;--y:6.0vh;--i:16"></i><i style="--x:91.8%;--y:5.0vh;--i:17"></i><i style="--x:97.0%;--y:4.0vh;--i:18"></i></div><div class="intro__c"><img class="intro__n" src="/sitio/recursos/nodo-n-720.webp" width="720" height="720" alt=""><img class="intro__n intro__n--navidad" src="/sitio/recursos/nodo-n-navidad.webp" width="393" height="330" alt="" loading="lazy"><p class="intro__p">NODO</p></div></div>`;

const redireccion = a => `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><title>NODO Digital</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITIO}${a}"><meta http-equiv="refresh" content="0; url=${a}"></head><body><p><a href="${a}">Ir a NODO Digital</a></p></body></html>
`;

// Sitemap: solo páginas comerciales indexables, con su URL canónica. En producción lleva la fecha de publicación.
const HOY = new Date().toISOString().slice(0, 10);
const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${publicadas().map(([, p]) => p).filter(p => p.indexar !== false).map(p => `  <url><loc>${SITIO}${p.ruta}</loc>${alternas(p).map(([l, r]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITIO}${r}"/>`).join('')}${MODO === 'produccion' ? `<lastmod>${HOY}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;

// robots.txt es el mismo en los dos modos: bloquear el rastreo no protege nada y en revisión ya manda el noindex de cada página.
// Las herramientas internas (/admin.html, /propuesta) se protegen con inicio de sesión y llevan su propio noindex: no se
// listan acá para no anunciarlas y para que los buscadores puedan leer ese noindex.
const ROBOTS = `User-agent: *
Allow: /
Disallow: /admin/

Sitemap: ${SITIO}/sitemap.xml
`;

// Imagen fija de los hilos, para movimiento reducido o equipos sin WebGL. Misma idea que el efecto animado.
function hilosSvg([a, b]) {
  const W = 1600, H = 900, N = 34, ang = -14 * Math.PI / 180;
  const ruido = (x, k) => Math.sin(x * 2.1 + k * 0.37) * 0.55 + Math.sin(x * 4.3 + k * 0.91 + 1.7) * 0.28 + Math.sin(x * 7.7 + k * 1.3) * 0.12;
  let paths = '';
  for (let i = 0; i < N; i++) {
    const perc = i / N, split = 0.08 + perc * 0.45;
    const pts = [];
    for (let s = 0; s <= 60; s++) {
      const x = s / 60, amp = Math.min(1, Math.max(0, (x - split) / 0.35));
      const y = 0.5 + (perc - 0.5) * 0.42 + ruido(x * 1.6, i) * 0.22 * amp * amp;
      const lx = (x - 0.5) * W * 1.25, ly = (y - 0.5) * H * 1.1;
      pts.push([W / 2 + lx * Math.cos(ang) - ly * Math.sin(ang), H / 2 + lx * Math.sin(ang) + ly * Math.cos(ang)]);
    }
    const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
    const op = (1 - Math.pow(perc, 0.45) * 0.8).toFixed(2), w = (2.2 * (1 - perc) + 0.5).toFixed(2);
    paths += `<path d="${d}" stroke="url(#g)" stroke-width="${w}" opacity="${op}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g fill="none" stroke-linecap="round">${paths}</g></svg>`;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) await construir(resolve(import.meta.dirname, '..'));
