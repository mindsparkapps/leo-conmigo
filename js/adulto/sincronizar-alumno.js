// «Sincronizar con el curso» en el menú adulto del celular del alumno: trae lo nuevo del curso (premios, palabras,
// álbumes, vales pagados) y sube su avance. Va en el panel y en la Tienda.

import { el } from '../ui/dom.js';
import { subirAhoraAlumno, ultimaSubidaAlumno } from '../nube-alumno.js';
import { haceCuanto } from './alumnos.js';

/** @param alTerminar se llama tras una sincronización correcta (p. ej. para repintar la pantalla con lo que llegó) */
export function panelSincronizarAlumno({ alTerminar = null } = {}) {
  const ultima = ultimaSubidaAlumno();
  const texto = () => (ultimaSubidaAlumno() ? `Se sincronizó por última vez ${haceCuanto(Date.now() - Date.parse(ultimaSubidaAlumno()))}.` : 'Todavía no se ha sincronizado.');
  const estado = el('p', { class: 'ayuda', role: 'status' }, texto());
  const mensaje = el('p', { class: 'ayuda', role: 'status' });
  const boton = el('button', {
    type: 'button',
    class: 'boton',
    onclick: async () => {
      boton.disabled = true;
      mensaje.className = 'ayuda';
      mensaje.textContent = 'Sincronizando con el curso…';
      const r = await subirAhoraAlumno();
      mensaje.className = r.ok ? 'ayuda' : 'error-texto';
      mensaje.textContent = r.mensaje;
      estado.textContent = texto();
      boton.disabled = false;
      if (r.ok) alTerminar?.();
    },
  }, 'Sincronizar ahora');
  const viejo = !ultima || Date.now() - Date.parse(ultima) > 24 * 3_600_000;
  return el('div', { class: 'panel' },
    el('h2', {}, 'Sincronizar con el curso'),
    estado,
    el('p', { class: 'ayuda' }, viejo
      ? 'Hace más de un día que no se sincroniza: no tiene los premios ni las palabras nuevas del curso, y su adulto no ve lo último que jugó. Toca el botón y, si aparece la ventana de Google, elige la cuenta del alumno.'
      : 'Trae los premios, palabras y álbumes nuevos del curso y sube lo que jugó. Se hace solo al abrir la app y al terminar cada sesión, si hay internet; con el botón se hace ahora.'),
    el('div', { class: 'acciones' }, boton),
    mensaje);
}
