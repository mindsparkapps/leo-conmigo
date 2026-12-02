// Voces de las palabras más usadas del español, por etapas (docs/plan-voces-por-etapas.md). Lógica pura, sin DOM.
//
// Las ~3870 voces de las 5000 palabras más usadas NO viajan en la primera carga: se instalan por tramos, a medida que
// el niño domina las palabras del tramo anterior, o cuando el adulto lo pide en Ajustes. Aquí viven las reglas:
// qué tramos se muestran, cuándo se abre cada etapa y cómo se cuentan las palabras dominadas.

/** Caché del service worker (sw.js, CACHE_VOCES) donde quedan las voces instaladas. No se borra al actualizar la app. */
export const NOMBRE_CACHE_VOCES = 'leo-voces-etapas';

/** Tramos de la barra de dominio: «las N palabras más usadas». */
export const TRAMOS = Object.freeze([100, 200, 300, 500, 1000, 2000, 3000, 4000, 5000]);

/**
 * Etapas de instalación. `hasta` = la voz de las palabras hasta ese puesto de uso (data/voces/etapas-vocabulario.json);
 * `requiere` = el tramo cuyas palabras hay que dominar para que la etapa se instale sola.
 */
export const ETAPAS_DE_VOCES = Object.freeze([
  { id: 1, hasta: 500, requiere: 100 },
  { id: 2, hasta: 1000, requiere: 500 },
  { id: 3, hasta: 2000, requiere: 1000 },
  { id: 4, hasta: 3000, requiere: 2000 },
  { id: 5, hasta: 5000, requiere: 3000 },
]);

/**
 * Un tramo está «cumplido» cuando domina al menos `minimoDominadas(tramo)` palabras de él (una décima parte del tramo y
 * nunca menos de 10) y al menos esta fracción de las que tiene en su vocabulario dentro del tramo. Así los tramos grandes
 * no se dan por cumplidos solo porque su vocabulario tenga pocas palabras de ellos.
 */
export const MINIMO_FRACCION = 0.6;
export const minimoDominadas = (tramo) => Math.max(10, Math.round(tramo / 10));

/** Palabras con todas sus actividades dominadas (la tabla de progreso las llama «completa» y «aprendida»). */
export const ESTADOS_DOMINADA = Object.freeze(['completa', 'aprendida']);

/** Misma clave que los nombres de los mp3: sin tildes ni mayúsculas (la «ñ» queda «n»). */
export const claveDePalabra = (texto) => String(texto ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();

/** Puesto de uso de una palabra (1 = la más usada), o null si no está entre las 5000 de `frecuencias` ({ palabra: puesto }). */
export function puestoDe(texto, frecuencias) {
  const puesto = frecuencias?.[claveDePalabra(texto)];
  return Number.isFinite(puesto) ? puesto : null;
}

/**
 * Cuánto domina el niño de cada tramo.
 * @param filas `tablaDePalabras(...)`: [{ palabra: { texto }, estado }]
 * @param frecuencias `{ palabra sin tildes: puesto }`
 * @param conVoz lista de nombres de mp3 (data/voces/indice.json), para contar cuántas palabras del tramo tienen voz
 * @returns [{ tramo, enVocabulario, dominadas, conVoz, fraccion, fraccionVocabulario, cumplido }]
 *   fraccion = dominadas / palabras del tramo que la app tiene (lo que muestra la barra: cuánto domina «de las N»);
 *   fraccionVocabulario = dominadas / las que tiene en su vocabulario dentro del tramo (la usa la regla de «cumplido»)
 */
export function dominioPorTramo({ filas = [], frecuencias = {}, conVoz = [], tramos = TRAMOS } = {}) {
  const puestos = filas
    .map((f) => ({ puesto: puestoDe(f.palabra?.texto, frecuencias), dominada: ESTADOS_DOMINADA.includes(f.estado) }))
    .filter((p) => p.puesto !== null);
  const conVozSet = new Set(conVoz);
  const puestosConVoz = Object.entries(frecuencias).filter(([palabra]) => conVozSet.has(palabra)).map(([, puesto]) => puesto);
  return tramos.map((tramo) => {
    const dentro = puestos.filter((p) => p.puesto <= tramo);
    const dominadas = dentro.filter((p) => p.dominada).length;
    const fraccionVocabulario = dentro.length ? dominadas / dentro.length : 0;
    const conVozEnTramo = puestosConVoz.filter((p) => p <= tramo).length;
    return {
      tramo,
      enVocabulario: dentro.length,
      dominadas,
      conVoz: conVozEnTramo,
      fraccion: dominadas / Math.max(conVozEnTramo, dentro.length, 1),
      fraccionVocabulario,
      cumplido: dominadas >= minimoDominadas(tramo) && fraccionVocabulario >= MINIMO_FRACCION,
    };
  });
}

/** El tramo en el que está: el primero que aún no cumple. null si cumple todos. */
export function tramoActual(dominio) {
  return dominio.find((d) => !d.cumplido)?.tramo ?? null;
}

/**
 * Etapas que se instalan solas: una etapa se abre si su tramo requerido está cumplido y la etapa anterior ya está abierta
 * (se instalan en orden: primero las 500, luego las 1000, etc.).
 * @returns {number[]} ids de las etapas abiertas
 */
export function etapasAbiertas(dominio, etapas = ETAPAS_DE_VOCES) {
  const porTramo = new Map(dominio.map((d) => [d.tramo, d]));
  const abiertas = [];
  for (const etapa of etapas) {
    if (!porTramo.get(etapa.requiere)?.cumplido) break;
    abiertas.push(etapa.id);
  }
  return abiertas;
}

/** Los nombres de archivo (data/voces/<nombre>.mp3) de una etapa. `etapas` = el JSON `{ "500": [...], "1000": [...] }`. */
export function archivosDeEtapa(etapas, etapa) {
  return (etapas?.[String(etapa.hasta)] ?? []).map((nombre) => `data/voces/${nombre}.mp3`);
}

/** Tamaño estimado en MB de instalar `cantidad` voces (cada una pesa unos 12 KB). */
export const megasEstimados = (cantidad) => Math.round((cantidad * 12) / 1024 * 10) / 10;
