// Router por hash (#/nino, #/adulto, ...).
// Cada vista es un módulo que exporta `montar(contenedor, { ruta, ir })`
// (puede devolver una función de limpieza) y, opcionalmente, `titulo`.

import { cubrir, descubrir } from './ui/transicion.js';

export function crearRouter({ contenedor, rutas, rutaInicial }) {
  let limpiar = null;
  let hayVista = false; // ya se mostró una pantalla: la siguiente entra con la transición de burbujas
  let generacion = 0;

  async function mostrar() {
    const miGeneracion = ++generacion;
    const ruta = location.hash.slice(1) || rutaInicial;
    const def = rutas.find((r) => ruta === r.ruta || ruta.startsWith(r.ruta + '/'));

    if (!def) { ir(rutaInicial, true); return; }
    if (def.guardia && !def.guardia(ruta)) { ir((typeof def.siNoPasa === 'function' ? def.siNoPasa() : def.siNoPasa) ?? rutaInicial, true); return; }

    // Entre pantallas, las burbujas tapan la vista mientras se carga la nueva (la primera carga de la app no lleva transición)
    const conTransicion = hayVista;
    let modulo;
    try {
      [modulo] = await Promise.all([def.cargar(), conTransicion ? cubrir() : null]);
    } catch (error) {
      console.error('No se pudo cargar la vista', ruta, error);
      descubrir();
      return;
    }
    if (miGeneracion !== generacion) return; // llegó otra navegación mientras cargaba

    if (limpiar) { limpiar(); limpiar = null; }
    contenedor.replaceChildren();
    document.title = modulo.titulo ?? 'Leo Conmigo';
    const resultado = modulo.montar(contenedor, { ruta, ir });
    limpiar = typeof resultado === 'function' ? resultado : null;
    contenedor.focus({ preventScroll: true });
    hayVista = true;
    descubrir(); // las burbujas se encogen y muestran la vista nueva
  }

  function ir(ruta, reemplazar = false) {
    const destino = '#' + ruta;
    if (location.hash === destino) { mostrar(); return; }
    if (reemplazar) location.replace(destino);
    else location.hash = destino;
  }

  window.addEventListener('hashchange', mostrar);
  mostrar();
  return { ir };
}
