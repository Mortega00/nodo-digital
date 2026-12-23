// Hilos de la portada. Adaptación a JavaScript sin React del componente Threads de React Bits
// (https://reactbits.dev/backgrounds/threads, licencia MIT + Commons Clause: se usa dentro de este sitio; no se vende ni se publica como componente).
// Cambios de NODO: colores por tema, menos hilos, resolución acotada, pausa, y medición de rendimiento que vuelve a la imagen fija si el equipo no llega.
// Donde se puede, el dibujo corre en un Worker con OffscreenCanvas (hilos-trabajo.js): crear el contexto WebGL puede tardar
// medio segundo la primera vez y así no frena la página. Si no se puede, corre en la página igual que antes.

const VERT = `#version 300 es
precision highp float;
in vec2 aPoint;
uniform float uTime;uniform vec2 uResolution;uniform vec2 uFrame;uniform float uAmplitude;uniform float uDistance;uniform vec2 uMouse;uniform float uCount;uniform float uThickness;uniform float uSoftness;uniform float uWaves;uniform float uSplit;uniform float uFray;uniform float uSeed;uniform vec2 uTurn;uniform vec4 uPart;uniform float uTaper;
out float vEdge;out float vBand;out float vDraw;out float vAlpha;out float vIndex;
float Perlin2D(vec2 P){vec2 Pi=floor(P);vec4 Pf=P.xyxy-vec4(Pi,Pi+1.0);vec4 Pt=vec4(Pi.xy,Pi.xy+1.0);Pt=Pt-floor(Pt*(1.0/71.0))*71.0;Pt+=vec2(26.0,161.0).xyxy;Pt*=Pt;Pt=Pt.xzxz*Pt.yyww;vec4 hx=fract(Pt*(1.0/951.135664));vec4 hy=fract(Pt*(1.0/642.949883));vec4 gx=hx-0.49999;vec4 gy=hy-0.49999;vec4 g=inversesqrt(gx*gx+gy*gy)*(gx*Pf.xzxz+gy*Pf.yyww);g*=1.4142135623730950;vec2 b=Pf.xy*Pf.xy*Pf.xy*(Pf.xy*(Pf.xy*6.0-15.0)+10.0);vec4 b2=vec4(b,vec2(1.0-b));return dot(g,b2.zxzx*b2.wwyy);}
void main(){
  float perc=float(gl_InstanceID)/uCount;float x=aPoint.x;float pixel=1.0/max(uResolution.x,uResolution.y);
  float splitPoint=uSplit+perc*uFray;float an=smoothstep(splitPoint,max(0.7,splitPoint+0.2),x);
  float fa=an*0.5*uAmplitude*(1.0+(uMouse.y-0.5)*0.2);float ts=uTime/10.0+(uMouse.x-0.5);
  float blur=smoothstep(splitPoint,splitPoint+0.05,x)*perc;
  float xn=mix(Perlin2D(vec2(ts*2.5+uSeed,(x*uWaves+perc)*2.5)),Perlin2D(vec2(ts*3.5+uSeed,(x*uWaves+ts)*3.5))/1.5,x*0.3);
  float y=0.5+(perc-0.5)*uDistance+xn/2.0*fa;
  vec2 local=vec2((x-0.5)*uFrame.x,(y-0.5)*uFrame.y);
  if(uPart.z>0.0){vec2 d=local-uPart.xy;float pull=exp(-dot(d,d)/(uPart.w*uPart.w));local.y+=d.y*pull*uPart.z;}
  float width=7.0*uThickness*pixel*(1.0-perc);float band=(width/2.0+10.0*uSoftness*pixel*blur)*uFrame.y;float draw=max(band,1.0);
  local.y+=aPoint.y*draw;vec2 t=vec2(local.x*uTurn.x-local.y*uTurn.y,local.x*uTurn.y+local.y*uTurn.x);
  gl_Position=vec4(t/(uResolution*0.5),0.0,1.0);vEdge=aPoint.y*draw;vBand=band;vDraw=draw;vAlpha=1.0-smoothstep(0.0,1.0,pow(perc,0.3))*uTaper;vIndex=perc;}`;
