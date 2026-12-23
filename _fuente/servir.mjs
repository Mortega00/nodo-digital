// Servidor local para revisar el sitio como lo sirve GitHub Pages: carpetas con index.html, sin dependencias.
// Uso: node _fuente/servir.mjs [puerto]   (por defecto 4600). Solo escucha en 127.0.0.1.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const RAIZ = resolve(import.meta.dirname, '..');
const PUERTO = Number(process.argv[2] ?? 4600);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

createServer(async (req, res) => {
  try {
    const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let archivo = normalize(join(RAIZ, ruta));
    if (!archivo.startsWith(RAIZ) || /[\\/]_/.test(archivo.slice(RAIZ.length))) { res.writeHead(404).end('No encontrado'); return; }
    const s = await stat(archivo).catch(() => null);
    if (s?.isDirectory()) {
      if (!ruta.endsWith('/')) { res.writeHead(301, { Location: ruta + '/' }).end(); return; }
      archivo = join(archivo, 'index.html');
    } else if (!s && !extname(archivo)) archivo += '.html';
    const datos = await readFile(archivo);
    res.writeHead(200, { 'Content-Type': TIPOS[extname(archivo).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(datos);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado'); }
}).listen(PUERTO, '127.0.0.1', () => console.log(`NODO local: http://127.0.0.1:${PUERTO}/`));
