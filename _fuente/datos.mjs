// Propuesta H. Contenido en un solo lugar: lo usan las páginas y, serializado, los scripts.
// Condiciones comerciales verificadas el 14/12/2026 en nododigital.com.ar/preguntas/ y /terminos/.
// Estilo: voseo de todos los días sin tilde en el presente (queres, necesitas, haces), como pidió NODO el 14/12/2026.
// Los imperativos (Elegí, Tocá, Probá) y las palabras comunes (página, solución) conservan su tilde.
import { PROYECTOS as TODOS, TIPOS } from './portfolio.mjs';

export const WA = '5491130700900';
export { TIPOS };

// Palabras del título. El ancho se reserva con la más larga y no salta.
export const PALABRAS = ['la web', 'la tienda', 'el catálogo', 'la agenda', 'el panel', 'el sistema'];

// Cinta: modalidades verificables, sin medios de pago ni cifras. No repite el título.
export const CINTA = ['Pensado primero para el celular', 'Hablas con quien lo hace', 'Desarrollo a medida', 'Pago en dos etapas', 'Dominio a tu nombre', 'Mantenimiento si lo necesitas', 'En persona en Buenos Aires, a distancia en cualquier país'];

// Selector de la portada. Seis opciones: vender y recibir pedidos van juntas, porque para quien elige es lo mismo.
export const NECESIDADES = [
  { id: 'encontrar', boton: 'Que me encuentren', titulo: 'Que te encuentren justo cuando te necesitan', texto: 'Una página que responde lo urgente primero: qué resolves, en qué zona y cómo llamarte. Se lee en diez segundos desde el celular.', p: 'cerrajeria', hace: ['Se elige por situación, no por catálogo', 'Zonas y horarios a la vista', 'Botón fijo para llamar o escribir'], sol: 'encontrar' },
  { id: 'mostrar', boton: 'Mostrar lo que hago', titulo: 'Que se entienda qué haces antes de que pregunten', texto: 'Tus servicios ordenados como los piensa tu cliente, con las respuestas de siempre y una forma simple de consultar.', p: 'gomeria', hace: ['Servicios explicados sin vueltas', 'Consulta por medida, sin llamar', 'Pedido de turno desde la página'], sol: 'mostrar', demo: 'gomeria' },
  { id: 'vender', boton: 'Vender o tomar pedidos', titulo: 'Pedidos que llegan completos, no por audio', texto: 'La persona elige, ve el total y te llega el pedido armado. Puede ser una tienda con pagos o una carta que manda el pedido por WhatsApp.', p: 'miga', hace: ['Productos con fotos y variantes', 'Total que se calcula solo', 'Pedido ordenado por WhatsApp o en un panel'], sol: 'vender', demo: 'plancha' },
  { id: 'turnos', boton: 'Organizar turnos', titulo: 'Turnos fuera del chat y en una agenda', texto: 'Tu cliente elige servicio y horario libre. Vos ves el día ordenado y sabes quién viene.', p: 'barber', hace: ['Reserva por servicio y horario', 'Los horarios ocupados no se ofrecen', 'Agenda del día para quien atiende'], sol: 'organizar', demo: 'barber' },
  { id: 'sistema', boton: 'Un sistema a medida', titulo: 'Lo que hoy está en planillas, en un solo lugar', texto: 'Un sistema con las pantallas que tu equipo usa de verdad: registros, estados, reportes y permisos.', p: 'bloc', hace: ['Registro de actividad', 'Panel de supervisión', 'Reportes y exportación'], sol: 'organizar' },
  { id: 'nose', boton: 'Todavía no lo sé', titulo: 'No hace falta saber cómo se llama', texto: 'Contanos qué te pasa con el negocio: qué te lleva tiempo, qué te preguntan siempre o qué queres vender. Te proponemos la opción más simple que lo resuelva.', nodi: true, hace: ['Una charla sin compromiso', 'Una propuesta con alcance y precio', 'Nada empieza sin tu visto bueno'] },
];

// Lo que podemos construir: sin catálogo cerrado y sin nombres técnicos.
export const CAPACIDADES = ['Páginas web', 'Tiendas', 'Catálogos y cartas', 'Turnos y reservas', 'Pedidos', 'Sistemas administrativos', 'Herramientas internas', 'Automatizaciones', 'Lo que tu negocio necesite'];