const FRAG = `#version 300 es
precision highp float;in float vEdge;in float vBand;in float vDraw;in float vAlpha;in float vIndex;uniform vec3 uColor;uniform vec3 uAccent;out vec4 outColor;
void main(){float c=(1.0-smoothstep(0.0,vDraw,abs(vEdge)))*(vBand/vDraw)*vAlpha;outColor=vec4(mix(uColor,uAccent,vIndex)*c,c);}`;
const SV = `#version 300 es
in vec2 aPosition;out vec2 vUv;void main(){vUv=aPosition*0.5+0.5;gl_Position=vec4(aPosition,0.0,1.0);}`;
const SF = `#version 300 es
precision highp float;in vec2 vUv;uniform sampler2D uLines;uniform vec2 uResolution;uniform float uFade;uniform float uOpacity;uniform float uCurve;out vec4 outColor;
float ss(float e,float x){float t=clamp(x/e,0.0,1.0);return t*t*t*(t*(t*6.0-15.0)+10.0);}
void main(){vec4 l=texture(uLines,vUv);float a=l.a;vec3 c=a>0.0001?l.rgb/a:vec3(0.0);float m=uOpacity;
if(uFade>0.0){vec2 px=vUv*uResolution;float e=uFade*min(uResolution.x,uResolution.y)*0.5;m*=ss(e,px.x)*ss(e,uResolution.x-px.x)*ss(e,px.y)*ss(e,uResolution.y-px.y);}
outColor=vec4(c*pow(a,uCurve),a)*m;}`;

// Ajustes de NODO: un haz que entra desde la izquierda, sube levemente y se abre hacia la derecha, lejos del texto.
const S = { amplitude: 1.6, distance: 0.42, lineCount: 64, thickness: 0.7, softness: 1.2, speed: 0.45, waves: 1.0, split: 0.1, fray: 0.5, angle: 12, seed: 3, parting: 0.22, taper: 0.8, brightness: 1.35, fade: 0.12, opacity: 1 };
const COLORES = { claro: ['#5f48ba', '#a996ee'], oscuro: ['#8f7ae6', '#d9cffb'] };
const MAX = 1600;

