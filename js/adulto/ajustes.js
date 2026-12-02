// Ajustes del niño activo (PLAN.md §5). Se guardan en el perfil y se usan desde la sesión siguiente.
//   Sesión: ensayos por sesión, máximo de opciones, actividades habilitadas.
//   Pantalla: mayúsculas, tamaño de letra, alto contraste (con vista previa).
//   Sonido: voz y velocidad, vibración, intensidad de la celebración.

import { el } from '../ui/dom.js';
import { nodoIcono, SVG_ALTAVOZ } from '../ui/iconos.js';
import { cabecera, campo, cargando, mostrarError, describirError } from '../ui/adulto.js';
import { crearCarta } from '../ui/carta.js';
import { obtenerStore, perfilActivo } from '../contexto.js';
import { ACTIVIDADES } from '../actividades/indice.js';
import { AJUSTES_POR_DEFECTO, normalizarAjustes } from '../core/modelos.js';
import {
  ACTIVIDADES_POR_ETAPA, ETAPAS_HECHAS, NOMBRE_ETAPA, UMBRAL_ETAPA_2, UMBRAL_ETAPA_3, etapasDesbloqueadas, palabrasQueFaltan,
} from '../core/etapas.js';
import { hablarTexto, desbloquearAudio, configurarVolumenRSuave, prepararRutas } from '../audio.js';
import { claveDeAjusteSuave, rutaDeSilabaEnPalabra, rutaDeSilabaSuave, silabaDeClaveSuave } from '../silabas-voz.js';
import { ejemplosDeRSuave } from '../core/r-suave.js';
import { vibrar } from '../hardware.js';
import { ESTILOS_DE_TRANSICION } from '../core/transicion.js';
import { configurarTransicion, probarTransicion } from '../ui/transicion.js';
import { LIMITES_DE_PARTICULAS } from '../core/particulas.js';
import { configurarParticulas, estallarParticulas } from '../ui/particulas.js';
import { crearRevisorVoces } from './revisor-voces.js';
import { crearPanelVoces } from './voces-etapas.js';
import { fijarSaltarLeccion, saltarLeccionActivo } from '../dev.js';

export const titulo = 'Ajustes · Leo Conmigo';

export function montar(contenedor) {
  const raiz = el('section', { class: 'vista-adulto' }, cabecera('Ajustes'), cargando());
  contenedor.append(raiz);
  let vivo = true;
  pintar(raiz, () => vivo).catch((error) => mostrarError(raiz, error));
  return () => { vivo = false; };
}

function interruptor(etiqueta, marcado, ayuda = null) {
  const casilla = el('input', { type: 'checkbox', checked: marcado });
  return { casilla, elemento: el('label', { class: 'interruptor' }, casilla, el('span', {}, el('strong', {}, etiqueta), ayuda ? el('span', { class: 'ayuda' }, ayuda) : null)) };
}

