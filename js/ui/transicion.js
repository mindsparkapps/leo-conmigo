// Máscara de transición de burbujas, entre pantallas y entre las palabras del juego: las burbujas crecen hasta tapar la pantalla
// (`cubrir`), el contenido cambia por debajo y las burbujas se encogen y revelan lo nuevo (`descubrir`).
// Estilos (los elige el adulto en Ajustes):
//   'colores'  burbujas, cada una de un color distinto al azar (el principal)
//   'burbujas' burbujas de un solo color, el que elija el adulto (azul por defecto: el efecto original)
//   'ninguna'  sin transición
// Si la ventana está oculta o se pidió menos movimiento no se hace nada (las promesas se resuelven al instante); un
// temporizador de seguridad evita que la pantalla quede tapada.

import { TRANSICION_POR_DEFECTO, normalizarTransicion } from '../core/transicion.js';

const MARGEN_SEGURIDAD_MS = 160;
const TIEMPOS = {
  normal: { duracion: 260, retraso: 170 },
  rapida: { duracion: 190, retraso: 110 }, // entre palabras del juego: más corta, para no hacer esperar al niño
};

let config = { ...TRANSICION_POR_DEFECTO };
let capa = null;
let cubierta = false;

/** Cambia el estilo y el color (lo llama Ajustes al guardar y la app al arrancar, con los ajustes del perfil). */
export function configurarTransicion(nueva) {
  config = normalizarTransicion(nueva);
}

const sinMovimiento = () => typeof document === 'undefined' || document.hidden || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const desactivada = () => config.estilo === 'ninguna' || sinMovimiento();

function esperar(animaciones, { duracion, retraso }) {
  const terminan = Promise.all(animaciones.map((a) => a.finished.catch(() => {})));
  const limite = new Promise((resolver) => setTimeout(resolver, duracion + retraso + MARGEN_SEGURIDAD_MS));
  return Promise.race([terminan, limite]);
}

/** '#287599' → { h, s, l } (grados, % y %). */
function hexAHsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

/** El aspecto de una burbuja: brillo blanco arriba a la izquierda y el color que se oscurece hacia el borde. */
function fondoDeBurbuja({ h, s, l }) {
  const sat = Math.round(s);
  const claro = Math.min(94, l + 24);
  const medio = Math.min(86, l + 8);
  const borde = Math.max(18, l - 12);
  return `radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.95) 0 9%, hsl(${Math.round(h)} ${sat}% ${claro}%) 10% 38%, `
    + `hsl(${Math.round(h)} ${sat}% ${medio}%) 70%, hsl(${Math.round(h)} ${sat}% ${borde}%) 100%)`;
}

function armarBurbujas(aleatorio) {
  const ancho = window.innerWidth;
  const alto = window.innerHeight;
  const celda = Math.min(130, Math.max(80, ancho / 9));
  const columnas = Math.ceil(ancho / celda) + 1;
  const filas = Math.ceil(alto / celda) + 1;
  const diametro = celda * 1.9; // más grande que la celda: entre todas tapan sin dejar huecos
  const base = hexAHsl(config.color);
  const nodos = [];
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      const b = document.createElement('span');
      b.className = 'burbuja';
      const d = diametro * (0.9 + aleatorio() * 0.3);
      const x = c * celda + (aleatorio() - 0.5) * celda * 0.3 - d / 2 + celda / 2;
      const y = f * celda + (aleatorio() - 0.5) * celda * 0.3 - d / 2 + celda / 2;
      // 'colores': un tono al azar por burbuja, vivo y claro; 'burbujas': siempre el color elegido
      const color = config.estilo === 'colores' ? { h: aleatorio() * 360, s: 88, l: 58 } : base;
      b.style.cssText = `left:${x}px;top:${y}px;width:${d}px;height:${d}px;background:${fondoDeBurbuja(color)}`;
      nodos.push(b);
    }
  }
  return nodos;
}

/** Las burbujas crecen y tapan la pantalla. Se resuelve cuando ya está tapada (o al instante si no hay animación). */
export function cubrir({ aleatorio = Math.random, rapida = false } = {}) {
  if (desactivada() || cubierta) return Promise.resolve();
  const t = rapida ? TIEMPOS.rapida : TIEMPOS.normal;
  cubierta = true;
  capa?.remove();
  capa = document.createElement('div');
  capa.className = 'burbujas cubre';
  capa.setAttribute('aria-hidden', 'true');
  const nodos = armarBurbujas(aleatorio);
  capa.append(...nodos);
  document.body.append(capa);
  const animaciones = nodos.map((b) => b.animate(
    [{ transform: 'scale(0)' }, { transform: 'scale(1.08)', offset: 0.75 }, { transform: 'scale(1)' }],
    { duration: t.duracion, delay: aleatorio() * t.retraso, easing: 'ease-out', fill: 'forwards' },
  ));
  return esperar(animaciones, t);
}

/** Las burbujas se encogen y dejan ver lo nuevo. No espera a que terminen (la pantalla ya se puede usar). */
export function descubrir({ aleatorio = Math.random, rapida = false } = {}) {
  if (!cubierta || !capa) { cubierta = false; return Promise.resolve(); }
  const t = rapida ? TIEMPOS.rapida : TIEMPOS.normal;
  const esta = capa;
  cubierta = false;
  esta.classList.remove('cubre'); // deja pasar los toques mientras se revela
  const quitar = () => { if (capa === esta) capa = null; esta.remove(); };
  const animaciones = [...esta.children].map((b) => b.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(0)' }],
    { duration: t.duracion, delay: aleatorio() * t.retraso, easing: 'ease-in', fill: 'forwards' },
  ));
  return esperar(animaciones, t).then(quitar, quitar);
}

/** Para el botón «Probar» de Ajustes: tapa, espera un instante y destapa. */
export async function probarTransicion() {
  await cubrir();
  await new Promise((r) => setTimeout(r, 150));
  await descubrir();
}
