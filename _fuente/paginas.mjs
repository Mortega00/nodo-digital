// Propuesta H, NODO Digital Integral. Todas las rutas son relativas y todos los recursos viven en recursos/:
// la carpeta generada funciona sola, sin el servidor del laboratorio.
import { readFileSync } from 'node:fs';
import { WA, PALABRAS, CINTA, NECESIDADES, CAPACIDADES, SOLUCIONES, ACUERDO, PASOS, PREGUNTAS, EQUIPO, PROYECTOS, proyecto, SOL_DE, CLIENTES, DEMOS, PREGUNTAS_PAG, CATEGORIAS, CAT_DE, ORIGEN, destino } from './datos.mjs';
import { SERVICIOS as OFERTA, servicio, SERV_DE_SOL } from './servicios.mjs';

const R = '/sitio/recursos';
const NAV = [['/soluciones/', 'Soluciones', 'soluciones'], ['/#ejemplos', 'Probar un ejemplo', 'ejemplos'], ['/proyectos/', 'Proyectos', 'proyectos'], ['/como-trabajamos/', 'Cómo trabajamos', 'como-trabajamos']];
const flecha = '<svg class="fl" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2.5 8h10M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const sale = '<svg class="fl" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const luna = '<svg class="ic-luna" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const sol = '<svg class="ic-sol" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
// La N oficial flota en la cabecera como en el sitio publicado: un toque en la portada gira y sube; en otra página gira y vuelve al inicio.
const marca = (act, cls = '') => `<a class="marca ${cls}" href="/"${act === 'index' ? ' data-sube' : ' data-vuelve'} aria-label="NODO, inicio"><span class="marca__f"><img class="marca__n" src="${R}/nodo-n-128.webp" width="128" height="118" alt=""><span class="marca__nav" aria-hidden="true"><img src="${R}/nodo-n-navidad.webp" width="393" height="330" alt="" loading="lazy"><img class="marca__pom" src="${R}/nodo-n-navidad.webp" width="393" height="330" alt="" loading="lazy"></span></span><span>NODO</span></a>`;
const tema = '<button class="tema" type="button" data-tema-btn aria-label="Cambiar a tema oscuro">' + luna + sol + '</button>';
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const WA_SALUDO = 'Hola Maxi, vi la web de NODO y quiero consultar por una solución para mi negocio.';
const $ = n => '$ ' + n.toLocaleString('es-AR');

// Imágenes de proyectos
const img = p => p.img ?? p.id;
const cap = (p, { sizes = '100vw', alt, eager } = {}) => `<img src="${R}/p/${img(p)}-1200.webp" srcset="${R}/p/${img(p)}-640.webp 640w, ${R}/p/${img(p)}-1200.webp 1200w" sizes="${sizes}" width="1200" height="750" alt="${alt ?? `Pantalla de ${p.nombre}`}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const capCel = (p, alt, eager) => `<img src="${R}/p/${img(p)}-c.webp" width="480" height="1039" alt="${alt ?? `${p.nombre} en el celular`}" ${eager ? '' : 'loading="lazy" '}decoding="async">`;
const nodi = (pose, alt, sizes, w, h, eager) => `<img class="nodi" src="${R}/nodi/${pose}-760.webp" srcset="${R}/nodi/${pose}-400.webp 400w, ${R}/nodi/${pose}-760.webp 760w" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}" ${eager ? '' : 'loading="lazy" '}decoding="async">`;
// Línea discreta debajo del nombre: el rubro, y solo en las herramientas propias, que lo son. El tipo completo está en la ficha.
// Recorrido grabado en el celular: sin sonido, no arranca solo si la persona pidió menos movimiento, y se puede pausar.
const recorrido = p => `<video class="fi__rec" src="/sitio/recursos/v/${p.video}.mp4" poster="${R}/p/${img(p)}-c.webp" width="320" height="692" muted loop playsinline preload="none" aria-label="Recorrido de ${p.nombre} en el celular" data-recorrido></video>`;
const meta = p => `${p.que}${p.tipo === 'producto' ? ' · herramienta propia' : ''}`;

// Equipo: dos botones abren el perfil; la foto abre el visor con el original. Mismos textos que el sitio publicado.
const perfil = ([id, n, r, bio]) => `<dialog class="dlg per__d" data-perfil="${id}" aria-labelledby="pd-${id}"><div class="per__in"><button class="dlg__x" type="button" data-cierra-dlg aria-label="Cerrar perfil">×</button>
<button class="per__foto" type="button" data-abre-foto="${id}" data-original="/assets/team/${{ maximiliano: 'maximiliano-ortega', rosario: 'rosario-michienzi' }[id]}.png" aria-label="Ver la foto de ${n} más grande"><img src="${R}/equipo-${id}-640.webp" width="640" height="640" alt="${n}" loading="lazy" decoding="async"></button>
<div><p class="eti">Equipo NODO</p><h2 class="h3" id="pd-${id}">${n}</h2><p class="per__r">${r}</p><p class="per__bio">${bio}</p></div></div></dialog>`;
const visor = `<dialog class="visor" data-visor aria-label="Foto ampliada"><button class="dlg__x dlg__x--inv" type="button" data-cierra-dlg aria-label="Cerrar foto">×</button><img data-visor-img src="" width="1024" height="1024" alt=""></dialog>`;

