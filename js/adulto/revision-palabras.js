// «Probar palabras»: todas las palabras de la app (la lista inicial y el banco de Escritura), paginadas, para oír cómo suena cada una y
// aprobarla. Cada palabra tiene tres aprobaciones separadas (imagen, palabra y lectura por sílabas) y una casilla que aprueba las tres.
// Arriba, filtros para ver solo lo aprobado, lo pendiente, etc. Lo aprobado se guarda en este dispositivo (meta `revision-palabras`).

import { el } from '../ui/dom.js';
import { nodoIcono, SVG_ALTAVOZ } from '../ui/iconos.js';
import { cabecera, cargando, mostrarError } from '../ui/adulto.js';
import { crearMiniatura } from '../ui/miniatura.js';
import { crearPaginacion } from '../ui/paginacion.js';
import { obtenerStore, perfilActivo } from '../contexto.js';
import { decirTexto, desbloquearAudio, detener, hablarTexto, prepararRutas } from '../audio.js';
import { rutaDeSilabaEnPalabra } from '../silabas-voz.js';
import { paginar } from '../core/listas.js';
import { silabear } from '../core/silabas.js';
import {
  FILTROS_DE_REVISION, NOMBRE_DE_CAMPO, ORIGENES_DE_REVISION, armarFilasDeRevision, aprobacionesDe, conCampo, conTodo,
  conTodoDeVarias, conAjusteDeFalta, conPalabraAgregada, estaAprobadaDelTodo, filtrarFilasDeRevision, marcarFaltantes, resumenDeRevision,
} from '../core/revision-palabras.js';

export const titulo = 'Probar palabras · Leo Conmigo';

const META = 'revision-palabras';
const META_FALTAS = 'revision-palabras-faltas'; // ajustes a mano de «falta sonido / palabra»: { clave: { sonido?, palabra? } }
const META_AGREGADAS = 'revision-palabras-agregadas'; // las palabras que el adulto agrega a mano: [{ texto, silabas }]
const claveDeClip = (t) => String(t).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const TAMANO_PAGINA = 12;
const PAUSA_ENTRE_SILABAS_MS = 260;
const vista = { filtro: 'todas', origen: 'todos', busqueda: '', pagina: 1 }; // se conserva al volver a la pantalla

export function montar(contenedor) {
  const raiz = el('section', { class: 'vista-adulto' }, cabecera('Probar palabras'), cargando());
  contenedor.append(raiz);
  let vivo = true;
  pintar(raiz, () => vivo).catch((error) => mostrarError(raiz, error));
  return () => { vivo = false; lectura += 1; detener(); };
}

let lectura = 0; // cada lectura por sílabas lleva su número: una nueva (o salir de la pantalla) corta la anterior

async function cargarJson(ruta, porDefecto) {
  try {
    const r = await fetch(ruta);
    return r.ok ? await r.json() : porDefecto;
  } catch {
    return porDefecto;
  }
}

async function leerPorSilabas(silabas, velocidad) {
  const mia = ++lectura;
  await prepararRutas(silabas.map((_, i) => rutaDeSilabaEnPalabra(silabas, i)));
  if (mia !== lectura) return;
  for (let i = 0; i < silabas.length; i++) {
    await hablarTexto(String(silabas[i]).toLowerCase(), { velocidad, ruta: rutaDeSilabaEnPalabra(silabas, i) });
    if (mia !== lectura) return;
    await new Promise((resolver) => setTimeout(resolver, PAUSA_ENTRE_SILABAS_MS));
    if (mia !== lectura) return;
  }
}

