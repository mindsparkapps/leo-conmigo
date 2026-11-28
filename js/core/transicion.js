// Ajustes de la transición entre pantallas (burbujas). Lógica pura, sin DOM.

export const ESTILOS_DE_TRANSICION = Object.freeze([
  ['colores', 'Burbujas de colores al azar'],
  ['burbujas', 'Burbujas de un color (elige cuál)'],
  ['ninguna', 'Sin transición'],
]);

export const TRANSICION_POR_DEFECTO = Object.freeze({ estilo: 'colores', color: '#287599' });

/** Completa y acota los ajustes de la transición (nunca devuelve un estilo o un color inválido). */
export function normalizarTransicion(entrada) {
  const e = entrada && typeof entrada === 'object' ? entrada : {};
  return {
    estilo: ESTILOS_DE_TRANSICION.some(([id]) => id === e.estilo) ? e.estilo : TRANSICION_POR_DEFECTO.estilo,
    color: /^#[0-9a-f]{6}$/i.test(e.color ?? '') ? String(e.color).toLowerCase() : TRANSICION_POR_DEFECTO.color,
  };
}
