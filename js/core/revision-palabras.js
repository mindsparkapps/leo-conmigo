// Revisión de todas las palabras de la app (menú «Probar palabras» del modo adulto): para cada una se aprueba por separado la imagen,
// la voz de la palabra y la lectura por sílabas. Lógica pura, sin DOM.

export const CAMPOS_DE_REVISION = Object.freeze(['imagen', 'palabra', 'lectura']);
export const NOMBRE_DE_CAMPO = Object.freeze({ imagen: 'Imagen', palabra: 'Palabra', lectura: 'Lectura por sílabas' });

export const FILTROS_DE_REVISION = Object.freeze([
  ['todas', 'Todas'],
  ['malas', 'Malas (marcadas para corregir)'],
  ['sin-malas', 'Sin marcar como malas'],
  ['aprobadas', 'Aprobadas del todo (imagen, palabra y lectura)'],
  ['pendientes', 'Con algo sin aprobar'],
  ['nada', 'Sin aprobar nada'],
  ['imagen', 'Imagen aprobada'],
  ['palabra', 'Palabra aprobada'],
  ['lectura', 'Lectura por sílabas aprobada'],
  ['sin-imagen', 'Imagen sin aprobar'],
  ['sin-palabra', 'Palabra sin aprobar'],
  ['sin-lectura', 'Lectura por sílabas sin aprobar'],
  ['falta-sonido', 'Falta sonido (alguna sílaba sin grabación)'],
  ['falta-palabra', 'Falta palabra (sin voz de la palabra)'],
]);

export const ORIGENES_DE_REVISION = Object.freeze([
  ['todos', 'Todo'],
  ['catalogo', 'Lista inicial de palabras'],
  ['banco', 'Banco de Escritura'],
  ['agregada', 'Agregadas a mano'],
]);

/**
 * Las filas de la revisión: las palabras de la lista inicial y las del banco de Escritura (cada una con su imagen y su modelo).
 * `clave` es estable: `cat:<texto>` o `esc:<modelo>` (igual que `idDeBanco`).
 * @returns {{ clave, origen, texto, decir, silabas, emoji, nivel }[]}  `decir`: lo que se oye como palabra
 */
export function armarFilasDeRevision({ catalogo = [], banco = [], agregadas = [] } = {}) {
  const filas = [];
  const vistas = new Set();
  const agregar = (fila) => {
    if (vistas.has(fila.clave)) return;
    vistas.add(fila.clave);
    filas.push(fila);
  };
  for (const p of catalogo) {
    agregar({ clave: `cat:${String(p.texto).toLowerCase()}`, origen: 'catalogo', texto: p.texto, decir: p.texto, silabas: p.silabas ?? [p.texto], emoji: p.emoji ?? null, nivel: null });
  }
  for (const p of banco) {
    const modelo = p.modelo ?? p.texto;
    agregar({ clave: `esc:${String(modelo).toLowerCase()}`, origen: 'banco', texto: p.texto, decir: modelo, silabas: p.silabas ?? [p.texto], emoji: p.emoji ?? null, nivel: p.nivel ?? null });
  }
  for (const p of agregadas) {
    const texto = String(p.texto ?? '').trim();
    if (!texto) continue;
    agregar({ clave: `add:${texto.toLowerCase()}`, origen: 'agregada', texto, decir: texto, silabas: p.silabas?.length ? p.silabas : [texto], emoji: null, nivel: null });
  }
  return filas;
}

/**
 * Marca en cada fila qué le falta: `faltanSonidos` (las sílabas sin grabación, para la lectura por sílabas) y `faltaPalabra`
 * (la palabra no tiene su clip de voz). `tieneSonido(silabas, i)` y `tieneClip(decir)` los da quien llama (así esto sigue puro).
 */
export function marcarFaltantes(filas, { tieneSonido, tieneClip, ajustes = {} }) {
  for (const f of filas) {
    f.faltanSonidos = [...new Set(f.silabas.filter((_, i) => !tieneSonido(f.silabas, i)))];
    f.detectaSonido = f.faltanSonidos.length > 0;
    f.detectaPalabra = !tieneClip(f.decir);
    // lo que el adulto decidió a mano (falso positivo o algo que sí falta) manda sobre lo detectado
    f.faltaSonido = ajustes[f.clave]?.sonido ?? f.detectaSonido;
    f.faltaPalabra = ajustes[f.clave]?.palabra ?? f.detectaPalabra;
  }
  return filas;
}

/** Cambia a mano si falta `campo` ('sonido' | 'palabra') en una fila; si coincide con lo detectado, se quita el ajuste. */
export function conAjusteDeFalta(ajustes, fila, campo, valor) {
  const detectado = campo === 'sonido' ? fila.detectaSonido : fila.detectaPalabra;
  const copia = { ...(ajustes ?? {}) };
  const fila2 = { ...(copia[fila.clave] ?? {}) };
  if (Boolean(valor) === Boolean(detectado)) delete fila2[campo];
  else fila2[campo] = Boolean(valor);
  if (Object.keys(fila2).length) copia[fila.clave] = fila2;
  else delete copia[fila.clave];
  return copia;
}

