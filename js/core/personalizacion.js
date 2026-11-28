// Qué tan personalizada está una palabra (voz grabada por la familia, foto agregada, pictograma o solo icono). Lógica pura.

/** ¿La voz de la palabra la grabó la familia? (`catalogo:<ruta>` es la voz que trae la app). */
export const tieneVozPropia = (p) => Boolean(p?.medioAudioId) && !String(p.medioAudioId).startsWith('catalogo:');

/** De dónde sale la imagen de la palabra: 'foto' (agregada), 'pictograma' (ARASAAC), 'icono' (emoji) o 'ninguna'. */
export function origenDeImagen(p) {
  if (p?.medioImagenId && !p.arasaacId) return 'foto';
  if (p?.medioImagenId || p?.arasaacId) return 'pictograma';
  return p?.emoji ? 'icono' : 'ninguna';
}

export const FILTROS_DE_PERSONALIZACION = Object.freeze([
  ['todas', 'Todas'],
  ['voz', 'Grabadas por el padre (voz)'],
  ['foto', 'Con foto agregada'],
  ['foto-voz', 'Con foto y voz agregadas'],
  ['pictograma', 'Con pictograma'],
  ['icono', 'Solo icono (emoji)'],
  ['personalizadas', 'Personalizadas (foto o voz)'],
  ['sin', 'Sin personalizar'],
]);

/** ¿Esta palabra cumple el filtro? Las de la lista inicial sin agregar (`p` null) solo entran en «todas». */
export function cumplePersonalizacion(p, filtro) {
  if (filtro === 'todas') return true;
  if (!p) return false;
  const voz = tieneVozPropia(p);
  const imagen = origenDeImagen(p);
  switch (filtro) {
    case 'voz': return voz;
    case 'foto': return imagen === 'foto';
    case 'foto-voz': return voz && imagen === 'foto';
    case 'pictograma': return imagen === 'pictograma';
    case 'icono': return imagen === 'icono';
    case 'personalizadas': return voz || imagen === 'foto';
    case 'sin': return !voz && imagen !== 'foto';
    default: return true;
  }
}
