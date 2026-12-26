// Versión en inglés. Las páginas se arman una sola vez, en castellano (paginas.mjs), y acá se traducen al construir:
// cada texto visible y cada atributo que se lee (alt, aria-label, title…) se busca en idiomas/en.mjs.
// Si falta uno, la construcción se detiene y lo nombra: nunca sale una página a medio traducir.
// Al cambiar un texto en castellano, agregar o corregir su par en idiomas/en.mjs.
const ATR = /\b(alt|aria-label|placeholder|title|content|value|data-ref|data-servicio)="([^"]*)"/g;
const letras = /\p{L}{2,}/u;
// Atributos content/value que no son texto para leer.
const tecnico = t => /^(https?:|\/|#|width=|noindex|website|summary|es_AR|\(|[a-z0-9-]+$)/.test(t);
const fino = t => t.replace(/(\p{L}|\})'(\p{L})/gu, '$1’$2');

export function traductor({ TEXTOS, IGUALES, RUTAS }) {
  const faltan = new Set(), usados = new Set(), igual = new Set(IGUALES);
  const minus = new Map(Object.keys(TEXTOS).map(k => [k.toLowerCase(), k]));
  const texto = t => {
    const k = t.replace(/\s+/g, ' ').trim(); if (k === 'y') return t.replace('y', 'and'); if (k.startsWith('%%') || !letras.test(k) || igual.has(k)) return t;
    let r = TEXTOS[k]; if (r !== undefined) usados.add(k);
    else if (k === k.toLowerCase() && minus.has(k)) { usados.add(minus.get(k)); r = TEXTOS[minus.get(k)].toLowerCase(); }
    if (r === undefined) { faltan.add(k); return t; }
    return t.match(/^\s*/)[0] + fino(r) + t.match(/\s*$/)[0];
  };
  // Enlaces internos: van a la página en inglés si existe; el resto (demos, ecosistema) queda como está y avisa que está en castellano.
  const ruta = h => { const [, r, resto] = h.match(/^([^?#]*)(.*)$/); return RUTAS[r] ? RUTAS[r] + resto : h; };
  const enlace = u => ruta(u) === u && !/\.(png|svg|css|webp|woff2)$/.test(u) ? ` href="${u}" hreflang="es"` : ` href="${ruta(u)}"`;
  // WhatsApp: el saludo viaja dentro de la dirección.
  const whats = (m, base, t) => `${base}${encodeURIComponent(texto(decodeURIComponent(t)))}"`;
  const html = h => h.split(/(<script[\s\S]*?<\/script>|<[^>]+>)/).map(x => {
    if (x.startsWith('<script')) return x;
    if (!x.startsWith('<')) return texto(x);
    return x.replace(ATR, (m, n, v) => (n === 'content' || n === 'value') && tecnico(v) && !minus.has(v) ? m : `${n}="${texto(v)}"`).replace(/ href="(\/[^"]*)"/g, (m, u) => enlace(u)).replace(/(href="https:\/\/wa\.me\/\d+\?text=)([^"]*)"/g, whats);
  }).join('');
  return { texto, html, ruta, faltan, usados };
}

// Scripts (app.js y los ejemplos): se copian cambiando fragmentos exactos, en una sola pasada y del más largo al más corto.
export function traducirFuentes(fuentes, propios, comun = {}) {
  const sueltos = [], usadosComun = new Set(), salida = {};
  for (const [archivo, codigo] of Object.entries(fuentes)) {
    const pares = { ...comun, ...propios[archivo] }, vistos = new Set(), limpio = codigo.replace(/\r/g, '').replace(/^\s*\/\/.*\n/gm, '');
    const re = new RegExp(Object.keys(pares).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    salida[archivo] = `// Generado desde _fuente/ por construir.mjs. No editar.\n${limpio.replace(re, k => { vistos.add(k); usadosComun.add(k); return fino(pares[k].replace(/\\'/g, "'")); })}`;
    for (const k of Object.keys(propios[archivo] ?? {})) if (!vistos.has(k)) sueltos.push(`${archivo}: ${k}`);
    // Señales de castellano que quedaron: acentos, eñes y signos de apertura fuera de los nombres propios.
    for (const m of salida[archivo].matchAll(/[^'"`<>\n]*[áéíóúñ¿¡«][^'"`<>\n]*/gi)) if (!/GOMERÍA|Raíces Urbanas|Café au lait|^(Sofía|Tomás|Martín|Julián|Belén A\.|Hernán|Lucía|Adrogué)$/.test(m[0].trim())) sueltos.push(`${archivo} (queda en castellano): ${m[0].trim().slice(0, 90)}`);
  }
  for (const k of Object.keys(comun)) if (!usadosComun.has(k)) sueltos.push(`común: ${k}`);
  return { salida, sueltos };
}
