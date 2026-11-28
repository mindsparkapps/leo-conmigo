// «Mi calendario» (#/nino/calendario): SOLO la semana actual, de lunes a domingo. Cada día muestra su carita, cuántas sesiones
// completó y una barra de avance; el ⓘ da el detalle. La meta y las caritas las configura el adulto en Ajustes, y el calendario
// con todas las semanas está en el modo adulto (#/adulto/calendario). No evalúa ni castiga: hoy y los días que vienen no llevan
// carita hasta que haya algo que mostrar.

import { el } from '../ui/dom.js';
import { deshabilitarAdulto } from '../acceso.js';
import { NOMBRE_APP } from '../config.js';
import { obtenerStore, perfilActivo } from '../contexto.js';
import { normalizarAjustes } from '../core/modelos.js';
import { crearCalendarioSemanal } from '../ui/calendario.js';

export const titulo = NOMBRE_APP;

const ICONO_CASA = `
<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 8L6 32h8v22h14V40h8v14h14V32h8z" fill="currentColor"/></svg>`;

export function montar(contenedor, { ir }) {
  deshabilitarAdulto();
  let vivo = true;
  const casa = el('button', { type: 'button', class: 'boton-casa boton-casa-chico', 'aria-label': 'Volver al inicio', onclick: () => ir('/nino') });
  casa.innerHTML = ICONO_CASA;
  const zona = el('div', { class: 'cal-zona' });
  contenedor.append(el('section', { class: 'vista-nino calendario-nino' }, el('h1', { class: 'cal-titulo' }, 'Mi calendario'), zona, casa));

  (async () => {
    const store = await obtenerStore();
    const perfil = await perfilActivo();
    if (!vivo) return;
    if (!perfil) { ir('/nino'); return; }
    const sesiones = await store.listar('sesiones', { perfilId: perfil.id });
    if (!vivo) return;
    zona.replaceChildren(crearCalendarioSemanal({ sesiones, ajustes: normalizarAjustes(perfil.ajustes).calendario, navegable: false }).elemento);
  })().catch((error) => {
    console.error(error);
    zona.replaceChildren(el('p', { class: 'mensaje-nino' }, 'Algo no funcionó. Toca la casa para volver.'));
  });

  return () => { vivo = false; };
}
