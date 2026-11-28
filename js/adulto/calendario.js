// Calendario de estudio del niño activo (o de un alumno, con `…/ficha/<id>`) para el adulto: todas las semanas, con las flechas.
// El niño solo ve la semana actual (#/nino/calendario). La meta y las caritas se configuran en Ajustes.

import { el } from '../ui/dom.js';
import { cabecera, cargando, mostrarError } from '../ui/adulto.js';
import { crearCalendarioSemanal } from '../ui/calendario.js';
import { obtenerStore, sujetoDeEstadisticas } from '../contexto.js';
import { normalizarAjustes } from '../core/modelos.js';

export const titulo = 'Calendario · Leo Conmigo';

export function montar(contenedor, { ruta = '' } = {}) {
  const raiz = el('section', { class: 'vista-adulto' }, cabecera('Calendario de estudio'), cargando());
  contenedor.append(raiz);
  let vivo = true;
  pintar(raiz, () => vivo, ruta).catch((error) => mostrarError(raiz, error));
  return () => { vivo = false; };
}

async function pintar(raiz, estaVivo, ruta) {
  const store = await obtenerStore();
  const sujeto = await sujetoDeEstadisticas(ruta);
  if (sujeto?.faltaFicha) {
    raiz.replaceChildren(cabecera('Calendario de estudio', { atras: '#/adulto/alumnos', textoAtras: '← Alumnos' }), el('div', { class: 'panel' }, el('p', {}, 'Esa ficha de alumno ya no existe.')));
    return;
  }
  if (!sujeto) {
    raiz.replaceChildren(
      cabecera('Calendario de estudio'),
      el('div', { class: 'panel' }, el('p', {}, 'Primero crea el perfil del niño.')),
      el('a', { class: 'boton', href: '#/adulto/asistente' }, 'Crear el primer perfil'),
    );
    return;
  }
  const sesiones = await store.listar('sesiones', { perfilId: sujeto.id });
  if (!estaVivo()) return;
  const ajustes = normalizarAjustes(sujeto.perfil.ajustes).calendario;
  raiz.replaceChildren(
    cabecera('Calendario de estudio'),
    el('p', { class: 'ayuda' }, `Estudio de ${sujeto.titulo}. Solo cuentan las sesiones que terminó. La meta y las caritas se cambian en Ajustes; el niño ve solo la semana actual.`),
    el('div', { class: 'panel' }, crearCalendarioSemanal({ sesiones, ajustes, navegable: true }).elemento),
  );
}
