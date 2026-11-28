// Chispas de energía al tocar: puntos brillantes con resplandor (bloom) que suben desde el punto tocado, se mecen un poco,
// parpadean y se apagan. Un solo oyente en el documento (sirve para las vistas que se crean después).
// Con movimiento reducido no hace nada.

import { PARTICULAS_POR_DEFECTO, normalizarParticulas } from '../core/particulas.js';

// núcleo casi blanco y halo de color: dorado, naranja, cian y violeta eléctrico
const CHISPAS = [
  { nucleo: '#fffbe0', halo: '255, 184, 0' },
  { nucleo: '#fff4e0', halo: '255, 106, 0' },
  { nucleo: '#e8ffff', halo: '0, 200, 255' },
  { nucleo: '#f6eaff', halo: '168, 85, 247' },
  { nucleo: '#ffffff', halo: '255, 214, 64' },
];
const CANTIDAD = 16;

let config = { ...PARTICULAS_POR_DEFECTO };

/** Cambia el tamaño y la dispersión (lo llama Ajustes al guardar y la app al arrancar, con los ajustes del perfil). */
export function configurarParticulas(nueva) {
  config = normalizarParticulas(nueva);
}

let capa = null;

function capaDeParticulas() {
  if (capa?.isConnected) return capa;
  capa = document.createElement('div');
  capa.className = 'particulas-clic';
  capa.setAttribute('aria-hidden', 'true');
  document.body.append(capa);
  return capa;
}

/** Lanza las chispas en (x, y) de la ventana. */
export function estallarParticulas(x, y, { cantidad = CANTIDAD, aleatorio = Math.random, tamano = config.tamano, dispersion = config.dispersion } = {}) {
  if (typeof document === 'undefined' || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const donde = capaDeParticulas();
  for (let i = 0; i < cantidad; i++) {
    const c = CHISPAS[Math.floor(aleatorio() * CHISPAS.length)];
    const p = document.createElement('span');
    const lado = (4 + aleatorio() * 6) * tamano;
    const brillo = lado * (1.8 + aleatorio() * 1.4); // radio del resplandor
    p.style.cssText = `left:${x - lado / 2 + (aleatorio() - 0.5) * 18 * dispersion}px;top:${y - lado / 2 + (aleatorio() - 0.5) * 10 * dispersion}px;`
      + `width:${lado}px;height:${lado}px;background:${c.nucleo};`
      + `box-shadow:0 0 ${brillo}px ${brillo * 0.5}px rgb(${c.halo}), 0 0 ${brillo * 2.6}px ${brillo}px rgba(${c.halo}, 0.7)`; // halo saturado: se ve también sobre fondo claro
    donde.append(p);
    // suben con una deriva a los lados que va y viene (como llamitas de energía) y frenan al final
    const sube = (46 + aleatorio() * 90) * dispersion;
    const deriva = (aleatorio() - 0.5) * 70 * dispersion;
    const mece = (aleatorio() - 0.5) * 34 * dispersion;
    const duracion = 650 + aleatorio() * 650;
    const quitar = () => p.remove();
    if (p.animate) {
      p.animate(
        [
          { transform: 'translate(0, 0) scale(0.3)', opacity: 0 },
          { transform: `translate(${mece}px, ${-sube * 0.3}px) scale(1.15)`, opacity: 1, offset: 0.14 },
          { transform: `translate(${-mece * 0.6 + deriva * 0.5}px, ${-sube * 0.62}px) scale(0.95)`, opacity: 0.55, offset: 0.4 },
          { transform: `translate(${mece * 0.8 + deriva * 0.8}px, ${-sube * 0.82}px) scale(0.8)`, opacity: 1, offset: 0.62 }, // parpadeo
          { transform: `translate(${deriva}px, ${-sube}px) scale(0.1)`, opacity: 0 },
        ],
        { duration: duracion, delay: aleatorio() * 90, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'forwards' },
      ).finished.then(quitar, quitar);
    } else {
      setTimeout(quitar, 900);
    }
  }
}

export function iniciarParticulas() {
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return; // solo el clic principal
      estallarParticulas(e.clientX, e.clientY);
    },
    { capture: true, passive: true },
  );
}