export const marco = (act, cuerpo) => `<header class="cab" data-cab><div class="cab__in">${marca(act)}
<nav class="cab__nav" aria-label="Principal">${NAV.map(([h, t, k]) => `<a href="${h}"${k === act ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
<div class="cab__der">${tema}<a class="btn btn--s cab__cta" href="/contacto/">Hablemos</a>
<button class="hamb" type="button" data-abre-menu aria-haspopup="dialog" aria-label="Abrir menú"><i></i><i></i></button></div></div></header>
<dialog class="menu" data-menu aria-label="Menú"><div class="menu__in"><div class="menu__cab">${marca(act, 'marca--inv')}<button class="hamb hamb--x" type="button" data-cierra aria-label="Cerrar menú"><i></i><i></i></button></div>
<nav aria-label="Menú"><ol>${[['/', 'Inicio', 'index'], ...NAV, ['/contacto/', 'Contacto', 'contacto']].map(([h, t, k], i) => `<li style="--i:${i}"><a href="${h}"${k === act ? ' aria-current="page"' : ''}><span>0${i + 1}</span>${t}</a></li>`).join('')}</ol></nav>
<div class="menu__pie"><a class="btn btn--blanco" href="${wa(WA_SALUDO)}" target="_blank" rel="noreferrer">Escribir por WhatsApp</a><p>En persona en CABA y Gran Buenos Aires. A distancia, en cualquier país.</p></div></div></dialog>
<main id="contenido">${cuerpo}</main>
<footer class="pie"><div class="pie__in">
<div class="pie__m">${marca(act)}<p>Diseñamos y construimos soluciones digitales de forma clara.</p>
<nav aria-label="Pie"><a href="/">Inicio</a><a href="/soluciones/">Soluciones</a><a href="/proyectos/">Proyectos</a><a href="/como-trabajamos/">Cómo trabajamos</a><a href="/preguntas/">Preguntas</a><a href="/contacto/">Contacto</a></nav>
<nav aria-label="Servicios"><a href="/servicios/">Servicios</a>${OFERTA.map(s => `<a href="/servicios/${s.id}/">${s.corto}</a>`).join('')}</nav></div>
<div class="pie__b"><h2 class="pie__t">Equipo NODO</h2><ul class="pie__eq">${EQUIPO.map(([id, n, r]) => `<li><button type="button" data-abre-perfil="${id}">${n}</button><span>${r}</span></li>`).join('')}</ul></div>
<div class="pie__b"><h2 class="pie__t">Ubicación y modalidad</h2><p><strong>Buenos Aires y Gran Buenos Aires</strong><br>Argentina</p><p>Coordinamos encuentros presenciales en CABA y Gran Buenos Aires. Con el resto del país y con otros países trabajamos de forma remota.</p></div>
<div class="pie__cs"><a class="pie__c" href="/ecosistema.html"><strong>Ecosistema NODO</strong><span>Productos, herramientas y exploraciones en desarrollo.</span><em>Conocer Ecosistema NODO ${flecha}</em></a>
<a class="pie__c" href="${wa(WA_SALUDO)}" target="_blank" rel="noreferrer"><strong>¿Algo más específico?</strong><span>Contanos qué queres resolver.</span><em>Contactar NODO ${sale}</em></a></div>
<div class="pie__l"><p>© 2026 NODO</p><a href="/terminos/">Términos y condiciones</a><a href="/privacidad/">Política de privacidad</a><p class="pie__n">Las demos usan negocios, precios y datos inventados.</p><button class="pie__mov" type="button" data-movimiento aria-pressed="false">Pausar animaciones</button></div>
</div></footer>
${EQUIPO.map(perfil).join('')}${visor}`;

// Cabeza de sección
const cabeza = (id, eti, titulo, bajada = '', h = 'h2') => `<header class="sec__cab"><p class="eti">${eti}</p><${h} class="h2" id="${id}">${titulo}</${h}>${bajada ? `<p class="baj">${bajada}</p>` : ''}</header>`;

// 1. Portada: los hilos ocupan todo el fondo, detrás del título y las acciones, en computadora y en el celular.
// Sin N gigante ni botón flotante: el movimiento se controla desde el pie ("Pausar animaciones") y respeta el movimiento reducido.
const hero = `<section class="hero" aria-labelledby="t-hero" data-hero>
<div class="hero__hilos" aria-hidden="true"><img class="hero__quieto" src="${R}/hilos-claro.svg" width="1600" height="900" alt="" data-quieto="claro"><img class="hero__quieto" src="${R}/hilos-oscuro.svg" width="1600" height="900" alt="" data-quieto="oscuro"><canvas data-hilos></canvas></div>
<div class="hero__t">
<h1 class="h1" id="t-hero"><span class="oculto">Hacemos la web, la tienda, el catálogo, la agenda, el panel o el sistema que tu negocio necesita.</span><span aria-hidden="true">Hacemos <span class="loop" data-loop>${PALABRAS.map((w, i) => `<span${i ? '' : ' data-ver'}>${w}</span>`).join('')}</span><br>que tu negocio necesita.</span></h1>
<p class="baj hero__baj">Diseñamos y desarrollamos páginas web y soluciones digitales para negocios. Contanos tu idea y nosotros nos encargamos del resto.</p>
<div class="acc"><a class="btn" href="/contacto/">Contanos tu idea</a><a class="btn btn--li" href="#proyectos">Ver proyectos ${flecha}</a></div>
</div>
</section>
<div class="cinta" data-cinta><div class="cinta__v"><ul>${CINTA.map(t => `<li>${t}</li>`).join('')}</ul><ul aria-hidden="true">${CINTA.map(t => `<li>${t}</li>`).join('')}</ul></div></div>`;

// 2. Selector de necesidades. En computadora, la escena grande con los dos dispositivos.
// En el celular, un solo dispositivo grande y un interruptor Celular / Computadora (arranca en celular, que es como lo va a ver su cliente).
const panelNec = (n, i) => {
  const p = n.p && proyecto(n.p);
  const solo = p?.sinCelular;
  const vista = n.nodi
    ? `<div class="esc esc--nodi">${nodi('senala', 'NODI, la mascota de NODO, señalando hacia el formulario de contacto', '(min-width:62rem) 420px, 70vw', 883, 652)}</div>`
    : `<div class="esc${solo ? ' esc--solo' : ''}" data-esc><div class="ven"><div class="ven__b" aria-hidden="true"><i></i><i></i><i></i><span>${p.nombre}</span></div>${cap(p, { sizes: '(min-width:62rem) 50vw, 92vw', alt: `${p.nombre} en computadora`, eager: !i })}</div>${solo ? '' : `<div class="cel">${capCel(p, `${p.nombre} en el celular`, !i)}</div>`}</div>`;
  const pie = n.nodi ? '' : `<p class="nec__ej">Ejemplo: <strong>${p.nombre}</strong>, ${p.que.toLowerCase()}.${p.tipo === 'demo' ? ' Negocio inventado para mostrar cómo funcionaría.' : p.tipo === 'producto' ? ' Herramienta propia de NODO.' : ''}</p>`;
  const accion = n.nodi ? `<a class="btn" href="/contacto/?q=nose">Contanos tu caso</a>` : n.demo ? `<a class="btn btn--li" href="#ejemplos" data-ir-demo="${n.demo}">Probarlo acá ${flecha}</a>` : `<a class="btn btn--li" href="/soluciones/#${n.sol}">Cómo lo resolvemos ${flecha}</a>`;
  return `<div class="nec__p${solo || n.nodi ? ' nec__p--uno' : ''}" role="tabpanel" id="np-${n.id}" aria-labelledby="nt-${n.id}" data-panel="${n.id}"${i ? ' data-oculto' : ''}>${vista}<div class="nec__x"><h3>${n.titulo}</h3><p>${n.texto}</p><ul class="tilde">${n.hace.map(h => `<li>${h}</li>`).join('')}</ul>${pie}<div class="acc">${accion}</div></div></div>`;
};
const necesidad = `<section class="sec nec" aria-labelledby="t-nec" id="necesidad">${cabeza('t-nec', 'Empezá por acá', '¿Qué queres resolver?', 'Elegí lo que más se parezca a tu caso y mirá cómo podría verse.')}
<div class="nec__g" data-selector><div class="nec__tabs" role="tablist" aria-label="Lo que queres resolver">${NECESIDADES.map((n, i) => `<button type="button" role="tab" id="nt-${n.id}" aria-controls="np-${n.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n.boton}</button>`).join('')}</div>
<div class="nec__disp" role="group" aria-label="Ver en"><button type="button" aria-pressed="true" data-disp="cel">Celular</button><button type="button" aria-pressed="false" data-disp="pc">Computadora</button></div>
<div class="nec__ps" data-disp-ver="cel">${NECESIDADES.map(panelNec).join('')}</div></div></section>`;

// 3. Soluciones. En la portada, una lista que se abre; en su página, completas.
const solDetalle = s => `<dl class="sol__d"><div><dt>Qué problema resuelve</dt><dd>${s.problema}</dd></div><div><dt>Qué podemos hacer</dt><dd><ul class="tilde">${s.hacemos.map(h => `<li>${h}</li>`).join('')}</ul></dd></div><div><dt>Cómo podría funcionar</dt><dd>${s.funciona}</dd></div><div><dt>Para empezar</dt><dd>${s.empezar}</dd></div></dl>${s.nota ? `<p class="sol__n">${s.nota}</p>` : ''}`;
const capacidades = `<div class="capa"><p>Lo que construimos</p><ul>${CAPACIDADES.map(c => `<li>${c}</li>`).join('')}</ul></div>`;
const solucionesInicio = `<section class="sec" aria-labelledby="t-sol" id="soluciones">${cabeza('t-sol', 'Soluciones', 'Lo que tu negocio necesita, sin nombres raros', 'No hace falta saber qué es una landing o un sistema de gestión. Buscá lo que queres lograr.')}${capacidades}
<div class="sol" data-foco>${SOLUCIONES.map((s, i) => `<details class="sol__i" name="sol"${i ? '' : ' open'}><summary><span class="sol__num">0${i + 1}</span><span class="sol__t"><strong>${s.titulo}</strong><span>${s.bajada}</span></span></summary>${solDetalle(s)}<a class="lk" href="/soluciones/#${s.id}">Ver ejemplos de esto ${flecha}</a></details>`).join('')}</div></section>`;

// 4. «Probalo acá». Ocho ejemplos con lo que ve el cliente y lo que ve el negocio, conectados. Acá va solo el selector y el marco:
// cada demo se dibuja en el navegador cuando se elige (_fuente/demos/).
const vista = d => d.id === 'almas' ? `<img class="sel__firma" src="${R}/demos/marcas/almas-firma.svg" width="170" height="60" alt="" loading="lazy">` : `<img src="${R}/demos/sel/${d.id}.webp" width="300" height="190" alt="" loading="lazy" decoding="async">`;
const demo = (d, i) => `<div class="dm" id="dm-${d.id}" role="tabpanel" aria-labelledby="et-${d.id}"${i ? ' hidden' : ''}><div class="dm__b"><div><h3>${d.nombre}</h3><p>${d.linea}</p></div><div class="dm__ac"><a class="lk" href="/servicios/${d.serv}/">${servicio(d.serv).corto}</a><button type="button" class="dm__re" data-reiniciar disabled>Empezar de nuevo</button></div></div>
<div class="dm__caja"></div>
<div class="dm__cta" hidden><p><strong>¿Te gustaría algo así para tu negocio?</strong> ${d.cta}</p><a class="btn btn--s" href="#contacto" data-cta-demo="${d.nombre}" data-q="${d.q}" data-ref="${d.ref}">Contanos tu idea</a></div></div>`;
const ejemplos = `<section class="sec ejs" aria-labelledby="t-ej" id="ejemplos">${cabeza('t-ej', 'Probalo acá', 'Lo que ve tu cliente, y lo que ves vos', 'Elegí un negocio, usalo como si fueras cliente y miralo llegar al panel. Son datos inventados: no se compra ni se reserva nada.')}
<div data-demos><div class="sel" role="tablist" aria-label="Qué ejemplo probar">${DEMOS.map((d, i) => `<button type="button" role="tab" id="et-${d.id}" aria-controls="dm-${d.id}" data-demo="${d.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}><span class="sel__i${d.id === 'almas' ? ' sel__i--almas' : ''}">${vista(d)}</span><b>${d.nombre}</b><span>${d.rubro}</span></button>`).join('')}</div>
${DEMOS.map(demo).join('')}<noscript><p class="baj">Para usar los ejemplos hace falta activar JavaScript.</p></noscript></div></section>`;

// Confían en nosotros: los logos originales, en círculos, en una cinta continua. La lista se repite para que el giro
// no tenga cortes; las copias quedan ocultas para lectores de pantalla y fuera del orden del teclado.
const cliente = (c, oculto) => {
  const img = `<img src="${R}/clientes/${c.id}.webp" width="320" height="320" alt="${oculto || c.ficha ? '' : c.nombre}" loading="lazy">`;
  return `<li${oculto ? ' aria-hidden="true"' : ''}>${c.ficha ? `<a class="cli__i" href="/proyectos/?p=${c.id}" data-ficha="${c.id}" aria-label="${c.nombre}"${oculto ? ' tabindex="-1"' : ''}>${img}</a>` : `<span class="cli__i">${img}</span>`}</li>`;
};
const vueltas = Math.max(2, Math.ceil(12 / CLIENTES.length));
const clientes = `<section class="sec cli" aria-labelledby="t-cli"><h2 class="cli__t" id="t-cli">Confían en nosotros</h2>
<div class="cinta cinta--cli" data-cinta><div class="cinta__v"><ul>${CLIENTES.map(c => cliente(c)).join('')}${Array.from({ length: vueltas - 1 }, () => CLIENTES.map(c => cliente(c, true)).join('')).join('')}</ul><ul aria-hidden="true">${Array.from({ length: vueltas }, () => CLIENTES.map(c => cliente(c, true)).join('')).join('')}</ul></div></div></section>`;

// 5. Proyectos: imágenes grandes, sin etiquetas que compitan. Lo que es cada uno lo dice su ficha.
const tarjeta = (p, { grande, sizes, eager } = {}) => `<a class="tj${grande ? ' tj--g' : ''}" href="/proyectos/?p=${p.id}" data-ficha="${p.id}" data-item data-cat="${CAT_DE[p.id]}" style="--c:${p.color}"><span class="tj__v">${cap(p, { sizes: sizes ?? (grande ? '(min-width:62rem) 48vw, 92vw' : '(min-width:62rem) 24vw, (min-width:40rem) 46vw, 92vw'), alt: '', eager })}</span><span class="tj__t"><strong>${p.nombre}</strong><span class="tj__m">${meta(p)}</span></span><span class="tj__l">${p.linea}</span></a>`;
const proyectosInicio = `<section class="sec" aria-labelledby="t-pro" id="proyectos">${cabeza('t-pro', 'Proyectos', 'Algunas cosas que hicimos', 'Webs, tiendas, demos y herramientas propias. Tocá uno para ver qué resuelve y probarlo cuando se puede.')}
<div class="tjs tjs--ini">${['plancha', 'miga'].map(id => tarjeta(proyecto(id), { grande: true })).join('')}${['nativa', 'horno', 'gomeria', 'bloc'].map(id => tarjeta(proyecto(id))).join('')}</div><p class="mas"><a class="btn btn--li" href="/proyectos/">Ver todos los proyectos ${flecha}</a></p></section>`;

// 6. Cómo trabajamos y acuerdo claro.
const pasos = `<ol class="pasos">${PASOS.map(([t, d], i) => `<li style="--i:${i}"><span class="pasos__n">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`;
const acuerdo = () => `<dl class="acu">${ACUERDO.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
const comoInicio = `<section class="sec como" aria-labelledby="t-como" id="como">${cabeza('t-como', 'Cómo trabajamos', 'Primero entendemos qué necesitas. Después lo construimos.')}${pasos}</section>
<section class="sec acuerdo" aria-labelledby="t-acu">${cabeza('t-acu', 'Acuerdo claro', 'Lo que conviene saber antes de empezar', 'Sin letra chica. Lo particular de cada proyecto queda escrito en su propuesta.')}${acuerdo()}<p class="mas"><a class="lk" href="/como-trabajamos/#preguntas">Más preguntas ${flecha}</a></p></section>`;

// Quiénes somos: el mismo trato discreto del sitio publicado. Nombre y rol; la foto y la descripción, solo al abrir el perfil.
const personas = `<section class="sec per" aria-labelledby="t-per" id="equipo"><div class="per__t"><p class="eti">Equipo NODO</p><h2 class="h2" id="t-per">Detrás de NODO</h2><p class="baj">Dos miradas complementarias para construir soluciones claras y útiles.</p></div>
<ul class="per__l">${EQUIPO.map(([id, n, r]) => `<li><button type="button" class="per__b" data-abre-perfil="${id}"><strong>${n}</strong><span>${r}</span><em>Conocer perfil ${flecha}</em></button></li>`).join('')}</ul></section>`;
const preguntas = l => `<div class="faq">${l.map(([p, r]) => `<details name="faq"><summary>${p}</summary><p>${r}</p></details>`).join('')}</div>`;

// 7. Contacto: un solo camino. Qué necesitas, la idea en pocas palabras, tu nombre, cómo queda el mensaje y WhatsApp.
const OPC = NECESIDADES.map(n => [n.id, n.boton]);
// Con un servicio (páginas /servicios/), la necesidad llega marcada y el mensaje dice desde qué servicio escribe la persona.
export const contacto = (h = 'h2', sv) => `<section class="sec con" aria-labelledby="t-con" id="contacto"><span id="formulario"></span><span id="asesor"></span><div class="con__g">
<div class="con__a"><p class="eti">Contacto</p><${h} class="h2" id="t-con">Contanos qué necesitas y vemos cómo resolverlo</${h}><p class="baj">Escribilo como te salga. Te responde una persona, no un bot.</p><p class="con__z">Nos encontramos en CABA y Gran Buenos Aires, y trabajamos a distancia con el resto del país y con otros países.</p>${nodi('telefono', 'NODI, la mascota de NODO, con un celular en la mano', '(min-width:62rem) 300px, 52vw', 720, 532)}</div>
<form class="f" data-consulta${sv ? ` data-servicio="${sv.nombre}"` : ''} novalidate><fieldset><legend><span class="f__n">1</span>¿Qué te gustaría resolver?</legend><div class="chips">${OPC.map(([id, t]) => `<label><input type="checkbox" name="q" value="${t.toLowerCase()}" data-id="${id}"${sv?.q === id ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
<label class="et" for="detalle"><span class="f__n">2</span>Tu idea en pocas palabras <span>(opcional)</span></label><textarea id="detalle" name="detalle" rows="3" maxlength="600" placeholder="Por ejemplo: tengo una pastelería y quiero tomar encargos sin responder uno por uno."></textarea>
<label class="et" for="nombre"><span class="f__n">3</span>Tu nombre</label><input type="text" id="nombre" name="nombre" autocomplete="given-name" aria-describedby="er-nombre" required><p class="er" id="er-nombre" aria-live="polite"></p>
<p class="f__ref" data-f-ref hidden><span></span><button type="button">Quitar</button></p>
<div class="f__vista"><p class="f__vt">Así llega tu mensaje</p><output class="msj" data-mensaje for="nombre detalle"></output></div>
<button class="btn be" type="submit" data-estado="listo" aria-describedby="f-estado"><span data-e="listo" data-ver>Abrir WhatsApp con este mensaje</span><span data-e="enviando"><i></i>Abriendo WhatsApp</span><span data-e="enviado">Listo, seguí en WhatsApp</span><span data-e="error">No se abrió. Probá de nuevo</span></button>
<p class="f__e" id="f-estado" role="status" data-f-estado>Lo revisas en WhatsApp y lo envías vos.</p>
<p class="f__d">¿Preferis escribir sin completar nada? <a href="${wa(WA_SALUDO)}" target="_blank" rel="noreferrer">Abrir WhatsApp directo</a></p></form></div></section>`;

// Páginas legales: base copiada del sitio publicado, con los cambios propuestos para la web nueva (legales/CAMBIOS.md). Solo cambian los enlaces internos.
const legal = archivo => {
  const [, json, ...resto] = readFileSync(new URL(`./legales/${archivo}.html`, import.meta.url), 'utf8').split('\n');
  const { titulo, intro, fecha } = JSON.parse(json);
  const cuerpo = resto.join('\n').replace(/href="\/contacto\/"/g, 'href="/contacto/"').replace(/href="\/privacidad\/"/g, 'href="/privacidad/"').replace(/href="\/terminos\/"/g, 'href="/terminos/"');
  return { titulo, cuerpo: `<section class="sec cabp" aria-labelledby="t"><p class="eti">Legal</p><h1 class="h1 h1--p" id="t">${titulo}</h1><p class="baj">${intro}</p><p class="leg__f">${fecha}</p></section><article class="sec sec--top0 leg">${cuerpo}</article>` };
};
const TER = legal('terminos'), PRI = legal('privacidad');

// Migas visibles en las páginas internas nuevas. Las mismas se publican como BreadcrumbList (construir.mjs).
const migas = l => `<nav class="migas" aria-label="Estás en"><ol><li><a href="/">Inicio</a></li>${l.map(([t, h]) => h ? `<li><a href="${h}">${t}</a></li>` : `<li aria-current="page">${t}</li>`).join('')}</ol></nav>`;
const ORIGEN_CORTO = { real: 'Cliente', demo: 'Demo de NODO', producto: 'Herramienta propia', concepto: 'Idea de NODO' };
const ejemplosMini = ids => `<div class="mini">${ids.map(id => { const p = proyecto(id); return `<a href="/proyectos/?p=${p.id}">${cap(p, { sizes: '(min-width:62rem) 18vw, 44vw', alt: '' })}<strong>${p.nombre}</strong><span>${p.que} · ${ORIGEN_CORTO[p.tipo]}</span></a>`; }).join('')}</div>`;
const lista = l => `<ul class="tilde">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;

// Página de un servicio: para quién es, qué se puede hacer, ejemplos, preguntas reales y el contacto con el servicio ya elegido.
const servicioPag = s => `<section class="sec cabp" aria-labelledby="t">${migas([['Servicios', '/servicios/'], [s.nombre]])}<p class="eti">Servicios</p><h1 class="h1 h1--p" id="t">${s.h1}</h1><p class="baj">${s.intro}</p>
<div class="acc"><a class="btn" href="#contacto">Consultar por ${s.corto.toLowerCase()}</a>${s.ej.length ? `<a class="btn btn--li" href="#ejemplos-servicio">Ver ejemplos ${flecha}</a>` : ''}</div></section>
<section class="sec solp" aria-labelledby="h-para"><div class="solp__t"><h2 class="h2" id="h-para">Para quién es</h2></div><div class="solp__d">${lista(s.paraQuien)}</div></section>
<section class="sec solp" aria-labelledby="h-opc"><div class="solp__t"><h2 class="h2" id="h-opc">Qué podemos hacer</h2><p class="baj">Lo definimos con vos según cómo trabajas hoy. Lo particular de cada proyecto queda escrito en su propuesta.</p></div><div class="solp__d"><dl class="sol__d">${s.opciones.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
<div class="srv__inc"><h3 class="f__vt">Qué puede incluir</h3>${lista(s.incluye)}</div></div></section>
${s.ej.length ? `<section class="sec solp" id="ejemplos-servicio" aria-labelledby="h-ej"><div class="solp__t"><h2 class="h2" id="h-ej">Ejemplos</h2><p class="baj">Trabajos para clientes y demos que armamos para mostrar cómo funcionaría cada idea. Cada uno dice cuál es.</p></div><div class="solp__d">${ejemplosMini(s.ej)}${s.demos ? `<div class="prb"><p class="f__vt">Para usar ahora</p><ul>${s.demos.map(k => DEMOS.find(d => d.id === k)).map(d => `<li><a href="/?demo=${d.id}#ejemplos"><img src="${R}/demos/${d.id === 'almas' ? 'marcas/almas-firma.svg' : `sel/${d.id}.webp`}" width="300" height="190" alt="" loading="lazy"><span><strong>${d.nombre}</strong>${d.linea}</span>${flecha}</a></li>`).join('')}</ul></div>` : ''}</div></section>` : ''}
<section class="sec" aria-labelledby="h-faq">${cabeza('h-faq', 'Preguntas', `Lo que suelen preguntarnos sobre ${s.corto.toLowerCase()}`)}${preguntas(s.preguntas)}</section>
<section class="sec" aria-labelledby="h-rel">${cabeza('h-rel', 'Seguí leyendo', 'También puede servirte')}<nav class="ind" aria-label="Otros servicios">${s.rel.map(servicio).map(r => `<a href="/servicios/${r.id}/">${r.nombre}</a>`).join('')}<a href="/como-trabajamos/">Cómo trabajamos</a><a href="/proyectos/">Todos los proyectos</a></nav></section>
${contacto('h2', s)}`;

const serviciosPag = `<section class="sec cabp" aria-labelledby="t">${migas([['Servicios']])}<p class="eti">Servicios</p><h1 class="h1 h1--p" id="t">Diseño web, tiendas, cartas digitales y sistemas a medida</h1><p class="baj">Lo que construimos para negocios, emprendedores y profesionales. Nos encontramos en CABA y Gran Buenos Aires, y trabajamos a distancia con el resto del país y con otros países. Si todavía no sabes qué te conviene, empezá por <a href="/soluciones/">lo que queres resolver</a>.</p></section>
<section class="sec sec--top0" aria-labelledby="t-srv"><h2 class="oculto" id="t-srv">Todos los servicios</h2><dl class="acu srv">${OFERTA.map(s => `<div><dt><a href="/servicios/${s.id}/">${s.nombre}</a></dt><dd>${s.linea}</dd></div>`).join('')}</dl></section>
${contacto()}`;

// Caso real: NATIVA Estética. Textos del caso publicado (diciembre de 2026), con el diseño de H. Sin cifras ni resultados que no estén confirmados.
const NATIVA = proyecto('nativa');
const casoNativa = `<section class="sec cabp" aria-labelledby="t">${migas([['Proyectos', '/proyectos/'], ['NATIVA Estética']])}<p class="eti">Caso real</p><h1 class="h1 h1--p" id="t">NATIVA Estética: una presencia digital más clara para sus servicios</h1><p class="baj">NATIVA es un espacio de bienestar y cosmetología en Remedios de Escalada, Buenos Aires. Trabajamos su web para ordenar los tratamientos, mostrar mejor el espacio y hacer más simple la consulta.</p>
<div class="acc"><a class="btn" href="${NATIVA.url}" target="_blank" rel="noopener">Visitar el sitio ${sale}</a><a class="btn btn--li" href="#contacto">Necesito algo parecido ${flecha}</a></div></section>
<section class="sec sec--top0" aria-label="Capturas del sitio de NATIVA"><div class="caso__v" style="--c:${NATIVA.color}">${cap(NATIVA, { sizes: '(min-width:62rem) 60vw, 92vw', alt: 'Página de inicio del sitio de NATIVA Estética en la computadora', eager: true })}${capCel(NATIVA, 'El sitio de NATIVA Estética en el celular')}</div></section>
<section class="sec solp" aria-labelledby="h-reto"><div class="solp__t"><h2 class="h2" id="h-reto">Qué había que ordenar</h2><p class="baj">La propuesta ya estaba. El desafío era hacerla más clara y fácil de recorrer antes de llegar a una consulta.</p></div><div class="solp__d"><dl class="sol__d"><div><dt>Muchos servicios</dt><dd>NATIVA ofrece tratamientos distintos. La web tenía que ayudar a verlos con claridad, sin abrumar.</dd></div><div><dt>Todo en un lugar</dt><dd>Servicios, propuesta, contacto y datos del espacio, ordenados y fáciles de encontrar.</dd></div><div><dt>Una base que crezca</dt><dd>Publicar algo útil y profesional hoy, sin cerrar la puerta a mejoras futuras.</dd></div></dl></div></section>
<section class="sec solp" aria-labelledby="h-dec"><div class="solp__t"><h2 class="h2" id="h-dec">Decisiones del proyecto</h2></div><div class="solp__d"><dl class="sol__d"><div><dt>Primero los servicios</dt><dd>La propuesta se ordenó para entender qué ofrece NATIVA antes de consultar.</dd></div><div><dt>Primero el celular</dt><dd>La información se pensó para que siga clara en una pantalla chica.</dd></div><div><dt>El contacto a un paso</dt><dd>Encontrar la información y escribir tenía que ser un recorrido simple.</dd></div><div><dt>Una estética serena</dt><dd>Acompaña el bienestar y deja el contenido en primer plano.</dd></div></dl></div></section>
<section class="sec solp" aria-labelledby="h-qued"><div class="solp__t"><h2 class="h2" id="h-qued">Qué quedó construido</h2><p class="baj">Una web no necesita ser enorme para ser útil.</p></div><div class="solp__d">${lista(['Sitio publicado, adaptado a celular, tablet y computadora', 'Tratamientos agrupados por tipo', 'Información del espacio y su propuesta', 'Recorridos claros hacia la reserva y la consulta', 'Publicación del sitio'])}</div></section>
<section class="sec" aria-labelledby="h-rel">${cabeza('h-rel', 'Seguí leyendo', 'Servicios relacionados')}<nav class="ind" aria-label="Servicios relacionados"><a href="/servicios/diseno-web/">Diseño y desarrollo web</a><a href="/servicios/presencia-local/">Presencia local</a><a href="/proyectos/">Todos los proyectos</a></nav></section>
${contacto('h2', servicio('diseno-web'))}`;

const noEncontrada = `<section class="sec cabp" aria-labelledby="t"><p class="eti">Error 404</p><h1 class="h1 h1--p" id="t">No encontramos esta página</h1><p class="baj">Puede que la dirección haya cambiado o tenga un error. Estas son las secciones principales.</p>
<nav class="ind" aria-label="Secciones"><a href="/">Inicio</a><a href="/servicios/">Servicios</a><a href="/soluciones/">Soluciones</a><a href="/proyectos/">Proyectos</a><a href="/contacto/">Contacto</a></nav></section>`;

// Páginas
const inicio = hero + necesidad + solucionesInicio + ejemplos + proyectosInicio + clientes + comoInicio + personas + contacto();

const solucionesPag = `<section class="sec cabp" aria-labelledby="t"><p class="eti">Soluciones</p><h1 class="h1 h1--p" id="t">Lo que podemos resolver para tu negocio</h1><p class="baj">Cinco necesidades que escuchamos todo el tiempo. Cada una con qué resuelve, qué podemos hacer, cómo funcionaría y qué hace falta para empezar.</p>
<nav class="ind" aria-label="Soluciones">${SOLUCIONES.map((s, i) => `<a href="#${s.id}"><span>0${i + 1}</span>${s.titulo}</a>`).join('')}</nav>${capacidades}</section>
${SOLUCIONES.map((s, i) => `<section class="sec solp" id="${s.id}" aria-labelledby="h-${s.id}"><div class="solp__t"><p class="sol__num">0${i + 1}</p><h2 class="h2" id="h-${s.id}">${s.titulo}</h2><p class="baj">${s.bajada}</p></div><div class="solp__d">${solDetalle(s)}
<div class="solp__ej"><p class="f__vt">Ejemplos</p><div class="mini">${s.ej.map(id => { const p = proyecto(id); return `<a href="/proyectos/?p=${p.id}" data-ficha="${p.id}">${cap(p, { sizes: '(min-width:62rem) 18vw, 44vw', alt: '' })}<strong>${p.nombre}</strong><span>${meta(p)}</span></a>`; }).join('')}</div></div>
<a class="btn btn--li" href="/contacto/?q=${NECESIDADES.find(n => n.sol === s.id)?.id ?? 'nose'}">Consultar por esto ${flecha}</a><p class="sol__n">Más sobre ${(SERV_DE_SOL[s.id] ?? []).map(servicio).map(r => `<a href="/servicios/${r.id}/">${r.nombre.toLowerCase()}</a>`).join(' y ')}.</p></div></section>`).join('')}
<section class="sec solp" id="mantenimiento" aria-labelledby="h-man"><div class="solp__t"><p class="sol__num">+</p><h2 class="h2" id="h-man">Y después de publicar</h2><p class="baj">Para cuando no queres ocuparte de la parte técnica.</p></div><div class="solp__d"><dl class="sol__d"><div><dt>Qué incluye</dt><dd>Cambios, contenido nuevo, páginas que se suman y gestión técnica del sitio.</dd></div><div><dt>Cómo se acuerda</dt><dd>Aparte del proyecto, con un alcance escrito. Si no lo necesitas, no lo contratas.</dd></div></dl><p class="sol__n">Más sobre <a href="/servicios/mantenimiento-web/">mantenimiento web</a>.</p></div></section>
${contacto()}`;

const ficha = p => {
  const d = destino(p), s = SOLUCIONES.find(x => x.id === SOL_DE[p.id]);
  const ext = d && /^https?:/.test(d[0]);
  return `<article data-id="${p.id}"><div class="fi__v" style="--c:${p.color}">${cap(p, { sizes: '(min-width:62rem) 52vw, 92vw', alt: `Pantalla de ${p.nombre}` })}${p.video ? recorrido(p) : p.sinCelular ? '' : capCel(p)}</div><div class="fi__x2"><p class="eti">${s.titulo}</p><h2 class="h2" id="fi-t-${p.id}">${p.nombre}</h2><p class="baj">${p.que}. ${p.linea}</p><dl><div><dt>Qué hacía falta</dt><dd>${p.necesita}</dd></div><div><dt>Qué tiene</dt><dd><ul class="tilde">${p.hace.map(h => `<li>${h}</li>`).join('')}</ul></dd></div></dl><p class="fi__o">${ORIGEN[p.tipo]}${p.nota ? ' ' + p.nota : ''}</p><div class="acc">${d ? `<a class="btn" href="${d[0]}"${ext ? ' target="_blank" rel="noreferrer"' : ''}>${d[1]} ${ext ? sale : flecha}</a>` : ''}<a class="btn btn--li" href="/contacto/?q=${NECESIDADES.find(n => n.sol === SOL_DE[p.id])?.id ?? 'nose'}">Quiero algo así</a></div></div></article>`;
};
const proyectosPag = `<section class="sec cabp" aria-labelledby="t"><p class="eti">Proyectos</p><h1 class="h1 h1--p" id="t">Webs, tiendas y sistemas que hicimos</h1><p class="baj">Trabajos para clientes, demos que armamos para mostrar cómo funcionaría cada idea y herramientas propias. Abrí cualquiera para ver qué resuelve y, si se puede, probarlo.</p></section>
<section class="sec sec--top0" aria-labelledby="t-todos"><h2 class="oculto" id="t-todos">Todos los proyectos</h2>
<form class="fil" data-filtros><fieldset><legend class="oculto">Qué tipo de solución</legend><div class="chips chips--fil">${[['', 'Todos'], ...CATEGORIAS].map(([k, t], i) => `<label><input type="radio" name="cat" value="${k}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset><p class="fil__n" role="status" data-cuenta>${PROYECTOS.length} proyectos</p></form>
<div class="tjs tjs--todos">${PROYECTOS.map((p, i) => tarjeta(p, { grande: i < 2, eager: i === 0 })).join('')}</div>
<div class="vac" data-vacio hidden><p>No hay proyectos en esta categoría.</p><button class="btn btn--li" type="button" data-limpiar>Ver todos</button></div></section>
<dialog class="fi" data-dialogo-ficha aria-label="Ficha del proyecto"><div class="fi__in"><button class="dlg__x" type="button" data-cierra-ficha aria-label="Cerrar ficha">×</button><div data-ficha-cuerpo></div></div></dialog>
<template data-fichas>${PROYECTOS.map(ficha).join('')}</template>`;

const comoPag = `<section class="sec cabp" aria-labelledby="t"><p class="eti">Cómo trabajamos</p><h1 class="h1 h1--p" id="t">Primero entendemos. Después construimos.</h1><p class="baj">Cuatro pasos, un acuerdo por escrito y las mismas personas de principio a fin.</p></section>
<section class="sec como sec--top0" aria-labelledby="t-pasos"><h2 class="oculto" id="t-pasos">Los cuatro pasos</h2>${pasos}</section>
<section class="sec acuerdo" aria-labelledby="t-acu">${cabeza('t-acu', 'Acuerdo claro', 'Lo que conviene saber antes de empezar', 'Lo particular de cada proyecto queda escrito en su propuesta.')}${acuerdo()}</section>
${personas}
<section class="sec" aria-labelledby="preguntas">${cabeza('preguntas', 'Preguntas', 'Lo que suelen preguntarnos')}${preguntas(PREGUNTAS)}</section>${contacto()}`;

const preguntasPag = `<section class="sec cabp" aria-labelledby="t"><p class="eti">Preguntas</p><h1 class="h1 h1--p" id="t">Lo que suele aparecer antes de empezar</h1><p class="baj">Respuestas claras para entender cómo trabajamos y qué puede necesitar tu proyecto.</p></section>
${PREGUNTAS_PAG.map(([t, b, l], i) => `<section class="sec" aria-labelledby="pg-${i}">${cabeza('pg-' + i, t, b)}${preguntas(l)}</section>`).join('')}${contacto()}`;

// Registro de páginas. ruta: URL publicada. migas: BreadcrumbList. servicio/caso/faq: datos estructurados (construir.mjs).
// Títulos y descripciones: _documentos/seo/mapa-de-palabras-clave.md. Únicos, con la marca al final y sin repetir palabras clave.
export const paginas = {
  index: { ruta: '/', titulo: 'Diseño web, tiendas y sistemas para negocios | NODO Digital', descripcion: 'Diseñamos y desarrollamos páginas web, tiendas online, cartas digitales y sistemas a medida. En Buenos Aires y a distancia en cualquier país.', cuerpo: inicio, act: 'index' },
  soluciones: { ruta: '/soluciones/', titulo: 'Soluciones digitales para negocios | NODO Digital', descripcion: 'Que te encuentren, mostrar lo que haces, vender, organizar tu negocio y ahorrar tareas repetidas. Qué resuelve cada solución y qué hace falta para empezar.', cuerpo: solucionesPag, act: 'soluciones', migas: [['Soluciones']] },
  servicios: { ruta: '/servicios/', titulo: 'Servicios de diseño y desarrollo web | NODO Digital', descripcion: 'Páginas web, landing pages, tiendas online, cartas digitales con QR, sistemas a medida, mantenimiento y presencia local para negocios y profesionales.', cuerpo: serviciosPag, act: 'soluciones', migas: [['Servicios']] },
  ...Object.fromEntries(OFERTA.map(s => [`servicios/${s.id}`, { ruta: `/servicios/${s.id}/`, titulo: s.titulo, descripcion: s.descripcion, cuerpo: servicioPag(s), act: 'soluciones', migas: [['Servicios', '/servicios/'], [s.nombre]], servicio: s, faq: s.preguntas }])),
  proyectos: { ruta: '/proyectos/', titulo: 'Proyectos de diseño web, tiendas y sistemas | NODO Digital', descripcion: 'Webs para clientes, demos de tiendas, cartas y turnos, y herramientas propias de NODO. Abrí cada proyecto para ver qué resuelve y probarlo.', cuerpo: proyectosPag, act: 'proyectos', migas: [['Proyectos']] },
  'casos/nativa-estetica': { ruta: '/casos/nativa-estetica/', titulo: 'NATIVA Estética: caso real de diseño web | NODO Digital', descripcion: 'Cómo ordenamos la web de NATIVA Estética, un espacio de bienestar en Remedios de Escalada: tratamientos claros, celular primero y la consulta a un paso.', cuerpo: casoNativa, act: 'proyectos', migas: [['Proyectos', '/proyectos/'], ['NATIVA Estética']], caso: NATIVA },
  'como-trabajamos': { ruta: '/como-trabajamos/', titulo: 'Cómo trabajamos: proceso, pagos y plazos | NODO Digital', descripcion: 'Cuatro pasos, una propuesta por escrito con alcance, tiempos y precio, pago en dos etapas y dominio a tu nombre. Lo que conviene saber antes de empezar.', cuerpo: comoPag, act: 'como-trabajamos', migas: [['Cómo trabajamos']] },
  contacto: { ruta: '/contacto/', titulo: 'Contacto por WhatsApp | NODO Digital', descripcion: 'Contanos qué necesitas en tres pasos y abrí WhatsApp con el mensaje listo para revisar. Te responde una persona, no un bot.', cuerpo: contacto('h1'), act: 'contacto', migas: [['Contacto']] },
  preguntas: { ruta: '/preguntas/', titulo: 'Preguntas frecuentes sobre páginas web | NODO Digital', descripcion: 'Qué hace falta para empezar, cuánto cuesta y cuánto tarda una web, cómo se paga, el dominio y el hosting. Respuestas claras antes de empezar.', cuerpo: preguntasPag, act: 'preguntas', migas: [['Preguntas']], faq: PREGUNTAS_PAG.flatMap(([, , l]) => l) },
  terminos: { ruta: '/terminos/', titulo: `${TER.titulo} | NODO Digital`, descripcion: 'Cómo funciona el sitio de NODO, qué pasa cuando nos consultás y las condiciones generales de cada proyecto.', cuerpo: TER.cuerpo, act: 'terminos', migas: [[TER.titulo]] },
  privacidad: { ruta: '/privacidad/', titulo: `${PRI.titulo} | NODO Digital`, descripcion: 'Qué información recibimos cuando usás el sitio o nos escribís, para qué la usamos y cómo ejercer tus derechos.', cuerpo: PRI.cuerpo, act: 'privacidad', migas: [[PRI.titulo]] },
  404: { ruta: '/404.html', archivo: '404.html', titulo: 'Página no encontrada | NODO Digital', descripcion: 'La página que buscas no existe o cambió de dirección. Desde acá podes volver a las secciones principales de NODO.', cuerpo: noEncontrada, act: '', indexar: false },
};