// Soluciones: lo que la persona quiere lograr. Nada que NODO no haya hecho o publicado como servicio.
export const SOLUCIONES = [
  { id: 'encontrar', titulo: 'Que te encuentren', bajada: 'Para negocios de barrio, oficios y profesionales que atienden por zona.',
    problema: 'Te buscan en el celular, no encuentran tu horario o tu zona, y terminan llamando a otro.',
    hacemos: ['Una web clara con lo que resolves, dónde y cuándo', 'Los mismos datos en tu web y en tu perfil de Google, cuando corresponde', 'Una base técnica para que los buscadores la entiendan'],
    funciona: 'Alguien busca "cerrajero en Belgrano", entra, ve que cubris su zona y te escribe con un toque.',
    empezar: 'Contarnos qué haces, en qué zona y en qué horario. Con eso alcanza para arrancar.',
    nota: 'No prometemos un puesto en Google: trabajamos para que tu información sea clara y correcta.', ej: ['cerrajeria', 'gomeria', 'gloria'] },
  { id: 'mostrar', titulo: 'Mostrar lo que haces', bajada: 'Para servicios, estudios y profesionales que necesitan explicar bien su trabajo.',
    problema: 'Te preguntan siempre lo mismo y lo que haces no se entiende de un vistazo.',
    hacemos: ['Un sitio de varias páginas o una sola página con un objetivo', 'Textos y estructura que ordenamos con vos', 'Diseño propio, pensado primero para el celular'],
    funciona: 'Tu cliente entiende qué ofreces, encuentra la respuesta que buscaba y te consulta con el servicio ya elegido.',
    empezar: 'Una lista de tus servicios y, si los tenes, logo y fotos. Si falta algo, te explicamos las alternativas.',
    ej: ['nativa', 'gloria', 'raices'] },
  { id: 'vender', titulo: 'Vender y recibir pedidos', bajada: 'Para tiendas, gastronomía y cualquier negocio que hoy vende por mensajes.',
    problema: 'Los pedidos llegan por audio, se mezclan entre chats y pasas el día respondiendo precios.',
    hacemos: ['Tiendas con catálogo, variantes y carrito', 'Cartas y catálogos con pedido por WhatsApp', 'Pagos, envíos y administración según el proyecto'],
    funciona: 'La persona elige productos y cantidades, ve el total y te llega el pedido completo.',
    empezar: 'Una lista de productos con precios. Fotos si tenes; si no, vemos cómo resolverlas.',
    ej: ['plancha', 'miga', 'mora'] },
  { id: 'organizar', titulo: 'Organizar tu negocio', bajada: 'Para quienes trabajan con turnos, reservas, pedidos o un equipo.',
    problema: 'La agenda está en el chat, los pedidos en un cuaderno y nadie sabe en qué estado está cada cosa.',
    hacemos: ['Turnos y reservas', 'Paneles para ver pedidos, clientes o tareas del día', 'Sistemas a medida, solo con las pantallas que vas a usar'],
    funciona: 'Tu cliente reserva o pide desde su celular y vos lo ves en un panel, con su estado.',
    empezar: 'Contarnos cómo trabajas hoy, aunque sea con papel y lápiz. De ahí sale qué conviene construir.',
    ej: ['barber', 'bloc'] },
  { id: 'automatizar', titulo: 'Ahorrar tareas repetidas', bajada: 'Para cuando copias, pegas y respondes lo mismo todos los días.',
    problema: 'Repetis a mano los mismos pasos: pasar datos, mandar recordatorios, responder lo mismo.',
    hacemos: ['Consultas y pedidos que llegan con todos los datos', 'Avisos y recordatorios', 'Información que se carga una sola vez'],
    funciona: 'Un pedido entra, queda registrado y la persona recibe su aviso sin que nadie lo copie.',
    empezar: 'Contarnos qué tarea te gustaría no hacer más y cuántas veces la haces.',
    ej: ['plancha', 'bloc'] },
];

