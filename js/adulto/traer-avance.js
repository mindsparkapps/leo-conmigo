// «Traer las estadísticas actuales» en las pantallas de la ficha de un alumno (Progreso, «Qué le cuesta», Álbum).
// El avance del alumno lo sube SU celular a su carpeta de Drive; este panel lo trae ya a este celular (sincroniza el curso)
// y dice cuándo subió su celular por última vez y cuándo llegó aquí. Al entrar se trae solo una vez, si se puede sin
// abrir la ventana de Google. La sincronización está en js/nube.js; aquí solo se muestra y se llama.

import { el } from '../ui/dom.js';
import { obtenerStore } from '../contexto.js';
import { estadoDeAula, traerAvanceDelCurso } from '../nube.js';
import { haceCuanto } from './alumnos.js';

const AUTOMATICO_CADA_MS = 60_000;
const ultimoAutomatico = new Map(); // fichaId -> ms del último intento automático (no repetir en cada repintado)
const mensajes = new Map(); // fichaId -> { texto, error }
const trayendo = new Set(); // fichaId

/** Cuándo subió su avance por última vez algún celular del alumno (ISO), según el último estado del curso; o null. */
function ultimaSubidaDe(cursoId, email) {
  const alumno = estadoDeAula(cursoId)?.alumnos?.find((a) => a.email === String(email ?? '').toLowerCase());
  const fechas = (alumno?.dispositivos ?? []).map((d) => d.ultimaSync).filter(Boolean).sort();
  return fechas.at(-1) ?? null;
}

/**
 * El panel para una ficha. `alTraer()` vuelve a dibujar la pantalla con los datos nuevos.
 * @param sujeto  lo que devuelve `sujetoDeEstadisticas` (con `ficha`)
 */
export async function panelTraerAvance({ sujeto, alTraer }) {
  const ficha = sujeto.ficha;
  const cursoId = sujeto.contenidoId;
  const store = await obtenerStore();
  const llego = (await store.leerMeta(`aula:${cursoId}:syncUltimo`)) ?? null;
  const subio = ultimaSubidaDe(cursoId, ficha.email);
  const ahora = Date.now();

  const traer = async (automatico) => {
    if (trayendo.has(ficha.id)) return;
    trayendo.add(ficha.id);
    if (!automatico) mensajes.delete(ficha.id);
    boton.disabled = true;
    estado.textContent = 'Trayendo lo último que subió su celular…';
    estado.className = 'ayuda';
    let r;
    try {
      r = await traerAvanceDelCurso(cursoId, { automatico });
    } finally {
      trayendo.delete(ficha.id);
    }
    if (r.ok) mensajes.set(ficha.id, { texto: 'Listo: estas son sus estadísticas más recientes.', error: false });
    else if (!r.omitido && (!automatico || r.mensaje)) mensajes.set(ficha.id, { texto: r.mensaje, error: true });
    if (r.omitido) { boton.disabled = false; estado.textContent = ''; return; }
    alTraer();
  };

  const boton = el('button', { type: 'button', class: 'boton chico', onclick: () => traer(false) }, 'Traer las estadísticas actuales');
  const msj = mensajes.get(ficha.id);
  const estado = el('p', { class: msj?.error ? 'error-texto' : 'ayuda', role: msj?.error ? 'alert' : 'status' }, trayendo.has(ficha.id) ? 'Trayendo lo último que subió su celular…' : (msj?.texto ?? ''));
  if (trayendo.has(ficha.id)) boton.disabled = true;

  const panel = el('div', { class: 'panel', 'data-traer-avance': ficha.id },
    el('p', { class: 'ayuda' },
      subio ? `Su celular subió su avance por última vez ${haceCuanto(ahora - Date.parse(subio))}. ` : '',
      llego ? `Llegó a este celular ${haceCuanto(ahora - Date.parse(llego))}.` : 'Todavía no llegó nada de su celular a este.'),
    el('div', { class: 'acciones' }, boton),
    estado,
    el('p', { class: 'ayuda' }, 'Su celular sube lo jugado al terminar cada sesión, si tiene internet. Si jugó hace poco y aquí no aparece, abre la app en su celular con internet y vuelve a tocar el botón.'));

  // Al entrar: una vez por minuto como mucho, y solo si no hace falta la ventana de Google
  if (!trayendo.has(ficha.id) && ahora - (ultimoAutomatico.get(ficha.id) ?? 0) > AUTOMATICO_CADA_MS) {
    ultimoAutomatico.set(ficha.id, ahora);
    setTimeout(() => { if (panel.isConnected) traer(true); }, 0);
  }
  return panel;
}
