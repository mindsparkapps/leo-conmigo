// Ajustes de las partículas al tocar: tamaño y radio de dispersión (multiplicadores de 1 = lo normal). Lógica pura, sin DOM.

export const LIMITES_DE_PARTICULAS = Object.freeze({ min: 0.4, max: 3, paso: 0.1 });
export const PARTICULAS_POR_DEFECTO = Object.freeze({ tamano: 1, dispersion: 1 });

const acotar = (valor, porDefecto) => {
  const n = Number(valor);
  if (!Number.isFinite(n)) return porDefecto;
  return Math.round(Math.min(LIMITES_DE_PARTICULAS.max, Math.max(LIMITES_DE_PARTICULAS.min, n)) * 10) / 10;
};

/** Completa y acota los ajustes de las partículas (nunca devuelve valores fuera de rango). */
export function normalizarParticulas(entrada) {
  const e = entrada && typeof entrada === 'object' ? entrada : {};
  return { tamano: acotar(e.tamano, PARTICULAS_POR_DEFECTO.tamano), dispersion: acotar(e.dispersion, PARTICULAS_POR_DEFECTO.dispersion) };
}