// Acuerdo claro. Cada línea sale de las condiciones publicadas; lo que depende de la propuesta lo dice.
export const ACUERDO = [
  ['Cómo empezamos', 'Nos contas qué necesitas. Te mandamos una propuesta por escrito con objetivo, alcance, tiempos, revisiones incluidas y precio. Nada arranca sin tu visto bueno.'],
  ['Qué se incluye', 'Lo que dice la propuesta: diseño, desarrollo, pruebas en celular y computadora, y publicación. Si aparece algo nuevo, lo cotizamos antes de hacerlo.'],
  ['Cómo se paga', 'Lo habitual es 50 % para empezar y 50 % cuando apruebas el resultado, antes de publicar. Si tu propuesta tiene otra modalidad, queda escrita ahí.'],
  ['El dominio', 'Queda registrado a tu nombre. Te ayudamos a comprarlo y configurarlo. Si hace falta hosting u otro servicio con costo, te lo decimos antes de contratarlo.'],
  ['Los plazos', 'Dependen del alcance y de tener el material. Sabes el tiempo estimado antes de empezar.'],
  ['Después de la entrega', 'Queda funcionando y te mostramos cómo usarlo. Si queres acompañamiento, el mantenimiento se acuerda aparte: cambios, contenido nuevo y gestión técnica.'],
];

// Lo que más se pregunta antes de contratar, en tres líneas para la portada. Resume ACUERDO: no agrega condiciones.
export const TRATO = [
  ['Precio por escrito', 'Con alcance y tiempos. No cambia sin que lo hablemos.'],
  ['Pago en dos partes', 'Lo habitual: 50 % para empezar y 50 % cuando lo apruebas.'],
  ['Todo a tu nombre', 'El dominio queda registrado con tus datos.'],
];

export const PASOS = [
  ['Charlamos', 'Nos contas del negocio y qué queres resolver. No hace falta traer nada definido.'],
  ['Te proponemos', 'Alcance, tiempos y precio por escrito. Elegimos juntos la opción más simple que funcione.'],
  ['Construimos', 'Diseñamos y desarrollamos. Vas viendo avances y los revisamos con vos.'],
  ['Publicamos', 'Probamos en celular y computadora, corregimos y queda funcionando.'],
];

export const PREGUNTAS = [
  ['No sé qué necesito. ¿Qué hago?', 'Contanos qué te pasa con el negocio. Te recomendamos la opción más simple que lo resuelva, y si no hace falta una web, también te lo decimos.'],
  ['¿Cuánto cuesta?', 'Depende de lo que haya que construir. El precio queda definido en la propuesta, antes de empezar, y no cambia sin que lo hablemos.'],
  ['¿Necesito tener logo y fotos?', 'No. Si ya los tenes, los usamos. Si falta algo, te explicamos las alternativas antes de empezar.'],
  ['¿Puedo pedir cambios?', 'Sí. La propuesta indica qué revisiones incluye. Si aparece algo fuera del alcance, lo cotizamos antes de hacerlo.'],
  ['¿El hosting está incluido?', 'Depende del proyecto. Te explicamos qué necesita tu web y qué costos puede tener antes de comenzar.'],
  ['¿En qué zona trabajan?', 'Nos encontramos en persona en la Ciudad de Buenos Aires y el Gran Buenos Aires cuando el proyecto lo necesita. Con el resto de la Argentina y con otros países trabajamos a distancia, de principio a fin.'],
];

// Equipo: textos idénticos a los del sitio publicado (nombre, rol y descripción). No se agregan cargos ni biografías.
export const EQUIPO = [
  ['maximiliano', 'Maximiliano O.', 'Desarrollo y soluciones digitales', 'Convierte necesidades reales en soluciones web claras, funcionales y listas para usar, con foco en simplicidad, velocidad y resultados.'],
  ['rosario', 'Rosario M.', 'Diseño y experiencia visual', 'Combina sensibilidad, criterio visual y atención al detalle para transformar ideas en experiencias más claras, atractivas y cercanas.'],
];

