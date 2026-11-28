// Calendario de estudio (de lunes a domingo): por día, qué estudió, cuántas sesiones, cuánto tiempo, el porcentaje
// de la meta y una carita (triste, neutra o feliz) según las sesiones completadas. Lógica pura, sin DOM.

import { claveDia, sumarDias } from './progreso.js';
import { esDeEscritura } from './escritura/comun.js';

// (no importa estadisticas.js: ese módulo llega hasta modelos.js y se haría un ciclo)
function lunesDe(fecha) {
  const atras = (fecha.getDay() + 6) % 7; // lunes = 0 ... domingo = 6
  return claveDia(new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() - atras));
}

/** Lo que configura el adulto: la meta del día (100 %) y desde cuántas sesiones la carita es neutra o feliz. */
export const AJUSTES_CALENDARIO_POR_DEFECTO = Object.freeze({
  metaSesiones: 3, // sesiones completas que dan el 100 % del día (1 a 10)
  caraNeutra: 1, // desde esta cantidad de sesiones la carita es neutra (1 a 9); con menos, triste
  caraFeliz: 3, // desde esta cantidad la carita es feliz (más que `caraNeutra`, hasta 10)
});

export const NOMBRES_DIAS = Object.freeze(['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']);

const limitar = (n, min, max) => Math.min(max, Math.max(min, n));
const entero = (valor, porDefecto) => (Number.isFinite(Number(valor)) ? Math.round(Number(valor)) : porDefecto);

/** Completa y acota los ajustes del calendario (nunca devuelve valores fuera de rango). */
export function normalizarAjustesCalendario(entrada) {
  const e = { ...AJUSTES_CALENDARIO_POR_DEFECTO, ...(entrada && typeof entrada === 'object' ? entrada : {}) };
  const caraNeutra = limitar(entero(e.caraNeutra, 1), 1, 9);
  return {
    metaSesiones: limitar(entero(e.metaSesiones, 3), 1, 10),
    caraNeutra,
    caraFeliz: limitar(entero(e.caraFeliz, 3), caraNeutra + 1, 10),
  };
}

/** Carita según las sesiones completas del día: 'triste' | 'neutra' | 'feliz'. */
export function caraDe(sesiones, ajustes = AJUSTES_CALENDARIO_POR_DEFECTO) {
  const a = normalizarAjustesCalendario(ajustes);
  if (sesiones >= a.caraFeliz) return 'feliz';
  if (sesiones >= a.caraNeutra) return 'neutra';
  return 'triste';
}

/** Porcentaje de la meta del día (0 a 100, entero; nunca pasa de 100). */
export function porcentajeDelDia(sesiones, ajustes = AJUSTES_CALENDARIO_POR_DEFECTO) {
  const { metaSesiones } = normalizarAjustesCalendario(ajustes);
  return Math.min(100, Math.round((sesiones / metaSesiones) * 100));
}

/** Una sesión cuenta si terminó (no fue interrumpida) y no está borrada. */
export function sesionCompleta(sesion) {
  return Boolean(sesion) && !sesion.deleted && !sesion.interrumpida && Boolean(sesion.inicio);
}

function segundosDe(sesion) {
  const ms = Date.parse(sesion.fin) - Date.parse(sesion.inicio);
  return Number.isFinite(ms) ? Math.max(0, Math.round(ms / 1000)) : 0;
}

/**
 * Lo que pasó en un día: sesiones completas, segundos, qué estudió (actividades y palabras distintas) y, aparte, las
 * sesiones interrumpidas (se muestran pero no cuentan para la meta).
 * @returns {{ clave, sesiones, interrumpidas, segundos, lectura, escritura, actividades, palabras }}
 */
export function resumenDelDia(sesiones, clave) {
  const delDia = sesiones.filter((s) => !s.deleted && s.inicio && claveDia(s.inicio) === clave);
  const completas = delDia.filter(sesionCompleta);
  const actividades = new Set();
  const palabras = new Set();
  for (const sesion of completas) {
    for (const e of sesion.ensayos ?? []) {
      if (e.actividad) actividades.add(e.actividad);
      if (e.elementoId) palabras.add(e.elementoId);
    }
  }
  return {
    clave,
    sesiones: completas.length,
    interrumpidas: delDia.length - completas.length,
    segundos: completas.reduce((suma, s) => suma + segundosDe(s), 0),
    lectura: completas.filter((s) => !esDeEscritura(s)).length,
    escritura: completas.filter((s) => esDeEscritura(s)).length,
    actividades: [...actividades].sort(),
    palabras: palabras.size,
  };
}

/**
 * La semana (de lunes a domingo) con su resumen por día.
 * `desplazamiento`: 0 = la semana de `hoy`, -1 = la anterior, 1 = la siguiente.
 * Cada día lleva `estado`: 'pasado' | 'hoy' | 'futuro'; la carita y el porcentaje salen de los ajustes.
 * Hoy sin sesiones aún y los días futuros no llevan carita (`cara: null`): no se juzga un día que no terminó.
 */
export function semanaDeEstudio({ sesiones, ajustes, hoy = new Date(), desplazamiento = 0 }) {
  const a = normalizarAjustesCalendario(ajustes);
  const claveHoy = claveDia(hoy);
  const lunes = sumarDias(lunesDe(hoy), 7 * desplazamiento);
  const dias = NOMBRES_DIAS.map((nombre, i) => {
    const clave = sumarDias(lunes, i);
    const resumen = resumenDelDia(sesiones, clave);
    const estado = clave < claveHoy ? 'pasado' : clave === claveHoy ? 'hoy' : 'futuro';
    const juzgable = estado === 'pasado' || (estado === 'hoy' && resumen.sesiones > 0);
    return {
      ...resumen,
      nombre,
      estado,
      porcentaje: porcentajeDelDia(resumen.sesiones, a),
      cara: juzgable ? caraDe(resumen.sesiones, a) : null,
    };
  });
  return {
    desde: dias[0].clave,
    hasta: dias[6].clave,
    dias,
    totalSesiones: dias.reduce((s, d) => s + d.sesiones, 0),
    totalSegundos: dias.reduce((s, d) => s + d.segundos, 0),
    diasConMeta: dias.filter((d) => d.sesiones >= a.metaSesiones).length,
  };
}