// Motor: dibuja en el canvas que recibe (de la página o un OffscreenCanvas en el Worker). No toca el documento;
// avisa su estado con avisar('vivo' | 'software' | 'lento').
export async function motor(canvas, avisar) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  // Sin placa de video (dibujo por software: SwiftShader, llvmpipe) la animación ocupa el procesador: queda la imagen fija.
  const ext = gl.getExtension('WEBGL_debug_renderer_info'), placa = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (/swiftshader|llvmpipe|software|basic render/i.test(placa)) { avisar('software'); return null; }
  // Los sombreadores se compilan en paralelo (KHR_parallel_shader_compile) y se espera sin bloquear.
  const paralelo = gl.getExtension('KHR_parallel_shader_compile');
  const compilar = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const programa = (v, f) => { const a = compilar(gl.VERTEX_SHADER, v), b = compilar(gl.FRAGMENT_SHADER, f), p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return [p, a, b]; };
  const [pl, ...sl] = programa(VERT, FRAG), [ps, ...ss] = programa(SV, SF);
  if (paralelo) while (![pl, ps].every(p => gl.getProgramParameter(p, paralelo.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 50));
  [...sl, ...ss].forEach(x => gl.deleteShader(x));
  if (![pl, ps].every(p => gl.getProgramParameter(p, gl.LINK_STATUS))) return null;
  const u = (p, n) => Object.fromEntries(n.map(k => [k, gl.getUniformLocation(p, k)]));
  const ul = u(pl, ['uTime', 'uResolution', 'uFrame', 'uAmplitude', 'uDistance', 'uMouse', 'uCount', 'uThickness', 'uSoftness', 'uWaves', 'uSplit', 'uFray', 'uSeed', 'uTurn', 'uPart', 'uTaper', 'uColor', 'uAccent']);
  const us = u(ps, ['uLines', 'uResolution', 'uFade', 'uOpacity', 'uCurve']);
  const vaoL = gl.createVertexArray(), bufL = gl.createBuffer();
  gl.bindVertexArray(vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, bufL);
  const aP = gl.getAttribLocation(pl, 'aPoint'); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
  const vaoS = gl.createVertexArray(), bufS = gl.createBuffer();
  gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER, bufS); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aS = gl.getAttribLocation(ps, 'aPosition'); gl.enableVertexAttribArray(aS); gl.vertexAttribPointer(aS, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const tex = gl.createTexture(), fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const pedir = self.requestAnimationFrame ? f => self.requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
  const soltarCuadro = self.cancelAnimationFrame ? id => self.cancelAnimationFrame(id) : clearTimeout;
  const st = { time: 8, w: 1, h: 1, seg: 0, mouse: [0.5, 0.5], tMouse: [0.5, 0.5], ptr: [0, 0], tPtr: [0, 0], pres: 0, dentro: false };
  let raf = 0, ultimo = 0, visible = true, pausado = false, vivo = true, colores = [rgb(COLORES.claro[0]), rgb(COLORES.claro[1])];
  const tira = n => { if (n === st.seg) return; st.seg = n; const p = new Float32Array((n + 1) * 4); for (let i = 0; i <= n; i++) p.set([i / n, -1, i / n, 1], i * 4); gl.bindBuffer(gl.ARRAY_BUFFER, bufL); gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW); };
  const dibujar = () => {
    const w = canvas.width, h = canvas.height, r = S.angle * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    const L = Math.abs(w * c) + Math.abs(h * s), A = Math.abs(w * s) + Math.abs(h * c), esc = w / st.w;
    const px = st.ptr[0] * esc, py = st.ptr[1] * esc;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(pl);
    gl.uniform1f(ul.uTime, st.time); gl.uniform2f(ul.uResolution, w, h); gl.uniform2f(ul.uFrame, L, A);
    gl.uniform1f(ul.uAmplitude, S.amplitude); gl.uniform1f(ul.uDistance, st.h > st.w ? S.distance * 1.45 : S.distance * 1.2); gl.uniform2f(ul.uMouse, st.mouse[0], st.mouse[1]);
    gl.uniform1f(ul.uCount, S.lineCount); gl.uniform1f(ul.uThickness, S.thickness); gl.uniform1f(ul.uSoftness, S.softness); gl.uniform1f(ul.uWaves, S.waves);
    gl.uniform1f(ul.uSplit, S.split); gl.uniform1f(ul.uFray, S.fray); gl.uniform1f(ul.uSeed, S.seed * 13.37); gl.uniform2f(ul.uTurn, c, s);
    gl.uniform4f(ul.uPart, px * c + py * s, -px * s + py * c, S.parting * st.pres * 2, Math.min(w, h) * 0.16);
    gl.uniform1f(ul.uTaper, S.taper); gl.uniform3f(ul.uColor, ...colores[0]); gl.uniform3f(ul.uAccent, ...colores[1]);
    gl.bindVertexArray(vaoL); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (st.seg + 1) * 2, S.lineCount);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(ps); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(us.uLines, 0);
    gl.uniform2f(us.uResolution, w, h); gl.uniform1f(us.uFade, S.fade); gl.uniform1f(us.uOpacity, S.opacity); gl.uniform1f(us.uCurve, 2 / S.brightness);
    gl.bindVertexArray(vaoS); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  };

  // Rendimiento: se miden los primeros 90 cuadros. Si el promedio supera 22 ms, se apaga y queda la imagen fija.
  // Un equipo muy lento se detecta antes, a los 24 cuadros (más de 30 ms).
  const tiempos = [], prom = (a, b) => tiempos.slice(a, b).reduce((x, y) => x + y, 0) / (b - a);
  const cuadro = ahora => {
    raf = 0; if (!vivo || !visible) return;
    const dt = ultimo ? Math.min(0.05, (ahora - ultimo) / 1000) : 1 / 60;
    if (ultimo && tiempos.length < 90) { tiempos.push(ahora - ultimo); const k = tiempos.length; if ((k === 24 && prom(4, 24) > 30) || (k === 90 && prom(10, 90) > 22)) { apagar(); return avisar('lento'); } }
    ultimo = ahora;
    if (!pausado) st.time += dt * S.speed;
    const k = 1 - Math.exp(-dt * 3), g = 1 - Math.exp(-dt * 10);
    st.mouse[0] += (st.tMouse[0] - st.mouse[0]) * k; st.mouse[1] += (st.tMouse[1] - st.mouse[1]) * k;
    st.ptr[0] += (st.tPtr[0] - st.ptr[0]) * g; st.ptr[1] += (st.tPtr[1] - st.ptr[1]) * g;
    st.pres += ((st.dentro ? 1 : 0) - st.pres) * (1 - Math.exp(-dt * 4));
    dibujar();
    const asentando = Math.abs(st.tMouse[0] - st.mouse[0]) > 5e-4 || Math.abs(st.tMouse[1] - st.mouse[1]) > 5e-4 || Math.abs((st.dentro ? 1 : 0) - st.pres) > 2e-3;
    if (!pausado || asentando) raf = pedir(cuadro); else ultimo = 0;
  };
  const despertar = () => { if (!raf && vivo && visible) raf = pedir(cuadro); };
  const apagar = () => { vivo = false; if (raf) soltarCuadro(raf); raf = 0; };
  const api = {
    medir(w, h, dpr) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); st.w = w; st.h = h;
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      tira(Math.min(400, Math.max(96, Math.round(w / 4)))); dibujar();
    },
    tema(nombre) { const c = COLORES[nombre] ?? COLORES.claro; colores = [rgb(c[0]), rgb(c[1])]; if (!raf && st.seg) dibujar(); },
    // Puntero en coordenadas del contenedor: x, y de 0 a 1; px, py en píxeles desde el centro.
    puntero(x, y, px, py, dentro) {
      if (dentro) { st.tMouse = [x, 1 - y]; st.tPtr = [px, py]; if (!st.dentro && st.pres < 0.01) st.ptr = [...st.tPtr]; }
      else if (st.dentro) st.tMouse = [0.5, 0.5];
      st.dentro = dentro; despertar();
    },
    // Con el dedo, el efecto se suelta al levantarlo: no queda un hueco quieto en el medio de la pantalla.
    soltar() { st.dentro = false; st.tMouse = [0.5, 0.5]; despertar(); },
    visible(v) { visible = v; if (v) { ultimo = 0; despertar(); } },
    pausar(p) { pausado = p; if (!p) { ultimo = 0; despertar(); } },
    apagar,
    tiempos: () => tiempos.slice()
  };
  avisar('vivo');
  return api;
}