// Proyectos. El tipo sigue existiendo para no afirmar nada falso (la ficha lo dice en una línea), pero no se muestra como etiqueta.
// Selección del 20/12/2026: tres trabajos reales, cuatro negocios gastronómicos distintos (hamburguesas, pastelería, café, pizzería),
// tienda, inmobiliaria, dos oficios y dos sistemas. Plancha Social, Pausa (carta QR) y Horno Social viven en nodo-gastro-base y no
// están publicadas: se muestran con capturas y, cuando hay, un recorrido grabado en el celular (sitio/recursos/v).
// Horno Social es la variante sin marca de la carta de pizzería: nombre y datos cambiados al capturar; el proyecto original no se tocó.
// Afuera: Fuego Club (reemplazada por Plancha Social), Rorden (poco diferenciada), FerMax y Treadway (pedido de NODO),
// GROSPACK (sin material), conceptos y trabajos poco diferenciados.
const EXTRA = {
  miga: { img: 'miga4', url: 'https://miga-nube.netlify.app/', linea: 'Una pastelería que se recorre de lo más crocante a lo más esponjoso, con movimiento y sonido opcional.', hace: ['Carta ordenada por textura', 'Consulta y encargos con todos los datos', 'Sonido apagado hasta que la persona lo activa'] },
  plancha: { id: 'plancha', nombre: 'Plancha Social', tipo: 'demo', rubro: 'gastro', color: '#0d0d0d', tinta: '#fff4d6', que: 'Hamburguesería', video: 'plancha',
    linea: 'Destacados en movimiento, carta por categoría, revista y un pedido que se arma con el total a la vista.',
    necesita: 'Que elegir una burger, sumarle algo y pedir sea tan rápido como mirarla.',
    hace: ['Variantes y adicionales con su precio', 'Sucursal, retiro o delivery con su costo', 'Pedido completo antes de mandarlo'],
    nota: 'Todavía no está publicada: acá ves el recorrido en el celular.' },
  horno: { id: 'horno', nombre: 'Horno Social', tipo: 'demo', rubro: 'gastro', color: '#c99b62', tinta: '#241a14', que: 'Pizzería al corte',
    linea: 'Pizza por porción y empanadas, con combos que calculan el ahorro y un carrito que se puede deshacer.',
    necesita: 'Vender por porción y por unidad sin errores en el total.',
    hace: ['Carta por categoría con fotos', 'Combos y promociones con el ahorro a la vista', 'Notas por producto que no se pierden'],
    nota: 'Variante sin marca, con nombre y datos inventados. Todavía no está publicada.' },
  pausa: { video: 'pausa', local: undefined, url: undefined, linea: 'La carta que se abre desde el QR de la mesa: categorías, ficha de cada producto y una selección para pedir.',
    hace: ['Carta por categoría, legible en cualquier celular', 'Ficha con foto, descripción y precio', 'Selección para mostrar al pedir'],
    nota: 'Todavía no está publicada: acá ves el recorrido en el celular.' },
  bloc: { url: 'https://bloc-ar.netlify.app/' },
  barber: { url: 'https://control-barberia-ed0c13.netlify.app/', local: undefined },
  // Demos sin publicar: se copian dentro del sitio (ejemplos/) para abrirlas sin depender del laboratorio.
  gomeria: { local: '/ejemplos/gomeria/' }, cerrajeria: { local: '/ejemplos/cerrajeria/' },
  mora: { local: '/demos/mora/' }, raices: { local: '/demos/raices-urbanas/' }, nativa: { caso: '/casos/nativa-estetica/' },
};
const ELEGIDOS = ['plancha', 'miga', 'nativa', 'gloria', 'cava', 'pausa', 'horno', 'mora', 'raices', 'gomeria', 'cerrajeria', 'barber', 'bloc'];
export const PROYECTOS = ELEGIDOS.map(id => ({ ...(TODOS.find(p => p.id === id) ?? {}), ...(EXTRA[id] ?? {}) }));
export const proyecto = id => PROYECTOS.find(p => p.id === id);
// Qué construimos en cada uno: ordena la página de proyectos.
export const CATEGORIAS = [['webs', 'Páginas web'], ['ventas', 'Tiendas y pedidos'], ['sistemas', 'Turnos y sistemas']];
export const CAT_DE = { miga: 'ventas', plancha: 'ventas', horno: 'ventas', gomeria: 'webs', cerrajeria: 'webs', bloc: 'sistemas', nativa: 'webs', barber: 'sistemas', pausa: 'ventas', mora: 'ventas', raices: 'webs', cava: 'webs', gloria: 'webs' };
export const SOL_DE = { miga: 'vender', plancha: 'vender', horno: 'vender', gomeria: 'mostrar', cerrajeria: 'encontrar', bloc: 'organizar', nativa: 'mostrar', barber: 'organizar', pausa: 'vender', mora: 'vender', raices: 'mostrar', cava: 'mostrar', gloria: 'mostrar' };
// Una línea discreta, solo en la ficha, para no presentar una demostración como un encargo.
export const ORIGEN = { real: 'Trabajo para un cliente.', demo: 'Negocio inventado por NODO para mostrar cómo funcionaría. Precios y datos ficticios.', producto: 'Herramienta propia de NODO.', concepto: 'Idea de NODO, sin cliente.' };
export const destino = p => p.url ? [p.url, p.tipo === 'real' ? 'Visitar el sitio' : p.tipo === 'producto' ? 'Abrir la herramienta' : 'Probar la demo'] : p.local ? [p.local, 'Probar la demo'] : null;