/** Agrega una palabra a la lista de agregadas (sin repetir); devuelve la lista nueva. */
export function conPalabraAgregada(agregadas, texto, silabas) {
  const t = String(texto ?? '').trim();
  if (!t || agregadas.some((p) => p.texto.toLowerCase() === t.toLowerCase())) return agregadas;
  return [...agregadas, { texto: t, silabas }];
}

/** Lo aprobado de una fila: { imagen, palabra, lectura } y si se marcó como `mala` (todo false si nunca se tocó). */
export function aprobacionesDe(aprobadas, clave) {
  const a = aprobadas?.[clave] ?? {};
  return { imagen: Boolean(a.imagen), palabra: Boolean(a.palabra), lectura: Boolean(a.lectura), mala: Boolean(a.mala) };
}

/** Aprobada del todo: las tres aprobaciones y sin marca de «mala». */
export const estaAprobadaDelTodo = (aprobadas, clave) => {
  const a = aprobacionesDe(aprobadas, clave);
  return CAMPOS_DE_REVISION.every((c) => a[c]) && !a.mala;
};

/** Devuelve las aprobaciones nuevas con un campo cambiado (no modifica las de entrada; las filas sin nada aprobado se quitan). */
export function conCampo(aprobadas, clave, campo, valor) {
  if (campo !== 'mala' && !CAMPOS_DE_REVISION.includes(campo)) throw new Error(`Campo desconocido: ${campo}`);
  const nuevo = { ...aprobacionesDe(aprobadas, clave), [campo]: Boolean(valor) };
  return conFila(aprobadas, clave, nuevo);
}

/** Aprueba (o desaprueba) los tres campos de una fila. Aprobar todo quita la marca de «mala»; desaprobar no la toca. */
export function conTodo(aprobadas, clave, valor) {
  const mala = valor ? false : aprobacionesDe(aprobadas, clave).mala;
  return conFila(aprobadas, clave, { imagen: Boolean(valor), palabra: Boolean(valor), lectura: Boolean(valor), mala });
}

function conFila(aprobadas, clave, fila) {
  const copia = { ...(aprobadas ?? {}) };
  if (CAMPOS_DE_REVISION.some((c) => fila[c]) || fila.mala) copia[clave] = fila;
  else delete copia[clave];
  return copia;
}

/** Aprueba los tres campos de varias filas a la vez. */
export function conTodoDeVarias(aprobadas, claves, valor = true) {
  return claves.reduce((acc, clave) => conTodo(acc, clave, valor), aprobadas ?? {});
}

/**
 * ¿La fila entra en el filtro de aprobación? Una palabra marcada como mala solo está en «Todas» y en «Malas»: no aparece en ninguna
 * otra lista (ni en «sin aprobar», ni en «pendientes») hasta que se le quite la marca.
 */
export function cumpleFiltroDeRevision(aprobadas, fila, filtro) {
  if (filtro === 'falta-sonido') return Boolean(fila.faltaSonido);
  if (filtro === 'falta-palabra') return Boolean(fila.faltaPalabra);
  const a = aprobacionesDe(aprobadas, fila.clave);
  if (a.mala) return filtro === 'todas' || filtro === 'malas';
  switch (filtro) {
    case 'malas': return a.mala;
    case 'sin-malas': return !a.mala;
    case 'aprobadas': return a.imagen && a.palabra && a.lectura && !a.mala;
    case 'pendientes': return !(a.imagen && a.palabra && a.lectura && !a.mala);
    case 'nada': return !a.imagen && !a.palabra && !a.lectura;
    case 'imagen': return a.imagen;
    case 'palabra': return a.palabra;
    case 'lectura': return a.lectura;
    case 'sin-imagen': return !a.imagen;
    case 'sin-palabra': return !a.palabra;
    case 'sin-lectura': return !a.lectura;
    default: return true;
  }
}

const sinTildes = (t) => String(t).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Filtra las filas por aprobación, por origen y por un texto de búsqueda (sin distinguir tildes ni mayúsculas). */
export function filtrarFilasDeRevision(filas, aprobadas, { filtro = 'todas', origen = 'todos', busqueda = '' } = {}) {
  const q = sinTildes(busqueda.trim());
  return filas.filter((f) => (origen === 'todos' || f.origen === origen)
    && cumpleFiltroDeRevision(aprobadas, f, filtro)
    && (!q || sinTildes(f.texto).includes(q) || sinTildes(f.decir).includes(q)));
}

/** Cuántas filas hay aprobadas en cada campo, del todo y marcadas como malas: { total, imagen, palabra, lectura, todo, malas }. */
export function resumenDeRevision(filas, aprobadas) {
  const r = { total: filas.length, imagen: 0, palabra: 0, lectura: 0, todo: 0, malas: 0 };
  for (const f of filas) {
    const a = aprobacionesDe(aprobadas, f.clave);
    if (a.imagen) r.imagen += 1;
    if (a.palabra) r.palabra += 1;
    if (a.lectura) r.lectura += 1;
    if (a.imagen && a.palabra && a.lectura && !a.mala) r.todo += 1;
    if (a.mala) r.malas += 1;
  }
  return r;
}
