// La «r» suave del español. Lógica pura, sin DOM.
//
// Una sílaba con una sola «r» (ra, re, ri, ro, ru…) suena con «rr» (vibrante múltiple) al principio de la palabra («rosa») y después
// de n, l o s («honra», «alrededor», «israelí»). En cualquier otro lugar («di-ne-ro», «pa-ra», «pe-ro») es suave. Una sílaba grabada
// suelta suena siempre con «rr», así que en esos casos se usa otra grabación (data/voces/silabas/suave/).

/** ¿La sílaba empieza con una sola «r» seguida de vocal? (no «rr»). */
export const esSilabaConR = (silaba) => /^r(?!r)[aeiouáéíóúü]/i.test(String(silaba ?? ''));

/** ¿La sílaba `i` de la palabra lleva «r» suave? */
export function esRSuave(silabas, i) {
  if (!Array.isArray(silabas) || i <= 0) return false; // al principio de la palabra siempre es rodada
  if (!esSilabaConR(silabas[i])) return false;
  return !/[nls]$/i.test(String(silabas[i - 1] ?? '')); // tras n, l o s también es rodada
}

/**
 * Una palabra de ejemplo por cada sílaba con «r» suave, para probar el volumen de cada sonido: la más corta (menos sílabas y, a
 * igual número, menos letras) en la que esa sílaba lleva «r» suave. Solo entran las sílabas de las que `tieneGrabacion` dice que
 * existe la grabación suave.
 * @param palabras       [{ texto, silabas }]
 * @param tieneGrabacion (silaba) => boolean
 * @returns {{ silaba: string, texto: string, silabas: string[], indice: number }[]}  en orden alfabético de sílaba
 */
export function ejemplosDeRSuave(palabras, tieneGrabacion) {
  const mejores = new Map();
  for (const p of palabras) {
    const silabas = (p.silabas ?? []).map((s) => String(s).toLowerCase());
    silabas.forEach((s, i) => {
      if (!esRSuave(silabas, i) || !tieneGrabacion(s)) return;
      const actual = mejores.get(s);
      const mejor = !actual || silabas.length < actual.silabas.length || (silabas.length === actual.silabas.length && String(p.texto).length < actual.texto.length);
      if (mejor) mejores.set(s, { silaba: s, texto: String(p.texto), silabas, indice: i });
    });
  }
  return [...mejores.values()].sort((a, b) => a.silaba.localeCompare(b.silaba, 'es'));
}