// Confían en nosotros: solo clientes reales de NODO, con su logo original. Sin demos, productos propios ni negocios que no nos contrataron.
// Sin logo original no hay sustituto (ni iniciales ni monogramas): el cliente se omite hasta tener el archivo.
// Cada logo está compuesto en /sitio/recursos/clientes/<id>.webp (320 px, el CSS lo recorta en círculo) con el fondo que usa su marca:
//   nativa: isotipo que su sitio publicado usa como logo en encabezado y pie (estetica-natalia/assets/favicon.png, igual al de
//     nativaestetica.com.ar), sobre el crema de su encabezado (#fcfaf6).
//   gloria: logo de su sitio (proyectos/web-osteopatia/assets/logo-osteopatia.png), sobre blanco como allí.
//   almas: logo circular original de la clienta (almas-lindas/sitio/src/assets/marca/logo-almas-lindas.png). Su web no está
//     publicada: no tiene ficha ni enlace.
//   cava: CAVA366 no tiene logo en imagen (su favicon es el genérico de Vercel); su marca es la palabra del encabezado. Se
//     capturó tal cual de cava366.vercel.app, sobre su fondo #f4efe6.
//   taglio: logo original de Al Taglio, sobre el papel kraft de su propia pieza. NODO confirmó el 22/12/2026 que es cliente. Sin ficha
//     ni enlace: su sistema no se muestra acá y la demo de pizzería (Horno Social) no lo representa.
export const CLIENTES = [
  { id: 'nativa', nombre: 'NATIVA Estética', ficha: true },
  { id: 'gloria', nombre: 'Gloria Seimandi', ficha: true },
  { id: 'almas', nombre: 'Almas Lindas', ficha: false },
  { id: 'cava', nombre: 'CAVA366', ficha: true },
  { id: 'taglio', nombre: 'Al Taglio', ficha: false },
];

