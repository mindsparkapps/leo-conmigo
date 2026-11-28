// Calendario de estudio semanal (de lunes a domingo), compartido por la pantalla del niño y la del adulto.
// Tarjeta de cada día: nombre, carita, número de sesiones y barra de avance. El ⓘ abre la ventana con todo el detalle.
// `navegable: true` agrega las flechas para ver otras semanas (solo el adulto); el niño ve únicamente la semana actual.

import { el } from './dom.js';
import { semanaDeEstudio } from '../core/calendario.js';
import { formatearDuracion } from '../core/estadisticas.js';

const CARAS = Object.freeze({
  feliz: { emoji: '😊', texto: 'Día feliz' },
  neutra: { emoji: '😐', texto: 'Día regular' },
  triste: { emoji: '😢', texto: 'Día triste' },
});

const ICONO_ATRAS = `
<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M40 10L18 32l22 22" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICONO_ADELANTE = `
<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M24 10l22 22-22 22" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICONO_INFO = `
<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="6"/><path d="M32 29v17" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="19" r="4.2" fill="currentColor"/></svg>`;

function botonIcono(clase, etiqueta, icono, alTocar) {
  const b = el('button', { type: 'button', class: clase, 'aria-label': etiqueta, onclick: alTocar });
  b.innerHTML = icono;
  return b;
}

/** «23 nov» a partir de una clave AAAA-MM-DD. */
function fechaCorta(clave) {
  const [a, m, d] = clave.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'short' }).replace('.', '');
}

function tarjetaDia(dia, alInfo) {
  const cara = dia.cara ? CARAS[dia.cara] : null;
  const sesiones = `${dia.sesiones} ${dia.sesiones === 1 ? 'sesión' : 'sesiones'}`;
  const detalle = [];
  if (dia.lectura) detalle.push(`Lectura ${dia.lectura}`);
  if (dia.escritura) detalle.push(`Escritura ${dia.escritura}`);
  if (dia.palabras) detalle.push(`${dia.palabras} ${dia.palabras === 1 ? 'palabra' : 'palabras'}`);
  const info = botonIcono('cal-info', `Más información de ${dia.nombre}`, ICONO_INFO, () => alInfo(dia, { cara, sesiones, detalle }));
  return el(
    'li',
    { class: `cal-dia cal-${dia.estado}`, 'aria-current': dia.estado === 'hoy' ? 'date' : undefined },
    el('strong', { class: 'cal-dia-nombre' }, dia.nombre),
    info,
    el('div', { class: 'cal-centro' },
      el('span', { class: `cal-cara${cara ? '' : ' cal-cara-vacia'}`, role: 'img', 'aria-label': cara ? cara.texto : 'Todavía sin carita' }, cara ? cara.emoji : '·'),
      el('span', { class: 'cal-numero', 'aria-label': sesiones }, String(dia.sesiones))),
    el('div', {
      class: 'cal-barra', role: 'progressbar', 'aria-label': `Meta de ${dia.nombre}`, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(dia.porcentaje),
    }, el('div', { class: 'cal-barra-relleno', style: `width: ${dia.porcentaje}%` })),
  );
}

/** Ventana con toda la información de un día. */
function ventanaInfo(dia, { cara, sesiones, detalle }) {
  const fila = (etiqueta, valor) => el('div', { class: 'cal-fila' }, el('dt', {}, etiqueta), el('dd', {}, valor));
  const cerrar = () => ventana.remove();
  const ventana = el(
    'div',
    { class: 'cal-velo', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Información de ${dia.nombre}`, onclick: (e) => { if (e.target === ventana) cerrar(); } },
    el('div', { class: 'cal-ventana' },
      el('h2', {}, `${dia.nombre} · ${dia.estado === 'hoy' ? 'hoy, ' : ''}${fechaCorta(dia.clave)}`),
      el('dl', {},
        fila('Sesiones completas', sesiones),
        fila('Tiempo', dia.sesiones ? formatearDuracion(dia.segundos) : '—'),
        fila('Avance de la meta', `${dia.porcentaje} %`),
        fila('Carita', cara ? `${cara.emoji} ${cara.texto}` : 'Todavía sin carita'),
        fila('Qué estudió', detalle.length ? detalle.join(' · ') : 'Nada todavía'),
        fila('Actividades', dia.actividades.length ? dia.actividades.join(', ') : '—'),
        ...(dia.interrumpidas ? [fila('Sesiones sin terminar', String(dia.interrumpidas))] : [])),
      el('button', { type: 'button', class: 'boton cal-cerrar', onclick: cerrar }, 'Cerrar')),
  );
  return ventana;
}

/**
 * @returns {{ elemento: HTMLElement, actualizar: (sesiones: object[], ajustesCalendario: object) => void }}
 */
export function crearCalendarioSemanal({ sesiones = [], ajustes, navegable = false }) {
  const estado = { sesiones, ajustes, desplazamiento: 0 };
  const lista = el('ul', { class: 'cal-semana' });
  const rango = el('p', { class: 'cal-rango', 'aria-live': 'polite' });
  const resumen = el('p', { class: 'cal-resumen' });
  const anterior = navegable ? botonIcono('cal-flecha', 'Semana anterior', ICONO_ATRAS, () => cambiar(-1)) : null;
  const siguiente = navegable ? botonIcono('cal-flecha', 'Semana siguiente', ICONO_ADELANTE, () => cambiar(1)) : null;
  const elemento = el(
    'div',
    { class: 'cal-calendario' },
    el('div', { class: 'cal-navegacion' }, ...[anterior, el('div', { class: 'cal-titulo-semana' }, rango, resumen), siguiente].filter(Boolean)),
    lista,
  );

  function dibujar() {
    const semana = semanaDeEstudio({ sesiones: estado.sesiones, ajustes: estado.ajustes, desplazamiento: estado.desplazamiento });
    rango.textContent = estado.desplazamiento === 0 ? 'Esta semana' : `${fechaCorta(semana.desde)} al ${fechaCorta(semana.hasta)}`;
    resumen.textContent = `${semana.totalSesiones} ${semana.totalSesiones === 1 ? 'sesión' : 'sesiones'} · ${formatearDuracion(semana.totalSegundos)}`;
    lista.replaceChildren(...semana.dias.map((d) => tarjetaDia(d, (dia, datos) => elemento.append(ventanaInfo(dia, datos)))));
    if (siguiente) siguiente.disabled = estado.desplazamiento >= 0; // no hay nada que ver en el futuro
  }
  function cambiar(delta) {
    estado.desplazamiento = Math.min(0, estado.desplazamiento + delta);
    dibujar();
  }
  dibujar();

  return {
    elemento,
    actualizar(nuevasSesiones, ajustesCalendario) {
      estado.sesiones = nuevasSesiones;
      estado.ajustes = ajustesCalendario;
      dibujar();
    },
  };
}