// Lado de la página: mide el contenedor, escucha puntero, tema, visibilidad y pausa, y se los pasa al motor.
export async function iniciar(canvas, contenedor) {
  const raiz = document.documentElement;
  let m = null, listo = false, cerrar = () => {};
  const estado = v => { if (v === 'vivo') { if (listo) raiz.dataset.hilos = 'vivo'; return; } delete raiz.dataset.hilos; raiz.dataset.hilosMotivo = v; cerrar(); };
  if (canvas.transferControlToOffscreen && typeof Worker === 'function' && typeof OffscreenCanvas === 'function') {
    try {
      const w = new Worker(new URL('./hilos-trabajo.js', import.meta.url), { type: 'module' });
      const off = canvas.transferControlToOffscreen();
      const ok = await new Promise(r => {
        w.onmessage = e => { if (e.data === 'listo') r(true); else if (e.data === 'nulo') r(false); else estado(e.data); };
        w.onerror = () => r(false);
        w.postMessage(off, [off]);
      });
      if (!ok) { w.terminate(); raiz.dataset.hilosMotivo ||= 'sin-webgl'; return null; }
      const enviar = (f, ...a) => w.postMessage([f, a]);
      m = { medir: (...a) => enviar('medir', ...a), tema: n => enviar('tema', n), puntero: (...a) => enviar('puntero', ...a), soltar: () => enviar('soltar'), visible: v => enviar('visible', v), pausar: p => enviar('pausar', p), apagar: () => w.terminate() };
    } catch { raiz.dataset.hilosMotivo ||= 'sin-webgl'; return null; }
  } else {
    m = await motor(canvas, estado);
    if (!m) { raiz.dataset.hilosMotivo ||= 'sin-webgl'; return null; }
  }
  const medir = () => {
    const w = Math.max(1, contenedor.clientWidth), h = Math.max(1, contenedor.clientHeight);
    const base = Math.min(devicePixelRatio || 1, 1.5), largo = Math.max(w, h) * base;
    m.medir(w, h, largo > MAX ? base * MAX / largo : base);
  };
  let enVista = true;
  const vis = () => m.visible(enVista && !document.hidden);
  const mover = e => {
    const r = contenedor.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    m.puntero(x, y, e.clientX - r.left - r.width / 2, r.height / 2 - (e.clientY - r.top), x >= 0 && x <= 1 && y >= 0 && y <= 1);
  };
  const soltar = e => { if (e.pointerType !== 'mouse') m.soltar(); };
  const tema = () => m.tema(raiz.dataset.tema);
  const ro = new ResizeObserver(medir), io = new IntersectionObserver(([e]) => { enVista = e.isIntersecting; vis(); });
  const ev = [['pointermove', mover], ['pointerdown', mover], ['pointerup', soltar], ['pointercancel', soltar], ['tema', tema]];
  cerrar = () => { m?.apagar(); ro.disconnect(); io.disconnect(); ev.forEach(([n, f]) => removeEventListener(n, f)); document.removeEventListener('visibilitychange', vis); };
  tema(); medir(); ro.observe(contenedor); io.observe(contenedor);
  ev.forEach(([n, f]) => addEventListener(n, f, { passive: true })); document.addEventListener('visibilitychange', vis);
  listo = true; raiz.dataset.hilos = 'vivo';
  return { pausar: p => m.pausar(p), apagar: () => { cerrar(); delete raiz.dataset.hilos; } };
}
