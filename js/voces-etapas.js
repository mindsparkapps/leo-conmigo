// Instalación por tramos de las voces de las palabras más usadas (docs/plan-voces-por-etapas.md).
// Las reglas puras (tramos, etapas, cuándo se abre cada una) están en core/voces-etapas.js; aquí se baja y se guarda:
// la página descarga cada mp3 a la caché aparte `leo-voces-etapas`, que el service worker (sw.js) usa al reproducir.

import { obtenerStore, perfilActivo } from './contexto.js';
import { tablaDePalabras } from './core/estadisticas.js';
import {
  ETAPAS_DE_VOCES, NOMBRE_CACHE_VOCES, archivosDeEtapa, dominioPorTramo, etapasAbiertas,
} from './core/voces-etapas.js';

const PARALELO = 4;
const ENCABEZADO_DESCARGA = 'X-Descarga-Voces'; // el service worker deja pasar estas peticiones directo a la red
/** Evento de `window` cuando la instalación automática termina de bajar etapas ganadas. */
export const EVENTO_INSTALADAS = 'leo-voces-instaladas';

let datos = null;
async function json(ruta, porDefecto) {
  try {
    const r = await fetch(ruta);
    return r.ok ? await r.json() : porDefecto;
  } catch {
    return porDefecto;
  }
}

/** { etapas: { "500": [nombres], … }, frecuencias: { palabra: puesto }, conVoz: [nombres de mp3] } (se pide una sola vez). */
export async function cargarDatosDeVoces() {
  if (datos) return datos;
  const [etapas, frecuencias, conVoz] = await Promise.all([
    json('data/voces/etapas-vocabulario.json', { etapas: {} }),
    json('data/frecuencia-5000.json', {}),
    json('data/voces/indice.json', []),
  ]);
  datos = { etapas: etapas.etapas ?? {}, frecuencias, conVoz };
  return datos;
}

const hayCaches = () => typeof caches !== 'undefined';
const rutaAbsoluta = (ruta) => new URL(ruta, globalThis.document?.baseURI ?? globalThis.location?.href).href;

/** Cuántas voces de cada etapa ya están instaladas: [{ etapa, total, instaladas }]. */
export async function estadoDeInstalacion() {
  const { etapas } = await cargarDatosDeVoces();
  let guardadas = new Set();
  if (hayCaches()) {
    const cache = await caches.open(NOMBRE_CACHE_VOCES);
    guardadas = new Set((await cache.keys()).map((p) => p.url));
  }
  return ETAPAS_DE_VOCES.map((etapa) => {
    const archivos = archivosDeEtapa(etapas, etapa);
    return { etapa, total: archivos.length, instaladas: archivos.filter((a) => guardadas.has(rutaAbsoluta(a))).length };
  });
}

/**
 * Baja las voces que faltan de una etapa. Se puede interrumpir (`senal`) y volver a lanzar: retoma donde quedó.
 * @returns {{ descargadas: number, fallidas: number, total: number }}
 */
export async function instalarEtapa(etapa, { alProgreso = () => {}, senal = null } = {}) {
  const { etapas } = await cargarDatosDeVoces();
  const archivos = archivosDeEtapa(etapas, etapa);
  const cache = await caches.open(NOMBRE_CACHE_VOCES);
  const guardadas = new Set((await cache.keys()).map((p) => p.url));
  const faltan = archivos.filter((a) => !guardadas.has(rutaAbsoluta(a)));
  let hechas = archivos.length - faltan.length;
  let fallidas = 0;
  let descargadas = 0;
  alProgreso(hechas, archivos.length);
  let siguiente = 0;
  async function obrero() {
    while (siguiente < faltan.length && !senal?.aborted) {
      const url = rutaAbsoluta(faltan[siguiente++]);
      try {
        const r = await fetch(url, { headers: { [ENCABEZADO_DESCARGA]: '1' }, signal: senal ?? undefined });
        if (!r.ok) throw new Error(String(r.status));
        await cache.put(url, r);
        descargadas += 1;
        hechas += 1;
      } catch {
        if (senal?.aborted) return;
        fallidas += 1;
      }
      alProgreso(hechas, archivos.length);
    }
  }
  await Promise.all(Array.from({ length: PARALELO }, obrero));
  return { descargadas, fallidas, total: archivos.length };
}

/** Instala en orden todas las etapas hasta la `id` (las ya instaladas no se vuelven a bajar). */
export async function instalarHasta(id, { alProgreso = () => {}, senal = null } = {}) {
  const resumen = { descargadas: 0, fallidas: 0 };
  for (const etapa of ETAPAS_DE_VOCES.filter((e) => e.id <= id)) {
    if (senal?.aborted) break;
    const r = await instalarEtapa(etapa, { alProgreso: (hechas, total) => alProgreso(etapa, hechas, total), senal });
    resumen.descargadas += r.descargadas;
    resumen.fallidas += r.fallidas;
  }
  return resumen;
}

/** El dominio por tramo de un perfil: lo que muestra la barra de Ajustes y lo que decide qué etapas se instalan solas. */
export async function dominioDelPerfil(store, perfil, { palabras = null, progresos = null } = {}) {
  const [{ frecuencias, conVoz }, ps, prs] = await Promise.all([
    cargarDatosDeVoces(),
    palabras ?? store.listar('palabras', { perfilId: perfil.id }),
    progresos ?? store.listar('progresos', { perfilId: perfil.id }),
  ]);
  const filas = tablaDePalabras({ palabras: ps, progresos: prs });
  return dominioPorTramo({ filas, frecuencias, conVoz });
}

let instalando = false;
let ultimaVez = 0;
const ESPERA_ENTRE_REVISIONES = 2 * 60 * 1000;

/**
 * Instala en segundo plano las etapas que el niño ya se ganó. No hace nada sin red, con «ahorro de datos», sin perfil
 * o si se revisó hace poco. Es seguro llamarla muchas veces (al abrir la app, al volver al inicio del niño).
 */
export async function instalarEtapasGanadas() {
  if (instalando || !hayCaches() || globalThis.navigator?.onLine === false || globalThis.navigator?.connection?.saveData) return;
  if (Date.now() - ultimaVez < ESPERA_ENTRE_REVISIONES) return;
  ultimaVez = Date.now();
  instalando = true;
  try {
    const store = await obtenerStore();
    const perfil = await perfilActivo();
    if (!perfil) return;
    const abiertas = etapasAbiertas(await dominioDelPerfil(store, perfil));
    if (abiertas.length) {
      await instalarHasta(Math.max(...abiertas));
      globalThis.dispatchEvent?.(new Event(EVENTO_INSTALADAS)); // para que Ajustes, si está abierto, refresque sus contadores
    }
  } catch (error) {
    console.warn('No se pudieron instalar las voces ganadas:', error);
  } finally {
    instalando = false;
  }
}

/** Lanza `instalarEtapasGanadas` un poco después, para no competir con lo que se está pintando. */
export function programarInstalacionDeVoces(retrasoMs = 5000) {
  setTimeout(() => { instalarEtapasGanadas(); }, retrasoMs);
}