// «Probalo acá»: ocho ejemplos. El código de cada uno está en _fuente/demos/<id>.js y se carga al elegirlo.
// q: necesidad que queda marcada en el contacto. ref: cómo se nombra en el mensaje de WhatsApp. serv: página de servicio relacionada.
export const DEMOS = [
  { id: 'pausa', nombre: 'Pausa', rubro: 'Cafetería', linea: 'Hacé un pedido o reservá una mesa y miralos llegar a la barra.', q: 'vender', serv: 'cartas-digitales', ref: 'carta digital con pedidos y reservas para una cafetería', cta: 'Carta, pedidos y reservas para tu café o restaurante.' },
  { id: 'barber', nombre: 'BarberControl', rubro: 'Barbería', linea: 'Reservá un turno, cambialo o cancelalo, y seguí la agenda de cada profesional.', q: 'turnos', serv: 'sistemas-web', ref: 'turnos online con agenda por profesional', cta: 'Turnos online y agenda para tu negocio.' },
  { id: 'plancha', nombre: 'Punto Plancha', rubro: 'Hamburguesería', linea: 'Armá tu hamburguesa desde el QR de la mesa y mirá salir la comanda en la cocina.', q: 'vender', serv: 'cartas-digitales', ref: 'carta digital con QR y pedidos gastronómicos', cta: 'Carta con QR y pedidos directo a tu cocina.' },
  { id: 'almas', nombre: 'Almas Lindas', rubro: 'Formación', linea: 'Buscá un curso y pedí información. Los cursos son reales; el panel muestra lo que podríamos desarrollar.', q: 'mostrar', serv: 'diseno-web', ref: 'web de cursos con consultas ordenadas', cta: 'Tus cursos o servicios, con cada consulta en su lugar.' },
  { id: 'raices', nombre: 'Raíces Urbanas', rubro: 'Inmobiliaria', linea: 'Buscá una propiedad y pedí una visita. La consulta llega unida a la propiedad.', q: 'mostrar', serv: 'diseno-web', ref: 'web inmobiliaria con búsqueda y pedidos de visita', cta: 'Tus propiedades con búsqueda, consultas y visitas.' },
  { id: 'mora', nombre: 'MORA', rubro: 'Tienda', linea: 'Elegí color y tamaño, hacé una compra simulada y mirá cómo baja el stock.', q: 'vender', serv: 'tiendas-online', ref: 'tienda online con stock por variante', cta: 'Una tienda propia, con stock y pedidos al día.' },
  { id: 'gomeria', nombre: 'Gomería del Sur', rubro: 'Taller', linea: 'Buscá por medida y pedí precio. Después contestá vos, del lado del taller.', q: 'turnos', serv: 'sistemas-web', ref: 'cotizaciones y turnos para un taller', cta: 'Cotizaciones y turnos para tu taller o servicio.' },
  { id: 'pizza', nombre: 'Horno Social', rubro: 'Pizzería', linea: 'Repartí los gustos en la plancha y mirá cuánto tiene que hornear la cocina.', q: 'vender', serv: 'cartas-digitales', ref: 'pedidos para una pizzería, con retiro y envío', cta: 'Pedidos con retiro o envío para tu local.' },
];

// Página /preguntas/: mismas respuestas que la página publicada (20/12/2026), ordenadas en dos grupos, más el precio y la carta de H.
export const PREGUNTAS_PAG = [
  ['Empezar', 'Lo importante para dar el primer paso.', [
    ['No sé qué tipo de web necesito. ¿Qué hago?', 'No necesitás decidirlo solo. Contanos sobre tu negocio y te recomendamos una opción según lo que quieras lograr. Si no hace falta una web, también te lo decimos.'],
    ['¿Necesito tener logo y fotos?', 'No. Si ya los tenés, los usamos. Si falta algo, te explicamos las alternativas antes de empezar.'],
    ['¿Cuánto cuesta?', 'Depende de lo que haya que construir. El precio queda definido en la propuesta, antes de empezar, y no cambia sin que lo hablemos.'],
    ['¿Cuánto tarda una web?', 'Depende del alcance y de que tengamos el material necesario. El tiempo estimado queda definido antes de comenzar.'],
    ['¿Puedo pedir cambios?', 'Sí. La propuesta indica qué instancias de revisión incluye el proyecto. Si aparece una necesidad nueva fuera del alcance, la cotizamos antes de realizarla.'],
  ]],
  ['Web, dominio y publicación', 'Lo que conviene aclarar antes de construir.', [
    ['¿El dominio queda a mi nombre?', 'Sí. El dominio pertenece al cliente. Podemos ayudarte con la compra y configuración, pero queda registrado con tus datos.'],
    ['¿El hosting está incluido?', 'Depende del proyecto. Te explicamos qué necesita tu web y qué costos puede tener antes de comenzar. Si elegís acompañamiento continuo, podemos incluir la gestión técnica dentro del servicio acordado.'],
    ['¿Cómo se paga?', 'Trabajamos con un 50 % para comenzar el proyecto y el 50 % restante una vez aprobado el resultado final y antes de la publicación.'],
    ['¿En qué zona trabajan?', 'Coordinamos encuentros presenciales en la Ciudad de Buenos Aires y el Gran Buenos Aires cuando el proyecto lo necesita. Con negocios del resto de la Argentina y de otros países trabajamos de forma remota. No tenemos una oficina abierta al público.'],
  ]],
];
