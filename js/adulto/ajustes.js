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
import { hablarTexto, desbloquearAudio } from '../audio.js';
import { vibrar } from '../hardware.js';
import { crearRevisorVoces } from './revisor-voces.js';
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
  const progresos = await store.listar('progresos', { perfilId: perfil.id });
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
    panelSesion,
    panelAuto,
    panelCalendario,
    panelPantalla,
    panelSonido,
    crearRevisorVoces(),
    panelDev,
    error,
    el('div', { class: 'acciones' }, valores, guardar),
    estado,
  );
}
