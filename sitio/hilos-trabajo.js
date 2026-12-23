// Worker de los hilos: recibe el OffscreenCanvas, arranca el motor y ejecuta lo que le pide la página.
import { motor } from './hilos.js';
let m = null;
onmessage = async e => {
  if (e.data instanceof OffscreenCanvas) { m = await motor(e.data, v => postMessage(v)); postMessage(m ? 'listo' : 'nulo'); return; }
  const [f, a] = e.data; m?.[f]?.(...a);
};