async function pintar(raiz, estaVivo) {
  const store = await obtenerStore();
  let perfil = await perfilActivo();
  if (!perfil) {
    raiz.replaceChildren(
      cabecera('Ajustes'),
      el('div', { class: 'panel' }, el('p', {}, 'Primero crea el perfil del niño.')),
      el('a', { class: 'boton', href: '#/adulto/asistente' }, 'Crear el primer perfil'),
    );
    return;
  }
  const [progresos, palabrasDelPerfil] = await Promise.all([
    store.listar('progresos', { perfilId: perfil.id }),
    store.listar('palabras', { perfilId: perfil.id }),
  ]);
  if (!estaVivo()) return;
  let a = normalizarAjustes(perfil.ajustes);

  // ---------- Sesión ----------
  const ensayos = el('input', { type: 'range', min: '4', max: '15', step: '1', value: String(a.ensayosPorSesion) });
  const ensayosValor = el('output', { class: 'valor-ajuste' }, String(a.ensayosPorSesion));
  ensayos.addEventListener('input', () => { ensayosValor.textContent = ensayos.value; });

  const maxOpciones = el(
    'select',
    {},
    [[2, '2 (lo más fácil)'], [3, '3'], [4, '4 (lo más difícil)']].map(([v, t]) => el('option', { value: String(v), selected: v === a.maxOpciones }, t)),
  );

  // Las actividades de cada etapa (L6 no va aquí: se activa aparte, con su interruptor)
  const actividades = ETAPAS_HECHAS.flatMap((etapa) => ACTIVIDADES_POR_ETAPA[etapa].filter((id) => ACTIVIDADES[id]).map((id) => {
    const act = ACTIVIDADES[id];
    const casilla = el('input', { type: 'checkbox', checked: !a.actividadesHabilitadas || a.actividadesHabilitadas.includes(act.id) });
    return { id: act.id, etapa, casilla, elemento: el('label', { class: 'item-catalogo' }, casilla, el('span', {}, `${act.id} · ${act.nombre}`)) };
  }));
  const errorActividades = el('p', { class: 'error-texto', role: 'alert', hidden: true });

  const panelSesion = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'Las sesiones'),
    campo('Ensayos por sesión', el('div', { class: 'fila' }, ensayos, ensayosValor), 'De 4 a 15. Sesiones cortas funcionan mejor.'),
    campo('Máximo de opciones', maxOpciones, 'Cuántas opciones puede ver como mucho. Empieza con 2 y sube solo según cómo le va.'),
    el('p', { class: 'campo-etiqueta' }, 'Actividades que se usan'),
    ETAPAS_HECHAS.map((etapa) =>
      el(
        'div',
        { class: 'grupo-catalogo' },
        el('h3', {}, NOMBRE_ETAPA[etapa]),
        el('div', { class: 'catalogo-items' }, actividades.filter((x) => x.etapa === etapa).map((x) => x.elemento)),
      )),
    el('p', { class: 'ayuda' }, 'Si apagas L4, las palabras no llegarán a contar como «leídas».'),
    errorActividades,
  );

  // ---------- Etapas ----------
  const abiertas = etapasDesbloqueadas({ progresos, forzadas: a.etapasForzadas, bloqueadas: a.etapasBloqueadas });
  const selEtapaActual = el(
    'select',
    {},
    ETAPAS_HECHAS.map((e) => el('option', { value: String(e), selected: e === (perfil.etapaActual ?? 1) }, NOMBRE_ETAPA[e])),
  );
  const modosEtapa = ETAPAS_HECHAS.map((etapa) => {
    const valorInicial = a.etapasForzadas.includes(etapa) ? 'abrir' : a.etapasBloqueadas.includes(etapa) ? 'bloquear' : 'auto';
    const opciones = [
      ['auto', etapa >= 2 ? `Automática (se abre con ${etapa === 2 ? UMBRAL_ETAPA_2 : UMBRAL_ETAPA_3} palabras leídas)` : 'Siempre disponible'],
      ...(etapa >= 2 ? [['abrir', 'Abrir ahora']] : []),
      ['bloquear', 'Bloquear'],
    ];
    const seleccion = el('select', {}, opciones.map(([v, t]) => el('option', { value: v, selected: v === valorInicial }, t)));
    const falta = palabrasQueFaltan(etapa, progresos);
    const situacion = abiertas.includes(etapa) ? 'Abierta ahora.' : falta > 0 ? `Cerrada: faltan ${falta} palabra${falta === 1 ? '' : 's'} leída${falta === 1 ? '' : 's'}.` : 'Cerrada.';
    return { etapa, seleccion, elemento: campo(NOMBRE_ETAPA[etapa], seleccion, situacion) };
  });
  const lecturaVozAlta = interruptor(
    'Leo en voz alta (L6)',
    a.habilitarL6,
    'Con palabras que ya lee, hasta 2 por sesión. Él lee en voz alta y tú tocas ✓ («lo leyó») o ↻ («otra vez») en las esquinas de abajo. La app no evalúa su voz.',
  );
  const panelEtapas = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'Las etapas'),
    el('p', { class: 'ayuda' }, `La etapa 2 (frases) se abre sola cuando lee ${UMBRAL_ETAPA_2} palabras y la 3 (sílabas) cuando lee ${UMBRAL_ETAPA_3}. Tú eliges cuál practica hoy, y puedes abrir o bloquear etapas. Los cuentos con preguntas (etapa 4) se arman en Libros.`),
    campo('Etapa que practica', selEtapaActual, 'Si esa etapa está cerrada o no tiene nada que practicar, se usa la anterior.'),
    modosEtapa.map((m) => m.elemento),
    lecturaVozAlta.elemento,
  );

  // ---------- Lo que la app hace sola (fase 14) ----------
  const avanceRapido = interruptor(
    'Avance rápido',
    a.avanceRapido,
    'Si acierta a la primera los 3 primeros ensayos de una palabra en una actividad (con 2 opciones o más), esa actividad cuenta como dominada «a prueba» y se repasa al día siguiente. Si falla ese repaso, vuelve a practicarla.',
  );
  const nuevasPorSesion = el(
    'select',
    {},
    [[1, '1 palabra nueva por sesión'], [2, '2 palabras nuevas por sesión']].map(([v, t]) => el('option', { value: String(v), selected: v === a.palabrasNuevasPorSesion }, t)),
  );
  const modoAuto = (clave) => {
    const seleccion = el('select', {}, [['auto', 'Automático'], ['manual', 'Lo elijo yo']].map(([v, t]) => el('option', { value: v, selected: v === (a.automaticos[clave] ? 'auto' : 'manual') }, t)));
    return seleccion;
  };
  const autoEnsayos = modoAuto('ensayosPorSesion');
  const autoOpciones = modoAuto('maxOpciones');
  const autoNuevas = modoAuto('palabrasNuevas');
  const autoEtapa = modoAuto('etapa');
  const panelAuto = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'Lo que la app hace sola'),
    el('p', { class: 'ayuda' }, 'Al terminar cada sesión la app mira las últimas 3 y puede ajustar estas cosas, como máximo una vez por día. Siempre te avisa en el panel y puedes deshacerlo. Si cambias a mano uno de estos ajustes, pasa a «Lo elijo yo». El niño no ve nada de esto.'),
    avanceRapido.elemento,
    campo('Palabras nuevas por sesión', nuevasPorSesion, 'Como máximo 2: más de 2 cansa y confunde.'),
    campo('Ensayos por sesión', autoEnsayos, 'Sube de 2 en 2 (hasta 12) si termina sin cansarse; baja si se cansa o la sesión se alarga.'),
    campo('Máximo de opciones', autoOpciones, 'Sube una si acierta casi todo con el máximo actual. Nunca baja sola.'),
    campo('Palabras nuevas (1 o 2)', autoNuevas, 'Baja a 1 si las palabras en práctica le cuestan mucho; vuelve a 2 si le salen bien.'),
    campo('Etapa', autoEtapa, 'Sube a la siguiente cuando domina o aprendió 8 de cada 10 palabras. Nunca baja sola: solo te lo sugiere.'),
  );

  // ---------- Calendario de estudio ----------
  const cal = a.calendario;
  const numero = (valor, min, max) => el('input', { type: 'number', min: String(min), max: String(max), step: '1', value: String(valor), inputmode: 'numeric' });
  const calMeta = numero(cal.metaSesiones, 1, 10);
  const calNeutra = numero(cal.caraNeutra, 1, 9);
  const calFeliz = numero(cal.caraFeliz, 2, 10);
  const panelCalendario = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'El calendario de estudio'),
    el('p', { class: 'ayuda' }, 'El niño ve su semana (de lunes a domingo) con las sesiones y el tiempo de cada día. Solo cuentan las sesiones que terminó.'),
    campo('Sesiones por día para llegar al 100 %', calMeta, 'La barra de cada día se llena con esta meta (de 1 a 10).'),
    campo('Carita neutra 😐 desde', calNeutra, 'Con menos sesiones que estas, la carita es triste 😢.'),
    campo('Carita feliz 😊 desde', calFeliz, 'Tiene que ser más que la neutra.'),
  );

  // ---------- Transición ----------
  const estiloTransicion = el('select', {}, ESTILOS_DE_TRANSICION.map(([v, t]) => el('option', { value: v, selected: v === a.transicion.estilo }, t)));
  const colorTransicion = el('input', { type: 'color', value: a.transicion.color, 'aria-label': 'Color de las burbujas' });
  const actualizarColor = () => { colorTransicion.disabled = estiloTransicion.value !== 'burbujas'; };
  estiloTransicion.addEventListener('change', actualizarColor);
  actualizarColor();
  const probarTransicionBoton = el('button', { type: 'button', class: 'boton secundario chico' }, 'Probar la transición');
  probarTransicionBoton.addEventListener('click', () => {
    // se prueba con lo que está elegido ahora, aunque todavía no se haya guardado
    configurarTransicion({ estilo: estiloTransicion.value, color: colorTransicion.value });
    probarTransicion().catch(console.error);
  });
  const panelTransicion = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'La transición entre pantallas'),
    el('p', { class: 'ayuda' }, 'Las burbujas que tapan la pantalla al cambiar de pantalla y entre una palabra y la siguiente del juego.'),
    campo('Estilo', estiloTransicion, '«Burbujas de colores» le da a cada burbuja un color distinto. «Un color» usa el que elijas aquí abajo.'),
    campo('Color de las burbujas (solo con «Un color»)', colorTransicion),
    el('div', { class: 'acciones' }, probarTransicionBoton),
  );

  // ---------- Partículas al tocar ----------
  const deslizador = (valor) => el('input', { type: 'range', min: String(LIMITES_DE_PARTICULAS.min), max: String(LIMITES_DE_PARTICULAS.max), step: String(LIMITES_DE_PARTICULAS.paso), value: String(valor) });
  const veces = (n) => `${Math.round(Number(n) * 100)} %`;
  const partTamano = deslizador(a.particulas.tamano);
  const partTamanoValor = el('output', { class: 'valor-ajuste' }, veces(a.particulas.tamano));
  partTamano.addEventListener('input', () => { partTamanoValor.textContent = veces(partTamano.value); });
  const partDispersion = deslizador(a.particulas.dispersion);
  const partDispersionValor = el('output', { class: 'valor-ajuste' }, veces(a.particulas.dispersion));
  partDispersion.addEventListener('input', () => { partDispersionValor.textContent = veces(partDispersion.value); });
  const probarParticulas = el('button', { type: 'button', class: 'boton secundario chico' }, 'Probar las partículas');
  probarParticulas.addEventListener('click', () => {
    // sale desde el botón, con lo que marcan los deslizadores aunque todavía no se haya guardado
    const r = probarParticulas.getBoundingClientRect();
    estallarParticulas(r.left + r.width / 2, r.top + r.height / 2, { tamano: Number(partTamano.value), dispersion: Number(partDispersion.value) });
  });
  const panelParticulas = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'Las partículas al tocar'),
    el('p', { class: 'ayuda' }, 'Las chispas de energía que salen cada vez que se toca la pantalla. 100 % es el tamaño normal.'),
    campo('Tamaño de las partículas', el('div', { class: 'fila' }, partTamano, partTamanoValor), 'De 40 % (chispas diminutas) a 300 % (grandes).'),
    campo('Radio de dispersión', el('div', { class: 'fila' }, partDispersion, partDispersionValor), 'Qué tan lejos se esparcen y suben: de 40 % (pegadas al dedo) a 300 %.'),
    el('div', { class: 'acciones' }, probarParticulas),
  );

  // ---------- Pantalla ----------
  const mayusculas = interruptor('Letras MAYÚSCULAS', a.mayusculas, 'Por defecto se usan minúsculas.');
  const tamano = el(
    'select',
    {},
    [['normal', 'Normal'], ['grande', 'Grande']].map(([v, t]) => el('option', { value: v, selected: v === a.tamanoLetra }, t)),
  );
  const contraste = interruptor('Alto contraste', a.altoContraste, 'Bordes negros y colores más marcados.');

  const vistaPrevia = el(
    'div',
    { class: 'vista-previa', 'aria-label': 'Vista previa de las tarjetas' },
    crearCarta({ forma: 'tarjeta', palabra: { id: 'v1', texto: 'perro', emoji: '🐶' }, interactiva: false }),
    crearCarta({ forma: 'palabra', palabra: { id: 'v2', texto: 'pan' }, interactiva: false }),
  );
  const actualizarVista = () => {
    vistaPrevia.classList.toggle('mayusculas', mayusculas.casilla.checked);
    vistaPrevia.classList.toggle('letra-grande', tamano.value === 'grande');
    vistaPrevia.classList.toggle('alto-contraste', contraste.casilla.checked);
  };
  for (const control of [mayusculas.casilla, tamano, contraste.casilla]) control.addEventListener('change', actualizarVista);
  actualizarVista();

  const panelPantalla = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'La pantalla'),
    mayusculas.elemento,
    campo('Tamaño de las letras', tamano),
    contraste.elemento,
    el('p', { class: 'campo-etiqueta' }, 'Así se verá'),
    vistaPrevia,
  );

  // ---------- Sonido ----------
  const sonido = interruptor('Consignas y felicitaciones habladas', a.sonido, 'Las palabras siempre se dicen: las necesitan algunas actividades.');
  const velocidad = el('input', { type: 'range', min: '0.6', max: '1.2', step: '0.1', value: String(a.velocidadVoz) });
  const velocidadValor = el('output', { class: 'valor-ajuste' }, `${Number(a.velocidadVoz).toFixed(1)}×`);
  velocidad.addEventListener('input', () => { velocidadValor.textContent = `${Number(velocidad.value).toFixed(1)}×`; });
  const probar = el('button', { type: 'button', class: 'boton secundario chico' }, nodoIcono(SVG_ALTAVOZ), ' Probar la velocidad');
  probar.addEventListener('click', () => {
    desbloquearAudio();
    hablarTexto('Hola, esta es la velocidad de la voz', { velocidad: Number(velocidad.value) });
  });
  // Volumen de las sílabas con «r» suave (ra, re, ri, ro, ru…): salen más bajas que las otras grabaciones
  const volumenR = el('input', { type: 'range', min: '50', max: '300', step: '5', value: String(a.volumenRSuave) });
  const volumenRValor = el('output', { class: 'valor-ajuste' }, `${a.volumenRSuave} %`);
  volumenR.addEventListener('input', () => { volumenRValor.textContent = `${volumenR.value} %`; });
  // solo los ajustes de las grabaciones que están ahora (los de una grabación anterior que se rehízo se descartan al guardar)
  const vigentes = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([clave]) => silabaDeClaveSuave(clave)));
  let silabasR = vigentes(a.volumenRSuaveSilabas); // ajuste propio de cada sílaba con «r» suave, encima del general
  const aplicarR = () => configurarVolumenRSuave(Number(volumenR.value), silabasR);
  const probarVolumenR = el('button', { type: 'button', class: 'boton secundario chico' }, nodoIcono(SVG_ALTAVOZ), ' Probar «di-ne-ro»');
  probarVolumenR.addEventListener('click', async () => {
    // suena con lo que marca el deslizador aunque no se haya guardado: «di» y «ne» (volumen normal) y luego la «ro» suave
    desbloquearAudio();
    aplicarR();
    const silabas = ['di', 'ne', 'ro'];
    await prepararRutas(silabas.map((_, i) => rutaDeSilabaEnPalabra(silabas, i)));
    for (let i = 0; i < silabas.length; i++) {
      await hablarTexto(silabas[i], { velocidad: Number(velocidad.value), ruta: rutaDeSilabaEnPalabra(silabas, i) });
      await new Promise((r) => setTimeout(r, 200));
    }
  });
  // Una palabra de ejemplo por cada sonido de «r» suave: cada sílaba salió con un volumen distinto, así se oye si el mismo porcentaje sirve para todas
  const ejemplosR = el('details', { class: 'ejemplos-r' }, el('summary', {}, 'Probar una palabra por cada sonido de «r» suave'));
  const cuerpoR = el('div', { class: 'ejemplos-r-cuerpo' }, cargando());
  ejemplosR.append(cuerpoR);
  let todosLosEjemplos = [];
  let nivelesR = {};
  let baseR = vigentes(a.baseRSuaveSilabas); // el volumen que se tomó como «100 %» del deslizador de cada sílaba
  const listosR = new Set((a.ejemplosRBien ?? []).filter((clave) => silabaDeClaveSuave(clave))); // sílabas que ya suenan bien y no se muestran
  let ejemplosCargados = false;
  let lecturaEjemplo = 0;
  async function leerEjemplo(e) {
    desbloquearAudio();
    aplicarR(); // con lo que marcan los deslizadores, aunque no se hayan guardado
    const mia = ++lecturaEjemplo;
    // todo listo antes de la primera sílaba: así la primera vez suena igual que la segunda
    await prepararRutas(e.silabas.map((_, i) => rutaDeSilabaEnPalabra(e.silabas, i)));
    if (mia !== lecturaEjemplo) return;
    for (let i = 0; i < e.silabas.length; i++) {
      await hablarTexto(e.silabas[i], { velocidad: Number(velocidad.value), ruta: rutaDeSilabaEnPalabra(e.silabas, i) });
      if (mia !== lecturaEjemplo) return;
      await new Promise((r) => setTimeout(r, 200));
      if (mia !== lecturaEjemplo) return;
    }
  }
  ejemplosR.addEventListener('toggle', async () => {
    if (!ejemplosR.open || ejemplosCargados) return;
    ejemplosCargados = true;
    const json = async (ruta, porDefecto) => { try { const r = await fetch(ruta); return r.ok ? await r.json() : porDefecto; } catch { return porDefecto; } };
    const [catalogo, banco, niveles] = await Promise.all([json('data/vocabulario-inicial.json', []), json('data/escritura/banco.json', { palabras: [] }), json('data/voces/silabas-suaves.json', {})]);
    const ejemplos = ejemplosDeRSuave([...catalogo, ...(banco.palabras ?? [])], (s) => Boolean(rutaDeSilabaSuave(s)));
    if (!ejemplos.length) { cuerpoR.replaceChildren(el('p', { class: 'ayuda' }, 'No se pudieron cargar las palabras de ejemplo.')); return; }
    todosLosEjemplos = ejemplos;
    nivelesR = niveles;
    pintarEjemplos();
  });

  function pintarEjemplos() {
    const ejemplos = todosLosEjemplos.filter((e) => !listosR.has(claveDeAjusteSuave(e.silaba)));
    const niveles = nivelesR;
    cuerpoR.replaceChildren(
      el('p', { class: 'ayuda' }, 'Toca una palabra: suena sílaba por sílaba con el volumen del deslizador (la sílaba con «r» suave va en MAYÚSCULA). Cada deslizador mueve solo esa sílaba. «Fijar como 100 %» toma el volumen actual como el nuevo 100 % del deslizador (para seguir bajando o subiendo desde ahí). «Está bien» quita la palabra de la lista.'),
      // las quitadas, con su palabra: si una se marcó sin querer, se toca y vuelve a la lista
      (() => {
        const quitadas = todosLosEjemplos.filter((e) => listosR.has(claveDeAjusteSuave(e.silaba)));
        if (!quitadas.length) return null;
        const todas = el('button', { type: 'button', class: 'boton secundario chico' }, 'Volver a mostrarlas todas');
        todas.addEventListener('click', () => { listosR.clear(); pintarEjemplos(); });
        return el('div', { class: 'ejemplos-r-quitadas' },
          el('p', { class: 'ayuda' }, `Marcadas como bien (${quitadas.length}): toca una para volver a probarla.`),
          el('div', { class: 'fila' }, ...quitadas.map((e) => {
            const b = el('button', { type: 'button', class: 'boton secundario chico', 'aria-label': `Volver a mostrar ${e.texto}` }, `${e.texto} ✕`);
            b.addEventListener('click', () => { listosR.delete(claveDeAjusteSuave(e.silaba)); pintarEjemplos(); });
            return b;
          }), todas));
      })(),
      el('div', { class: 'ejemplos-r-lista' }, ejemplos.map((e) => {
        const db = niveles[e.silaba]?.nivelDb;
        const pct = typeof db === 'number' ? Math.max(5, Math.round((10 ** (-db / 20)) * 20) * 5) : null; // al múltiplo de 5 más cercano
        const boton = el('button', { type: 'button', class: 'boton secundario chico ejemplo-r', 'aria-label': `Escuchar ${e.texto}` },
          nodoIcono(SVG_ALTAVOZ), ` ${e.silabas.map((s, i) => (i === e.indice ? s.toUpperCase() : s)).join('-')}`);
        boton.addEventListener('click', () => leerEjemplo(e));
        // deslizador solo de la sílaba con «r» suave (no de toda la palabra): vale para esa sílaba en todas las palabras
        // el deslizador es relativo a la base (100 % = el volumen que se fijó como base); el volumen real es base × deslizador
        const base = baseR[claveDeAjusteSuave(e.silaba)] ?? 100;
        const relativo = Math.min(300, Math.max(50, Math.round(((silabasR[claveDeAjusteSuave(e.silaba)] ?? 100) / base) * 20) * 5));
        const propio = el('input', { type: 'range', min: '50', max: '300', step: '5', value: String(relativo), 'aria-label': `Volumen de «${e.silaba}»` });
        const textoValor = () => `${propio.value} % (suena a ${Math.round((base * Number(propio.value)) / 100)} %)`;
        const propioValor = el('output', { class: 'valor-ajuste' }, textoValor());
        propio.addEventListener('input', () => {
          const total = Math.min(300, Math.max(5, Math.round((base * Number(propio.value)) / 100)));
          propioValor.textContent = textoValor();
          if (total === 100) delete silabasR[claveDeAjusteSuave(e.silaba)]; else silabasR[claveDeAjusteSuave(e.silaba)] = total;
          aplicarR();
        });
        const fijar = el('button', { type: 'button', class: 'boton secundario chico' }, 'Fijar como 100 %');
        fijar.addEventListener('click', () => {
          const total = silabasR[claveDeAjusteSuave(e.silaba)] ?? 100;
          if (total === 100) delete baseR[claveDeAjusteSuave(e.silaba)]; else baseR[claveDeAjusteSuave(e.silaba)] = total;
          pintarEjemplos();
        });
        const bien = el('button', { type: 'button', class: 'boton secundario chico' }, 'Está bien');
        bien.addEventListener('click', () => { listosR.add(claveDeAjusteSuave(e.silaba)); pintarEjemplos(); });
        return el('div', { class: 'ejemplo-r-celda' }, boton, el('span', { class: 'ayuda' }, `${pct ? `«${e.silaba}» · mide ≈ ${pct} %` : `«${e.silaba}»`}${claveDeAjusteSuave(e.silaba) !== e.silaba ? ' · grabación nueva' : ''}`),
          el('div', { class: 'fila' }, propio, propioValor), el('div', { class: 'fila' }, fijar, bien));
      })),
    );
  }
  const vibracion = interruptor('Vibrar al acertar', a.vibracion, 'Una vibración muy corta. Nunca vibra cuando se equivoca.');
  const celebracion = el(
    'select',
    {},
    [['normal', 'Normal: elogio, estrellas y salto'], ['suave', 'Suave: elogio y color verde'], ['ninguna', 'Ninguna']].map(([v, t]) =>
      el('option', { value: v, selected: v === a.intensidadCelebracion }, t)),
  );
  const probarVibracion = el('button', { type: 'button', class: 'boton secundario chico' }, 'Probar la vibración');
  probarVibracion.addEventListener('click', () => { vibrar(40); });

  const panelSonido = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'El sonido y la celebración'),
    sonido.elemento,
    campo('Velocidad de la voz', el('div', { class: 'fila' }, velocidad, velocidadValor, probar), 'Más lenta (0,6×) o más rápida (1,2×). También vale para tus grabaciones.'),
    campo('Volumen de la «r» suave (ra, re, ri, ro, ru…)', el('div', { class: 'fila' }, volumenR, volumenRValor, probarVolumenR), 'Ajuste fino del volumen de las sílabas con «r» suave (como la «ro» de «dinero»). Ya están igualadas con las demás sílabas: 100 % es el mismo volumen; sube o baja solo si hace falta.'),
    ejemplosR,
    vibracion.elemento,
    el('div', { class: 'acciones' }, probarVibracion),
    campo('Celebración al acertar', celebracion, 'Algunos niños se sobreestimulan: prueba con «Suave» o «Ninguna».'),
  );

  // ---------- Guardar ----------
  const estado = el('p', { class: 'ayuda', role: 'status' });
  const error = el('p', { class: 'error-texto', role: 'alert', hidden: true });

  function leer() {
    const marcadas = actividades.filter((x) => x.casilla.checked).map((x) => x.id);
    // Si cambia a mano un ajuste que estaba en «Automático» (y lo deja así), pasa a «Lo elijo yo»
    const automaticos = {
      ensayosPorSesion: autoEnsayos.value === 'auto' && !(a.automaticos.ensayosPorSesion && Number(ensayos.value) !== a.ensayosPorSesion),
      maxOpciones: autoOpciones.value === 'auto' && !(a.automaticos.maxOpciones && Number(maxOpciones.value) !== a.maxOpciones),
      palabrasNuevas: autoNuevas.value === 'auto' && !(a.automaticos.palabrasNuevas && Number(nuevasPorSesion.value) !== a.palabrasNuevasPorSesion),
      etapa: autoEtapa.value === 'auto' && !(a.automaticos.etapa && Number(selEtapaActual.value) !== (perfil.etapaActual ?? 1)),
    };
    return normalizarAjustes({
      ...perfil.ajustes,
      automaticos,
      avanceRapido: avanceRapido.casilla.checked,
      palabrasNuevasPorSesion: Number(nuevasPorSesion.value),
      ensayosPorSesion: Number(ensayos.value),
      maxOpciones: Number(maxOpciones.value),
      actividadesHabilitadas: marcadas.length === actividades.length ? null : marcadas,
      etapasForzadas: modosEtapa.filter((m) => m.seleccion.value === 'abrir').map((m) => m.etapa),
      etapasBloqueadas: modosEtapa.filter((m) => m.seleccion.value === 'bloquear').map((m) => m.etapa),
      habilitarL6: lecturaVozAlta.casilla.checked,
      mayusculas: mayusculas.casilla.checked,
      tamanoLetra: tamano.value,
      altoContraste: contraste.casilla.checked,
      sonido: sonido.casilla.checked,
      velocidadVoz: Number(velocidad.value),
      vibracion: vibracion.casilla.checked,
      intensidadCelebracion: celebracion.value,
      calendario: { metaSesiones: Number(calMeta.value), caraNeutra: Number(calNeutra.value), caraFeliz: Number(calFeliz.value) },
      transicion: { estilo: estiloTransicion.value, color: colorTransicion.value },
      particulas: { tamano: Number(partTamano.value), dispersion: Number(partDispersion.value) },
      volumenRSuave: Number(volumenR.value),
      volumenRSuaveSilabas: silabasR,
      baseRSuaveSilabas: baseR,
      ejemplosRBien: [...listosR],
    });
  }

  function mostrarCalendario(c) {
    calMeta.value = String(c.metaSesiones);
    calNeutra.value = String(c.caraNeutra);
    calFeliz.value = String(c.caraFeliz);
  }

  const guardar = el('button', { type: 'button', class: 'boton' }, 'Guardar los ajustes');
  guardar.addEventListener('click', async () => {
    error.hidden = true;
    errorActividades.hidden = true;
    estado.textContent = '';
    if (!actividades.some((x) => x.casilla.checked)) {
      errorActividades.textContent = 'Deja al menos una actividad activa.';
      errorActividades.hidden = false;
      return;
    }
    guardar.disabled = true;
    try {
      const nuevo = { ...perfil, etapaActual: Number(selEtapaActual.value), ajustes: leer() };
      await store.guardar('perfiles', nuevo);
      perfil = nuevo; // lo que sigue se compara con lo ya guardado
      a = normalizarAjustes(nuevo.ajustes);
      configurarTransicion(a.transicion); // vale desde ya, sin esperar a recargar
      configurarParticulas(a.particulas);
      configurarVolumenRSuave(a.volumenRSuave, a.volumenRSuaveSilabas);
      mostrarCalendario(a.calendario); // si se corrigió algo (la carita feliz tiene que superar a la neutra), se ve
      for (const [clave, seleccion] of [['ensayosPorSesion', autoEnsayos], ['maxOpciones', autoOpciones], ['palabrasNuevas', autoNuevas], ['etapa', autoEtapa]]) {
        seleccion.value = a.automaticos[clave] ? 'auto' : 'manual';
      }
      estado.textContent = 'Guardado. Se usará desde la próxima sesión.';
    } catch (e) {
      console.error(e);
      error.textContent = describirError(e);
      error.hidden = false;
    } finally {
      guardar.disabled = false;
    }
  });

  const valores = el('button', { type: 'button', class: 'boton secundario' }, 'Volver a los valores originales');
  valores.addEventListener('click', () => {
    const d = AJUSTES_POR_DEFECTO;
    ensayos.value = String(d.ensayosPorSesion); ensayos.dispatchEvent(new Event('input'));
    maxOpciones.value = String(d.maxOpciones);
    avanceRapido.casilla.checked = d.avanceRapido;
    nuevasPorSesion.value = String(d.palabrasNuevasPorSesion);
    for (const s of [autoEnsayos, autoOpciones, autoNuevas, autoEtapa]) s.value = 'auto';
    for (const x of actividades) x.casilla.checked = true;
    selEtapaActual.value = '1';
    for (const m of modosEtapa) m.seleccion.value = 'auto';
    lecturaVozAlta.casilla.checked = d.habilitarL6;
    mayusculas.casilla.checked = d.mayusculas;
    tamano.value = d.tamanoLetra;
    contraste.casilla.checked = d.altoContraste;
    sonido.casilla.checked = d.sonido;
    velocidad.value = String(d.velocidadVoz); velocidad.dispatchEvent(new Event('input'));
    vibracion.casilla.checked = d.vibracion;
    celebracion.value = d.intensidadCelebracion;
    mostrarCalendario(d.calendario);
    estiloTransicion.value = d.transicion.estilo;
    colorTransicion.value = d.transicion.color;
    actualizarColor();
    partTamano.value = String(d.particulas.tamano); partTamano.dispatchEvent(new Event('input'));
    partDispersion.value = String(d.particulas.dispersion); partDispersion.dispatchEvent(new Event('input'));
    volumenR.value = String(d.volumenRSuave); volumenR.dispatchEvent(new Event('input'));
    silabasR = {}; baseR = {}; listosR.clear();
    if (todosLosEjemplos.length) pintarEjemplos();
    actualizarVista();
    estado.textContent = 'Valores originales puestos. Toca «Guardar» para quedarte con ellos.';
  });

  // Herramientas de desarrollador: valen para este dispositivo, no para el perfil, y se aplican al marcarlas
  const saltar = el('input', { type: 'checkbox', checked: saltarLeccionActivo() });
  saltar.addEventListener('change', () => fijarSaltarLeccion(saltar.checked));
  const panelDev = el(
    'div',
    { class: 'panel' },
    el('h2', {}, 'Herramientas de desarrollador'),
    el(
      'label',
      { class: 'interruptor' },
      saltar,
      el('span', {}, 'Saltar la lección: «Jugar» lleva directo a la pantalla de recompensas (con la calcomanía y las monedas de verdad)'),
    ),
    el('p', { class: 'ayuda' }, 'Para probar rápido. Viene apagado; no se guarda con el botón de abajo, se aplica al marcarlo.'),
  );

  raiz.replaceChildren(
    cabecera('Ajustes'),
    el('p', { class: 'ayuda' }, `Ajustes de ${perfil.nombre}. Cambian desde la próxima sesión.`),
    panelEtapas,
    crearPanelVoces({ store, perfil, palabras: palabrasDelPerfil, progresos }),
    panelSesion,
    panelAuto,
    panelCalendario,
    panelTransicion,
    panelParticulas,
    panelPantalla,
    panelSonido,
    crearRevisorVoces(),
    panelDev,
    error,
    el('div', { class: 'acciones' }, valores, guardar),
    estado,
  );
}
