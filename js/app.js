import { crearRouter } from './router.js';
import { iniciarPWA } from './pwa.js';
import { destinoSiNoPasa, puedeAbrirRutaAdulta } from './acceso.js';
import { pedirAlmacenamientoPersistente } from './hardware.js';
import { iniciarNube } from './nube.js';
import { iniciarNubeAlumno } from './nube-alumno.js';
import { programarInstalacionDeVoces } from './voces-etapas.js';

import { aplicarFondo } from './ui/fondo.js';
import { iniciarSaldo } from './ui/saldo.js';
import { aplicarColoresDeCajas } from './dev.js';
import { iniciarBotones } from './ui/botones.js';
import { iniciarParticulas } from './ui/particulas.js';

aplicarFondo();
aplicarColoresDeCajas();
iniciarBotones(); // squash and stretch, destello y sonido en todos los botones
iniciarParticulas(); // chispas de colores en cada toque
iniciarSaldo(); // el total de monedas, arriba a la derecha en las pantallas del niño
iniciarPWA();
iniciarNube(); // sincroniza en segundo plano si hay una cuenta de Google vinculada (no hace nada en un dispositivo de alumno)
iniciarNubeAlumno(); // en un dispositivo de alumno: sincroniza el aula (no hace nada en el del adulto)
pedirAlmacenamientoPersistente(); // que el navegador no borre las fotos, voces y progreso
programarInstalacionDeVoces(); // baja en segundo plano las voces de las palabras más usadas que el niño ya se ganó (por tramos)

const adulto = (ruta, modulo) => ({
  ruta,
  cargar: () => import(modulo),
  guardia: puedeAbrirRutaAdulta, // el alumno solo abre las del menú reducido (acceso.js)
  siNoPasa: destinoSiNoPasa,
});

crearRouter({
  contenedor: document.getElementById('vista'),
  rutaInicial: '/nino',
  // Las rutas más específicas van primero: '/adulto' también coincide con '/adulto/...'
  rutas: [
    { ruta: '/nino/sesion', cargar: () => import('./nino/sesion.js') },
    { ruta: '/nino/escritura', cargar: () => import('./nino/escritura.js') },
    { ruta: '/nino/premio', cargar: () => import('./nino/premio.js') },
    { ruta: '/nino/elegir', cargar: () => import('./nino/elegir.js') },
    { ruta: '/nino/tienda', cargar: () => import('./nino/tienda.js') },
    { ruta: '/nino/albumes', cargar: () => import('./nino/albumes.js') },
    { ruta: '/nino/calendario', cargar: () => import('./nino/calendario.js') },
    { ruta: '/nino/libros', cargar: () => import('./nino/libros.js') },
    { ruta: '/nino/libro', cargar: () => import('./nino/libros.js') },
    { ruta: '/nino', cargar: () => import('./nino/inicio.js') },
    adulto('/adulto/asistente', './adulto/asistente.js'),
    adulto('/adulto/perfiles', './adulto/perfiles.js'),
    adulto('/adulto/vocabulario', './adulto/vocabulario.js'),
    adulto('/adulto/palabra', './adulto/editor-palabra.js'),
    adulto('/adulto/frases', './adulto/frases.js'),
    adulto('/adulto/libros', './adulto/libros.js'),
    adulto('/adulto/escritura/progreso', './adulto/escritura-progreso.js'),
    adulto('/adulto/escritura', './adulto/escritura.js'),
    adulto('/adulto/progreso', './adulto/progreso.js'),
    adulto('/adulto/analisis', './adulto/analisis.js'),
    adulto('/adulto/ajustes', './adulto/ajustes.js'),
    adulto('/adulto/calendario', './adulto/calendario.js'),
    adulto('/adulto/revision-palabras', './adulto/revision-palabras.js'),
    adulto('/adulto/album', './adulto/album.js'),
    adulto('/adulto/fondo', './adulto/fondo.js'),
    adulto('/adulto/tienda', './adulto/tienda.js'),
    adulto('/adulto/respaldo', './adulto/respaldo.js'),
    adulto('/adulto/cuenta', './adulto/cuenta.js'),
    adulto('/adulto/alumnos', './adulto/alumnos.js'),
    adulto('/adulto/espacio', './adulto/espacio.js'),
    adulto('/adulto/ayuda', './adulto/ayuda.js'),
    adulto('/adulto/acerca', './adulto/acerca.js'),
    adulto('/adulto', './adulto/panel.js'),
  ],
});
