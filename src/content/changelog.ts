/**
 * Tablón de novedades. La primera entrada es la más reciente.
 * Al publicar una versión: sube "version" en package.json y añade aquí su entrada
 * con la MISMA versión. Quien abra la app verá la ventana de novedades una vez.
 * Una entrada con fecha futura (p. ej. el estreno de una temporada) no se enseña hasta ese día.
 */
export type ChangeKind = 'nuevo' | 'mejora' | 'arreglo';

export interface Release {
  version: string;
  date: string; // YYYY-MM-DD
  title: string;
  /** Ilustración de cabecera (ruta dentro de public/art). */
  art?: string;
  changes: { kind: ChangeKind; text: string }[];
}

export const CHANGELOG: Release[] = [
  {
    version: '1.8.0',
    date: '2026-12-10',
    title: 'Temporada 3: Navidad en la charca',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'nuevo', text: 'Temporada 3, «Navidad en la charca», hasta el miércoles 23 de diciembre: gorro de Papá Noel, diadema de reno, arbolito navideño, barba de Papá Noel, bufanda navideña, cascabel dorado, saco de regalos y gafas de hielo y de caramelo.' },
      { kind: 'nuevo', text: 'Dos fondos de invierno: la casita nevada y el taller de juguetes.' },
      { kind: 'nuevo', text: 'La charca se viste de Navidad: luces, nieve en la orilla y copos cayendo mientras dure la temporada.' },
      { kind: 'mejora', text: 'Un poco de nieve acumulada sobre «Nueva tarea» y algunas tarjetas. El último día, como siempre, doble de experiencia y de monedas.' },
    ],
  },
  {
    version: '1.7.0',
    date: '2026-11-29',
    title: 'Importa tareas desde tu IA',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'nuevo', text: 'Tareas → Importar: copia unas instrucciones, pídele a Claude, ChatGPT o la IA que uses un plan («subir contenido este mes», «preparar el examen»…) y pega su respuesta. Revisas las tareas y se añaden de golpe, con fechas, horas, repeticiones, prioridad, dificultad, subtareas y listas.' },
      { kind: 'mejora', text: 'También puedes subir un archivo .json. Si la IA propone listas que no tienes, puedes crearlas o mandar esas tareas a la Bandeja de entrada.' },
    ],
  },
  {
    version: '1.6.1',
    date: '2026-11-28',
    title: 'Tareas, más sencilla',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'mejora', text: 'Quitamos la vista Calendario de Tareas: repetía lo mismo que la lista. En Tareas lo tienes todo por fechas (atrasado, hoy, los próximos 7 días, más adelante y sin fecha), y para ver un día concreto ya está el calendario del Historial.' },
    ],
  },
  {
    version: '1.6.0',
    date: '2026-11-28',
    title: 'Sin conexión, regalo y calendario',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'nuevo', text: 'Úsala sin conexión: tus tareas, tu rana y la tienda siguen funcionando. Lo que hagas se guarda en el dispositivo y se sincroniza solo al volver la conexión (verás un aviso arriba mientras tanto).' },
      { kind: 'nuevo', text: 'Regalo de bienvenida: elige un complemento para tu rana o 50 monedas. Solo una vez por cuenta.' },
      { kind: 'mejora', text: 'El historial es ahora un calendario: toca un día para ver lo que hiciste (con lo ganado, los premios y las penalizaciones). La búsqueda sigue mirando en todos los días.' },
      { kind: 'arreglo', text: 'En pantallas bajas o con zoom, la barra lateral ya no aplasta el botón «Nueva tarea» ni corta las listas: se desplaza entera.' },
      { kind: 'mejora', text: 'Las copias de seguridad en la nube ocupan mucho menos: una al día durante una semana y otra antes de cualquier cambio que quite datos.' },
    ],
  },
  {
    version: '1.5.0',
    date: '2026-11-27',
    title: 'Menos menús, más claro',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'mejora', text: '«Próximo» y «Todas las tareas» ahora son una sola sección, «Tareas», con dos vistas: Lista (por fechas, con filtros y búsqueda) y Calendario (las dos próximas semanas, día a día). «Hoy» sigue siendo lo que toca hoy.' },
      { kind: 'mejora', text: 'En el móvil, la Tienda pasa a la barra de abajo.' },
      { kind: 'arreglo', text: 'Los complementos que te pones se sincronizan bien entre dispositivos: gana siempre el último cambio, lo hagas en el móvil o en el ordenador.' },
      { kind: 'mejora', text: 'Al volver a la ventana o recuperar la conexión, la app se sincroniza sola.' },
      { kind: 'nuevo', text: 'Si tu rana todavía no lleva nada y ya tienes monedas, «Hoy» te avisa de que puedes estrenar complemento (y lucirlo en la charca).' },
    ],
  },
  {
    version: '1.4.1',
    date: '2026-11-26',
    title: 'Tus datos, a salvo entre dispositivos',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'arreglo', text: 'Al abrir la app en un dispositivo que llevaba días sin usarse, podía sustituir lo que habías hecho en otro (tareas, compras, experiencia). Ahora se combinan las dos copias y no se pierde nada.' },
      { kind: 'arreglo', text: 'El cierre del día espera a traer tus datos de la nube, así no te penaliza por tareas que ya hiciste en otro dispositivo.' },
      { kind: 'nuevo', text: 'Ajustes → Tus datos → Recuperar datos: copias automáticas (en este dispositivo y en la nube) que puedes combinar con lo actual para recuperar lo que falte. Importar una copia ahora también combina en lugar de sustituir.' },
    ],
  },
  {
    version: '1.4.0',
    date: '2026-11-26',
    title: 'Temporada 2: Más allá del jardín',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'nuevo', text: 'Temporada 2, «Más allá del jardín», hasta el miércoles 9 de diciembre: gorro de poeta, tetera por sombrero, gafas de calabaza y de rama, colgante de pajarito y farol del bosque.' },
      { kind: 'nuevo', text: 'Dos fondos otoñales: el atardecer de calabazas y la charca del bosque oscuro.' },
      { kind: 'mejora', text: 'Las temporadas duran ahora dos semanas: más tiempo para ahorrar monedas y hacerte con todo.' },
      { kind: 'mejora', text: 'Lo que compraste en la Temporada 1 sigue siendo tuyo y lo encuentras en la tienda y en el armario.' },
    ],
  },
  {
    version: '1.3.2',
    date: '2026-11-25',
    title: 'Último día: doble de experiencia y de monedas',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'nuevo', text: 'El último día de cada temporada, cada tarea (y el día perfecto) da el doble de experiencia y el doble de monedas. ¡Aprovecha para terminar la colección antes de que cierre!' },
    ],
  },
  {
    version: '1.3.0',
    date: '2026-11-23',
    title: 'El patio del complemento',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'nuevo', text: 'El patio: compra un lienzo, dibuja un gorro, algo para el cuello o unas gafas y publícalo para que lo vote todo el mundo.' },
      { kind: 'nuevo', text: 'Cada semana tienes 3 votos. El dibujo más votado entra gratis en la tienda con la firma de su autor, que además gana 200 monedas.' },
      { kind: 'mejora', text: 'La charca avisa cuando empieza la semana: la clasificación vuelve a cero cada lunes, pero la experiencia y el nivel de cada rana siguen intactos. Y ahora puedes ver quién ganó la semana pasada.' },
    ],
  },
  {
    version: '1.2.0',
    date: '2026-11-22',
    title: 'Ranas renovadas',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'mejora', text: 'Tu rana estrena dibujo en las cinco etapas, con caras nuevas para cada ánimo.' },
      { kind: 'mejora', text: 'Gafas, colgantes, bufandas y gorros mejor colocados en cada etapa.' },
      { kind: 'nuevo', text: 'Dos fondos de la Temporada 1: la Casa del árbol y el Reino de caramelo.' },
      { kind: 'nuevo', text: 'Cartel nuevo de la temporada en la tienda.' },
      { kind: 'mejora', text: 'Las pieles de colores descansan una temporada mientras preparamos sus nuevos dibujos. Si tenías alguna, sigue siendo tuya.' },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-11-19',
    title: 'Temporada 1: Hora de aventuras',
    art: 'ui/celebrate.webp',
    changes: [
      { kind: 'nuevo', text: 'Temporadas en la tienda: cada semana, complementos que solo se pueden comprar durante 7 días. Lo que compres es tuyo para siempre.' },
      { kind: 'nuevo', text: 'Temporada 1, «Hora de aventuras», hasta el miércoles 25 de noviembre: gorro de oso, bufanda perruna, gafas de caramelo y de nube, colgante bajo-hacha y corona helada.' },
      { kind: 'nuevo', text: 'Este tablón de novedades, para que veas qué cambia en cada actualización.' },
      { kind: 'mejora', text: 'Todos los complementos redibujados: los del cuello quedan bajo la barbilla, los sombreros entre los ojos y las gafas siempre por delante.' },
      { kind: 'mejora', text: 'En la tienda cada artículo se ve solo y entero sobre tu rana, sin el resto de complementos que lleves puestos.' },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-11-19',
    title: 'Ranas ilustradas, cuentas y la charca',
    art: 'ui/empty-friends.webp',
    changes: [
      { kind: 'nuevo', text: 'La rana, sus complementos, los fondos y la charca, todo ilustrado a mano.' },
      { kind: 'nuevo', text: 'Cuentas: tus tareas y tu rana en el móvil y en el ordenador. Con recuperación de contraseña.' },
      { kind: 'nuevo', text: 'Amigos con código o enlace de invitación, la charca compartida y un ranking semanal.' },
      { kind: 'nuevo', text: 'Historial: repite cualquier tarea hecha en uno o varios días.' },
      { kind: 'mejora', text: 'Añadir varias subtareas desde «Más opciones» también en Android.' },
      { kind: 'mejora', text: 'Repaso de márgenes y textos en móviles pequeños.' },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-11-17',
    title: 'Modo oscuro nuevo y app instalable',
    changes: [
      { kind: 'nuevo', text: 'Ordena tus tareas arrastrándolas.' },
      { kind: 'nuevo', text: 'Subtareas visibles y marcables desde la propia tarjeta.' },
      { kind: 'nuevo', text: 'Instala Croac en el móvil como una app más.' },
      { kind: 'nuevo', text: 'Repeticiones personalizadas: elige los días de la semana (lunes y miércoles, martes, jueves y sábado…).' },
      { kind: 'mejora', text: 'Modo oscuro rediseñado y mejor en móvil.' },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-11-10',
    title: 'Nace Croac',
    changes: [
      { kind: 'nuevo', text: 'Tareas puntuales y repetidas, con experiencia, monedas, rachas y una rana que crece contigo.' },
      { kind: 'nuevo', text: 'La tienda de complementos y la revisión del día anterior.' },
    ],
  },
];

export const LATEST = CHANGELOG[0];

/** Las entradas ya publicadas a fecha de hoy (las de fecha futura esperan a su día). */
export const releasedChangelog = (today: string) => CHANGELOG.filter((r) => r.date <= today);

/** La versión más reciente ya publicada hoy. */
export const latestReleased = (today: string) => releasedChangelog(today)[0] ?? CHANGELOG[CHANGELOG.length - 1];

/** Compara "1.2.0" con "1.10.0" correctamente. */
export function isNewer(a: string, b: string): boolean {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d > 0;
  }
  return false;
}
