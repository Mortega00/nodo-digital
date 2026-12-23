// Ediciones de temporada. Separadas del diseño permanente: todo lo navideño vive bajo [data-temporada="navidad"]
// en estilo.css (bloque "Temporada") y en las luces de intro.js. Fuera de fecha la web es la de siempre, sin tocar nada.
//
// Para apagarla antes: activa: false. Para mover el final: cambiar "hasta" (hora de Argentina, -03:00).
// Para probar sin esperar: /?temporada=navidad la fuerza y /?temporada=ninguna la apaga, solo en esa visita.
export const ESTACIONAL = {
  navidad: { activa: true, desde: '2026-12-15T00:00:00-03:00', hasta: '2026-12-27T00:00:00-03:00' },
};
