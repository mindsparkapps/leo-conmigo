// Panel «Las palabras más usadas» de Ajustes: en qué tramo está el niño (cuánto domina de las 100, 200… 5000 palabras
// más usadas) y botones para instalar las voces por tramos (hasta las 500, 1000, 2000, 3000 y 5000).
// Las reglas viven en core/voces-etapas.js y la descarga en voces-etapas.js; aquí solo se pinta.

import { el } from '../ui/dom.js';
import { describirError } from '../ui/adulto.js';
import { ETAPAS_DE_VOCES, MINIMO_FRACCION, etapasAbiertas, megasEstimados, minimoDominadas, tramoActual } from '../core/voces-etapas.js';
import { EVENTO_INSTALADAS, dominioDelPerfil, estadoDeInstalacion, instalarHasta } from '../voces-etapas.js';

const porcentaje = (fraccion) => `${Math.round(fraccion * 100)} %`;

function barraDeTramos(dominio, actual) {
  return el(
    'ol',
    { class: 'tramos-voces', 'aria-label': 'Dominio de las palabras más usadas' },
    dominio.map((d) =>
      el(
        'li',
        { class: `tramo-voces${d.tramo === actual ? ' actual' : ''}${d.cumplido ? ' cumplido' : ''}` },
        el('strong', {}, `${d.tramo}`),
        el(
          'span',
          { class: 'barra-indice', role: 'img', 'aria-label': `Las ${d.tramo} más usadas: domina ${d.dominadas} de ${Math.max(d.conVoz, d.enVocabulario)}` },
          el('span', { class: 'barra-indice-relleno', style: `width: ${Math.max(Math.round(d.fraccion * 100), d.dominadas ? 3 : 0)}%` }),
        ),
        el('span', { class: 'ayuda' }, `domina ${d.dominadas} de ${Math.max(d.conVoz, d.enVocabulario)}`),
        el('span', { class: 'ayuda' }, `${d.enVocabulario} en su vocabulario`),
      ),
    ),
  );
}

/** Crea el panel y lo llena en cuanto carga los datos. `palabras` y `progresos` son los del perfil (ya cargados por Ajustes). */
export function crearPanelVoces({ store, perfil, palabras, progresos }) {
  const cuerpo = el('div', {}, el('p', { class: 'ayuda' }, 'Cargando…'));
  const panel = el('div', { class: 'panel' }, el('h2', {}, 'Las palabras más usadas'), cuerpo);
  let tareas = new AbortController();

  async function pintar() {
    const [dominio, estado] = await Promise.all([dominioDelPerfil(store, perfil, { palabras, progresos }), estadoDeInstalacion()]);
    const actual = tramoActual(dominio);
    const abiertas = etapasAbiertas(dominio);
    const resumen = actual
      ? `${perfil.nombre} está en el tramo de las ${actual} más usadas.`
      : `${perfil.nombre} domina las 5000 palabras más usadas.`;

    const filas = ETAPAS_DE_VOCES.map((etapa) => {
      const e = estado.find((x) => x.etapa.id === etapa.id);
      const completa = e.total > 0 && e.instaladas >= e.total;
      const ganada = abiertas.includes(etapa.id);
      const progreso = el('progress', { max: String(e.total || 1), value: String(e.instaladas), hidden: !(e.instaladas > 0 && !completa) });
      const texto = el('span', { class: 'ayuda' });
      const poner = (hechas) => { progreso.value = hechas; progreso.hidden = false; texto.textContent = `Instalando… ${hechas} de ${e.total}`; };
      texto.textContent = completa
        ? 'Instalada.'
        : `${e.instaladas} de ${e.total} instaladas (unos ${megasEstimados(e.total - e.instaladas)} MB por bajar). ${ganada ? 'Se instala sola: ya la ganó.' : `Se instala sola al dominar las ${etapa.requiere} más usadas.`}`;
      const boton = el(
        'button',
        {
          type: 'button',
          class: 'boton secundario',
          disabled: completa,
          onclick: async () => {
            for (const b of panel.querySelectorAll('button[data-instalar]')) b.disabled = true;
            tareas = new AbortController();
            try {
              const r = await instalarHasta(etapa.id, {
                senal: tareas.signal,
                alProgreso: (et, hechas, total) => { if (et.id === etapa.id) poner(hechas); else texto.textContent = `Instalando la etapa anterior… ${hechas} de ${total}`; },
              });
              if (r.fallidas) texto.textContent = `Se bajaron ${r.descargadas}; ${r.fallidas} no se pudieron bajar (revisa la conexión y toca de nuevo para seguir).`;
            } catch (error) {
              texto.textContent = describirError(error);
            }
            await pintar();
          },
          'data-instalar': String(etapa.id),
        },
        completa ? 'Instalada' : `Instalar hasta las ${etapa.hasta}`,
      );
      return el('li', { class: 'etapa-voces' }, el('div', { class: 'etapa-voces-fila' }, el('strong', {}, `Hasta las ${etapa.hasta} más usadas`), boton), progreso, texto);
    });

    cuerpo.replaceChildren(
      el('p', {}, resumen),
      barraDeTramos(dominio, actual),
      el(
        'p',
        { class: 'ayuda' },
        `Cada barra dice cuántas de las palabras más usadas de ese tramo domina (con todas sus actividades dominadas). Un tramo se da por cumplido al dominar una décima parte de él (al menos ${minimoDominadas(100)}: por ejemplo ${minimoDominadas(100)} en las 100, ${minimoDominadas(500)} en las 500 y ${minimoDominadas(1000)} en las 1000) y el ${Math.round(MINIMO_FRACCION * 100)} % de las que tiene en su vocabulario. Las voces de la etapa siguiente se instalan solas al cumplirlo; aquí puedes adelantarlas. Las que no se instalan se oyen igual con conexión, y sin ella se usa la voz sintética.`,
      ),
      el('ul', { class: 'etapas-voces' }, filas),
    );
  }

  const alInstalarse = () => {
    if (!panel.isConnected) { globalThis.removeEventListener(EVENTO_INSTALADAS, alInstalarse); return; }
    pintar().catch(() => {});
  };
  globalThis.addEventListener(EVENTO_INSTALADAS, alInstalarse);
  pintar().catch((error) => cuerpo.replaceChildren(el('p', { class: 'ayuda' }, describirError(error))));
  return Object.assign(panel, { cancelar: () => tareas.abort() });
}