async function pintar(raiz, estaVivo) {
  const store = await obtenerStore();
  const perfil = await perfilActivo();
  const velocidad = perfil?.ajustes?.velocidadVoz ?? 1;
  const [catalogo, banco, indice] = await Promise.all([
    cargarJson('data/vocabulario-inicial.json', []), cargarJson('data/escritura/banco.json', { palabras: [] }), cargarJson('data/voces/indice.json', []),
  ]);
  let aprobadas = (await store.leerMeta(META, {})) ?? {};
  let agregadas = (await store.leerMeta(META_AGREGADAS, [])) ?? [];
  if (!estaVivo()) return;
  let ajustesFalta = (await store.leerMeta(META_FALTAS, {})) ?? {};
  const clips = new Set(indice);
  // data/voces/indice.json puede ir atrasado respecto de los mp3 que hay: lo que no está en el índice se confirma pidiendo el archivo
  const tokensDe = (texto) => String(texto).match(/[\p{L}\p{N}]+/gu) ?? [];
  const porConfirmar = new Set();
  for (const p of [...catalogo, ...(banco.palabras ?? []), ...agregadas]) for (const t of tokensDe(p.modelo ?? p.texto)) if (!clips.has(claveDeClip(t))) porConfirmar.add(claveDeClip(t));
  const existe = async (clave) => {
    try {
      const r = await fetch(`data/voces/${clave}.mp3`, { method: 'HEAD' });
      return r.ok && /audio|octet/i.test(r.headers.get('content-type') ?? 'audio');
    } catch { return false; }
  };
  const lista_ = [...porConfirmar];
  for (let i = 0; i < lista_.length; i += 40) {
    await Promise.all(lista_.slice(i, i + 40).map(async (c) => { if (await existe(c)) clips.add(c); }));
    if (!estaVivo()) return;
  }
  const armar = () => marcarFaltantes(armarFilasDeRevision({ catalogo, banco: banco.palabras ?? [], agregadas }), {
    tieneSonido: (silabas, i) => rutaDeSilabaEnPalabra(silabas, i) !== null,
    tieneClip: (texto) => tokensDe(texto).every((t) => clips.has(claveDeClip(t))),
    ajustes: ajustesFalta,
  });
  let filas = armar();
  const cambiarFalta = async (f, campo, valor) => {
    ajustesFalta = conAjusteDeFalta(ajustesFalta, f, campo, valor);
    await store.escribirMeta(META_FALTAS, ajustesFalta);
    filas = armar();
    dibujar();
  };

  const guardar = async (nuevas) => {
    aprobadas = nuevas;
    await store.escribirMeta(META, aprobadas);
  };

  const resumen = el('p', { class: 'ayuda', role: 'status' });
  const lista = el('ul', { class: 'lista-revision' });
  const zonaPaginas = el('div');
  const aprobarPagina = el('button', { type: 'button', class: 'boton secundario chico' }, 'Aprobar todo en esta página');
  let visibles = [];

  function fila(f) {
    const a = aprobacionesDe(aprobadas, f.clave);
    const casilla = (campo, etiqueta, marcada, alCambiar, clase = '') => {
      const c = el('input', { type: 'checkbox', checked: marcada, 'aria-label': `${etiqueta} de ${f.decir}` });
      c.addEventListener('change', () => alCambiar(c.checked).catch(console.error));
      return el('label', { class: `casilla-revision ${clase}`.trim() }, c, el('span', {}, etiqueta));
    };
    const cambiar = (campo) => async (valor) => { await guardar(conCampo(aprobadas, f.clave, campo, valor)); dibujar(); };
    const botonOir = (texto, accion) => {
      const b = el('button', { type: 'button', class: 'boton secundario chico', 'aria-label': `${texto}: ${f.decir}` }, nodoIcono(SVG_ALTAVOZ), ` ${texto}`);
      b.addEventListener('click', () => { desbloquearAudio(); accion(); });
      return b;
    };
    return el(
      'li',
      { class: `fila-revision${estaAprobadaDelTodo(aprobadas, f.clave) ? ' aprobada' : ''}${a.mala ? ' mala' : ''}${f.faltaSonido || f.faltaPalabra ? ' falta' : ''}` },
      crearMiniatura({ url: null, emoji: f.emoji, texto: f.decir }),
      el('div', { class: 'fila-texto' },
        el('strong', {}, f.decir),
        el('span', { class: 'ayuda' }, `${f.silabas.join('-')} · ${f.origen === 'banco' ? `Escritura${f.nivel ? ` ${f.nivel}` : ''}` : f.origen === 'agregada' ? 'Agregada a mano' : 'Lista inicial'}`),
        f.faltaSonido ? el('span', { class: 'etiqueta-falta' }, f.faltanSonidos.length ? `Falta sonido: ${f.faltanSonidos.join(', ')}` : 'Falta sonido') : null,
        f.faltaPalabra ? el('span', { class: 'etiqueta-falta' }, 'Falta palabra') : null),
      el('div', { class: 'acciones-fila' },
        botonOir('Palabra', () => { lectura += 1; decirTexto(f.decir, { palabras: [], obtenerMedio: async () => null, velocidad }); }),
        botonOir('Sílabas', () => { leerPorSilabas(f.silabas, velocidad); })),
      el('div', { class: 'casillas-revision' },
        casilla('imagen', NOMBRE_DE_CAMPO.imagen, a.imagen, cambiar('imagen')),
        casilla('palabra', NOMBRE_DE_CAMPO.palabra, a.palabra, cambiar('palabra')),
        casilla('lectura', 'Lectura', a.lectura, cambiar('lectura')),
        casilla('todo', 'Todo', estaAprobadaDelTodo(aprobadas, f.clave), async (valor) => { await guardar(conTodo(aprobadas, f.clave, valor)); dibujar(); }, 'casilla-todo'),
        casilla('mala', 'Mala', a.mala, cambiar('mala'), 'casilla-mala')),
      // la app marca sola lo que cree que falta; si es un falso positivo se desmarca, y si se le escapó algo se marca
      el('div', { class: 'casillas-revision casillas-falta' },
        casilla('falta-sonido', 'Falta sonido', f.faltaSonido, (v) => cambiarFalta(f, 'sonido', v), 'casilla-falta'),
        casilla('falta-palabra', 'Falta palabra', f.faltaPalabra, (v) => cambiarFalta(f, 'palabra', v), 'casilla-falta')),
    );
  }

  function dibujar() {
    const encontradas = filtrarFilasDeRevision(filas, aprobadas, vista);
    const info = paginar(encontradas, vista.pagina, TAMANO_PAGINA);
    vista.pagina = info.pagina;
    visibles = info.items;
    const r = resumenDeRevision(filas, aprobadas);
    const faltaSonido = filas.filter((f) => f.faltaSonido).length;
    const faltaPalabra = filas.filter((f) => f.faltaPalabra).length;
    resumen.textContent = `${encontradas.length} de ${r.total} palabras con este filtro · Aprobadas del todo: ${r.todo} · Imagen: ${r.imagen} · Palabra: ${r.palabra} · Lectura: ${r.lectura} · Malas: ${r.malas} · Falta sonido: ${faltaSonido} · Falta palabra: ${faltaPalabra}`;
    lista.replaceChildren(...(visibles.length ? visibles.map(fila) : [el('li', { class: 'ayuda' }, 'No hay palabras con este filtro.')]));
    aprobarPagina.disabled = !visibles.length;
    // crearPaginacion devuelve null si cabe todo en una página: el replaceChildren nativo escribiría «null»
    zonaPaginas.replaceChildren(...[crearPaginacion(info, (p) => { vista.pagina = p; dibujar(); window.scrollTo?.({ top: 0 }); })].filter(Boolean));
  }

  aprobarPagina.addEventListener('click', async () => {
    await guardar(conTodoDeVarias(aprobadas, visibles.map((f) => f.clave)));
    dibujar();
  });

  const selFiltro = el('select', { class: 'selector', 'aria-label': 'Filtrar por aprobación' },
    FILTROS_DE_REVISION.map(([valor, nombre]) => el('option', { value: valor, selected: valor === vista.filtro }, nombre)));
  selFiltro.addEventListener('change', () => { vista.filtro = selFiltro.value; vista.pagina = 1; dibujar(); });
  const selOrigen = el('select', { class: 'selector', 'aria-label': 'Filtrar por origen' },
    ORIGENES_DE_REVISION.map(([valor, nombre]) => el('option', { value: valor, selected: valor === vista.origen }, nombre)));
  selOrigen.addEventListener('change', () => { vista.origen = selOrigen.value; vista.pagina = 1; dibujar(); });
  const buscador = el('input', { type: 'search', placeholder: 'Buscar una palabra', 'aria-label': 'Buscar una palabra', value: vista.busqueda });
  buscador.addEventListener('input', () => { vista.busqueda = buscador.value; vista.pagina = 1; dibujar(); });

  const entrada = el('input', { type: 'text', placeholder: 'Palabra nueva', 'aria-label': 'Palabra nueva', autocomplete: 'off' });
  const aviso = el('p', { class: 'ayuda', role: 'status' });
  const mostrarSolo = (texto) => {
    vista.busqueda = texto; buscador.value = texto;
    vista.filtro = 'todas'; selFiltro.value = 'todas';
    vista.origen = 'todos'; selOrigen.value = 'todos';
    vista.pagina = 1;
    dibujar();
  };
  const agregar = async () => {
    const texto = entrada.value.trim();
    if (!texto) return;
    const silabas = silabear(texto);
    if (!silabas.length) { aviso.textContent = 'Escribe una palabra con letras.'; return; }
    if (filas.some((f) => claveDeClip(f.decir) === claveDeClip(texto))) {
      aviso.textContent = `«${texto}» ya está en la lista.`;
      mostrarSolo(texto);
      return;
    }
    agregadas = conPalabraAgregada(agregadas, texto, silabas);
    await store.escribirMeta(META_AGREGADAS, agregadas);
    filas = armar();
    const nueva = filas.find((f) => f.clave === `add:${texto.toLowerCase()}`);
    const faltas = [nueva?.faltanSonidos.length ? `falta sonido: ${nueva.faltanSonidos.join(', ')}` : '', nueva?.faltaPalabra ? 'falta palabra' : ''].filter(Boolean);
    aviso.textContent = `«${texto}» agregada (${silabas.join('-')})${faltas.length ? ` · ${faltas.join(' y ')}` : ' · tiene todas sus voces'}.`;
    entrada.value = '';
    mostrarSolo(texto);
  };
  const botonAgregar = el('button', { type: 'button', class: 'boton chico' }, 'Agregar palabra');
  botonAgregar.addEventListener('click', () => agregar().catch(console.error));
  entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); agregar().catch(console.error); } });

  raiz.replaceChildren(
    cabecera('Probar palabras'),
    el('p', { class: 'ayuda' }, 'Toca «Palabra» y «Sílabas» para oír cada una y marca lo que está bien: la imagen, la voz de la palabra y la lectura por sílabas. «Todo» aprueba las tres y «Mala» la marca para corregirla (el filtro «Malas» las junta todas).'),
    el('div', { class: 'panel' },
      el('div', { class: 'barra-herramientas' },
        el('label', {}, 'Mostrar', selFiltro), el('label', {}, 'De dónde', selOrigen), el('label', {}, 'Buscar', buscador)),
      el('div', { class: 'barra-herramientas' }, el('label', {}, 'Agregar', entrada), botonAgregar),
      aviso,
      resumen,
      el('div', { class: 'acciones' }, aprobarPagina),
      lista,
      zonaPaginas),
  );
  dibujar();
}

