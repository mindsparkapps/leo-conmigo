# Plan de trabajo — «Leo Conmigo»

PWA para que un niño con síndrome de Down aprenda a leer en español, acompañado por un adulto (mamá, papá, educadora diferencial o fonoaudióloga).

> **Para quien programa (Sonnet):** este documento es la especificación completa. Trabaja **fase por fase, en orden**. No empieces una fase sin cerrar la anterior con su lista de aceptación. Las reglas pedagógicas de la sección 2 **no se negocian**: si una decisión técnica choca con ellas, ganan ellas. Si algo no está definido aquí, pregunta antes de inventar.

---

## 0. Decisiones abiertas (valores por defecto mientras el usuario no diga otra cosa)

| Tema | Por defecto |
|---|---|
| Nombre de la app / repo | «Leo Conmigo» / `mindsparkapps/leo-conmigo` |
| Edad del niño | 4–10 años, aún no lee |
| Dispositivo principal | Tablet o celular Android; también PC e iPhone/iPad |
| Variante del español | Chile (voz `es-CL`, vocabulario chileno: «auto», «pelota», «polera») |
| Tipo de letra | Minúscula de imprenta (Andika) |
| Perfiles | Varios niños por cuenta (útil si lo usa una terapeuta) |

---

## 1. Qué es y qué no es

**Es:** una app de sesiones cortas (5–10 min) que sigue el método de lectura global de María Victoria Troncoso y Mercedes del Cerro (*Síndrome de Down: lectura y escritura*), muy usado en Chile y España para niños con síndrome de Down. El niño aprende primero palabras completas con significado para él (su nombre, «mamá», su perro), luego frases, y solo después sílabas.

**Por qué ese método:** en el síndrome de Down la memoria y el procesamiento **visual** suelen ser un punto fuerte, mientras que la memoria auditiva de corto plazo y el lenguaje expresivo suelen ser más débiles. Por eso se lee primero «con los ojos» (reconocer la palabra entera como una imagen) y no se empieza por el deletreo fonético.

**No es:** un juego con puntajes, tiempos ni vidas. No reemplaza al adulto ni a los profesionales: el adulto elige y personaliza las palabras, y la app le muestra el avance.

---

## 2. Reglas pedagógicas (obligatorias)

1. **Aprendizaje sin error.** El niño nunca «pierde». Si toca una opción incorrecta:
   - la opción incorrecta se atenúa suavemente (sin sonido de error, sin cruz roja, sin vibración);
   - la correcta se ilumina y late, y se vuelve a decir la palabra;
   - el niño toca la correcta → elogio breve. El ensayo queda registrado como «con ayuda».
2. **Empezar fácil y subir de a poco.** Primero 2 opciones, luego 3, luego 4. Al principio los distractores son muy distintos (otra primera letra, otro largo); después, más parecidos.
3. **Palabras con significado personal primero.** Nombre del niño, familia, mascotas, comidas y juguetes favoritos, con **fotos reales** si es posible.
4. **Sesiones cortas.** Por defecto 8 ensayos (configurable 4–15). Sin cronómetro, sin límite de tiempo por ensayo.
5. **Éxito asegurado.** Cada sesión mezcla ~70 % de palabras en práctica y ~30 % de palabras ya dominadas. Como máximo 1–2 palabras nuevas por sesión; conjunto de trabajo de 3–5 palabras.
6. **Fatiga.** Si hay 3 errores seguidos, el siguiente ensayo es una palabra dominada con 2 opciones y la sesión termina con premio después de ese acierto.
7. **Apoyo visual siempre.** Todo lo que se dice se ve, y todo lo que se ve se puede escuchar tocándolo (muchos niños con síndrome de Down tienen pérdida auditiva).
8. **Pantalla tranquila.** Un solo foco por pantalla, sin animaciones de fondo, sin parpadeos, sin publicidad. Misma distribución en todas las actividades: modelo arriba, opciones abajo.
9. **Motricidad fina.** Solo toques simples (nada de arrastrar, doble toque ni mantener presionado en el modo niño). Objetivos táctiles grandes (mínimo 88 px, ideal 120 px), con separación generosa. Ignorar toques múltiples y repetidos en menos de 400 ms.
10. **Refuerzo positivo breve.** Elogio hablado corto y variado («¡Muy bien!», «¡Eso es!», «¡Lo lograste!») y una animación de ≤ 1,5 s. Al final de la sesión, una calcomanía para su álbum. La intensidad de las celebraciones es configurable (algunos niños se sobreestimulan).
11. **No se evalúa el habla.** Si se usa el micrófono, es solo para que el niño se escuche o para el adulto; nunca para decidir si acertó (la articulación suele ser difícil y no debe frustrar).

---

## 3. Progresión del aprendizaje

Las etapas siguen a Troncoso y del Cerro. Cada actividad tiene un código que se usa en el código fuente.

### Etapa 0 — Percepción y discriminación (pre-lectura)
Para niños que aún no emparejan bien. Se puede saltar desde el panel del adulto.

| Código | Actividad | Qué ve / hace el niño |
|---|---|---|
| `P1` | Imagen igual | Ve una imagen modelo; toca la imagen idéntica entre 2–4. |
| `P2` | Misma cosa | Ve una foto; toca el pictograma de lo mismo (foto de su perro → pictograma de perro). |
| `P3` | Clasificar | «¿Cuál es una comida?» — toca la imagen que corresponde a la categoría. |

### Etapa 1 — Lectura global de palabras (el núcleo de la app)

| Código | Actividad | Qué ve / hace el niño |
|---|---|---|
| `L1` | Palabra igual (con imagen) | Modelo: tarjeta con imagen + palabra. Toca la tarjeta con la **misma palabra** (las opciones también tienen imagen). |
| `L2` | Palabra igual (sin imagen) | Igual que L1, pero las opciones son solo palabras. Es emparejar formas, aún no leer. |
| `L3` | De la imagen a la palabra | Ve la imagen y escucha la palabra; toca la palabra escrita correcta. |
| `L4` | De la palabra a la imagen | Ve **solo la palabra escrita** (sin audio al inicio); toca la imagen correcta. **Esto ya es leer.** Si se equivoca, la ayuda incluye el audio. |
| `L5` | Escucho y elijo | Escucha la palabra; toca la palabra escrita entre 2–4 (sin imágenes). |
| `L6` | Leo en voz alta (asistida, opcional) | Ve la palabra; el niño la dice. El adulto toca un botón discreto ✓ / «otra vez» en una esquina. Solo se activa si el adulto lo habilita. |

**Orden por palabra:** L1 → L2 → L3 → L4 → L5. Una palabra pasa a la siguiente actividad cuando está *dominada* en la actual (ver §4). L4 es el criterio principal de «palabra leída».

### Etapa 2 — Frases
Se desbloquea cuando hay **≥ 10 palabras dominadas en L4**. Usa sustantivos ya dominados + un pequeño grupo de palabras de enlace que se enseñan igual que las palabras (por L1–L5): `come`, `bebe`, `duerme`, `juega`, `es`, `está`, `tiene`, `el`, `la`, `y`.

| Código | Actividad | Qué ve / hace el niño |
|---|---|---|
| `F1` | Frase igual | Modelo: frase con imagen. Toca la frase idéntica entre 2–3. |
| `F2` | Leo la frase | Ve la frase escrita («papá come pan»); toca la imagen que la representa. |
| `F3` | Armo la frase | Ve una imagen; toca las palabras **en orden** (aparecen en una franja de construcción). Sin arrastrar. Si toca la palabra equivocada, la correcta se ilumina. |
| `B1` | Mi libro | Libro personalizado: páginas con foto + frase corta creadas por el adulto. Lectura con resaltado palabra por palabra y audio al tocar. No se evalúa. |

### Etapa 3 — Sílabas
Se desbloquea cuando hay **≥ 20 palabras dominadas en L4** (el adulto puede adelantarla). Siempre parte de palabras que el niño ya conoce.

| Código | Actividad | Qué ve / hace el niño |
|---|---|---|
| `S1` | Descubro la sílaba | Ve una palabra conocida separada en sílabas por color («**ma**·má»); se resalta y suena «ma». Toca la palabra que **empieza igual** entre 2–3. |
| `S2` | Completo la palabra | Ve imagen + «__sa» (mesa); toca la sílaba que falta entre 2–4. |
| `S3` | Armo la palabra | Ve imagen; toca las sílabas en orden para formar la palabra. |
| `S4` | Palabra nueva | Lee una palabra **nunca vista** hecha con sílabas que ya domina; toca la imagen correcta. |

### Etapa 4 — Lectura con comprensión
Cuentos cortos (3–6 páginas, 1 frase por página) armados por el adulto o de una pequeña colección incluida. Al final, 1–2 preguntas con respuesta por imagen («¿Quién comió pan?»).

---

## 4. Motor de progreso (definición exacta)

Implementarlo como lógica **pura** en `js/core/progreso.js` y `js/core/sesion.js`, con pruebas.

**Estado por (perfil, palabra, actividad):** `nueva` → `practica` → `dominada`, más un historial de los últimos 10 ensayos `{fecha, correctoAlPrimerIntento, opciones}`.

- **Dominada:** acierto al primer intento en ≥ 4 de los últimos 5 ensayos de esa actividad, **en al menos 2 días distintos**.
- **Retroceso:** si una palabra dominada falla 2 veces seguidas en repaso, vuelve a `practica` (sin ningún aviso al niño).

**Número de opciones (por perfil y actividad):** empieza en 2. Sube 1 (máx. 4, o el máximo que fije el adulto) si la precisión al primer intento en los últimos 10 ensayos de esa actividad es ≥ 80 %. Baja 1 (mín. 2) si es < 50 %.

**Distractores:**
- Nivel fácil (2 opciones o precisión < 80 %): palabras con otra primera letra y largo distinto en ≥ 2 letras, de otra categoría.
- Nivel normal: cualquier palabra del vocabulario activo distinta de la objetivo.
- Nunca usar como distractor una palabra que el niño no haya visto en L1 al menos una vez.

**Repaso espaciado (palabras dominadas):** cajas tipo Leitner con intervalos de 1, 2, 4, 8 y 16 días. Acierto → sube de caja; error → vuelve a la caja 1.

**Armado de una sesión (`crearSesion(perfil, fecha)`):**
1. Tomar las palabras en `practica` (máx. 5) ordenadas por la más antigua sin practicar.
2. Si hay menos de 3 en práctica, introducir hasta 2 palabras nuevas del vocabulario en el orden que fijó el adulto.
3. Completar ~30 % con repasos vencidos según Leitner (si no hay, con dominadas al azar).
4. Para cada palabra, usar la actividad más baja no dominada de su etapa.
5. No repetir la misma palabra dos veces seguidas; no más de 3 ensayos seguidos de la misma actividad.
6. Primer y último ensayo: siempre algo que el niño hace bien.

**Desbloqueo de etapas:** automático según los umbrales de §3; el adulto puede forzar o bloquear cualquier etapa y marcar a mano una palabra como dominada o nueva.

### Decisiones de implementación (fase 2, ya en el código y con pruebas)

Precisan lo que arriba quedaba ambiguo. **Si hay que cambiar un umbral, se cambia en una constante de `js/core/` y su prueba, no en la interfaz.**

- **Dominio:** de los últimos 5 ensayos, ≥ 4 aciertos al primer intento y **esos aciertos** deben caer en ≥ 2 días distintos (con menos de 5 ensayos vale la misma regla). Por eso una palabra nunca se domina con un ensayo fallido.
- **Leitner:** un acierto solo sube de caja si el repaso estaba **vencido** (uno antes de tiempo no la adelanta); una dominada sin fecha de repaso (marcada a mano) cuenta como vencida. Un error vuelve a la caja 1 y se repasa al día siguiente. El retroceso a `practica` necesita 2 errores **seguidos** desde que está dominada (`fallosRepaso`).
- **Opciones:** la ventana de 10 ensayos se reinicia al cambiar de nivel. Los ensayos «fáciles» (primero, último y cierre por fatiga) **no cuentan** para el nivel. Mientras la ventana está vacía, el nivel se trata como fácil.
- **Quién está «en práctica»:** una palabra con historial (o dominada a mano) que aún no domina todas las actividades de la etapa. Al dominar L1 pasa a practicar L2, y así; sus actividades ya dominadas se siguen repasando.
- **Repasos:** primero todo lo vencido (los más atrasados antes, un repaso por palabra mientras se pueda) y solo después dominadas al azar. Si no hay nada nuevo que practicar, toda la sesión es repaso.
- **Orden:** ninguna palabra ocupa más de la mitad de la sesión (el sobrante se llena con repasos). El primer y el último ensayo se eligen entre los de mayor puntaje **que permitan cumplir las reglas de orden**. «Máximo 3 seguidos de la misma actividad» se cumple siempre que sea posible; en las primeras sesiones todo es L1 y es imposible (se comprobó por fuerza bruta que el orden elegido es el mejor que existe).
- **Ensayo «fácil»:** solo si lo que el niño hace bien existe de verdad (repaso o práctica con ≥ 60 % de aciertos); entonces se muestra con 2 opciones. En la primera sesión no hay nada así y ningún ensayo se marca fácil.
- **Una sola opción:** mientras el niño no ha visto ninguna otra palabra, un ensayo puede tener 1 sola opción (`opciones: 1`): la pantalla muestra solo la tarjeta («Toca la palabra»). Nunca se inventan distractores sin ver.
- **Fatiga:** con 3 errores seguidos el siguiente ensayo sale de `plan.reservaFacil` (hasta 3 palabras ya dominadas con 2 opciones) y la sesión termina al completarlo, aunque falle. Si no hay nada dominado, termina al instante. Se activa una sola vez por sesión.
- **Ritmo medido con un niño simulado** (`tests/simulador.js`, 14 palabras, 6 sesiones por semana): un niño «lento» (acierta 40 % al empezar) lee (L4) ~3 palabras en 4 semanas, ~6 en 8 y ~10 en 12 (la etapa 2 se abre hacia la semana 12); uno «medio» llega a 13–14 en 12 semanas; uno «rápido» abre la etapa 2 hacia la semana 9. Es un ritmo prudente a propósito; **afinarlo con datos reales es parte de la fase 10**.

---

## 5. Experiencia de uso

### Modo niño
- **Inicio:** foto o avatar del niño con su nombre escrito (es la primera palabra que verá a diario) y un solo botón grande ▶. Debajo, el álbum de calcomanías.
- **Ensayo:** modelo arriba (centrado, grande), opciones abajo en fila o cuadrícula 2×2. Ícono de altavoz grande para volver a escuchar. Sin textos de instrucción escritos: la consigna se dice en voz alta («Toca la que es igual»).
- **Fin de sesión:** celebración + calcomanía nueva + vuelta al inicio. No se muestran números ni porcentajes.
- **Sin salidas accidentales:** ningún enlace externo, sin menú. Para salir al modo adulto: **mantener presionado 3 s** el ícono de candado de una esquina y luego resolver una suma simple de dos cifras.
- En la ayuda del adulto, explicar cómo activar «Fijar pantalla» (Android) o «Acceso guiado» (iPhone/iPad).

### Modo adulto
- **Perfiles:** crear, editar, cambiar entre niños.
- **Primer uso (asistente):** nombre del niño, foto (cámara o galería), familiares y mascotas con foto, gustos. De ahí salen las primeras 5–8 palabras.
- **Vocabulario:** lista de palabras con imagen, audio, categoría y estado. Agregar palabra: escribir el texto → elegir imagen (foto propia, pictograma ARASAAC o emoji de respaldo) → grabar audio con su voz (recomendado) o usar voz sintética → revisar la división en sílabas propuesta (editable: «ma-má»). Reordenar la cola de palabras nuevas.
- **Frases y libros:** editor simple de frases (elegir palabras dominadas) y de libros (páginas con foto + frase).
- **Progreso:** tabla por palabra (estado en cada actividad), precisión por semana en un gráfico de barras SVG simple (sin librerías), historial de sesiones (fecha, duración, ensayos, aciertos al primer intento), palabras leídas totales.
- **Ajustes por perfil:** ensayos por sesión, máximo de opciones, actividades habilitadas, etapa inicial, mayúsculas o minúsculas, tamaño de letra, velocidad de voz, sonido, intensidad de celebraciones, alto contraste, habilitar `L6`.
- **Cuenta:** iniciar/cerrar sesión con Google, estado de sincronización, exportar/importar respaldo JSON.

### Diseño visual
- Letra **Andika** (SIL, licencia OFL), diseñada para alfabetización: «a» y «g» de un solo piso. Alojarla en `fonts/` (woff2), no cargarla desde Google Fonts, para que funcione sin conexión.
- Palabras en tarjetas: texto negro sobre fondo blanco o crema, mínimo 56 px en celular y 80 px en tablet; sin cursivas, sin sombras, sin degradados detrás del texto.
- Paleta calma (azules y verdes suaves); un único color de resalte para la ayuda (amarillo cálido) y uno para el acierto (verde). Nunca rojo para errores.
- Respetar `prefers-reduced-motion`.
- Orientación: funciona en vertical y horizontal; en tablet horizontal las opciones van en fila.

---

## 6. Audio, imágenes y hardware

**Voz:**
1. Prioridad: grabación del adulto (`MediaRecorder`; elegir el formato con `MediaRecorder.isTypeSupported`: `audio/webm;codecs=opus` en Chrome/Android, `audio/mp4` en Safari).
2. Respaldo: `speechSynthesis` con voz `es-CL` → `es-419` / `es-US` / `es-MX` → `es-ES` → cualquier `es-*`. Las voces cargan de forma asíncrona (`voiceschanged`). En iPhone el primer audio debe ir después de un toque del usuario: el botón ▶ de inicio sirve para «desbloquear» el audio.
3. Frases de consigna y elogios: también con voz sintética, o grabables por el adulto en Ajustes.

**Imágenes:**
- Fotos propias: `<input type="file" accept="image/*" capture="environment">`, recortar a cuadrado y reducir a 512×512 con `canvas`, guardar como WebP (JPEG si no hay soporte).
- Pictogramas **ARASAAC** (los más usados en Chile y España para necesidades educativas especiales). Buscar por texto en español con su API pública y **descargar la imagen a IndexedDB** al elegirla, para que funcione sin conexión. Verificar los endpoints vigentes en https://arasaac.org/developers/api (hoy: `https://api.arasaac.org/v1/pictograms/es/search/{texto}` y la imagen en `https://static.arasaac.org/pictograms/{id}/{id}_500.png`).
- Licencia ARASAAC: CC BY-NC-SA. Mostrar en «Acerca de»: *«Los símbolos pictográficos utilizados son propiedad del Gobierno de Aragón y han sido creados por Sergio Palao para ARASAAC (https://arasaac.org), que los distribuye bajo Licencia Creative Commons BY-NC-SA.»* La app no puede ser comercial mientras use ARASAAC.
- Respaldo sin conexión: emoji asociado en el vocabulario inicial.

**Hardware (siempre con detección de soporte y alternativa):** cámara (fotos), micrófono (grabar palabras), `navigator.vibrate` muy breve solo en aciertos y desactivable (no existe en iPhone), `navigator.storage.persist()` al iniciar para evitar que el navegador borre los datos.

---

## 7. Arquitectura técnica

Sigue el estándar de las apps MindSpark (igual que ZenBan y ApiTrack): app estática sin paso de compilación, HTML + CSS + JavaScript con módulos ES, IndexedDB local, login con Google Identity Services y datos en la carpeta oculta `appDataFolder` del Drive del usuario. **Si el código de ZenBan o ApiTrack está disponible, copiar su patrón de `auth.js`, `drive.js` y `store.js` en vez de reescribirlo.**

### Estructura

```
index.html
manifest.webmanifest
sw.js
fonts/            Andika-Regular.woff2, Andika-Bold.woff2, OFL.txt
icons/            192, 512 y 512-maskable
css/app.css
data/vocabulario-inicial.json
data/cuentos-iniciales.json (3 cuentos de ejemplo con preguntas)
data/calcomanias/ (12 SVG propios, simples, sin rojo)
js/
  config.js       CLIENT_ID del cliente OAuth "MindSpark", versión de la app
  app.js          arranque, router por hash (#/nino, #/adulto/...)
  auth.js         login Google (Identity Services) y renovación del token en silencio
  drive.js        cliente de Drive en appDataFolder: listar, leer, crear, actualizar, borrar
  store.js        IndexedDB + cola de sincronización
  respaldo.js     exportarTodo / importarTodo sobre el almacén (la lógica pura está en core/respaldo.js)
  sync.js         sincronizador: une el almacén y Drive (la fusión pura está en core/sync.js)
  nube.js         estado de la cuenta y la sincronización, acciones y disparadores automáticos
  hardware.js     galería/cámara (elegirImagen), grabadora de voz, vibración, almacenamiento persistente
  imagenes.js     recorte cuadrado a 512 px y WebP (JPEG de respaldo)
  audio.js        reproducir grabación o voz sintética (es-CL → es-419 → es-US → es-MX → es-ES), consignas, elogios
  pictos.js       búsqueda y descarga de ARASAAC
  medios.js       guardar/borrar fotos y audios (Blob) y sus URLs para mostrarlos
  contexto.js     almacén compartido y perfil activo
  core/           LÓGICA PURA, sin DOM (probada con `npm test`)
    azar.js       azar reproducible (semilla), barajar
    id.js         UUID v4
    modelos.js    ajustes por defecto y normalización, nuevoPerfil, nuevaPalabra
    etapas.js     actividades por etapa y desbloqueo de etapas
    silabas.js    división silábica del español
    progreso.js   estados, dominio, opciones, Leitner
    sesion.js     crearSesion(), iniciarCurso(), registrarRespuesta() (fatiga)
    distractores.js
    suma.js       suma de control del candado
    intento.js    un ensayo del niño: toques, ayuda sin error, bloqueo de 400 ms
    controlador.js la sesión del niño (une motor + actividades + toques); no toca DOM ni almacén
    elogios.js    elogios hablados, sin repetir el anterior
    calcomanias.js catálogo de 12 calcomanías y cuál toca ganar
    estadisticas.js estado por palabra, tabla, precisión semanal, historial, marcado manual
    respaldo.js   copia de seguridad: armar, validar, decodificar y fusionar (sin DOM)
    vocabulario.js categorías, orden, sílabas editables, palabras del asistente
    frases.js     frases y libros: validar, texto, collage, elementos del motor, páginas legibles
    sync.js       fusión por updatedAt, documento de Drive, plan de imágenes y audios (sin red)
    silabeo.js    etapa 3: anota las palabras para S1–S4 (leídas, compañeras, palabras nuevas), sílabas distractoras
    cuentos.js    etapa 4: preguntas de comprensión y cuentos de ejemplo
  actividades/    comun.js (armarEnsayo sin DOM + renderEnsayo), indice.js, secuencia.js («armo la frase»),
                  P1–P3, L1–L6, F1–F3, S1–S4
  ui/             dom.js (el), candado.js, adulto.js (cabecera, errores, campo), miniatura.js,
                  selector-foto.js, carta.js, boton-audio.js, ajustar-texto.js, grafico-semanal.js
  nino/           inicio.js (con el álbum y el botón de libros), sesion.js, premio.js, libros.js (estante y lectura)
  adulto/         panel.js, asistente.js, perfiles.js, vocabulario.js, editor-palabra.js,
                  frases.js, libros.js, progreso.js, ajustes.js, respaldo.js, cuenta.js (Google y sincronización)
tests/            *.test.js para js/core, drive, sync y auth (node --test) + ayudas.js, escenarios.js, jugar.js,
                  memoria.js (almacén en memoria) y drive-falso.js (Drive simulado) como apoyo
  navegador/      store.html (IndexedDB real) y actividades.html (ver cada actividad con datos de ejemplo:
                  ?a=F3&n=3&ayuda&largo&mayus&grande); se abren en el servidor local
```

### Interfaz común de actividades

```js
// js/actividades/L4.js
export default {
  id: 'L4',
  etapa: 1,
  nombre: 'De la palabra a la imagen',
  consigna: 'Lee y toca el dibujo',          // se dice en voz alta
  // Devuelve un ensayo serializable, sin DOM:
  crearEnsayo({ objetivo, distractores, ajustes }) {
    return { actividad: 'L4', modelo: {...}, opciones: [...], correctaId, audioInicial: false };
  },
  // Dibuja el ensayo y avisa cada toque; la ayuda sin error la maneja ui/ (común a todas)
  render(contenedor, ensayo, { onRespuesta }) { ... }
};
```

El motor de sesión no conoce los detalles de cada actividad: pide un ensayo, lo muestra, recibe `{correctoAlPrimerIntento, intentos, ms}` y actualiza el progreso. La lógica de «ayuda sin error» (§2.1) vive en un único lugar compartido.

### Modelo de datos

Todo registro tiene `id` (UUID), `updatedAt` (ISO) y `deleted` (booleano) para la sincronización.

```js
perfil     { id, nombre, fotoMedioId, fechaNacimiento?, ajustes:{...}, etapaActual, creado }
palabra    { id, perfilId, texto, silabas:['ma','má'], categoria, tipo:'sustantivo'|'enlace',
             medioImagenId?, medioSimboloId?, arasaacId?, emoji?, medioAudioId?, busquedaPicto?, orden, activa }
             // orden = cola de introducción (la fija el adulto); busquedaPicto = texto para buscar su pictograma
             // medioSimboloId = pictograma «de apoyo» junto a la foto (P2); el emoji sirve de símbolo si no hay pictograma
progreso   { id: `${perfilId}:${elementoId}:${actividad}`, perfilId, elementoId, actividad, estado,
             historial:[{ fecha, correctoAlPrimerIntento, opciones }] (últimos 10), cajaLeitner (1-5),
             proximoRepaso ('AAAA-MM-DD' o null), fallosRepaso }
             // elementoId = id de una palabra (etapas 0, 1 y 3) o de una frase (etapa 2)
nivel      { id: `${perfilId}:${actividad}`, perfilId, actividad, opciones (2-4), ultimos:[true|false] (ventana de 10) }
frase      { id, perfilId, palabraIds:[...] (2 a 6), texto, medioImagenId? (sin ella se usa un collage), orden, activa }
libro      { id, perfilId, titulo, paginas:[{ medioImagenId?, fraseId }] (1 a 10), preguntas?:[{ texto, correctaId, distractorIds }] (0 a 2; con ellas es un cuento), creado }
ajustes    (dentro del perfil) + etapasForzadas:[0-3], etapasBloqueadas:[0-3], habilitarL6; el perfil guarda etapaActual
sesion     { id, perfilId, inicio, fin, fatiga, ensayos:[{ elementoId, actividad, tipo, esFacil, correctoAlPrimerIntento, intentos, ms }] }
calcomania { id, perfilId, codigo, fecha }
medio      { id, tipo:'imagen'|'audio', mime, blob (solo local), driveFileId?, subido }
```

**IndexedDB:** un *object store* por entidad + `colaSync` (una fila por registro cambiado, con su fecha) + `meta`. El borrado es suave (`deleted: true`). `store.js` ya ofrece `guardar`, `guardarVarios` (atómico), `obtener`, `listar`, `borrar`, `importar` (sin tocar `updatedAt` ni la cola: para la sincronización y los respaldos), `pendientesSync`, `limpiarCola` (no pierde ediciones hechas mientras se subía) y `leerMeta`/`escribirMeta`.
**Drive:** `data.json` con todo excepto los `blob`; cada medio como archivo aparte en `appDataFolder` llamado `medio-<id>.<ext>`. Al sincronizar, subir medios pendientes y bajar bajo demanda los que falten en ese dispositivo.

### División silábica (`core/silabas.js`)
Implementar las reglas del español: grupos inseparables `pr br tr dr cr gr fr pl bl cl gl fl`; dígrafos `ch ll rr qu gu`; una consonante entre vocales va con la siguiente; diptongos (débil + fuerte o débil + débil) juntos; hiatos (dos fuertes `a e o`, o débil tildada `í ú`) separados; `h` intercalada no impide diptongo. El adulto siempre puede corregir el resultado. Pruebas con al menos 40 palabras, entre ellas: mamá, papá, perro, casa, pelota, leche, chocolate, llave, guitarra, queso, agua, auto, oreja, maíz, tía, flor, plátano, bicicleta, zanahoria, cuaderno.

### Service worker
Precachear el *shell* (HTML, CSS, JS, fuentes, íconos, vocabulario inicial, calcomanías). Responder desde caché y actualizar en segundo plano. **Nunca** cachear `googleapis.com`, `accounts.google.com` ni `api.arasaac.org` (las imágenes de ARASAAC se guardan en IndexedDB a propósito). Versionar la caché con `config.js` y avisar al adulto, no al niño, cuando hay versión nueva.

### Privacidad
Fotos y voz del niño se guardan solo en el dispositivo y en el Drive del adulto (`appDataFolder`). Sin analítica ni terceros, salvo Google (login y Drive) y ARASAAC (solo se envía el texto buscado). Indicarlo en «Acerca de».

---

## 8. Vocabulario inicial (`data/vocabulario-inicial.json`)

El asistente de primer uso agrega primero las palabras personales (nombre del niño, familia, mascotas). Además ofrece estas, que el adulto puede quitar o reordenar. Se priorizan palabras concretas, cortas y de sílabas simples.

- **Personas:** mamá, papá, tata, abuela, bebé, nene, nena
- **Cuerpo:** mano, pie, boca, ojo, nariz
- **Comida:** pan, agua, leche, sopa, queso, manzana, plátano, jugo
- **Casa:** casa, cama, mesa, silla, taza, puerta
- **Animales:** perro, gato, pato, vaca, oso, pez
- **Juguetes y cosas:** pelota, auto, globo, muñeca, libro, polera
- **Enlace (etapa 2):** come, bebe, duerme, juega, es, está, tiene, el, la, y

Cada entrada: `{ texto, silabas, categoria, tipo, emoji, arasaacBusqueda }`.

---

## 9. Fases de trabajo

Cada fase termina con un commit y con su lista de aceptación verificada en el navegador (y en el celular cuando corresponda). Hasta la fase 7 la app funciona completa **sin cuenta de Google**, solo con datos locales.

### Fase 1 — Esqueleto PWA ✔ hecha
- `index.html`, `manifest.webmanifest`, `sw.js`, íconos, `css/app.css` con variables de diseño, fuente Andika local, router por hash con vistas vacías de modo niño y modo adulto, candado de salida del modo niño.
- **Acepta si:** se instala en Android y PC; abre sin conexión; el candado exige 3 s + suma; Lighthouse PWA sin errores.

### Fase 2 — Datos locales y lógica pura ✔ hecha
- `store.js` (IndexedDB con todas las entidades), `core/silabas.js`, `core/progreso.js`, `core/distractores.js`, `core/sesion.js` con pruebas en `tests/` (`npm test`; el almacén se prueba abriendo `/tests/navegador/store.html`).
- **Acepta si:** todas las pruebas pasan, incluyendo: dominio en 2 días distintos, subida y bajada de opciones, Leitner, regla de fatiga, primer y último ensayo fáciles, ninguna palabra repetida seguida, sílabas de las 40 palabras de prueba.

### Fase 3 — Modo adulto: perfiles y vocabulario ✔ hecha
- Asistente de primer uso, perfiles, lista y editor de palabras (foto con cámara, ARASAAC, emoji; grabación de audio; sílabas editables), carga del vocabulario inicial, `audio.js`, `pictos.js`, `hardware.js`.
- **Acepta si:** se crea un perfil con foto; se agrega una palabra con foto propia y voz grabada, y otra con pictograma ARASAAC y voz sintética `es-CL`; todo sigue disponible sin conexión; en un navegador sin cámara o micrófono la app no se rompe y lo explica.
- **Decisiones de implementación (ya en el código):**
  - **Palabras repetidas:** se comparan sin distinguir mayúsculas pero **respetando las tildes** (`clavePalabra`): «bebé» (persona) y «bebe» (verbo) son palabras distintas y conviven. Los distractores, en cambio, sí evitan palabras que solo difieren en la tilde.
  - **Asistente (3 pasos):** nombre y foto del niño → su gente y sus cosas (con foto) → lista inicial. Orden de introducción: el nombre del niño, su gente, y luego el catálogo. Las palabras de **enlace** vienen desmarcadas (se usan en la etapa 2). La foto del niño se guarda dos veces (perfil y palabra) para que borrar una no afecte a la otra. Si un intento falla a medias, el siguiente reutiliza el mismo perfil.
  - **Imágenes:** foto → cuadrado de hasta 512 px en WebP (JPEG si no hay soporte); pictograma → PNG de 500 px descargado a IndexedDB (sin conexión después). Se descartan pictogramas con violencia o contenido sexual. Al reemplazar o quitar una imagen o voz, el medio viejo queda marcado como borrado y **se libera su contenido**.
  - **Voz:** la grabación del adulto tiene prioridad (máx. 8 s); si no hay, voz sintética con la mejor voz en español del dispositivo (es-CL → es-419 → es-US → es-MX → es-ES) y se le dice al adulto cuál es. Si no hay grabación ni voz sintética, el editor avisa que la palabra no tendrá sonido.
  - **Sin hardware:** sin micrófono, sin permiso, con el micrófono ocupado, sin `MediaRecorder`, sin conexión segura, sin voz sintética, sin red para ARASAAC o al cancelar la cámara: cada caso muestra un mensaje claro y la app sigue funcionando.
  - **Rutas del modo adulto:** `#/adulto` (panel), `/asistente`, `/perfiles`, `/vocabulario`, `/palabra/nueva` y `/palabra/<id>`; todas exigen haber pasado el candado.
  - El progreso por palabra en la lista de vocabulario y los ajustes del perfil se hicieron en la fase 5.

### Fase 4 — Modo niño y etapa 1 (L1–L5) ✔ hecha
- Inicio del niño, motor de sesión conectado a la interfaz, actividades L1–L5, ayuda sin error compartida, elogios, fin de sesión con calcomanía, álbum.
- **Acepta si:** una sesión completa de 8 ensayos se juega solo con toques; un error nunca produce sonido ni color de error; toques dobles rápidos no cuentan dos veces; las opciones pasan de 2 a 3 tras buenos resultados; todo se ve bien en celular vertical y tablet horizontal.
- **Decisiones de implementación (ya en el código):**
  - **Arquitectura:** las reglas viven en `core/controlador.js` y `core/intento.js` (sin DOM, probadas en Node); `nino/sesion.js` solo dibuja y ejecuta efectos (voz, vibración, guardado). `crearEnsayo` de cada actividad también es puro; el dibujado (`renderEnsayo`) es común a L1–L5, así la ayuda sin error vive en un solo lugar.
  - **Toques:** se ignora todo toque a menos de 400 ms del anterior y los primeros 400 ms de cada ensayo (el dedo puede venir del anterior); volver a tocar una opción ya atenuada no es otro error. Un segundo dedo se ignora solo si es un puntero real no primario: un clic de teclado, pulsador o lector de pantalla siempre vale.
  - **Ayuda sin error:** la opción equivocada se atenúa (borde neutro, nunca rojo), la correcta se pone amarilla y late (con movimiento reducido, borde grueso fijo), se repite la palabra y no hay sonido de error ni vibración. En **L4** el audio no existe al inicio y aparece recién tras un error.
  - **Consigna y voz:** la consigna se dice solo la primera vez de cada actividad en la sesión; después, solo la palabra. Tocar el modelo o el altavoz repite la palabra. La primera vez que el niño usa la app el ensayo tiene **una sola opción** (aún no ha visto otras palabras) y se resuelve con un toque.
  - **Posición de la correcta:** nunca cae 3 veces seguidas en el mismo lugar.
  - **Celebración (ajuste `intensidadCelebracion`):** `normal` = elogio + ⭐ + salto + vibración de 40 ms, pausa de 1,4 s; `suave` = elogio y resaltado verde, 0,7 s; `ninguna` = sin elogio ni vibración. `sonido: false` silencia consignas y elogios, pero **no** las palabras (L3 y L5 no funcionarían).
  - **Qué se practica:** solo palabras activas con imagen o emoji; las demás no salen (ni como distractores) y la lista de vocabulario las marca «Sin imagen».
  - **Guardado:** progreso y nivel se guardan tras cada ensayo; la sesión se guarda al terminar o si un adulto la interrumpe; la calcomanía solo si la sesión termina (también por fatiga). `ms` = tiempo hasta acertar.
  - **Pantalla:** vertical = modelo arriba y opciones abajo (2 columnas con imágenes, 1 con solo palabras); horizontal ancho = opciones en una fila; celular acostado (<520 px de alto) = modelo a la izquierda y opciones a la derecha, sin desplazar. Las palabras largas se achican hasta 28 px para caber (única excepción al mínimo de 56 px).
  - **Álbum:** 12 calcomanías SVG propias; las no ganadas son un círculo punteado neutro. Una etapa sin actividades hechas todavía usa L1–L5.
  - Los ajustes `mayusculas`, `tamanoLetra`, `altoContraste`, `velocidadVoz` y `vibracion` ya se aplican si existen en el perfil (su pantalla de edición se hizo en la fase 5).

### Fase 5 — Panel de progreso y ajustes ✔ hecha
- Tabla por palabra, gráfico semanal SVG, historial de sesiones, todos los ajustes de §5, desbloqueo y marcado manual, exportar/importar JSON.
- **Acepta si:** cada ajuste cambia de verdad el comportamiento de la sesión siguiente; exportar y luego importar en un perfil vacío deja todo igual.
- **Decisiones de implementación (ya en el código):**
  - **Progreso (`#/adulto/progreso`):** resumen (palabras leídas = dominadas en L4, en práctica, sesiones, última sesión); gráfico de barras de aciertos al primer intento de las últimas 8 semanas (lunes a domingo, hora local; semana sin sesiones = línea punteada) con resumen accesible; tabla palabra × L1–L5 (✓ dominada, `3/5` en práctica = aciertos sin ayuda / ensayos, `·` sin empezar) con filtro por estado; últimas 20 sesiones con duración, ensayos y aciertos sin ayuda. El estado general de cada palabra (Nueva, En práctica, Leída, Completa) también aparece en la lista de Vocabulario.
  - **Marcado manual:** «Ya la sabe» deja la palabra dominada en L1–L5 sin fecha de repaso (se repasa en la próxima sesión) y conserva su historial; «Empezar de nuevo» (con confirmación) borra su progreso y vuelve a ser nueva.
  - **Ajustes (`#/adulto/ajustes`):** ensayos por sesión (4–15), máximo de opciones (2–4), actividades que se usan (al menos una), mayúsculas, tamaño de letra, alto contraste (con vista previa), consignas y felicitaciones habladas, velocidad de la voz (con botón de prueba), vibración y celebración (normal, suave, ninguna). Se guardan en `perfil.ajustes` y rigen desde la sesión siguiente.
  - **Se dejó para la fase 6 a propósito** (no tendrían ningún efecto hoy, serían botones muertos): elegir la etapa inicial, forzar o bloquear etapas (`etapasDesbloqueadas` ya lo soporta) y habilitar L6. *(Hecho en la fase 6.)*
  - **Copia de seguridad (`#/adulto/respaldo`):** un JSON con todos los niños y sus datos, **incluidas fotos y voces** en base64 (sin ellas restaurar dejaría palabras sin imagen ni sonido). Al restaurar no se borra nada: se suma lo que falta y, si un registro está en los dos lados, gana el más reciente (`updatedAt`); restaurar dos veces no cambia nada; un archivo dañado se rechaza **antes** de escribir. No viajan los registros borrados. El inicio de sesión con Google y la sincronización (fase 7) irán en una pantalla «Cuenta».
  - **Almacén más robusto:** si otra pestaña actualiza o borra la base, la conexión se cierra y `contexto.js` la reabre sola en la siguiente llamada (antes quedaba rota hasta recargar).

### Fase 6 — Etapa 0, frases y libros (P1–P3, F1–F3, B1, L6) ✔ hecha
- **Acepta si:** la etapa 2 se desbloquea sola con 10 palabras dominadas en L4; F3 se resuelve solo con toques; un libro de 4 páginas creado por el adulto se lee con resaltado y audio.
- **Decisiones de implementación (ya en el código):**
  - **Etapa que se practica:** la elige el adulto (`perfil.etapaActual`, en Ajustes › Las etapas); el desbloqueo es automático (etapa 2 con 10 palabras dominadas en L4). Se puede **abrir ya** la etapa 2 o **bloquear** cualquiera (`ajustes.etapasForzadas/Bloqueadas`; si una está en las dos listas, se abre). Si la elegida está cerrada o no hay nada que practicar (p. ej. sin frases), se baja a la anterior (`etapaEfectiva` y el respaldo del controlador). La etapa 3 aún no existe (`ETAPAS_HECHAS = [0, 1, 2]`).
  - **Etapa 0:** P1 «toca la imagen igual» (foto con foto/emoji), P2 «misma cosa» (foto con su dibujo: solo palabras con foto **y** símbolo —pictograma de apoyo o emoji—), P3 «¿cuál es…?» (clasificar por categoría; solo palabras de las 6 categorías con pregunta y distractores de otra categoría). Cada actividad puede declarar `aplicaA`, `esOpcionValida` y `reglas`; el motor las respeta.
  - **Etapa 2 (frases):** una frase es un «elemento» del motor igual que una palabra (`frasesComoElementos`; el progreso usa su id). F1 igualar frase, F2 leer la frase y tocar su dibujo, **F3 «armo la frase»**: se tocan las palabras en orden, sin arrastrar; una ficha equivocada se atenúa (nunca rojo ni vibración), se ilumina la siguiente, y las atenuadas vuelven a poder usarse tras el próximo acierto. Con 3 y 4 opciones se suman 1 y 2 palabras de relleno tomadas de otras frases. La frase se dice palabra por palabra (con la voz grabada de cada una si existe).
  - **Frase sin foto propia:** se muestra un collage con los dibujos de hasta 3 de sus palabras. Una frase solo se practica si todas sus palabras existen y hay algo que mostrar.
  - **L6 «Leo en voz alta»:** solo con el interruptor de Ajustes, solo con palabras ya dominadas en L4, como máximo 2 por sesión y nunca primero ni último. El adulto toca ↻ «otra vez» o ✓ «lo leyó» en las esquinas de abajo; la app no evalúa la voz. No mueve el nivel de opciones.
  - **Libros (B1):** el adulto arma libros de 1 a 10 páginas (frase + foto opcional; sin foto se usa la de la frase o el collage). El niño los ve desde un botón junto al ▶ (solo si hay alguno legible), elige uno en el estante y lo lee: tocar la foto o el altavoz lee la frase resaltando cada palabra, tocar una palabra la dice sola; ◀ ▶ con bloqueo de 400 ms. No se evalúa nada.
  - **Editor de palabra:** la foto y el emoji ya son independientes (antes elegir un emoji borraba la foto); se puede guardar un pictograma de ARASAAC como «dibujo para emparejar» (`medioSimboloId`).
  - **Adulto:** `#/adulto/frases` (elegir palabras en orden, foto opcional, editar, pausar, quitar) y `#/adulto/libros` (páginas con frase y foto, subir/bajar, quitar); progreso muestra «Otras actividades» (P1–P3, F1–F3, L6).
  - **Pendiente para la fase 8:** etapa 3 (sílabas) y etapa 4.

### Fase 7 — Login con Google y sincronización con Drive ✔ hecha (falta el `CLIENT_ID` real y probar con Google de verdad)
- `auth.js`, `drive.js`, `sync.js` según el estándar MindSpark (alcance `drive.appdata`), indicador de estado (sincronizado / pendiente / sin conexión), subida y bajada de medios.
- **Acepta si:** una palabra con foto y audio creada en el PC aparece con su foto y audio en el celular; una sesión jugada sin conexión se sube al reconectar; dos cambios al mismo registro se resuelven por el `updatedAt` más reciente; un borrado en un equipo se refleja en el otro.
- **Decisiones de implementación (ya en el código):**
  - **No había código de ZenBan ni de ApiTrack a mano**, así que se siguió la guía del estándar MindSpark. El `CLIENT_ID` de `js/config.js` está **vacío**: mientras no se complete, «Cuenta de Google» avisa que falta configurarlo y la app funciona igual solo en el dispositivo. Hay que agregar `https://mindsparkapps.github.io` y el `localhost` de pruebas como orígenes autorizados del cliente.
  - **Piezas:** `core/sync.js` (fusión y plan de medios, puro), `drive.js` (cliente de Drive con el token en la cabecera y un reintento tras un 401), `auth.js` (Google Identity Services; el token solo vive en memoria; solo se recuerda el correo de la cuenta), `sync.js` (un sincronizador que une almacén y Drive, una ejecución a la vez), `nube.js` (estado observable, acciones y disparadores automáticos) y `adulto/cuenta.js` (pantalla `#/adulto/cuenta`; el panel muestra el estado).
  - **Drive:** `data.json` con todos los registros, **también los borrados** y sin el contenido de imágenes y audios, y un archivo `medio-<id>.<ext>` por cada uno. Se suben primero los archivos y al final `data.json`.
  - **Fusión:** registro por registro gana el `updatedAt` más reciente; lo que solo está en un lado se agrega al otro; nada local se borra al fusionar. Si dos dispositivos suben a la vez, el siguiente sync de cada uno repara la diferencia. Un `data.json` dañado o de una versión más nueva **nunca se pisa**: se avisa.
  - **Seguridad ante fallos y cambios en curso:** la cola solo se limpia al terminar bien y solo lo que no cambió mientras tanto; un registro que cambió aquí durante la sincronización no se pisa con el de Drive. Lo traído de Drive no entra en la cola (no se vuelve a subir).
  - **Medios:** se bajan todos al sincronizar (no «bajo demanda»): el uso sin conexión necesita las fotos y voces en el dispositivo. Si un archivo falta en Drive y en todos los dispositivos, se avisa en la pantalla.
  - **Disparadores:** al abrir la app, al volver la conexión, al volver a la app y cada 15 s si hay cambios por subir; nunca durante una sesión del niño. **En modo niño jamás se abre una ventana de Google**: solo se sincroniza si todavía hay un token vigente; renovar la sesión (que puede abrir una ventana) solo ocurre con el modo adulto abierto o con un toque del adulto.
  - **Estados:** sincronizado, sincronizando, cambios por subir, sin conexión, hay que volver a iniciar sesión, error, sin cuenta y sin configurar (sin rojo). Cerrar sesión revoca el token y olvida la cuenta, pero **los datos del dispositivo se quedan**.
  - **Privacidad:** el panel del adulto explica qué se guarda y dónde (nota de privacidad); la página «Acerca de» completa sigue en la fase 9.
  - **Probado con un Drive y un Google simulados** (`tests/drive-falso.js`, `tests/memoria.js`): sincronización PC ↔ celular con imágenes, ediciones, borrados y conflictos, y en el navegador el flujo completo (iniciar sesión, subir, vaciar el almacén y recuperar todo, sin conexión, sesión vencida, cerrar sesión). **Falta probar con el cliente de Google real** y con dos dispositivos reales.

### Fase 8 — Sílabas y lectura con comprensión (S1–S4, etapa 4) ✔ hecha
- **Acepta si:** S4 solo propone palabras nuevas formadas por sílabas que el niño ya domina; el cuento termina con preguntas de respuesta por imagen.
- **Decisiones de implementación (ya en el código):**
  - **La etapa 3 parte solo de palabras que el niño ya lee** (L4 dominada). `core/silabeo.js` anota cada palabra con `leida`, `vistaAntes`, `conMismaSilaba` (S1) y `paraS4`; esas anotaciones son las que consultan `aplicaA` y `esOpcionValida` de S1–S4. Si no hay ninguna palabra que sirva, se baja a la etapa anterior. Las sílabas se comparan sin tilde («ma» = «má»). Se abre sola con 20 palabras dominadas (o por el adulto) y su progreso va aparte de L1–L5 (`S1`…`S4`).
  - **Opciones desde el primer ensayo:** el motor recibe `vistasPrevias`: las palabras que el niño ya vio en la etapa 1 cuentan como vistas y pueden ser distractores desde el principio (si no, la etapa 3 empezaría con una sola opción).
  - **S1 «descubro la sílaba»:** el modelo es la palabra partida en sílabas de colores con un punto entre ellas (no se depende solo del color), la primera resaltada, y suena **la sílaba**. La correcta es **otra** palabra leída que empieza con esa sílaba; ningún distractor empieza igual (si no, habría dos respuestas). Solo se usa con palabras que tienen una compañera así.
  - **S2 «completo la palabra»:** imagen más la palabra con una sílaba que falta (en cualquier posición); las opciones son sílabas de otras palabras, sin ninguna que se confunda con las de la palabra (ni «ma» junto a «má»). Al tocar el modelo suena la palabra entera. El nombre accesible de la carta no revela la sílaba que falta.
  - **S3 «armo la palabra»:** igual que «armo la frase» (sin arrastrar; ficha equivocada atenuada, se ilumina la siguiente); con 3 y 4 opciones se suman 1 y 2 sílabas de relleno; admite sílabas repetidas (pa·pa).
  - **S4 «palabra nueva»:** como L4 (sin audio al inicio) pero solo con palabras **nunca vistas** (sin ningún progreso en L1–L5), de 2 o más sílabas y hechas solo con sílabas de palabras que ya lee; las opciones son dibujos de palabras que ya lee.
  - **Etapa 4: cuentos con preguntas.** Un cuento es un libro con 1 o 2 preguntas (`libro.preguntas: [{ texto, correctaId, distractorIds }]`, palabras con imagen, hasta 3 opciones más). Tras la última página, el botón de avance lleva a las preguntas: se dice la pregunta y se responde tocando un dibujo, **sin error** (opción equivocada atenuada, correcta iluminada, pregunta repetida, sin vibración; acierto con elogio). **No se evalúa ni se guarda nada**, como en B1. Las preguntas que ya no se pueden contestar (palabra borrada o sin imagen) se saltan.
  - **Adulto:** en Libros, editor de preguntas (texto, respuesta, otras opciones) y **cuentos de ejemplo** (`data/cuentos-iniciales.json`: «La comida», «El perro», «En casa»), que se agregan si el niño ya tiene todas sus palabras y crean sus frases y el libro con las preguntas; se avisa qué palabras faltan. Ajustes ya lista S1–S4 y las etapas 2 y 3 como automáticas con su umbral; Progreso suma S1–S4.
  - **Pendiente:** la prueba con el niño real (fase 10) dirá si hay que afinar los umbrales de la etapa 3 y la cantidad de cuentos.

### Fase 9 — Pulido y publicación ✔ hecha (falta subir el repositorio y las pruebas con Google y dispositivos reales)
- Revisión de accesibilidad (contraste, tamaños, `prefers-reduced-motion`, lector de pantalla en el modo adulto), página «Acerca de» con créditos ARASAAC y Andika y nota de privacidad, ayuda para el adulto (cómo usar la app, cómo fijar la pantalla, recomendaciones: 1–2 sesiones al día, siempre acompañado), repositorio `mindsparkapps/leo-conmigo` con GitHub Pages.
- **Acepta si:** pasa la comprobación final del estándar MindSpark (login, cierre de sesión, renovación del token, sync PC ↔ celular, uso sin conexión, instalación, hardware sin soporte) y las listas de aceptación de todas las fases anteriores.
- **Decisiones de implementación (ya en el código):**
  - **Ayuda y «Acerca de»** (`#/adulto/ayuda`, `#/adulto/acerca`): reemplazan los tres paneles sueltos del panel del adulto. La ayuda explica los primeros pasos, cómo acompañar al niño, las etapas, cómo fijar la pantalla (Android e iPhone/iPad), instalar la app y qué hacer si algo falla. «Acerca de» trae versión, método, privacidad y créditos (ARASAAC con su licencia CC BY-NC-SA y Andika con la SIL OFL); los únicos enlaces externos están en el modo adulto.
  - **Contraste (WCAG AA) medido con la paleta y con el DOM real:** `--azul` pasó de `#2f7fa8` a `#287599` (texto blanco 5,1:1 y enlaces 4,6:1), `--verde` a `#2b7d51`, el gris de «sin empezar» a `#5a6e7a`. Nuevo `--borde-fuerte` (`#6a8fa6`, ≥ 3:1) para los bordes de lo que se toca o se escribe (cartas, fichas, huecos, campos, pestañas); los bordes decorativos de los paneles siguen suaves. El anillo de enfoque pasó de amarillo (1,6:1) a azul oscuro, y los campos ya no lo ocultan.
  - **Tamaños:** en el modo niño todo lo que se toca mide al menos 88 px (se agrandaron los botones de volver y avanzar y las palabras del libro); en el modo adulto, al menos 44 px. El candado de salida se queda en 56 px a propósito.
  - **Movimiento reducido:** una regla global anula las animaciones y las ayudas siguen viéndose por color y atenuado.
  - **Revisión automática** de 18 pantallas en un celular (375 px): sin imágenes sin `alt`, sin botones ni campos sin nombre, sin contraste bajo, sin toques pequeños y sin desborde horizontal.
  - **Sin conexión:** probado de verdad: con el service worker activo se detuvo el servidor y la app abrió desde la caché, recorrió todas las pantallas del adulto y jugó una sesión. Los 105 archivos del precaché estaban guardados.
  - **Publicación preparada, no subida:** `README.md` (probar, publicar, orígenes autorizados de Google, qué hacer en cada versión) y `.nojekyll`. Todas las rutas son relativas, así que funciona en `https://mindsparkapps.github.io/leo-conmigo/`. El usuario crea el repositorio y sube (aquí no se puede hacer `git push`).
- **Comprobación final del estándar MindSpark** (✔ probado aquí; ☐ lo debe probar el adulto con Google y dispositivos reales):
  - ✔ Login, cierre de sesión y renovación del token con un Google simulado (pruebas y navegador). ☐ Con el cliente de Google real (`CLIENT_ID` vacío todavía).
  - ✔ Sincronización PC ↔ celular con un Drive simulado (fotos, voz, ediciones, borrados, conflictos). ☐ Con dos dispositivos reales.
  - ✔ Abre y funciona sin conexión; sincroniza al reconectar (simulado). ☐ En Chrome de Android y Safari de iPhone/iPad (audio, `MediaRecorder` y almacenamiento son lo que más falla).
  - ✔ Manifiesto con íconos normal y «maskable», service worker y aviso de versión nueva. ☐ «Instalar» / «Agregar a pantalla de inicio» en un celular real.
  - ✔ Hardware sin soporte: cámara, micrófono, voz sintética, vibración y almacenamiento detectan la falta de soporte con alternativa (pruebas `dispositivo.test.js` y mensajes en pantalla).
  - ☐ Subir el repositorio a `mindsparkapps/leo-conmigo`, activar Pages y completar el `CLIENT_ID`.

### Fase 10 — Prueba con el niño (la hace el adulto)
- 2 semanas de uso real. Anotar: palabras que confunde, actividades que lo aburren o frustran, si las celebraciones lo distraen. Ajustar umbrales del §4 con esa información y, si es posible, revisarlo con su educadora diferencial o fonoaudióloga.

---

## Ampliación 2 — Fases 11 a 14 (pedidas por el usuario el 2026-11-06)

> **Para quien programa (Sonnet):** estas cuatro fases amplían la app ya terminada. Se hacen **en orden** (11 → 12 → 13 → 14), una por vez, cada una con su lista de aceptación, `npm test` en verde, prueba en el navegador y un commit. Las reglas del §2 siguen valiendo; donde esta ampliación las cambia, lo dice explícitamente (el usuario lo pidió). Si algo no está definido aquí, pregunta.

### Por qué existe esta ampliación (lo que vio el usuario)

1. Completó todas las calcomanías y no pasó nada: el álbum se quedó lleno y siguió dando calcomanías repetidas.
2. «Siguen saliendo las mismas palabras»: con las reglas actuales cada palabra debe dominarse en L1, L2, L3, L4 y L5 **una tras otra** y cada dominio pide aciertos en **2 días distintos**, así que una palabra que el niño ya sabe ocupa como mínimo ~10 días de práctica. Además, las palabras dominadas nunca salen del ciclo de repasos.
3. El adulto no tiene cómo ver qué palabras le cuestan más ni exportar datos para que una IA los analice.
4. Los ajustes son fijos: el adulto tiene que adivinar cuándo subir los ensayos o las opciones.

### Decisiones tomadas (valores por defecto; el usuario puede cambiarlas)

| Tema | Decisión |
|---|---|
| Premio por álbum completo | **10 monedas de oro** (configurable 1–50 por el adulto) |
| Tamaño del álbum | 12 calcomanías (configurable 6–24) |
| Qué calcomanías entran al álbum | Las elige el adulto de un catálogo (mínimo = tamaño del álbum); por defecto todas las del catálogo |
| Premios de la tienda | Premios **reales** que define el adulto (p. ej. «helado», «ir al parque», «15 min de dibujos»): la app solo registra el canje y el adulto lo entrega |
| Monedas en pantalla del niño | Monedas dibujadas (una por moneda, hasta 20) y además el número, chico, para que vaya conociendo los números |
| Las monedas y la regla «sin puntajes» (§1, §2) | Se mantiene: **nunca** se ganan ni se pierden monedas por acertar o fallar. Solo se ganan al completar un álbum (que se llena por terminar sesiones) y solo se gastan en la tienda. Nada de monedas durante la sesión |
| Registro fino | Uno por ensayo, solo en el dispositivo y en el Drive del adulto. **La app no envía nada a ningún servicio de IA**: el adulto exporta un archivo y lo comparte él |
| Avance rápido de palabras que ya sabe | **Activado** por defecto, con interruptor en Ajustes |
| Palabras aprendidas | Salen solas de la práctica y del repaso normal; solo vuelven en un repaso de control cada 30 días |
| Ajustes automáticos | **Activados** por defecto, uno por uno, con aviso al adulto y botón «Deshacer». Nunca cambian durante una sesión |

---

### Fase 11 — Álbum que se renueva, monedas de oro y tienda ✔ hecha

**Decisiones de implementación (ya en el código, con pruebas en `tests/album.test.js` y `tests/albumes.test.js`):**
- **Piezas:** `core/album.js` (álbumes, saldo, canjes y premios: puro), `core/calcomanias.js` (catálogo de 30, códigos `propia:<id>`, `codigosEnJuego`, `elegirCalcomania(enAlbum, azar, enJuego)`), `albumes.js` (une el almacén con la lógica: `cargarMonedas`, `ganarCalcomania`, `acreditarAlbumesPendientes`), `ui/moneda.js` (moneda y cofre), `ui/calcomania.js`, `ui/selector-imagen.js` (foto, pictograma o emoji; lo usan premios y calcomanías propias), pantallas `nino/tienda.js` y `nino/albumes.js`, `adulto/album.js` y `adulto/tienda.js`.
- **Datos:** `VERSION_BD = 2` con los almacenes `calcomaniasPropias`, `premios` y `movimientos`; los tres entran en `ALMACENES_RESPALDO`, y por eso en copia de seguridad y sincronización (una prueba comprueba que todo almacén del `store` viaja en el sync). `perfil.album = { tamano, monedasPorAlbum, codigos }` se normaliza con `normalizarAlbum` (si hay menos códigos elegidos que el tamaño, el tamaño baja).
- **Álbumes calculados:** `calcularAlbumes` recorre las calcomanías por fecha. Los álbumes ya cerrados son los movimientos de tipo `album` (cada uno guarda `fechaFin`, `codigos` y `tamano`): el último fija un corte, así que cambiar el tamaño después **no reabre ni cambia** los completos. Una calcomanía repetida dentro del álbum no cuenta.
- **Monedas sin duplicados:** el premio del álbum N tiene id `album:<perfilId>:<N>`; dos dispositivos que lo creen a la vez producen un solo registro. El saldo es la suma de `movimientos` (los canjes `anulado` y los borrados no cuentan); nunca hay un número guardado.
- **Niños que ya tenían el álbum lleno** (antes de que existieran las monedas): al abrir el inicio, `acreditarAlbumesPendientes` les crea el premio atrasado una sola vez; solo la sesión que de verdad completa el álbum muestra la celebración.
- **Niño:** el inicio muestra el álbum actual con tantos lugares como lleve (vacíos punteados), el cofre (una moneda por moneda, hasta 20, y el número), el botón «Tienda» (solo si hay premios activos, color marrón `#8a5a00` para el contraste) y «Mis álbumes» (solo si ya completó alguno). Al completar el álbum se ven sus calcomanías, las monedas entrando una a una (≤ 2 s, sin animación con movimiento reducido) y se dice «¡Completaste tu álbum!»; la siguiente vez el álbum empieza vacío. En la tienda, un premio que no alcanza muestra las monedas que tiene y las que faltan en punteado y se dice cuántas faltan (sin error, sin rojo); uno que alcanza pide confirmar con ✓ / ← (bloqueo de 400 ms, el toque que eligió no confirma) y deja un canje `pendiente`.
- **Adulto:** `#/adulto/album` (tamaño 6–24, monedas 1–50, calcomanías en juego con casillas —si están todas marcadas se guarda `codigos: null` y las nuevas entran solas—, calcomanías propias) y `#/adulto/tienda` (saldo, regalar y corregir con nota obligatoria, canjes por entregar con «Entregado» / «Anular» —anular devuelve las monedas—, premios con subir/bajar/pausar/editar/quitar, historial). Un canje hecho en dos dispositivos a la vez podría dejar el saldo apenas negativo: se corrige con «Corregir el saldo».
- **Calcomanías:** 18 SVG nuevos (nube, gota, manzana, helado, pelota, auto, tortuga, abeja, conejo, rana, pájaro, cohete, tren, regalo, corona, paraguas, hoja, pastel), sin rojo. Las propias muestran su foto o emoji dentro de un círculo amarillo.
- **Servidor de pruebas:** `tests/servidor.py` (sin caché del navegador y con los tipos MIME correctos) reemplaza al `http.server` de Python en `launch.json`: el navegador reutilizaba módulos viejos después de editarlos.

**Datos (subir `VERSION_BD` a 2 en `store.js`; `crearEsquema` ya crea solo los almacenes que faltan):**

```js
// nuevos almacenes en ALMACENES, todos con índice perfilId
premio      { id, perfilId, nombre, precio (1–100), medioImagenId?, arasaacId?, emoji?, activo, orden }
movimiento  { id, perfilId, fecha, cantidad (+ gana / − gasta), tipo: 'album'|'canje'|'regalo'|'correccion',
              premioId?, albumNumero?, nota?, estado?: 'pendiente'|'entregado'|'anulado' (solo canjes) }
calcomaniaPropia { id, perfilId, nombre, medioImagenId?, arasaacId?, emoji? }  // calcomanías creadas por el adulto
// perfil.album = { tamano: 12, monedasPorAlbum: 10, codigos: null | ['estrella', 'propia:<id>', ...] }
//   (va en perfil.album, no en ajustes; normalizarlo como normalizarAjustes, con pruebas)
// calcomania (existente) no cambia: { id, perfilId, codigo, fecha }
```

- **El saldo nunca se guarda como número**: es la suma de `movimiento.cantidad` (sin los canjes `anulado`). Así la sincronización (gana el `updatedAt` más reciente **por registro**) nunca pierde monedas cuando dos dispositivos suman a la vez.
- **Los álbumes se calculan, no se guardan** (`core/album.js`, puro y con pruebas): se recorren las calcomanías del perfil por `fecha` y se van llenando álbumes de `tamano` calcomanías **distintas**; cuando uno se llena, empieza el siguiente. `albumes(calcomanias, config) → [{ numero, codigos, completo, fechaFin }]` y `albumActual(...)`.
- **Premio del álbum sin duplicados entre dispositivos:** el movimiento de premio tiene id **determinista** `album:<perfilId>:<numero>`. Si dos dispositivos lo crean, es el mismo registro y la fusión deja uno. `movimientosPendientesDeAlbum(albumes, movimientos, config)` devuelve los que faltan crear (pruebas: completar un álbum dos veces en paralelo da 10 monedas, no 20).
- `elegirCalcomania` pasa a recibir el álbum actual y la lista de códigos en juego: elige una que **no esté en el álbum actual**; ya no hay calcomanías repetidas dentro de un álbum.
- Si el adulto achica el álbum o quita calcomanías del juego, los álbumes ya completos no cambian (se recalculan solo desde el último completo: guardar `fechaFin` del último álbum completo en el movimiento del premio y usarla como corte). Escribir la prueba de este caso.

**Catálogo de calcomanías:**
- Pasar de 12 a **30 SVG propios** en `data/calcomanias/` (mismo estilo simple de los actuales: formas planas, colores calmos, sin texto). Agregarlos a `CALCOMANIAS` y al `PRECACHE`.
- Calcomanías **propias del adulto**: con foto, pictograma ARASAAC o emoji (reutilizar `ui/selector-foto.js` y `pictos.js`). Código `propia:<id>`; `rutaCalcomania` resuelve también estas (URL del medio).

**Modo niño:**
- **Fin de sesión** (`nino/premio.js`): igual que hoy, y si esa calcomanía **completa el álbum**: pantalla «¡Completaste tu álbum!» (se dice en voz alta), las 12 calcomanías juntas, y 10 monedas que entran una a una a un cofre (≤ 2 s; con `prefers-reduced-motion` o celebración «ninguna», aparecen sin animación). Luego un toque en ▶ vuelve al inicio con un **álbum vacío nuevo**.
- **Inicio:** debajo del álbum, el **cofre** con su saldo (monedas dibujadas + número) y un botón grande «Tienda» (≥ 88 px) **solo si hay premios activos**. Un botón «Mis álbumes» muestra los álbumes completos (solo mirar).
- **Tienda (`#/nino/tienda`):** tarjetas grandes de premios (imagen + nombre + precio en monedas dibujadas). Tocar un premio lo dice en voz alta.
  - Si le alcanza: pantalla de confirmación con la imagen grande, «¿Lo quieres?» hablado y dos botones grandes: ✓ y ← (sin mantener presionado, con bloqueo de 400 ms). Al confirmar: movimiento `canje` con `estado: 'pendiente'` y cantidad negativa, voz «¡Es tuyo! Pídeselo a un adulto», volver a la tienda.
  - Si no le alcanza: el precio muestra las monedas que tiene llenas y las que faltan como contorno punteado; se dice «Te faltan N monedas». Sin sonido de error, sin rojo, sin bloqueo frustrante: es información.
- El candado y la salida al modo adulto funcionan igual en la tienda.

**Modo adulto:**
- `#/adulto/album`: tamaño del álbum, monedas por álbum, elegir qué calcomanías entran (cuadrícula con casillas; al menos tantas como el tamaño), crear/quitar calcomanías propias, ver el álbum actual y los completos.
- `#/adulto/tienda`: crear, editar, ordenar, pausar y quitar premios (nombre, imagen, precio); **canjes pendientes** con «Entregado» y «Anular» (anular devuelve las monedas); historial de movimientos; «Regalar monedas» y «Corregir saldo» (con nota obligatoria). Mostrar el saldo actual.
- Enlaces nuevos en el panel del adulto. Respaldo (exportar/importar) y sincronización deben incluir los almacenes nuevos: comprobar que `core/respaldo.js` y `core/sync.js` recorren `ALMACENES` y no una lista fija (si es fija, cambiarla) y agregar pruebas.

**Acepta si:**
- Al terminar la sesión que llena el álbum se ve la celebración, el saldo sube exactamente 10 y la siguiente sesión empieza un álbum vacío; los álbumes completos se ven en «Mis álbumes».
- Ninguna calcomanía se repite dentro de un álbum; solo salen las que el adulto dejó en juego (incluidas las propias).
- Un canje deja el saldo bien, aparece como pendiente en el adulto, «Anular» devuelve las monedas; con saldo insuficiente no se puede canjear y no hay ningún gesto de error.
- Pruebas puras: cálculo de álbumes, saldo, premio con id determinista (dos dispositivos → una sola vez), cambio de tamaño del álbum, sincronización y respaldo con los almacenes nuevos.
- Tamaños (88 px niño, 44 px adulto), contraste AA y sin desplazamiento horizontal en 375 px.

---

### Fase 12 — Registro fino de cada respuesta ✔ hecha

**Decisiones de implementación (ya en el código, con pruebas en `tests/registro.test.js`):**
- **Un registro por ensayo terminado**, armado por `construirRespuesta` (`core/registro.js`, puro). Su `id` es `<sesionId>:<numeroEnSesion>` (determinista: guardarlo dos veces no lo duplica). El `sesionId` lo genera `crearControlador` al empezar (`ctl.sesionId`, también se puede inyectar) y el registro de la sesión (`ctl.registro`) ahora lleva ese mismo `id`; `sesion.ensayos` no cambió.
- **`core/intento.js`**: todos los modos guardan `primerToque` (ms hasta el primer toque válido; los toques ignorados por el bloqueo de 400 ms no cuentan). Simple y secuencia guardan además `erroresMs` (un valor por cada elemento de `errores`); secuencia guarda `toques: [{ fichaId, correcto, ms }]`. `errores` sigue siendo la lista de ids de siempre.
- **`ctl.oirOtraVez()`** cuenta `repeticionesAudio` del ensayo actual (se reinicia en cada ensayo; no cuenta después de acertar). `nino/sesion.js` lo llama en `alToqueModelo` (altavoz o modelo, ya con el filtro de toques repetidos); el audio automático tras un error NO cuenta, porque lo dice la app y no el niño.
- **`ctl.avanzar()` devuelve `guardar.respuesta`**; la pantalla la guarda en el almacén `respuestas` por la misma cola `guardar` que el progreso y el nivel. `nivelOpciones` es lo que mandaba el nivel antes del ensayo (`opcionesEfectivas`); `fatigaActiva` es true solo en el ensayo de cierre (que además tiene `tipo: 'cierre'`).
- **Estados**: `estadoAntes/Despues` son los del motor (`nueva` / `practica` / `dominada`; no existe «aprendida»). En L6 y cuentos sin progreso, los estados y cajas quedan en `null`.
- **Frases y L6**: secuencia guarda `ordenEsperado` y `toques` con el texto de cada ficha (`errores[].id` es el id de la palabra, no el de la ficha); lectura guarda `repeticiones` (veces que el adulto tocó ↻), `opciones: []` y `posicionCorrecta: null`.
- **Cuentos (B2)**: `nino/libros.js` registra cada respuesta a una pregunta (`actividad: 'B2'`, `tipo: 'cuento'`, `etapa: 4`, más `libroId` y `pregunta`); sigue sin mover el progreso. Cada lectura de las preguntas es una «sesión» propia (`sesionId` nuevo).
- **`distraido: true`** si `msAcierto` > 60 000 (`MS_DISTRAIDO`); el valor se guarda tal cual.
- **Datos**: `VERSION_BD = 3` (almacén `respuestas`, índices `perfilId` y `elementoId`; la base existente se actualiza sin perder nada). Está en `ALMACENES_RESPALDO` (copia de seguridad y sincronización la recorren, y hay una prueba que falla si se agrega un almacén y se olvida en la copia).
- **Aviso de tamaño**: `sync.js` guarda en `meta` (`syncBytesDatos`) lo que pesa el último `data.json` subido; la pantalla Cuenta avisa desde 8 MB (`LIMITE_AVISO_DATOS_BYTES` en `core/sync.js`). Solo avisa: no recorta nada.

Hoy `sesion.ensayos` guarda `{ elementoId, actividad, tipo, esFacil, correctoAlPrimerIntento, intentos, ms }` y `progreso.historial` solo los últimos 10. Eso no alcanza para saber **con qué** se confunde ni **cuánto duda**.

**Datos:** nuevo almacén `respuestas` (índice `perfilId`; agregar también un índice `elementoId`). Un registro por ensayo terminado, **solo se agrega, nunca se edita**:

```js
respuesta {
  id, perfilId, sesionId,                  // sesionId: generar el id de la sesión al EMPEZAR (hoy se crea al guardar)
  fecha,                                   // ISO completa
  dia, hora, diaSemana,                    // 'AAAA-MM-DD', 0–23, 0–6 (hora local; sirven para ver si rinde mejor en la mañana)
  numeroEnSesion,                          // 1, 2, 3…
  elementoId, texto, esFrase,              // copia del texto: el registro se entiende aunque después borren la palabra
  categoria, silabas,
  etapa, actividad, tipo: 'nueva'|'practica'|'repaso'|'lectura', esFacil,
  opciones: [{ id, texto }],               // en el orden en que se mostraron
  posicionCorrecta,                        // índice 0..n-1
  nivelOpciones,                           // las que mandaba el nivel (puede diferir de opciones.length)
  correctoAlPrimerIntento, intentos,
  errores: [{ id, texto, ms }],            // cada opción equivocada tocada, en orden, con ms desde el inicio
  msPrimerToque,                           // tiempo hasta el primer toque válido (duda)
  msAcierto,                               // tiempo hasta acertar (= el `ms` de hoy)
  repeticionesAudio,                       // veces que tocó el altavoz o el modelo para volver a oír
  conAyudaVisual,                          // true si llegó a verse la correcta iluminada
  estadoAntes, estadoDespues,              // 'nueva'|'practica'|'dominada'|'aprendida' de ese progreso
  cajaLeitnerAntes, cajaLeitnerDespues,
  fatigaActiva,                            // si este ensayo fue el de cierre por fatiga
  // solo secuencias (F3, S3):
  ordenEsperado?: [texto], toques?: [{ texto, correcto, ms }]
  // solo L6: repeticiones? (veces que el adulto tocó ↻)
}
```

**Cómo se captura (sin romper la arquitectura):**
- `core/intento.js`: guardar `primerToque` (ms del primer toque válido) y `ms` en cada error. Las secuencias guardan cada toque. Pruebas.
- `core/controlador.js`: nuevo método `oirOtraVez()` que cuenta `repeticionesAudio` del ensayo actual (la pantalla lo llama en `alToqueModelo`). `avanzar()` devuelve además `guardar.respuesta` armada por una función **pura** nueva `construirRespuesta({ ensayo, visual, intento, progresoAntes, progresoDespues, … })` en `core/registro.js`, con pruebas.
- `nino/sesion.js`: guarda `respuesta` junto al progreso (misma cola de `guardar`). La sesión tiene `id` desde el inicio y `sesion.ensayos` sigue como está (compatibilidad con Progreso).
- Libros y cuentos: registrar también las respuestas a las **preguntas de los cuentos** (`actividad: 'B2'`, `tipo: 'cuento'`) — sigue sin evaluarse ni mover el progreso, pero sirve para el análisis.
- `ms` mayores a 60 s se guardan tal cual pero se marcan `distraido: true` (el análisis los excluye del tiempo).

**Tamaño y sincronización:** ~15 ensayos × 2 sesiones × 365 días ≈ 11 000 registros/año (~3–4 MB en `data.json`). Aceptable. Agregar a `respaldo` y `sync` (como los demás almacenes). Si el `data.json` pasa de 8 MB, avisar en la pantalla Cuenta (no recortar nada sin preguntar).

**Acepta si:** una sesión de 8 ensayos con 2 errores y 3 toques al altavoz deja 8 registros con los errores (qué opción y cuándo), `msPrimerToque`, `repeticionesAudio` y estados antes/después correctos; F3 guarda los toques en orden; los registros viajan por sync y respaldo; pruebas puras de `construirRespuesta` e `intento`.

---

### Fase 13 — Análisis: qué le cuesta, qué le es fácil, exportar para IA ✔ hecha

**Decisiones de implementación (ya en el código, con pruebas en `tests/analisis.test.js`):**
- **Qué cuenta:** `respuestasAnalizables` deja fuera `esFacil`, L6, `tipo: 'lectura'`, las preguntas de cuentos (`tipo: 'cuento'`: no son ensayos del motor), lo borrado y lo anterior a 60 días (el día 60 todavía entra). Las constantes están arriba de `core/analisis.js`.
- **Tiempo relativo:** como una palabra se practica en varias actividades, se divide cada acierto al primer intento (sin `distraido`) por la mediana del niño en **esa** actividad y se toma la mediana de esos cocientes. Sin aciertos válidos no suma al índice.
- **Tendencia:** últimos 5 contra los 5 anteriores; hacen falta al menos 3 anteriores, si no queda «igual».
- **Listas:** «más difíciles» = confiables con índice > 0 (una palabra con índice 0 no es «difícil»); «más fáciles» = confiables que no están en la anterior, por menor índice (empate: más acierto, luego más rápida); «para repetir más» incluye también palabras con pocos datos si fallaron un repaso en los últimos 7 días. Franjas del día: mañana 5–11, tarde 12–18, noche 19–4; solo se muestran con ≥ 20 ensayos cada una y solo si hay al menos dos.
- **Pantalla `#/adulto/analisis`** («Qué le cuesta»; enlaces desde el panel y desde Progreso): las cinco tarjetas más «según el momento del día» cuando hay datos, detalle por palabra (últimos 20 ensayos, «Ya la sabe» / «Empezar de nuevo»), texto de ayuda y exportación. La barra de dificultad es azul. Sin ninguna palabra con 5 ensayos explica que hay pocos datos en vez de mostrar listas vacías.
- **Exportar:** `construirExportacion` trae `esquema`, `metodo` (5 líneas), `perfil` (solo nombre de pila, edad en años —nunca la fecha de nacimiento—, etapa y ajustes), métricas, confusiones, por actividad, por hora, sesiones (resumidas) y **todas** las respuestas. Sin fotos ni audios. «Ocultar el nombre» cambia el nombre por «el niño» en **todos** los textos (incluso si es una de las palabras), sin tocar palabras que solo empiezan igual. «Copiar resumen para IA» da un Markdown de ≤ 4 000 caracteres (si se pasa, recorta las listas).

**Lógica pura (`core/analisis.js`, con pruebas y datos de ejemplo):**

Por palabra (y por frase), con sus respuestas de los **últimos 60 días**, sin contar `esFacil` ni `lectura`:
- `ensayos`, `aciertosPrimerIntento`, `tasa` (= aciertos / ensayos), `errores` totales.
- `tiempoMediano`: mediana de `msAcierto` de los aciertos al primer intento, sin `distraido`. `tiempoRelativo` = `tiempoMediano` ÷ mediana del niño en esa misma actividad (≥ 1 = más lento que su propio promedio; se compara con él mismo, nunca con otros niños).
- `audioPorEnsayo`: promedio de `repeticionesAudio`.
- `tendencia`: tasa de los últimos 5 ensayos menos la de los 5 anteriores (`'mejora' | 'igual' | 'empeora'`, umbral ±0,2).
- `dias`: días distintos practicados; `ultimaVez`.
- **Índice de dificultad (0–100):**
  `round(100 × (0,60 × (1 − tasa) + 0,25 × clamp((tiempoRelativo − 1) / 2, 0, 1) + 0,15 × clamp(audioPorEnsayo / 2, 0, 1)))`.
  Con menos de 5 ensayos: `confiable: false` («pocos datos»). Las constantes van arriba del archivo para poder afinarlas.
- **Confusiones:** pares (palabra objetivo → opción tocada por error) con cuántas veces pasó; `confusionesFrecuentes(respuestas, { minimo: 2 })` ordenadas de más a menos.
- **Listas:** `masDificiles` (top 5 por índice, solo confiables), `masFaciles` (top 5 por menor índice), `paraRepetirMas` (índice ≥ 50, o tendencia «empeora», o falló un repaso en los últimos 7 días), `porActividad` (tasa y tiempo mediano por L1–L5, S1–S4…: dónde se traba), `porHora` (tasa por franja mañana/tarde/noche, solo si hay ≥ 20 ensayos en cada una).

**Pantalla del adulto `#/adulto/analisis` («Qué le cuesta»):**
- Tarjetas: «Le cuestan más», «Le salen fácil», «Para repetir más», «Se confunde entre…» (p. ej. «mamá ↔ mano: 4 veces»), «Actividad más difícil». Cada palabra muestra su imagen, el índice como barra (azul, **nunca rojo**), tasa, tiempo mediano en segundos y tendencia con flecha.
- Tocar una palabra abre su detalle: últimos 20 ensayos (fecha, actividad, ✓ sin ayuda / ↻ con ayuda, con qué se confundió, tiempo), y botones existentes «Ya la sabe» / «Empezar de nuevo».
- Texto de ayuda breve: qué significa cada número y que el tiempo **no** se usa para juzgar al niño ni se le muestra.
- Enlace desde el panel y desde Progreso.

**Exportar para IA:**
- Botón «Exportar para analizar con IA» → descarga `leo-conmigo-analisis-<nombre>-<AAAA-MM-DD>.json` con: `esquema` (descripción en español de cada campo, para que la IA lo entienda sin contexto), `metodo` (resumen de 5 líneas del método y las reglas: aprendizaje sin error, dominio, Leitner), `perfil` (solo nombre de pila, edad si existe, etapa, ajustes), `metricasPorPalabra`, `confusiones`, `porActividad`, `sesiones` y `respuestas` (todas, no solo 60 días). **Sin fotos ni audios.** Casilla «Ocultar el nombre del niño» (lo reemplaza por «el niño»).
- Botón «Copiar resumen para IA»: texto Markdown corto (≤ 4 000 caracteres) con las métricas principales y una pregunta sugerida, listo para pegar en un chat: «Eres especialista en lectura para niños con síndrome de Down (método Troncoso). Con estos datos, dime qué palabras reforzar, qué confusiones trabajar y si conviene cambiar algo de los ajustes».
- Recordatorio visible: «La app no envía estos datos a ningún lado. Tú decides con quién compartirlos.»

**Acepta si:** con un set de respuestas de prueba (fijo, en `tests/`), las listas y el índice salen exactamente como se esperan; la pantalla muestra las cinco tarjetas y el detalle; el JSON exportado se puede volver a leer y trae `esquema`; con «Ocultar el nombre» no aparece el nombre en ningún campo; sin datos suficientes la pantalla lo explica en vez de mostrar listas vacías.

---

### Fase 14 — Avance automático: sacar lo que ya sabe y ajustes que se adaptan ✔ hecha

**Decisiones de implementación (ya en el código, con pruebas en `tests/fase14.test.js`; cambian el §4 por pedido del usuario):**
- **Avance rápido** (`core/progreso.js`, `registrarEnsayo(..., { avanceRapido })`): al registrar el tercer ensayo que cuenta (≥ 2 opciones, no `esFacil`; los demás se anotan pero no cuentan) y ser los tres aciertos al primer intento, y solo si el historial aún no se recortó (son de verdad los primeros), la actividad queda `dominada` con `provisional: true`, caja 1 y repaso al día siguiente. Repaso fallado ⇒ `practica` con un solo error; acertado ⇒ `provisional: false` y sigue la caja normal. La lectura en voz alta (L6) no acelera. El ensayo guarda `esFacil: true` en el historial solo cuando es verdad.
- **Aprendida** (`estaAprendida`, sin campo obligatorio): todas las actividades de la palabra dominadas y no provisionales + al menos una con `aciertosEnCaja5 > 0` (campo opcional que sube con un repaso acertado estando ya en la caja 5 y baja a 0 con cualquier fallo). No cambió la caja de Leitner: el control se calcula como 30 días (`DIAS_CONTROL`) después del último ensayo de la actividad (`diaDeControl`). En `crearSesion` las aprendidas no entran en los repasos normales; hay a lo sumo **1 control por sesión** (el más atrasado); si es lo único que hay, la sesión es de un solo ensayo. Control fallado ⇒ dominada en caja 1 (ya no aprendida). Siguen sirviendo de distractor. «Aprendida» en Progreso y Vocabulario, con «Volver a practicar» (`volverAPracticar`).
- **Prioridad a lo difícil**: `crearSesion({ dificultades })` (un `Map` armado con `dificultadesDe(analizar(respuestas))`; el controlador lo calcula solo). `reajustarPorDificultad`: palabras en práctica con datos confiables y índice ≥ 50 reciben un ensayo que ceden las de índice < 20 (siempre quedan con ≥ 1; sin pasar el tope de la mitad de la sesión; el total no cambia).
- **Confusiones**: la más frecuente de cada palabra no se usa de distractor mientras su tasa sea < 80 % (si excluirla dejara menos opciones, no se excluye); con ≥ 80 % se garantiza una vez por sesión como distractor en un ensayo que no sea fácil (`elegirDistractores({ excluirIds, incluirIds })`).
- **Ajustes** (`normalizarAjustes`): `avanceRapido` (true), `palabrasNuevasPorSesion` (1–2, por defecto 2; `crearSesion` usa `min(2, ese valor)`: el tope del §2 no cambia) y `automaticos` (`ensayosPorSesion`, `maxOpciones`, `etapa`, `palabrasNuevas`; todos true). Pantalla Ajustes › «Lo que la app hace sola»; si el adulto cambia a mano uno que estaba en «Automático», pasa a «Lo elijo yo».
- **Autoajuste** (`core/autoajuste.js`, puro; `js/autoajuste.js` lo aplica al terminar cada sesión completa, nunca a mitad, y un fallo no afecta al niño): últimas 3 sesiones. Ensayos por sesión +2 (tope 12) / −2 (mín. 4); máximo de opciones +1 (todos los niveles con ≥ 10 ensayos, al máximo y ≥ 85 %; nunca baja); palabras nuevas 2→1 con índice promedio ≥ 50 y 1→2 con < 30; etapa +1 desde la 1 hacia la 2 con ≥ 80 % de palabras activas dominadas o aprendidas y la 2 abierta (no baja nunca: con < 50 % en las últimas 3 solo anota una **sugerencia**). Una vez por día por ajuste. Cada cambio queda en `perfil.cambiosAutomaticos` (últimos 30, con `visto`); el panel muestra «La app ajustó…» con **Deshacer** (valor anterior + «Lo elijo yo») y **Entendido**. Las sesiones interrumpidas por el adulto se guardan ahora con `interrumpida: true` y cuentan como motivo para bajar los ensayos.
- **Criterio de aceptación corregido (acordado con el usuario):** el original («10 palabras leídas en L4 en ≤ 4 sesiones») era inalcanzable con 8 ensayos por sesión: 10 palabras × 4 actividades × 3 ensayos son 120 ensayos (unas 20 sesiones como mínimo). Ahora es: con avance rápido, el niño que ya conoce las palabras las tiene leídas en **al menos 20 % menos de sesiones** que sin él. Medido con `tests/simulador.js` (8 semillas): **~38 → ~30 sesiones (≈ 21 %)**; el niño lento **~63 → ~63** (igual). Los tests comprueban eso, que el lento queda a ±6 sesiones y que nunca hay más de 2 nuevas por sesión.
- **Si el avance resulta muy lento con el niño real** (decisión del usuario: se cambia luego): la opción ya estudiada es dejar que una palabra pase a la siguiente actividad dentro de la misma sesión (retargetear en el controlador los ensayos restantes de esa palabra cuando su actividad queda dominada provisional). Mejora el uso de cada ensayo pero cambia cómo se arma la sesión: medir con el simulador antes de adoptarla. Otras palancas: bajar `ENSAYOS_AVANCE_RAPIDO` (3) o subir los ensayos por sesión.
- Ayuda del adulto: sección «Lo que la app hace sola».

**Cambio explícito a §4 (lo pidió el usuario).** Todas las constantes nuevas van en `core/progreso.js` / `core/sesion.js` / `core/autoajuste.js` con sus pruebas, y se documentan en «Decisiones de implementación» al cerrar la fase.

**1. Avance rápido (`ajustes.avanceRapido`, por defecto `true`):**
- En una actividad, si los **primeros 3 ensayos** de una palabra son aciertos al primer intento con **≥ 2 opciones** (no cuentan los de 1 opción ni los `esFacil`), la actividad queda `dominada` **provisional** (`provisional: true`, caja Leitner 1, repaso al día siguiente) y la palabra pasa a la siguiente actividad **en esa misma sesión o la próxima**.
- Si el repaso del día siguiente falla, vuelve a `practica` con **un solo** error (no dos, como las dominadas normales). Si acierta, deja de ser provisional.
- Efecto buscado: una palabra que el niño ya sabe recorre L1–L5 en 1–3 sesiones en vez de ~10 días. Prueba con el simulador (`tests/simulador.js`): un niño que ya conoce 10 palabras las tiene leídas (L4) en al menos 20 % menos de sesiones que sin avance rápido (el «≤ 4 sesiones» original era inalcanzable, ver «Decisiones de implementación»); el niño «lento» sigue igual que hoy (no debe acelerar con suerte).

**2. Palabras aprendidas (salen solas):**
- Nuevo estado `aprendida` por palabra (no por actividad): todas las actividades de la etapa 1 dominadas (no provisionales) **y** un repaso acertado estando en la caja Leitner 5 (16 días). Se calcula en `core/progreso.js` (`estaAprendida(progresosDeLaPalabra)`), sin campo nuevo obligatorio.
- Las aprendidas **no entran** en los repasos normales. Solo un **repaso de control** cada 30 días (`DIAS_CONTROL = 30`), como máximo 1 por sesión. Si falla el control, vuelve a dominada en caja 1.
- Siguen sirviendo como distractores, en frases, libros y sílabas.
- Como liberan lugar, entran palabras nuevas antes. Revisar `MIN_EN_PRACTICA`/`MAX_NUEVAS_POR_SESION`: **no cambian** (máximo 2 nuevas por sesión sigue siendo regla del §2).
- Adulto: Progreso y Vocabulario muestran «Aprendida»; el detalle permite «Volver a practicar».

**3. Prioridad a lo difícil:**
- En `crearSesion`, entre las palabras en práctica, las de **mayor índice de dificultad** (fase 13) reciben un ensayo extra cuando hay lugar (sin pasar el tope de la mitad de la sesión) y las de índice < 20 uno menos.
- **Confusiones:** mientras la precisión de esa palabra sea < 80 %, su confusión más frecuente **no** se usa como distractor (evita reforzar el error); con ≥ 80 % se usa a propósito como distractor una vez por sesión (discriminación fina). Pruebas.

**4. Ajustes automáticos (`core/autoajuste.js`, puro):**
- `ajustes.automaticos = { ensayosPorSesion: true, maxOpciones: true, etapa: true, palabrasNuevas: true }`. Cada uno con su interruptor en Ajustes («Automático» / «Lo elijo yo»). Si el adulto cambia a mano un ajuste automático, ese pasa a «Lo elijo yo».
- Se evalúa **al terminar cada sesión**, mirando las **últimas 3 sesiones** (registro de la fase 12). Cada ajuste cambia como máximo **una vez por día**:
  - **Ensayos por sesión:** +2 (tope 12 en automático) si las 3 terminaron sin fatiga, con ≥ 80 % de aciertos al primer intento y duración mediana < 8 min. −2 (mín. 4) si hubo fatiga en 2 de 3, o duración mediana > 12 min, o una sesión interrumpida por el adulto.
  - **Máximo de opciones:** +1 (hasta 4) si todos los niveles de las actividades en uso están en el máximo actual con precisión ≥ 85 %. Nunca baja solo (el nivel por actividad ya baja por sí mismo).
  - **Palabras nuevas por sesión** (ajuste nuevo `palabrasNuevasPorSesion`, 1–2, por defecto 2): baja a 1 si el promedio de dificultad de las palabras en práctica es ≥ 50; vuelve a 2 si es < 30.
  - **Etapa:** si se abrió la etapa siguiente y ≥ 80 % de las palabras activas de la etapa actual están dominadas o aprendidas, `etapaActual` sube. **Nunca baja sola**: si la precisión de las últimas 3 sesiones es < 50 %, solo se **sugiere** al adulto bajar.
- Cada cambio queda en `perfil.cambiosAutomaticos` (últimos 30: `{ fecha, ajuste, antes, despues, motivo }`) y el panel del adulto muestra un aviso: «La app ajustó: ensayos por sesión 8 → 10 (terminó 3 sesiones seguidas sin cansarse)» con **Deshacer** (vuelve al valor anterior y deja ese ajuste en «Lo elijo yo») y «Entendido».
- El niño nunca ve nada de esto. Nada cambia a mitad de sesión.

**Acepta si:**
- Pruebas puras de avance rápido, provisional que falla, aprendida, control de 30 días, prioridad a lo difícil, confusiones como distractor, y de cada regla de autoajuste (incluido «una vez por día» y «a mano → manual»).
- Simulador: niño que ya sabe 10 palabras → leídas en al menos 20 % menos de sesiones; niño lento → mismo ritmo que hoy (±1 semana); ninguna sesión pasa de 2 palabras nuevas.
- En el navegador: tras 3 sesiones buenas aparece el aviso de ajuste y «Deshacer» funciona; una palabra aprendida deja de salir y aparece como «Aprendida».
- Actualizar «Decisiones de implementación» del §4 y la ayuda del adulto (`#/adulto/ayuda`: qué hace la app sola y cómo apagarlo).

---

## Ampliación 3 — Fases 15 a 19: alumnos con su propia cuenta (pedida el 2026-11-15, aprobada por el usuario el 2026-11-16)

> **Para Sonnet:** lee antes §7 (fase 7: sincronización), `js/sync.js`, `js/core/sync.js`, `js/drive.js`, `js/auth.js`, `js/nube.js` y la guía [docs/google-cloud.md](docs/google-cloud.md). Igual que en las fases anteriores: una fase a la vez, con su lista de aceptación, `graphify update .` y un commit. **La seguridad de las carpetas (ver «Quién puede tocar qué») no se negocia**: si algo del código choca con ella, gana ella; si no sabes cómo cumplirla, pregunta.

### Qué pidió el usuario
- Instalar la app en el dispositivo de un **alumno**, que entra con **su propia cuenta de Gmail** y queda como estudiante: **no puede ver ninguna configuración** y **nunca sale del modo alumno**.
- Ese dispositivo **baja todo lo necesario** (fotos, voces, pictogramas, láminas, portadas) para funcionar sin conexión.
- Desde **su celular**, el adulto configura la versión del alumno (palabras, frases, libros, álbumes, tienda, ajustes, etapas, fondo: todo lo que ve el niño) y **ve sus estadísticas**.
- El alumno aparece **solo** en una sección **«Alumnos habilitados»** al conectarse por primera vez.
- Si el adulto sube algo nuevo (p. ej. un álbum), el dispositivo del alumno **lo detecta y lo baja**.
- **El alumno solo puede escribir sus propios archivos**: no puede modificar el contenido del adulto ni ver datos de otros niños ni del resto del Drive del adulto.

### La idea (cambia poco la estructura actual)
Hoy cada adulto sincroniza **todo** su almacén con `data.json` en la carpeta oculta `appDataFolder` de **su** Drive. Esa carpeta no se puede compartir con otra cuenta, así que se agrega un segundo lugar de sincronización, **el «aula»**, en carpetas normales del Drive del adulto:

```
Mi unidad (del adulto)
└── Leo Conmigo/                         carpeta de trabajo · propiedad leoConmigo='trabajo' · NO se comparte con nadie
    ├── Alumno · Pedro/                  un aula por perfil · leoConmigo='aula', perfilId · compartida como LECTOR con el Gmail del alumno
    │   ├── aula.json                    lo escribe el adulto (perfil, dueño, apariencia, dispositivos desvinculados)
    │   ├── adulto.json                  lo escribe el adulto: los registros de ESE perfil (mismo formato que data.json)
    │   ├── medio-<id>.<ext>             fotos y audios de ese perfil (los sube el adulto)
    │   └── del-alumno/                  leoConmigo='del-alumno' · el alumno es EDITOR solo aquí
    │       ├── alumno.json              lo escribe el alumno: sus sesiones, respuestas, progreso, monedas…
    │       └── dispositivo-<id>.json    uno por dispositivo del alumno (correo, versión, última sincronización)
    └── Alumno · Sofía/                  otra aula, compartida solo con el Gmail de Sofía
```

- **Cada lado escribe solo su archivo y lee el del otro.** La fusión es la de siempre (registro por registro, gana el `updatedAt` más reciente, borrados suaves, «gana lo local si cambió mientras se sincronizaba»), con dos agregados: qué almacenes acepta cada lado del otro y qué almacenes publica.
- **El perfil tiene el mismo `id` en los dos lados**, y las sesiones y respuestas del alumno llegan al almacén del adulto como si se hubieran jugado ahí: **Progreso, Análisis y Álbum del adulto funcionan sin cambios** (no se recalcula nada aparte; se siguen usando `core/estadisticas.js`, `core/analisis.js` y `core/album.js`).
- La sincronización personal del adulto (`appDataFolder` + `data.json`) **sigue igual**. En el dispositivo del alumno **no** se usa: su única nube es el aula.

### Quién puede tocar qué (obligatorio)
La protección la da **Drive** (los permisos de cada carpeta), no solo la app: aunque alguien usara la cuenta del alumno fuera de la app, no podría hacer más que esto.

| Carpeta / archivo | Adulto (dueño) | Alumno invitado | Cualquier otra persona |
|---|---|---|---|
| `Leo Conmigo/` (trabajo) y el resto del Drive del adulto | todo | **no la ve** (nunca se comparte) | no la ve |
| `Alumno · <su niño>/`: `aula.json`, `adulto.json`, `medio-*` | todo | **solo lectura** | no la ve |
| `Alumno · <su niño>/del-alumno/` | todo | **editor** (crea y cambia sus archivos) | no la ve |
| Aulas de otros niños | todo | **no las ve** | no la ve |

Reglas para la implementación:
- El aula se comparte con `role: 'reader'` y solo la subcarpeta `del-alumno/` con `role: 'writer'`. **Nunca** `type: 'anyone'` (nada de «cualquiera con el enlace»), nunca `domain`, nunca `writer` en el aula ni en la carpeta de trabajo, y siempre con `emailAddress` exacto.
- Al crear el aula se comprueba con `permissions.list` que la carpeta de trabajo **no** tenga permisos aparte del dueño; si los tiene (alguien la compartió a mano), se avisa al adulto y no se habilitan alumnos hasta que la deje privada.
- En cada sincronización el adulto revisa los permisos de cada aula: si aparece un permiso que la app no puso (otro correo, `anyone`, un `writer` en la carpeta del aula), lo muestra en «Alumnos» como **«Permiso extraño»** con un botón para quitarlo. No lo quita solo.
- **Del archivo del alumno, el adulto acepta solo** los almacenes `ALMACENES_DEL_ALUMNO` (ver la tabla siguiente), **solo** registros con `perfilId` de esa aula (y en `perfiles`, solo el registro de ese perfil), y valida el formato antes de fusionar. Cualquier otra cosa se descarta y se cuenta en un aviso. `medios` del alumno nunca se aceptan.
- El adulto solo lee archivos de `del-alumno/` cuyo dueño (`owners[0].emailAddress`) sea un correo invitado a esa aula.
- El alumno nunca escribe fuera de `del-alumno/` (si la API lo deja por un error de permisos, la app igual no lo hace: todas las escrituras del alumno pasan por un cliente de Drive atado a esa subcarpeta).

### Decisiones tomadas
| Tema | Decisión |
|---|---|
| Permiso de Google | El aula necesita el alcance `https://www.googleapis.com/auth/drive` (el mismo que ya pide ZenBan con el cliente «MindSpark»). `drive.file` no sirve: con él el alumno no ve una carpeta creada por otra cuenta sin Google Picker. **Se pide aparte y solo cuando hace falta** (al abrir «Alumnos» la primera vez o al configurar un dispositivo de alumno), con `include_granted_scopes`; quien no usa alumnos sigue solo con `drive.appdata`. |
| Modo Prueba / producción | Lo configura el usuario siguiendo [docs/google-cloud.md](docs/google-cloud.md) (publicar la app para que Google no rechace a los alumnos). La app muestra un mensaje claro si Google rechaza la cuenta (`access_denied`: «Esta cuenta no tiene permiso para usar la app; revisa *Público* en Google Cloud»). |
| Alumnos por perfil | Un aula por perfil; se pueden invitar **varios correos** (p. ej. la tablet y el celular del niño con cuentas distintas). Un dispositivo de alumno tiene **un solo** perfil. |
| Qué publica y acepta cada lado | **Solo del adulto** (`ALMACENES_SOLO_ADULTO`): `palabras`, `frases`, `libros`, `calcomaniasPropias`, `premios`, `medios`. El alumno los acepta del adulto y nunca los publica. **De los dos** (`ALMACENES_DEL_ALUMNO`): `perfiles` (ajustes, etapa, álbumes cargados), `progresos`, `niveles`, `sesiones`, `respuestas`, `calcomanias`, `movimientos`; gana el `updatedAt` más reciente. |
| Apariencia | El fondo (`ui/fondo.js`, hoy en `localStorage` de cada equipo) viaja en `aula.json` y el alumno lo aplica. Los colores de desarrollo (`dev.js`) no viajan. |
| Registro del alumno | Automático: al entrar con su Gmail y encontrar un aula compartida con él, el dispositivo escribe su `dispositivo-<id>.json` y el adulto lo ve como **«Conectado»**. Antes figura como **«Invitado, aún no entra»**. |
| Novedades | El alumno revisa cada **60 s** (con conexión, token vigente y sin sesión del niño en curso) si cambió `adulto.json` o `aula.json` (`modifiedTime`, una sola llamada de lista) y, si cambió, sincroniza y baja lo nuevo. **No se le avisa al niño** (pantalla tranquila, §2.8): lo nuevo aparece en su lugar (un álbum nuevo, en Álbumes). |
| Nunca sale del modo alumno | En el dispositivo del alumno **no hay modo adulto**: el candado no se muestra, y cualquier ruta `#/adulto/*` (o el candado, si se llegara a él) **lleva a la pantalla principal del niño** (`#/nino`: ▶, álbum, tienda, libros). No hay pantalla de estado ni de desvincular en el dispositivo. |
| Desvincular un dispositivo | Solo desde el celular del adulto, en «Alumnos»: **Desvincular** agrega su `idDispositivo` a `aula.json`. En su siguiente sincronización ese dispositivo borra sus datos locales y vuelve a la pantalla de primer uso. También sirve desinstalar la app o borrar sus datos en el navegador. |
| Token en el dispositivo del alumno | La regla de la fase 7 prohíbe abrir ventanas de Google en modo niño. Excepción solo para el alumno: si el token venció, se renueva en silencio **al tocar ▶** (es un toque, así que el navegador permite la ventana, que se cierra sola). La sesión empieza igual, sin esperar; la sincronización corre al volver al inicio o al premio. Si la renovación silenciosa falla y lleva **más de 24 h** sin sincronizar, el siguiente toque de ▶ abre la ventana de Google con el correo del alumno ya puesto (lo resuelve quien acompañe al niño); si se cierra, la sesión sigue sin conexión. El adulto ve en «Alumnos» hace cuánto sincronizó cada dispositivo. |
| Dispositivo con datos | Solo se convierte en dispositivo de alumno si no tiene perfiles; si tiene, se ofrece borrar los datos del dispositivo (con confirmación que dice que no se puede deshacer). |
| Quitar acceso | En «Alumnos», **Quitar acceso** borra los permisos de ese correo en el aula y en `del-alumno/` (los datos ya traídos al adulto se quedan). El dispositivo del alumno sigue funcionando sin conexión con lo que tiene. |

### Fase 15 — Núcleo puro del aula (sin red ni DOM) ✔ hecha
**Decisiones de implementación (fase 15):**
- `publicaRol('adulto')` = todos los almacenes (en el orden de `ALMACENES_RESPALDO`, `medios` primero); `publicaRol('alumno')` = `ALMACENES_DEL_ALUMNO`. `aceptaDe(a, b)` = `publicaRol(b)`, y vacío si los dos roles son iguales; un rol desconocido lanza error.
- `filtrarEntrantes` devuelve `descartados: { total, porAlmacen }`. Los `medios` solo pasan si el perfil los usa (se calcula con `mediosDelPerfil` sobre lo ya filtrado) **o si son un borrado** (para que el borrado viaje). Un registro sin `perfilId`, un almacén desconocido o que no es lista, se descartan. Los registros borrados del perfil pasan.
- `mediosDelPerfil` solo cuenta registros **vivos** del perfil. `mediosDeRegistro` (en `borrar-perfil.js`) ahora también recorre `colecciones[]` y `base` (`medioPortadaId`/`medioSobreId`): **`borrarPerfil` olvidaba esas portadas y sobres y los dejaba huérfanos; queda arreglado** (premios y calcomanías propias ya se cubrían por sus `medioImagenId`).
- `estadoDeAlumnos({ invitados, permisos: { aula, delAlumno }, dispositivos, ahora })` → `{ alumnos: [{ email, estado, dispositivos }], permisosExtranos, dispositivosInvalidos }`. Permitido: en el aula, dueño y lectores invitados; en `del-alumno/`, dueño y lectores o editores invitados (el lector es el heredado). Todo lo demás (`anyone`, `domain`, `group`, otro correo, un editor en el aula) es «extraño». Sin `permisos` no se evalúa «sin acceso» ni extraños.
- `fusionarConAjeno({ locales, propios, ajenos, soloLectura })` → `{ resultado, paraLocal, paraPropio }`; en empate gana lo local. `fusionarAlmacen` no cambia. Extras de `aula.js`: `nuevaAula`, `nuevoDispositivo`, `armarArchivoAula` y nombres de archivo. Pruebas en `tests/aula.test.js`.
- **`core/aula.js`** (nuevo, puro, con pruebas):
  - `ALMACENES_SOLO_ADULTO`, `ALMACENES_DEL_ALUMNO`, `publicaRol(rol)` y `aceptaDe(rolLocal, rolRemoto)` → qué almacenes escribe cada lado y cuáles acepta del otro (rol `'adulto'` o `'alumno'`).
  - `filtrarEntrantes({ almacenes, perfilId, aceptados })` → `{ almacenes, descartados }`: deja solo los almacenes aceptados y los registros de ese perfil (en `perfiles`, solo el suyo); cuenta lo descartado.
  - `mediosDelPerfil({ perfil, registros })`: ids de medios que usa el perfil. Reutiliza `mediosDeRegistro` de `core/borrar-perfil.js` **y además** recorre lo anidado que hoy no mira: `perfil.colecciones[].medioPortadaId / medioSobreId`, `perfil.fotoMedioId`, premios, calcomanías propias. (Si `borrarPerfil` también olvida esos medios, arreglarlo en la misma fase y avisarlo.)
  - Formatos y validación de `aula.json` (`{ formato: 'leo-conmigo-aula', version: 1, perfilId, nombre, dueno: { email }, apariencia: { fondo }, desvinculados: [idDispositivo], actualizado }`), de `adulto.json` / `alumno.json` (mismo formato que `data.json` de `core/sync.js`, con `perfilId` y `rol`) y de `dispositivo-<id>.json` (`{ formato: 'leo-conmigo-dispositivo', version: 1, idDispositivo, email, nombre, versionApp, primeraConexion, ultimaSync }`).
  - `estadoDeAlumnos({ invitados, permisos, dispositivos, ahora })` → por correo: `'invitado' | 'conectado' | 'sin acceso'`, sus dispositivos, hace cuánto sincronizó cada uno, y `permisosExtranos` (los que la app no puso, según la tabla de seguridad).
- **`core/sync.js`:** sin cambiar lo de hoy, una función pura que une **tres** fuentes: `fusionarConAjeno({ locales, propios, ajenos })` (lo de aquí, mi archivo en Drive, el archivo del otro lado ya filtrado) → qué escribir aquí y qué publicar en mi archivo. Lo de hoy (`fusionarAlmacen`) queda idéntico: las pruebas actuales siguen pasando sin tocarlas.
- **Acepta si:** pruebas de las listas de almacenes, `filtrarEntrantes` (registro de otro perfil, otro perfil en `perfiles`, almacén de solo adulto enviado por el alumno, `medios` del alumno → todo descartado), `mediosDelPerfil` (incluidas portadas y sobres), validaciones (formato ajeno, versión más nueva, perfil que no coincide), `estadoDeAlumnos` (incluido un permiso `anyone` y un `writer` en el aula como extraños) y `fusionarConAjeno` con borrados y conflictos. `npm test` en verde.

### Fase 16 — Drive en carpetas compartidas y sincronización del aula ✔ hecha
**Decisiones de implementación (fase 16):**
- **Nada de esto está enlazado todavía a la app** (ninguna pantalla importa `aulas.js`): por eso no se tocaron `PRECACHE` ni `VERSION`. La fase 18 debe agregar a `PRECACHE` `js/aulas.js`, `js/sync-aula.js`, `js/store-perfil.js`, `js/core/aula.js` y subir `VERSION`.
- **`aulas.js` es una fábrica** `crearAulas({ store, obtenerToken, fetchFn, emailAdulto, idDispositivo, versionApp, … })` (no funciones sueltas), para poder probarla con dos cuentas. Adulto: `asegurarCarpetaDeTrabajo`, `crearAula(perfil)`, `invitar`, `quitarAcceso`, `desvincularDispositivo`, `cambiarApariencia`, `revisarPermisos`, `quitarPermisoExtrano`, `sincronizarAula(perfilId)` (devuelve `{ resumen, alumnos, permisosExtranos }`). Alumno: `buscarMiAula()` y `sincronizarComoAlumno({ aula, email })`, que **también registra** el dispositivo (no hay `registrarDispositivo` aparte) y devuelve `{ desvinculado: true }` sin sincronizar si el adulto lo desvinculó. `meta.aulas` es un objeto `{ [perfilId]: { perfilId, carpetaId, carpetaAlumnoId, invitados } }`.
- **`drive.js`:** `crearDriveCarpeta` (atado a una carpeta; 403/404 → `ErrorDrive.sinAcceso`) y `crearDriveAulas` (`buscarCarpeta`, `crearCarpeta`, `buscarAulasCompartidasConmigo`, `compartir`, `permisos`, `quitarPermiso`); `compartir` solo acepta `reader`/`writer`, `type: 'user'` y un correo válido. `crearDrive` (appDataFolder) conserva su comportamiento (se extrajo `crearPedidor`). Drive muestra **vacía** una carpeta que no se comparte con la cuenta: sin `aula.json` en el listado, el alumno recibe `ErrorAula` con `sinAcceso`.
- **Cada lado solo recibe del otro métodos de lectura** (`soloLeer`): el alumno no tiene escritura sobre el aula y el adulto no escribe en `del-alumno/`. El adulto lee **todos** los `alumno.json` y `dispositivo-*.json` cuyo dueño es un correo invitado (tablet y celular con cuentas distintas); los de otros dueños se ignoran con un aviso. Los archivos del otro lado inválidos (formato, rol, perfil, JSON roto) se **ignoran con un aviso**, no detienen la sincronización; el archivo propio que no se entiende sí la detiene (`ErrorSync`).
- **`sync-aula.js`:** el adulto sube los medios al aula; el alumno solo los baja (los registros de medios del alumno nunca se aceptan). `armarArchivoAula` es lo único que decide qué publica cada lado. Medios ya sincronizados alguna vez se guardan en `aula:<perfilId>:idsMediosConocidos` y `vistaDePerfil` los sigue viendo, así un borrado viaja y no resucita. La cola y la meta de la sincronización personal no se tocan (la meta del aula lleva prefijo).
- **`estadoDeAlumnos`:** un permiso extraño del aula que se hereda a `del-alumno/` se cuenta una sola vez (el mismo `id`).
- **`auth.js`:** `ALCANCES_AULA`, `pedirPermisoAulas()` (alcance `drive` + `include_granted_scopes`, y si se desmarca la casilla lanza un error que lo explica), `tienePermisoAulas()` (recordado en `localStorage`; las renovaciones lo conservan), `renovarAlTocar({ interactiva })` y `MENSAJE_ACCESO_DENEGADO` para `access_denied`.
- **Pruebas:** `tests/drive-falso.js` ganó `crearNubeFalsa()` (varias cuentas, carpetas anidadas, permisos heredados, `sharedWithMe`, 401/403/404 como Drive); `crearDriveFalso()` quedó igual para las pruebas de la fase 7. Nuevas: `tests/aulas.test.js` y `tests/auth-aula.test.js`. `js/sync.js` y las pruebas de la fase 7 no cambiaron.
- **`auth.js`:** `ALCANCES_AULA` (los de hoy + `drive`) y `pedirPermisoAulas()` (ventana con `scope` + `include_granted_scopes`, desde un toque); `tienePermisoAulas()` revisa con `google.accounts.oauth2.hasGrantedAllScopes` (el usuario puede desmarcar la casilla: avisarlo con claridad). `renovarAlTocar({ interactiva })` para el alumno (ver «Token»). Mensaje propio para `access_denied` (cuenta rechazada por Google: ver «Modo Prueba / producción»).
- **`drive.js`:** `crearDriveCarpeta({ obtenerToken, carpetaId })` con **la misma interfaz** que usa el sincronizador (`listar` con `modifiedTime` y `owners`, `leerJson`, `leerBlob`, `crear`, `actualizar`, `borrar`), atada a **una** carpeta (`'<carpetaId>' in parents`, y `crear` siempre con `parents: [carpetaId]`). Más: `buscarCarpeta({ propiedad, padre })`, `crearCarpeta(nombre, { padre, propiedades })`, `buscarAulasCompartidasConmigo()` (carpetas con la propiedad pública `leoConmigo = 'aula'` y `sharedWithMe`), `compartir(carpetaId, email, rol)` (solo `'reader'` o `'writer'`, `type: 'user'`, con aviso por correo y un mensaje corto; cualquier otro valor lanza error), `permisos(carpetaId)`, `quitarPermiso(carpetaId, permisoId)`. Un 403/404 de una carpeta = «sin acceso al aula» (error propio).
- **`store-perfil.js`** (nuevo, `js/`): `vistaDePerfil(store, perfilId, { idsMediosConocidos })`: solo ve los registros del perfil (`perfiles` → el suyo; `medios` → los de `mediosDelPerfil` **más** los ya sincronizados alguna vez, guardados en meta, para que un medio borrado no «resucite»); `importar` **rechaza** registros de otro perfil; la meta lleva prefijo `aula:<perfilId>:`; `pendientesSync` filtra la cola por los registros del perfil y `limpiarCola` no la toca (la cola es de la sincronización personal).
- **`sync-aula.js`** (nuevo, `js/`): `crearSincronizadorDeAula({ store, rol, aula, carpetaAula, carpetaAlumno })`, armado con las mismas piezas y protecciones que `js/sync.js` (una ejecución a la vez, primero los medios y al final el JSON, gana lo local si cambió durante la sincronización, nunca pisa un JSON que no entiende). Adulto: lee `del-alumno/alumno.json` (filtrado), escribe `adulto.json` y sube medios al aula. Alumno: lee `adulto.json`, baja medios del aula, escribe solo en `del-alumno/` (`alumno.json` y su `dispositivo-<id>.json`). `js/sync.js` no cambia.
- **`aulas.js`** (nuevo, `js/`): `asegurarCarpetaDeTrabajo()` (busca o crea `Leo Conmigo/` y comprueba que sea privada), `crearAula(store, perfil)` (carpeta del aula + `del-alumno/` + `aula.json`; guarda `{ perfilId, carpetaId, carpetaAlumnoId, invitados: [] }` en `meta` `aulas`), `invitar(perfilId, email)` (lector en el aula + editor en `del-alumno/`), `quitarAcceso`, `desvincularDispositivo`, `revisarPermisos`, `sincronizarAula(perfilId)` (adulto); `buscarMiAula()`, `sincronizarComoAlumno()` y `registrarDispositivo()` (alumno).
- **Pruebas:** ampliar `tests/drive-falso.js` a **varias cuentas** (dueño, alumno A, alumno B, un tercero) con carpetas anidadas, propiedades, `owners`, permisos heredados (lector en el aula → lector en `del-alumno/`, más el editor directo) y `sharedWithMe`; el Drive falso **debe rechazar** (403) lo que Drive real rechazaría. Escenarios:
  - el adulto crea dos aulas e invita a A y a B; A solo encuentra la suya; B solo la suya; el tercero ninguna;
  - A baja todo (palabra con foto y voz, libro, álbum cargado con portada y sobre) y se registra;
  - A **no puede** actualizar `adulto.json`, `aula.json` ni un `medio-*`, ni crear archivos en el aula, en la carpeta de trabajo ni en el aula de B (403 del Drive falso, y la app no lo intenta);
  - A juega sin conexión y al volver sube sesión y respuestas, que aparecen en el almacén del adulto con el mismo `perfilId`;
  - un `alumno.json` manipulado (con una palabra, un medio, un registro del perfil de B o un perfil ajeno) no cambia nada de eso en el adulto y deja un aviso;
  - el adulto agrega un álbum y A lo recibe; un medio borrado por el adulto desaparece en A y no vuelve;
  - un permiso `anyone` agregado a mano aparece como «Permiso extraño»; quitar acceso y desvincular funcionan.
- **Acepta si:** todo lo anterior en `npm test`, y las pruebas de la sincronización personal (fase 7) siguen pasando sin cambios.

### Fase 17 — Pantalla «Alumnos habilitados» del adulto ✔ hecha
**Decisiones de implementación (fase 17):**
- **Archivos:** `js/adulto/alumnos.js` (ruta `#/adulto/alumnos`, enlace «Alumnos (n conectados)» en el panel), cambios en `js/nube.js`, `js/aulas.js` (`listarAulas`, `huboCambios`), `js/app.js`, `css/app.css`. `PRECACHE` ya incluye los módulos de las fases 15 a 17 y `VERSION` pasó a 0.34.0.
- **`nube.js`:** `sincronizarAhora()` hace primero la sincronización personal (ahora `sincronizarPersonal`, sin cambios de comportamiento) y después `sincronizarAulas()`, una aula tras otra y sin lanzar nunca: el error de un aula queda en su estado y no frena a las demás ni a la personal. Estado por aula observable con `observarAulas`; `obtenerAulas()` da las operaciones (crear, invitar, quitar…). La revisión cada 60 s (`revisarAlumnos`) hace **una llamada de lista** de `del-alumno/` y solo sincroniza el aula si cambió el `modifiedTime` de algún `.json` del alumno (o de sus dispositivos); se salta con la app oculta, sin conexión, sin token vigente (y sin modo adulto) o durante `#/nino/sesion`.
- **«Cambios por subir al aula»:** la cola de sincronización pertenece a la sincronización personal y se vacía con ella; para el aula se cuentan los elementos de la cola de ese perfil con fecha posterior a `aula:<perfilId>:syncUltimo`. Es un aviso orientativo.
- **Habilitar:** pide el permiso de Drive si falta (desde el toque), crea el aula con el fondo actual (`leerFondo()`) y hace la primera sincronización con barra «Subiendo imágenes y audios (n de m)…». `aula.json` solo se reescribe al desvincular o con `cambiarApariencia(perfilId, fondo)` (ya existe; **falta llamarlo cuando el adulto cambia el fondo**: pendiente para la fase 18, que es cuando el alumno lo aplica).
- **Seguridad extra encontrada al probar:** `sync-aula.js` filtra también **el archivo propio** con `filtrarEntrantes` (antes solo el ajeno): un `alumno.json` manipulado con la cuenta del alumno hacía fallar la sincronización de ese dispositivo al llegar un registro de otro perfil a `importar`. Ahora se ignora lo ajeno, se avisa y el archivo se limpia en la misma sincronización.
- **Prueba en el navegador:** `tests/navegador/simular-aulas.js` instala un Google falso y la nube de varias cuentas (`crearNubeFalsa`) en la página del adulto; el alumno se simula en la misma página con `js/aulas.js` y un almacén en memoria (no hay aún dispositivo de alumno: la prueba con dos orígenes `localhost` / `127.0.0.1` es de la fase 18, porque la nube falsa vive en la memoria de una sola página).
- Ruta adulta `#/adulto/alumnos` (botón en el panel, con el número de conectados). Por cada perfil: «Habilitar alumno» → pide permiso de Drive si falta → crea la carpeta de trabajo si no existe, el aula y la primera sincronización (con barra «Subiendo imágenes y audios (n de m)…»; puede tardar con cientos de voces).
- Agregar correo (validación simple), lista de alumnos con su estado (**Invitado, aún no entra** / **Conectado** · hace cuánto sincronizó cada dispositivo · versión de la app / **Sin acceso**), **Quitar acceso** y **Desvincular dispositivo** (con confirmación), **Sincronizar ahora**, **Ver estadísticas** (fija el perfil activo y abre `#/adulto/progreso`; desde ahí, Análisis como siempre) y los avisos de **Permiso extraño** y de datos descartados del alumno.
- Un recuadro «Qué puede ver el alumno» con la tabla de seguridad en palabras simples, y las instrucciones: «En el dispositivo del niño: instala la app, toca *Este dispositivo es de un alumno* y entra con el Gmail que invitaste».
- **`nube.js`:** tras la sincronización personal, sincroniza cada aula del adulto con las reglas de disparo de la fase 7 (al abrir, al volver la conexión, al volver a la app) más la revisión de 60 s del `modifiedTime` de `alumno.json`, para traer las sesiones nuevas. Un fallo en un aula no detiene las demás ni la personal; el estado de cada aula se ve en «Alumnos». Al editar cualquier cosa del perfil, el aula queda «con cambios por subir».
- `aula.json` se reescribe cuando cambia el fondo o se desvincula un dispositivo.
- **Acepta si:** en el navegador con el Google y Drive simulados (o reales si ya están los orígenes autorizados): habilitar, invitar, ver «Invitado» → «Conectado» cuando un segundo origen (`127.0.0.1:8080` como alumno) entra, quitar acceso, desvincular; una sesión jugada en el alumno aparece en Progreso del adulto; no aparece el texto «null» (ver CLAUDE.md).

### Fase 18 — Dispositivo del alumno ✔ hecha
**Decisiones de implementación (fase 18):**
- **Archivos:** `js/core/dispositivo-alumno.js` (reglas puras, con `tests/dispositivo-alumno.test.js`), `js/nube-alumno.js` (la nube del alumno), `js/nino/primer-uso.js` (primer uso y descarga), cambios en `js/acceso.js`, `js/contexto.js`, `js/nube.js`, `js/nino/inicio.js`, `js/app.js`, `js/aulas.js` (`huboCambiosDelAdulto`), `css/app.css`. `PRECACHE` al día y `VERSION` 0.35.0.
- **Rol:** `localStorage.leo_rol = 'alumno'` (lo lee `esAlumno()` al instante). Se pone al **empezar** la configuración (al tocar «Entrar con Google»), no al terminar, para que la sincronización personal no corra con la cuenta del alumno; si no se llegó a descargar nada, se quita. `meta.rol = 'alumno'` se escribe al terminar la descarga. `adultoHabilitado()` es `false` en modo alumno aunque `sessionStorage` diga lo contrario y `habilitarAdulto()` no hace nada; el candado no se dibuja y toda `#/adulto/*` termina en `#/nino`. `nube.js` no sincroniza lo personal (`refrescarEstado`, `sincronizarAhora`, `revisar`, `revisarAlumnos`) si `esAlumno()`. `perfilActivo()` no completa voces en el alumno (son del adulto y no las publica).
- **Primer uso:** «Soy el adulto» (candado + instalar, como antes) y «Este dispositivo es de un alumno» → «Entrar con Google» (un solo toque: `pedirPermisoAulas` con el permiso del aula) → aulas compartidas con ese correo (ninguna: «Pídele a tu adulto que invite a *correo*» + «Buscar otra vez»; una: se toma; varias: se elige por nombre) → descarga con barra «Bajando imágenes y audios (n de m)…» → recarga y queda como alumno. Si se corta, `meta.alumnoAula` guarda el aula y al volver aparece «Seguir descargando» (la sincronización es segura de repetir; probado). Cuenta de Google y permisos: `localStorage` (`leo_cuenta_google`, `leo_permiso_aulas`).
- **Sincronización del alumno (`nube-alumno.js`):** solo el aula; nunca durante `#/nino/sesion`, sin conexión, con la app oculta o sin token vigente, y nunca abre ventanas por su cuenta (el token de las llamadas de Drive no se renueva solo). Se intenta al abrir (si hay token), al volver la conexión o a la app, al llegar a `#/nino` o `#/nino/premio` (1,5 s después), y cada 60 s si cambió el `modifiedTime` de `adulto.json` o `aula.json` (una llamada de lista). Al tocar ▶ (`alTocarJugar`) se renueva el token sin esperar (silenciosa; interactiva solo si ya falló y lleva más de 24 h). Como el token vive en memoria, tras recargar la app no hay sincronización hasta el primer ▶; es el comportamiento pedido en «Token en el dispositivo del alumno». **Corrección (v0.64.0):** que la renovación silenciosa falló se guarda en `localStorage` (`leo_alumno_renovacion_fallo`), no solo en memoria: en el celular la app se cierra a menudo y, al olvidarlo, nunca llegaba el ▶ que abre la ventana (un alumno estuvo 17 días sin subir su avance). Además, el menú adulto del celular del alumno muestra «Su avance en el Drive» (hace cuánto subió) con el botón «Subir su avance ahora» (`subirAhoraAlumno`), y en la ficha del adulto «Traer las estadísticas actuales» (`js/adulto/traer-avance.js`). **Corrección (v0.65.0), dos cursos del mismo perfil:** si el adulto habilita un perfil desde dos aparatos quedan dos cursos con el mismo `perfilId`. `carpetaPropia` elegía la carpeta del alumno solo por perfil y el alumno escribía en la del otro curso, que el adulto no lee (pasó de verdad: 17 días sin ver su avance). Ahora el alumno usa la carpeta que `aula.json` de SU curso le asigna, y el adulto lee también, solo lectura, la carpeta del mismo alumno en el otro curso (`carpetasRepetidasDeAlumnos` en `js/aulas.js`, `carpetasRepetidas` en `js/sync-aula.js`) y combina los registros. **(v0.65.1)** Ya no se crea el segundo curso: si la meta local `aulas` no tiene el perfil, `crearAula` busca antes en Drive una carpeta propia con `leoConmigo: 'aula'` y el mismo `perfilId` y la ADOPTA (`adoptarCurso` en `js/aulas.js`): rehace `carpetaId`, `bibliotecaId` (de `aula.json`), `carpetaAlumnosId` (la carpeta `alumnos` del perfil que contiene las carpetas de sus alumnos), `carpetasAlumnos` e `invitados` (de `aula.json` → `alumnos[]`; en un `aula.json` v1, los lectores de la carpeta), la guarda con `guardarAula`, crea las fichas y la pasa por `aulaLista` (migra si era de una versión anterior). Si ya hay varios, elige el de `adulto.json` más reciente (si empatan, el de `aula.json`). Una carpeta a medio crear (sin `aula.json`) se completa; un `aula.json` que no se entiende (versión más nueva o dañado) da error y no se crea otro curso encima. Al sincronizar, `sincronizarAula` devuelve `otrosCursos` (las demás carpetas `aula` del perfil) y «Alumnos» muestra un aviso. Nada se borra en Drive. **(v0.65.3)** El celular del alumno se pasa solo al curso que el adulto usa: si hay varias aulas compartidas con el mismo `perfilId` y el mismo dueño, vale la del `adulto.json` con `modifiedTime` más reciente (si empatan, la de `aula.json`; si siguen empatadas, la que ya tenía). `buscarMiAula` ofrece solo esa (`{ todas: true }` las da todas) y `sincronizarComoAlumno` la busca en cada sincronización (`cursoVigente`: si solo hay un curso del perfil, una sola llamada de búsqueda), sincroniza con ella y la devuelve en `curso`; `recordarCurso` en `js/nube-alumno.js` cambia entonces la meta `alumnoAula`. El avance local no se borra: es el mismo perfil y `alumno.json` se sube entero a la carpeta que el curso nuevo le asigna en `aula.json`. Pasó de verdad: el celular quedó en el curso que el adulto ya no usaba y no le llegaba nada nuevo.
- **Aplicar lo que llega:** el fondo de `aula.json` se aplica en cada sincronización. Perfil y ajustes se escriben en el almacén y los toma la siguiente pantalla que se monte. Si el `idDispositivo` está en `desvinculados`, borra la base, `localStorage`, `sessionStorage` y la cuenta, y vuelve al primer uso con un `idDispositivo` nuevo (si no, volvería a quedar desvinculado).
- **Convertir un dispositivo con datos (cerrado en 0.35.1):** botón «Convertir este dispositivo en celular de alumno» en `#/adulto/cuenta`. La confirmación (`textoConfirmarConversion`, pura) dice que se borran perfiles, palabras, fotos, voces y progreso, que no se puede deshacer, sugiere copia de seguridad o comprobar la sincronización y avisa de los cambios sin subir (o de que no hay cuenta). Luego `convertirEnDispositivoDeAlumno()` = `olvidarTodo()` + `leo_rol = 'alumno'` + recarga: el primer uso aparece ya en «Entrar con Google» del alumno.
- **Fondo en `aula.json` (cerrado en 0.35.1):** `adulto/fondo.js` llama a `publicarFondoEnAulas()` (`nube.js`), con una pausa de 1,5 s (el selector avisa muchas veces seguidas) y para cada aula; no escribe si el fondo no cambió ni sin cuenta, permiso o conexión, y un fallo en un aula no detiene las demás. El alumno lo recibe por la revisión de 60 s (el `modifiedTime` de `aula.json` cambió).
- **Pruebas en el navegador con dos orígenes:** `tests/servidor.py` guarda el estado de la nube simulada (`/__nube/estado`) y `tests/navegador/simular-aulas.js` lo comparte entre `localhost:8080` (adulto) y `127.0.0.1:8080` (alumno); `crearNubeFalsa` ganó `exportar()` / `importar()`. Si tras recargar el adulto el Google falso no entra a tiempo, quitar `leo_modo_adulto` antes de recargar y volver a ponerlo tras `instalar()`.
- **Primer uso:** si no hay perfiles, la pantalla inicial ofrece dos botones grandes: «Soy el adulto» (lo de hoy) y **«Este dispositivo es de un alumno»**. El segundo: iniciar sesión con Google (con el permiso del aula) → buscar aulas compartidas con ese Gmail → si hay una, se toma; si hay varias, se elige por nombre; si no hay ninguna: «Pídele a tu adulto que invite a *correo*» con «Buscar otra vez».
- **Descarga completa** con barra de progreso («Bajando imágenes y audios (n de m)…») y aviso de que no cierre la app; al terminar, `meta.rol = 'alumno'` (copiado también en `localStorage` para que el router lo sepa al instante), perfil activo fijado, `registrarDispositivo()` y `pedirAlmacenamientoPersistente()`. Si se corta, al volver retoma (la sincronización es segura de repetir).
- **Nunca sale del modo alumno:** el candado no se dibuja; el router manda **todas** las rutas `#/adulto/*` a `#/nino` (`guardia` = `adultoHabilitado() && !esAlumno()`, `siNoPasa: '/nino'`), y si algo llama a `habilitarAdulto()` en modo alumno no tiene efecto. No se ofrece cambiar de perfil. Lo único que ve el niño es su pantalla principal y lo que sale de ella (sesión, premio, álbumes, tienda, libros).
- **Sincronización del alumno:** solo el aula (nunca `appDataFolder`); al abrir, al volver la conexión, al terminar cada sesión (en el premio o el inicio) y la revisión de 60 s; **nunca durante** `#/nino/sesion`. Al tocar ▶ con el token vencido, `renovarAlTocar()` sin hacer esperar al niño (ver «Token»). Cada sincronización actualiza `ultimaSync` en su `dispositivo-<id>.json`.
- **Aplicar lo que llega:** fondo de `aula.json`; perfil y ajustes nuevos entran en la siguiente pantalla que se monte (nunca a mitad de sesión: §4 y fase 14). Si su `idDispositivo` está en `desvinculados`, borra la base (`indexedDB.deleteDatabase`), olvida la cuenta y vuelve al primer uso. Si el adulto quitó el acceso, la app sigue andando sin conexión.
- **`sw.js`:** agregar a `PRECACHE` los archivos nuevos y subir `VERSION` en `js/config.js` (regla de CLAUDE.md).
- **Acepta si**, en el navegador (dos orígenes: adulto en `localhost:8080`, alumno en `127.0.0.1:8080`, con espías de voz y vibración):
  - el alumno se configura, baja todo, y **sin conexión** juega una sesión completa con fotos, voces y su álbum;
  - no hay forma de llegar a una pantalla adulta: `location.hash = '#/adulto/ajustes'` (con y sin `leo_modo_adulto` en `sessionStorage`) termina en `#/nino`, y no hay candado en pantalla;
  - al reconectar, la sesión aparece en Progreso y Análisis del adulto;
  - el adulto carga un álbum nuevo y cambia un ajuste → el alumno los tiene a los ≤ 60 s (o al volver a la app) sin tocar nada, y nunca a mitad de una sesión;
  - desvincular desde el adulto deja el dispositivo del alumno como recién instalado.

### Fase 19 — Pulido, ayuda y prueba real ✔ hecha (queda la lista del usuario)
**Decisiones de implementación (fase 19, 0.36.0):**
- **Ayuda** (`#/adulto/ayuda`): apartado «Alumnos con su propio celular» con cómo habilitar (y por qué se pide el permiso de Drive), qué ve y qué no el alumno, quitar acceso / desvincular / convertir un dispositivo, el aviso «Google no verificó esta app» (Configuración avanzada → Ir a Leo Conmigo) y la referencia a `docs/google-cloud.md`. **Acerca de** suma lo del aula y el enlace a la política.
- **`privacidad.html`** en la raíz (modelo: la de ZenBan): datos que usa (fotos, voces y progreso, correo de Google, `appDataFolder` y carpetas de aula), para qué, sin analítica ni terceros salvo Google y ARASAAC, aulas compartidas solo con los correos invitados en solo lectura (salvo `del-alumno/`), cómo quitar acceso y borrar. Está en `PRECACHE`. **Corrección en `sw.js`:** toda navegación se servía con la clave `index.html`, así que abrir `privacidad.html` habría mostrado la app y, peor, habría pisado `index.html` en la caché; ahora esa página se sirve como su propio archivo.
- **`docs/google-cloud.md`** revisada: los permisos (`drive.appdata`, `drive`, `openid`, `email`, `profile`), la URL de privacidad (`.../leo-conmigo/privacidad.html`, ya existe) y el mensaje de `access_denied` coinciden con `js/auth.js`. `README.md` explica cómo habilitar alumnos y enlaza la guía.
- **Pruebas en el navegador:** `tests/servidor.js` (servidor de Node, con la nube compartida) es la alternativa a `tests/servidor.py` cuando hace falta el service worker: el de Python resetea conexiones al precachear ~1200 archivos y el worker no se instala. Con el service worker activo, `tests/navegador/simular-aulas.js` marca cada lectura de `/__nube/estado` con una URL distinta (si no, el worker sirve el estado viejo).

**Lista para el usuario (NO hecha; no marcar hasta que la haga):**
1. [ ] Seguir [docs/google-cloud.md](docs/google-cloud.md): orígenes autorizados del cliente «MindSpark» (`https://mindsparkapps.github.io`, `http://localhost:8080`, `http://127.0.0.1:8080`).
2. [ ] En Google Cloud: permisos `drive.appdata`, `drive`, `openid`, `email`, `profile` y la API de Drive habilitada.
3. [ ] Marca: página principal, política de privacidad `https://mindsparkapps.github.io/leo-conmigo/privacidad.html` y dominio autorizado (la página tiene que estar publicada para esto).
4. [ ] Publicar la app (Público → En producción) y elegir la opción A (sin verificar, hasta 100 usuarios) o B (verificación con CASA).
5. [ ] Subir el repositorio y publicar en GitHub Pages (`git push`: lo hace el usuario).
6. [ ] Probar con dos teléfonos reales: Android (Chrome) y, si hay, iPhone (Safari); con un Gmail que no sea usuario de prueba. Revisar sobre todo: la ventana de Google al tocar ▶ con el token vencido, el audio y el almacenamiento persistente.
- Ayuda del adulto (`#/adulto/ayuda`): cómo habilitar un alumno, el permiso de Drive (por qué se pide), qué ve y qué no ve el alumno (la tabla de seguridad), cómo quitar el acceso y desvincular, y un enlace a la guía de Google Cloud.
- Página pública de privacidad `privacidad.html` (la pide Google para publicar la app; ver la guía) y «Acerca de»: las fotos y voces del niño también están en una carpeta del Drive del adulto **compartida solo con los correos que él invitó, en solo lectura**; el alumno escribe únicamente su propia subcarpeta.
- `README.md` y el estado en `CLAUDE.md`.
- Lista para el usuario (no la hace Sonnet): seguir [docs/google-cloud.md](docs/google-cloud.md) (alcance `drive`, orígenes autorizados, publicar la app) y probar con dos teléfonos reales (Android Chrome y, si hay, iPhone Safari).
- **Acepta si:** `npm test` en verde, la prueba de punta a punta de la fase 18 repetida tras `location.reload()` y con el service worker nuevo, y la ayuda revisada.

### Fuera de alcance (preguntar antes si hace falta)
- Que un alumno tenga varios perfiles, o que un adulto gestione alumnos de otro adulto (co-terapeutas).
- Avisos al niño de «hay algo nuevo», notificaciones push o correo propio de la app (Drive ya manda el aviso de carpeta compartida).
- Pasar la verificación completa de Google (con evaluación de seguridad CASA) o rediseñar con `drive.file` + Google Picker: ver la guía.
- Optimización opcional (solo si la primera subida resulta muy lenta): las voces del catálogo (`origen: 'catalogo'`) podrían bajarse desde los mp3 de la app en vez de Drive, guardando su ruta en el medio.

## Ampliación 4 — Fases 20 a 26: cursos, biblioteca común, contenido de la familia y limpieza de Drive (pedida el 2026-11-16, aprobada por el usuario el 2026-11-16 con los cambios de «Lo que agregó el usuario al aprobar»)

> **Para Sonnet:** lee antes la Ampliación 3 completa (sobre todo «Quién puede tocar qué», que sigue siendo obligatoria y aquí se amplía), `js/core/aula.js`, `js/aulas.js`, `js/sync-aula.js`, `js/nube.js`, `js/nube-alumno.js`, `js/medios.js` y `js/core/borrar-perfil.js`. Una fase a la vez, con su lista de aceptación, `graphify update .` y un commit. Si algo choca con la tabla de seguridad, gana la tabla; si no está definido aquí, pregunta.

### Qué pidió el usuario (al probar la Ampliación 3 con un celular real)
1. **Los audios son iguales para todos y son de solo lectura:** no deben duplicarse por cada perfil ni por cada aula. No existen audios propios de un curso.
2. **Las imágenes de los álbumes tampoco** deben duplicarse.
3. **«Niño» y «alumno» es redundante:** un niño es un alumno. El **perfil** es algo como un **curso**: define qué se ve (palabras, frases, libros, álbumes, ajustes). **Varios alumnos** pueden usar el mismo perfil y **cada uno tiene su propio avance y sus propias estadísticas**.
4. Si la **familia** del alumno configura en **su celular** audios, libros o álbumes propios, eso **no sube al Drive del adulto**: queda en el **Drive del alumno**. Al adulto solo le interesan **las estadísticas**.

### Lo que agregó el usuario al aprobar (obligatorio; manda sobre cualquier otra parte de esta ampliación)
1. **El celular del alumno sí descarga y guarda en local** todos los audios e imágenes de su perfil (también las voces del catálogo, las láminas, portadas, sobres y calcomanías de los álbumes) y todas las configuraciones del perfil (ajustes, álbumes, etapas, fondo), para funcionar sin conexión. «Sin copias» se refiere solo al **Drive del adulto**, nunca al almacenamiento del celular.
2. **Las estadísticas del contenido de la familia sí le llegan al adulto**, a través de los archivos que el alumno escribe con su cuenta (su carpeta `alumnos/<correo>/`). El adulto **no** baja el material de la familia (fotos, voces) salvo que lo pida con un **botón** («Traer el material de la familia»), y puede **quitarlo de su celular** con otro botón sin borrarlo del Drive del alumno ni del celular del alumno.
3. **Limpieza de lo redundante:** las sincronizaciones de las versiones anteriores dejaron copias repetidas en el Drive del adulto. El adulto debe poder **ver qué quedó** (qué archivos, cuántos, cuánto pesan, dónde) y **eliminarlo** con confirmación. Es la fase 26.
4. **(Corrección del usuario a la fase 24; manda sobre el resto)** «Además de poder crear álbumes completos puede crear premios para la tienda y dar monedas: las funciones de tienda y álbumes deben estar completas para la familia.» En el celular del alumno, **Tienda y Álbum están completos para la familia**: crear álbumes completos (portada, sobre y láminas), crear premios en la Tienda y dar monedas. Todo se guarda con `origen: 'familia'`, sus medios van a `familia/` en el Drive del alumno (nunca al Drive del adulto ni a la Biblioteca), entra en el respaldo del alumno y se recupera al reinstalar. **Lo del curso sigue de solo lectura** para la familia. Al adulto le llegan, como estadística en la ficha del alumno: el **saldo**, las **monedas dadas por la familia**, los **premios canjeados** y el **avance en los álbumes de la familia**; sus imágenes solo con «Traer el material de la familia». Las monedas y los álbumes de la familia usan `core/album.js` y `js/albumes.js` (sin recalcular saldos aparte): el saldo del alumno es **uno solo** = monedas ganadas jugando + monedas dadas por la familia − lo canjeado.
   - **Respuesta del usuario sobre el orden («Todo mezclado»):** los álbumes y los premios del curso y de la familia van **en un solo orden por fecha de creación**, sin separarlos en grupos; lo de la familia lleva la etiqueta «De la familia». Aprobado también: los álbumes de la familia viven en un almacén nuevo `colecciones` (con `origen: 'familia'`; su portada y sobre son medios de la familia y sus láminas son `calcomaniasPropias` con `coleccionId`), y las monedas de la familia son movimientos `regalo` en el saldo único.
   - **Regla de fecha (confirmada por el usuario vía su sesión):** lo que ya existe sin `creado` (el álbum de la app, los álbumes cargados del curso y los premios actuales) cuenta como lo más antiguo y conserva su orden de siempre: primero el álbum de la app, después los álbumes cargados en su orden, los premios por su `orden`. Todo lo **nuevo**, del curso o de la familia, lleva `creado` y se ordena por fecha detrás de eso.
5. **En el celular del alumno no hay un «modo familia» aparte:** el candado lleva a una **pantalla principal de adulto igual a la del adulto, pero con el menú reducido** (ver la fila «Menú adulto en el celular del alumno»).

### Lo que se encontró al revisar el código
- Los **audios del catálogo** (las ~900 voces en `data/voces/*.mp3`) **ya vienen dentro de la app** (están en `PRECACHE`). Aun así, `ponerVocesIniciales` (`js/medios.js`) los **copia como un medio nuevo por cada perfil**: por eso, al crear un perfil, la app «bajaba los audios otra vez», y después cada copia se sube a Drive (a la carpeta personal y a cada aula).
- Los registros `medios` **no** tienen `perfilId` (son de todo el almacén); lo que se duplica son las **copias en Drive**: una en `appDataFolder` y otra en **cada** aula (`medio-*` dentro de `Alumno · <perfil>/`).
- Hoy un aula es de **un** perfil, y todos los correos invitados escriben el **mismo** avance (el del perfil) en la misma carpeta `del-alumno/`: dos alumnos del mismo perfil mezclarían su progreso.

### La idea
```
Mi unidad (del adulto)
└── Leo Conmigo/                               carpeta de trabajo · NO se comparte con nadie
    ├── Biblioteca/                            leoConmigo='biblioteca' · LECTOR: todos los alumnos invitados a algún curso
    │   └── medio-<id>.<ext>                   UNA copia de cada imagen o audio propio del adulto (fotos, láminas, portadas, sobres, calcomanías, grabaciones)
    ├── Curso · Lectura inicial/               leoConmigo='aula', perfilId · LECTOR: los alumnos de ESTE curso
    │   ├── aula.json                          (versión 2) curso, dueño, apariencia, desvinculados, lista de alumnos
    │   ├── adulto.json                        el contenido del curso (palabras, frases, libros, álbumes, ajustes del curso)
    │   └── alumnos/
    │       ├── victor@gmail.com/              leoConmigo='del-alumno' · EDITOR: solo victor@gmail.com
    │       │   ├── alumno.json                avance y estadísticas de Víctor (también de lo de su familia) + la lista del contenido de la familia (sin medios)
    │       │   ├── dispositivo-<id>.json
    │       │   └── familia/medio-*            fotos y voces de la familia: los crea el celular de Víctor, son de SU cuenta (ocupan su espacio); el adulto los baja solo con un botón
    │       └── sofia@gmail.com/               EDITOR: solo sofia@gmail.com
    └── Curso · Grupo 2/ …

Drive del alumno (su propia cuenta)
└── appDataFolder (oculta, solo la app)        data.json + medio-*: TODO lo de su celular, incluido el contenido de su familia
```
- **Nota (fase 23):** en Drive las carpetas `alumnos/<correo>/` quedan **hermanas** del curso (`Leo Conmigo/Alumnos · X/<correo>/`), no dentro de él, para que ningún alumno herede lectura de la de otro (ver «Decisiones de implementación (fase 23)»). Todo lo demás del dibujo sigue igual.
- **Audios del catálogo: cero copias.** Un medio del catálogo guarda la **ruta** del mp3 de la app (`ruta: 'data/voces/mama.mp3'`) y **no** su blob en Drive. Hay **un solo** medio por ruta para todos los perfiles. Cualquier dispositivo, también el del alumno, lo toma de la app (que ya lo trae precacheado).
- **Imágenes y grabaciones propias del adulto: una sola copia** en `Biblioteca/`, compartida en solo lectura con todos los alumnos invitados. Cada curso solo dice **qué** medios usa (`adulto.json`). Las aulas ya no guardan `medio-*`. (La copia personal en `appDataFolder` sigue igual: es el respaldo del adulto.)
- **Perfil = curso.** El adulto edita el curso como hoy. Cada alumno invitado tiene en el adulto una **ficha de alumno** (un registro nuevo, ver «Datos») con su propio avance. Las pantallas Progreso, «Qué le cuesta» y Álbum del adulto se abren **por ficha** y leen el contenido del curso.
- **El avance viaja en un solo sentido: del alumno al adulto.** El adulto ya no publica avance en el aula (solo contenido del curso). Si un alumno reinstala, recupera su avance desde **su propio Drive** (`appDataFolder` de su cuenta), no desde el del adulto.
- **El celular del alumno guarda todo en local:** baja de la Biblioteca los medios de su curso, saca de la app las voces del catálogo y guarda sus blobs en su almacén, junto con la configuración del perfil. Juega sin conexión como hoy.
- **Contenido de la familia:** en el celular del alumno, el candado abre la **pantalla principal de adulto con el menú reducido**, donde la familia agrega palabras, fotos, voces, frases, libros y álbumes **propios**. Se guarda en el celular y en el Drive del alumno (su `appDataFolder` y su carpeta `alumnos/<correo>/familia/`, que es de su cuenta). El contenido del curso se ve pero **no** se puede cambiar. Las estadísticas de todo (curso y familia) le llegan al adulto; el material de la familia, solo si el adulto lo pide.

### Quién puede tocar qué (obligatorio; reemplaza la tabla de la Ampliación 3)
| Carpeta / archivo | Adulto (dueño) | Alumno invitado (su cuenta) | Otro alumno | Cualquier otra persona |
|---|---|---|---|---|
| `Leo Conmigo/` y el resto del Drive del adulto | todo | **no la ve** | no la ve | no la ve |
| `Biblioteca/` (`medio-*`) | todo | **solo lectura** | solo lectura (también es invitado) | no la ve |
| `Curso · X/`: `aula.json`, `adulto.json` | todo | **solo lectura** si está invitado a X | no la ve si no está invitado a X | no la ve |
| `Curso · X/alumnos/<su correo>/` (incluida `familia/`) | lee todo; **no** borra ni cambia los archivos del alumno | **editor** (solo la suya) | **no la ve** | no la ve |
| `appDataFolder` del alumno | **no la ve** | todo (solo la app) | no la ve | no la ve |

Reglas para la implementación (además de las de la Ampliación 3, que siguen):
- `Biblioteca/` se comparte con `role: 'reader'` a cada correo invitado a **algún** curso, y ese permiso se quita cuando el correo ya no está en **ningún** curso. Nunca `writer`, nunca `anyone`.
- En `Biblioteca/` solo van medios **del adulto**. Nunca la foto de un alumno ni nada que venga de un celular de alumno (los `medios` del alumno siguen sin aceptarse). **Consecuencia que acepta el usuario:** un alumno invitado puede, fuera de la app, abrir cualquier archivo de la Biblioteca (también los que usa otro curso); la app solo le muestra los de su curso. La ayuda y `privacidad.html` lo dicen.
- `alumnos/<correo>/` se comparte como `writer` **solo** con ese correo (el permiso de lector del curso se hereda, y está bien). El adulto solo lee de cada subcarpeta los archivos cuyo dueño sea **ese** correo.
- Del archivo del alumno, el adulto acepta solo `ALMACENES_DEL_ALUMNO`, los guarda bajo **la ficha de ese correo** (nunca bajo el curso ni bajo otra ficha) y descarta lo demás con aviso, como hoy.
- El celular del alumno **nunca** publica en el aula contenido **del curso**, y el contenido de la familia solo en su propia subcarpeta: en `alumno.json` como la lista `contenidoFamilia` (palabras, frases, libros y álbumes con `origen: 'familia'`, sin blobs) y sus medios en `familia/`. El adulto guarda esa lista aparte (solo para mostrar estadísticas: nombres de palabras y frases), **nunca** la mezcla con el contenido del curso ni la publica en el aula. `filtrarEntrantes` y `armarArchivoAula` lo garantizan, con pruebas.
- El adulto **nunca borra** archivos de `alumnos/<correo>/` (son del alumno): «Quitar de mi celular» solo borra la copia local del adulto.

### Decisiones tomadas (por defecto; el usuario puede cambiarlas al aprobar)
| Tema | Decisión |
|---|---|
| Nombres en la interfaz | **«Perfil»** sigue siendo la palabra para lo que el adulto configura (en «Alumnos» se aclara: «perfil (curso)»). **«Alumno»** es quien juega con su cuenta. Se quita «niño» donde se refiere al perfil (p. ej. «Alumno · Pedro» → «Curso · Pedro»; «el alumno de Pedro» → «los alumnos del perfil Pedro»). El modo de juego sigue llamándose «modo niño» en el código; en pantalla no cambia. |
| Ficha de alumno | Almacén nuevo **`alumnos`**: `{ id, cursoId (= perfilId del curso), email, nombre, creado }`. Se crea sola cuando el alumno se conecta por primera vez (o al invitar). Los registros del alumno (`progresos`, `niveles`, `sesiones`, `respuestas`, `calcomanias`, `movimientos`, y su estado de perfil) se guardan en el adulto con **`perfilId = id de la ficha`**. Las claves armadas con el perfil (`progreso.id = perfil:elemento:actividad`, `nivel.id = perfil:actividad`) se rearman con el id de la ficha al importar. |
| Pantallas del adulto con una ficha | Progreso, «Qué le cuesta», exportar para IA y Álbum reciben un «perfil de estadísticas» que puede ser un perfil o una ficha. Una función pura **`contenidoDe(perfilOFicha)`** devuelve el `perfilId` del que se leen palabras, frases y libros (para una ficha, su `cursoId`). No se duplica ningún cálculo (`core/estadisticas.js`, `core/analisis.js`, `core/album.js` siguen siendo los únicos). |
| Qué es del curso y qué del alumno en el perfil | **Del curso** (lo pone el adulto, gana siempre en el alumno): nombre, foto del curso, `album` (tamaño, monedas, colecciones disponibles), y en `ajustes` todo lo que **no** es automático (`mayusculas`, `tamanoLetra`, `velocidadVoz`, `sonido`, `vibracion`, `intensidadCelebracion`, `altoContraste`, `habilitarL6`, `actividadesHabilitadas`, `etapasForzadas`, `etapasBloqueadas`, `avanceRapido`, `automaticos`). **Del alumno** (lo calcula su celular): `etapaActual`, los ajustes marcados como automáticos mientras estén en «Automático» (`ensayosPorSesion`, `maxOpciones`, `palabrasNuevasPorSesion`), el estado de sus álbumes (cuál está cargado) y su saldo (ya va en `movimientos`). Si el adulto pone un ajuste en «Lo elijo yo», su valor llega a todos los alumnos del curso. Fase 20 confirma esta lista recorriendo dónde se escribe el perfil (`autoajuste.js`, `album.js`, `albumes.js`, ajustes) y la deja en `core/curso.js` con pruebas. |
| Avance de un alumno en el celular del adulto | El adulto **no** juega como un alumno: su celular juega el perfil (curso) con su propio avance, como hoy. Una ficha es de solo lectura (estadísticas). |
| Varios dispositivos de un mismo alumno | Comparten su carpeta `alumnos/<correo>/`; cada dispositivo escribe su propio `dispositivo-<id>.json` y el `alumno.json` se fusiona como hoy (gana el `updatedAt` más reciente). |
| Respaldo del alumno | El celular del alumno **sí** usa la sincronización personal (`appDataFolder` + `data.json`) **con la cuenta del alumno** (es la misma `js/sync.js` de la fase 7). Ahí va todo lo del celular: avance, contenido de la familia y sus medios. Los medios del curso (Biblioteca) y del catálogo **no** se suben ahí (se marcan como «de otro origen»). Esto cambia la regla de la Ampliación 3 «en el dispositivo del alumno no se usa `appDataFolder`». |
| Menú adulto en el celular del alumno | El candado (mantener 3 s y la suma) lleva a la **misma pantalla principal de adulto** (`#/adulto`, el panel de siempre) con el **menú reducido**. Una lista blanca en `acceso.js` dice qué rutas `#/adulto/*` existen en el rol alumno: **sí** Palabras, Frases, Libros, Álbumes (editores de siempre; lo del curso se ve con la etiqueta «Del curso» y sin editar ni borrar; lo nuevo se guarda con `origen: 'familia'`), Progreso y «Qué le cuesta» del alumno, Ayuda y «Volver al juego». **No**: Alumnos, Cuenta (ni iniciar otra sesión ni «Convertir»), Ajustes del perfil, Apariencia, Copia de seguridad, Perfiles (crear, cambiar o borrar). Cualquier otra ruta adulta lleva al panel reducido. Esto cambia la regla «el alumno nunca sale del modo alumno» de la Ampliación 3: **sale solo con el candado, y solo a este panel reducido**. |
| Contenido de la familia en el motor | Sus registros llevan `origen: 'familia'` y el `perfilId` del curso (así el motor los usa sin cambios). Al fusionar el `adulto.json` del curso, nunca se borran ni se pisan. |
| Estadísticas del contenido de la familia | **Sí le llegan al adulto**: el alumno publica todo su avance (curso y familia) y la lista `contenidoFamilia` (sin medios), así Progreso y «Qué le cuesta» muestran el nombre de cada palabra o frase de la familia, marcada «De la familia». En el adulto esa lista se guarda en un almacén aparte (`contenidoFamilia`, con `fichaId`), nunca en `palabras`/`frases`/`libros`. |
| Material de la familia en el adulto | No se baja solo. En la ficha del alumno: **«Traer el material de la familia»** baja sus `familia/medio-*` (para ver las fotos y oír las voces en las estadísticas) y **«Quitarlo de mi celular»** borra solo esas copias locales del adulto. Ninguno de los dos toca el Drive ni el celular del alumno. Ese material nunca entra a la sincronización personal del adulto ni a la Biblioteca. |
| Medios en el celular del alumno | Todo en local: los de la Biblioteca que usa su curso, los del catálogo (blob sacado de la app) y los de su familia. «Sin copias» vale solo para el Drive del adulto. |
| Aulas ya creadas con la versión 0.36 | Se **actualizan solas** desde el celular del adulto la primera vez que abre «Alumnos» con la versión nueva: la app crea `Biblioteca/`, **mueve** (sin volver a subir) los `medio-*` del aula a la Biblioteca, quita los repetidos, crea `alumnos/<correo>/` por cada invitado, pasa los datos de `del-alumno/` a la ficha de cada dueño y deja `aula.json` en versión 2. Un celular de alumno con versión vieja que vea un `aula.json` v2 muestra «Actualiza la aplicación» (ya lo hace `validarAula` con una versión más nueva). |

### Datos
```js
medio   { …lo de hoy, ruta? }        // ruta = mp3 de la app (catálogo): sin blob en Drive, uno por ruta para todos los perfiles
alumno  { id, cursoId, email, nombre, creado, updatedAt, deleted }   // almacén nuevo `alumnos` (sube VERSION de la base)
palabra / frase / libro / calcomaniaPropia / premio / medio   { …, origen?: 'familia' }   // solo en el celular del alumno
contenidoFamilia { id, fichaId, almacen, registro, updatedAt, deleted }   // almacén nuevo en el adulto: lo que la familia agregó (sin blobs), solo para las estadísticas
alumno.json   { …lo de hoy, contenidoFamilia: { palabras, frases, libros, calcomaniasPropias, premios } }
aula.json v2  { formato, version: 2, perfilId, nombre, dueno, apariencia, desvinculados, alumnos: [{ email, carpetaId }], bibliotecaId }
```

### Fase 20 — Núcleo puro: curso, fichas y origen (sin red ni DOM) ✔ hecha
- **`core/curso.js`** (nuevo, con pruebas): `CAMPOS_DEL_CURSO` / `CAMPOS_DEL_ALUMNO` del perfil, `combinarPerfil(curso, propio)` (lo que ve el celular del alumno) y `perfilPublicable(perfil)` (lo que el alumno manda: solo sus campos); `nuevaFicha({ cursoId, email })`; `aFicha(almacenes, { cursoId, fichaId })` (cambia `perfilId` y rearma los ids de `progresos` y `niveles`); `contenidoDe(perfilOFicha)`; `separarFamilia(almacenes)` → `{ delCurso, contenidoFamilia }` (lo que el alumno publica como contenido de la familia, sin blobs) y la validación de `contenidoFamilia` al llegar al adulto.
- **`core/aula.js`:** formato v2 de `aula.json` (con `alumnos` y `bibliotecaId`; la v1 se sigue leyendo para migrar), `ALMACENES_SOLO_ADULTO` ya no incluye `medios` en el aula (van a la Biblioteca), `filtrarEntrantes` descarta todo registro con `origen: 'familia'` fuera de `contenidoFamilia` (en ambas direcciones), y `armarArchivoAula({ rol: 'adulto' })` ya no publica almacenes del alumno.
- **`estadoDeAlumnos`** con la estructura nueva: permisos de `Biblioteca/` (lector para invitados de cualquier curso), del curso y de cada `alumnos/<correo>/` (editor solo ese correo; otro editor = «Permiso extraño»).
- **Acepta si:** pruebas de la división de campos (un cambio automático del alumno no lo pisa un ajuste manual del curso y al revés), de `aFicha` (dos alumnos del mismo curso no chocan en `progresos` ni `niveles`), de `separarFamilia` (el avance de una palabra de la familia sí se publica; la palabra viaja solo en `contenidoFamilia`, sin blob; nunca entra a `palabras` del adulto), del filtro de `origen: 'familia'`, de la lectura de `aula.json` v1 y v2, y de los permisos extraños nuevos. `npm test` en verde.

**Decisiones de implementación (fase 20)** — 614 pruebas en verde (eran 590); versión 0.37.0; `js/core/curso.js` en `PRECACHE`:
- **División de campos del perfil (confirmada recorriendo todo lo que escribe `perfiles`):** `js/autoajuste.js`/`core/autoajuste.js` (ajustes automáticos, `etapaActual`, `cambiosAutomaticos`), `adulto/ajustes.js` (todos los `ajustes` y `etapaActual`), `adulto/album.js` (`album`, `colecciones`, `base`), `adulto/perfiles.js` y `adulto/asistente.js` (`nombre`, `fotoMedioId`) y `adulto/panel.js`. Resultado en `core/curso.js`: **del curso** = `id, nombre, fotoMedioId, fechaNacimiento, creado, album, colecciones, base` y todos los `ajustes` salvo tres (`AJUSTES_DEL_CURSO`, incluye `automaticos`); **del alumno** = `etapaActual`, `cambiosAutomaticos` y `ensayosPorSesion`, `maxOpciones`, `palabrasNuevasPorSesion` (`AJUSTES_DEL_ALUMNO`), y solo mientras su marca en `ajustes.automaticos` siga en «Automático» (`etapaActual` ↔ la marca `etapa`; `palabrasNuevasPorSesion` ↔ `palabrasNuevas`). Una prueba falla si aparece un campo nuevo en el perfil sin repartir.
- **Cambio respecto a la tabla de «Decisiones tomadas»:** no existe ningún «estado de sus álbumes (cuál está cargado)» guardado en el perfil: los álbumes se **calculan** de `calcomanias` y `movimientos` (`core/album.js`), que ya son del alumno. `album.codigos` (calcomanías en juego) es del curso. No se añadió ningún campo.
- `combinarPerfil(curso, propio)` devuelve el perfil del curso con los valores automáticos del alumno y **solo** los avisos `cambiosAutomaticos` del alumno (los del perfil del curso son del adulto). `perfilPublicable` publica `{ id, ajustes (solo los automáticos), etapaActual (solo si es automática), cambiosAutomaticos, updatedAt }`; nada del curso. Lo que no se indica en `ajustes` está en «Automático» por defecto (`normalizarAjustes`), así que un alumno nuevo publica los tres.
- **Pendiente para fases posteriores (anotado, no resuelto aquí):** `deshacerCambio`/`marcarVisto` (`core/autoajuste.js`) escriben sobre el perfil; en el adulto, una ficha es de solo lectura, así que los avisos de ajustes automáticos de cada alumno se verán en su ficha pero no se «deshacen» desde allí (se ajusta el curso).
- **Ficha:** `nuevaFicha` → `{ id, cursoId, email, nombre, creado, estado }`. El **id es determinista** (`ficha:<cursoId>:<correo en minúscula>`): dos dispositivos del adulto crean la misma ficha y no se repite. `estado` guarda el `perfilPublicable` del alumno (así no hace falta un registro falso en `perfiles`). `fichaDeCorreo`, `idDeFicha`.
- **`aFicha(almacenes, { cursoId, fichaId })`** devuelve `{ almacenes, estado, descartados }`: pasa a la ficha `progresos, niveles, sesiones, respuestas, calcomanias, movimientos` (cambia `perfilId`; rearma los ids de `progresos`, `niveles` y del premio de cada álbum, `album:<ficha>:<n>`, con los campos del registro; los demás conservan su id, que ya es único), descarta lo de otro perfil y los almacenes que no son del alumno, y no toca lo recibido. Se revisó que ningún código separa los ids por «:».
- **`contenidoDe(perfilOFicha)`** = `cursoId ?? id`. **`separarFamilia`** devuelve además `mediosFamilia` (ids de medios con `origen: 'familia'`, que no van ni en el curso ni en `contenidoFamilia`: sus blobs viajan a `familia/`). Los borrados de la familia (`deleted`) sí viajan en `contenidoFamilia` para que el borrado se propague. **`limpiarContenidoFamilia(c, { cursoId })`** valida lo que llega (solo las 5 claves, registros con `origen: 'familia'` y del curso, sin blobs) y cuenta lo descartado; **`filasDeContenidoFamilia({ fichaId, contenido })`** arma las filas `{ id, fichaId, almacen, registro, updatedAt, deleted }` del almacén `contenidoFamilia` del adulto (el almacén en sí y la subida de la versión de la base se hacen en la fase 22).
- **`core/aula.js`:** `VERSION_AULA = 2`; `nuevaAula` acepta `alumnos` y `bibliotecaId`; `validarAula` revisa los dos solo si `version >= 2` (la v1 se lee igual) y `aulaComoV2` migra en memoria. `ALMACENES_SOLO_ADULTO` sin `medios`; nuevo `ALMACENES_DEL_CURSO` (= `perfiles` + los de solo adulto) que es lo que el adulto publica y el alumno acepta (`publicaRol`/`aceptaDe`): **el adulto ya no publica avance de alumnos ni medios**. `filtrarEntrantes` descarta todo registro (y medio) con `origen: 'familia'`. `armarArchivoAula` del alumno agrega `contenidoFamilia` limpio (nunca en el del adulto) y `validarArchivoAula` lo comprueba.
- **Puente transitorio (se quita en la fase 22):** `js/sync-aula.js` sigue siendo la sincronización de las aulas versión 1, así que usa `publicaRolV1`/`aceptaDeV1` (la lista de antes, con avance y medios dentro del aula) y pasa `publica` a `armarArchivoAula`. Sin esto la app y las pruebas de la fase 16 dejarían de funcionar hasta reescribirla. Efecto: mientras tanto, un aula nueva se crea ya con `aula.json` v2 (con `alumnos: []`) pero se sincroniza como antes.
- **`estadoDeAlumnos`:** nuevos `invitadosDeTodos` y `permisos: { biblioteca, aula, alumnos: { <correo>: [permisos] } }`. Biblioteca: solo lector y solo correos invitados a algún curso; curso: solo lector y solo sus invitados; `alumnos/<correo>/`: lector, o editor solo si es ese correo. El permiso extraño heredado del curso se cuenta una sola vez; se compara por **id y rol** (en Drive el id de un permiso es el de la persona y se repite entre carpetas). `carpeta` vale `biblioteca`, `aula` o `alumnos/<correo>`; `delAlumno` (aulas v1) se sigue revisando como antes.
- **Pruebas:** `tests/curso.test.js` (nuevo) y ampliado `tests/aula.test.js`; se actualizaron 5 pruebas de la fase 15 que fijaban el comportamiento v1 (listas de almacenes, `publicaRol`/`aceptaDe`, medios en el filtro, versión, `armarArchivoAula`).

### Fase 21 — Audios del catálogo sin copias ✔ hecha
- `ponerVocesIniciales` y la puesta «una sola vez por perfil» buscan primero un medio con esa `ruta`; si existe, lo **reutilizan** (sin bajar nada); si no, lo crean **una vez** con `ruta` y `origen: 'catalogo'`. El blob local se sigue guardando para funcionar sin red, pero se puede volver a sacar de la app.
- **Sincronización personal (`js/sync.js`) y del aula:** un medio con `ruta` viaja solo como registro (sin `medio-*`). Al recibirlo, el dispositivo toma el blob de la app (`fetch(ruta)`, que sirve el service worker) y **lo guarda en su almacén** (el celular del alumno tiene todo en local); si falla, queda la voz sintética y se reintenta en la siguiente sincronización.
- **Migración (una vez, en el adulto):** los medios `origen: 'catalogo'` sin `ruta` se emparejan con el catálogo por el texto de su palabra; los repetidos se unen en uno (se reescriben `medioAudioId` de las palabras) y los sobrantes se borran del almacén local (borrado suave). **Sus archivos en Drive no se borran solos:** quedan para la pantalla de limpieza de la fase 26, donde el adulto los ve y decide.
- **Acepta si:** crear un perfil nuevo no baja ni crea audios que ya existían (prueba con el almacén en memoria); dos perfiles comparten el mismo medio de «mamá»; tras la migración ningún medio nuevo del catálogo se sube a Drive (Drive falso); un alumno recibe la voz sin que exista su `medio-*` en Drive y la tiene guardada en local (juega sin red).

**Decisiones de implementación (fase 21)** — 626 pruebas en verde (eran 614); versión 0.38.0; no hay archivos nuevos en la app (`PRECACHE` sin cambios):
- **Un medio por ruta, con id determinista:** `idMedioDeCatalogo(ruta)` = `catalogo:<ruta>`. Así dos dispositivos que crean la misma voz a la vez producen el mismo registro y la fusión no deja repetidos. `medioDeCatalogo(store, ruta)` (en `js/medios.js`) lo reutiliza si existe (si le falta el contenido lo saca de la app y lo guarda con `importar`, sin tocar `updatedAt` ni la cola) y, si no, lo crea una vez con `{ origen: 'catalogo', ruta, subido: true }`. `ponerVocesIniciales` (y por tanto `completarVocesIniciales`, el asistente y el vocabulario) usa esto: crear un perfil nuevo no baja ni crea nada que ya exista.
- **`blobDeApp(ruta)`** hace el `fetch` (lo sirve el service worker); todas las funciones que lo usan reciben `traerDeApp` para probarlas en Node sin red. El blob **se guarda siempre en local** (también en el celular del alumno): «sin copias» vale solo para Drive.
- **`planDeMedios` (`core/sync.js`):** un medio con `ruta` nunca va a `subir`, `bajar` ni `borrarRemotos`; si no tiene contenido local sale en el nuevo `deApp`. `js/sync.js` y `js/sync-aula.js` (parámetro `traerDeApp`, que `crearAulas` también acepta) sacan esos blobs de la app y los escriben en local; si falla queda la voz sintética y se reintenta en la siguiente sincronización. Las pruebas de la fase 7 no cambiaron.
- **Migración (`migrarMediosDelCatalogo`, una vez por dispositivo con `migrarCatalogoUnaVez`, llamada desde `perfilActivo` solo si no es alumno):** para cada palabra de cualquier perfil cuyo `medioAudioId` sea un medio `origen: 'catalogo'` sin `ruta` y cuyo texto esté en el catálogo, la reapunta al medio `catalogo:<ruta>` (creado con el mismo contenido que ya estaba en local, sin bajar nada). Un medio viejo se borra del almacén (borrado suave, `blob: null`) solo si se reapuntó alguna palabra suya y ya ninguna palabra viva lo usa; lo que no se puede emparejar (texto cambiado, sin contenido, grabaciones del adulto) no se toca. La marca `catalogoSinCopias1` se guarda solo si no hubo error (p. ej. sin red para leer el catálogo: se reintenta). Limitación: un medio viejo que llegue después de otro dispositivo con versión anterior no se migra (la marca ya está puesta).
- **Drive no se limpia:** los medios viejos borrados llevan `conservarEnDrive: true` y `planDeMedios` no los pone en `borrarRemotos`, así sus archivos `medio-*` quedan en Drive (y en las aulas) para la pantalla de limpieza de la fase 26, que debe buscar medios borrados con esa marca (y los archivos huérfanos de `medio-*` del catálogo).
- **Pruebas:** `tests/catalogo.test.js` (nuevo): perfil nuevo sin crear ni bajar audios, dos perfiles comparten «mamá», migración y su segunda pasada, `planDeMedios`, sincronización personal con Drive falso (nada del catálogo se sube, el otro dispositivo toma la voz de su app, reintento) y un alumno con la nube de varias cuentas (recibe la voz sin `medio-*` en Drive y la deja en local).

### Fase 22 — Biblioteca común en Drive ✔ hecha
- `aulas.js`: `asegurarBiblioteca()` (dentro de `Leo Conmigo/`, privada salvo los lectores invitados), compartir/quitar el lector de la Biblioteca al invitar/quitar acceso (según los cursos de cada correo), y revisión de permisos extraños también en la Biblioteca.
- `sync-aula.js`: el adulto sube a la Biblioteca los medios que usan sus cursos habilitados y que no estén ya ahí (una sola vez por medio, aunque lo usen varios cursos); borra de la Biblioteca un medio solo cuando ya no lo usa **ningún** curso. El alumno baja de la Biblioteca solo los medios que usa su curso.
- **Migración de aulas v1:** mover los `medio-*` del aula a la Biblioteca con `files.update` (`addParents` / `removeParents`, sin volver a subir) y dejar `aula.json` en v2 (ver «Decisiones»). Los que ya estaban en la Biblioteca (repetidos) **no se borran solos**: quedan para la fase 26.
- **Acepta si** (Drive falso con varias cuentas): dos cursos que usan la misma foto la tienen **una** vez en la Biblioteca; A (curso 1) y B (curso 2) bajan su contenido; A no puede escribir en la Biblioteca (403); quitar a A de su único curso le quita también la Biblioteca; un aula v1 con datos queda migrada sin volver a subir medios y sin perder lo que mandó el alumno.

**Decisiones de implementación (fase 22)** — 635 pruebas en verde (eran 626); versión 0.39.0; sin archivos nuevos en la app (PRECACHE igual):
- **Se quitó el puente V1** (publicaRolV1/ceptaDeV1 y el parámetro publica): sync-aula.js usa publicaRol/ceptaDe de verdad. El adulto publica en dulto.json solo ALMACENES_DEL_CURSO (el perfil del curso, palabras, frases, libros, calcomanías propias y premios); el alumno acepta solo eso. Lo que las aulas v1 traían dentro de dulto.json (medios y avance de alumnos) se ignora **sin aviso** y se limpia en la primera sincronización del adulto.
- **Dónde están los medios:** Biblioteca/ (carpeta leoConmigo='biblioteca' dentro de Leo Conmigo/, segurarBiblioteca() en ulas.js, id en el meta ibliotecaId y en cada aula de listarAulas()). Los registros medios ya no viajan en el aula: **el curso solo dice qué medios usa** (mediosDelPerfil sobre el contenido recibido) y de ahí el alumno arma sus registros: busca en la Biblioteca el archivo medio-<id>.* cuyo dueño es el adulto (el tipo sale del mimeType del archivo), lo baja y lo **guarda en local**; un id catalogo:<ruta> se saca de la app (	raerDeApp, fase 21). Si falta un archivo o la app no responde, cuenta en mediosSinArchivo y se reintenta en la siguiente sincronización.
- **El adulto** sube a la Biblioteca solo los medios que usa ese curso y que no están ya por nombre (una vez por medio aunque lo usen varios cursos; los del catálogo nunca). Borra un archivo solo si su medio está **borrado** localmente (no conservarEnDrive), ya no lo usa este curso **ni ningún otro** (usadosPorOtros, calculado con los demás cursos del adulto) y el archivo existe. Un medio sin usar pero sin borrar se queda (lo verá la limpieza de la fase 26).
- **Permisos (tabla obligatoria):** invitar da lector (nunca editor ni nyone) en la Biblioteca además del aula y editor solo en del-alumno/; quitarAcceso le quita la Biblioteca solo si el correo ya no está en **ningún** curso. evisarPermisos/sincronizarAula revisan también la Biblioteca (permisos.biblioteca, invitadosDeTodos) y quitarPermisoExtrano acepta carpeta: 'biblioteca'; la pantalla Alumnos dice «la Biblioteca». ula.json v2 lleva ibliotecaId y lumnos: [{ email, carpetaId: null }] (los correos; carpetaId queda 
ull hasta la fase 23).
- **Migración de aulas v1 (migrarAula, automática en crearAula, invitar y sincronizarAula):** crea la Biblioteca, **mueve** los medio-* del aula con iles.update (ddParents/emoveParents; drive.mover; mismo id de archivo, sin subir nada), comparte la Biblioteca con los invitados de todos los cursos y deja ula.json en v2. Un medio que ya estaba en la Biblioteca (repetido) **se queda donde está**: nada se borra solo (fase 26). Un celular de alumno que aún vea un aula v1 sin migrar baja los medios del aula (carpetaMedios cae a la carpeta del aula).
- **Lo que queda para la fase 23 (anotado para que la app siga funcionando):** se mantiene la carpeta única del-alumno/ y el adulto sigue mezclando lo que manda cualquier invitado en el perfil del curso (usionarConAjeno con ceptaDe('adulto','alumno')); perfiles sigue viajando en los dos sentidos con el último updatedAt (la división combinarPerfil/perfilPublicable y las fichas se enlazan en la fase 23). Consecuencia hasta entonces: el adulto ya no republica el avance en dulto.json, así que un alumno que reinstala no lo recupera de ahí (su respaldo propio llega en la fase 24).
- **Límites conocidos:** el celular del alumno no borra los medios locales que su curso dejó de usar (no tiene cómo borrar sin encolarlos en su sincronización personal); y los permisos de la Biblioteca de aulas ya existentes se completan la primera vez que el adulto abre «Alumnos»/sincroniza con la versión nueva.
- **Pruebas:** 	ests/biblioteca.test.js (nuevo, Drive falso con varias cuentas): una copia compartida por dos cursos, A y B bajan lo suyo y no pueden escribir (403), permisos de lectura y su retirada, borrado solo si ningún curso lo usa, permisos extraños, migración v1 sin subir nada ni perder lo del alumno, repetidos que no se borran y alumno con aula v1. 	ests/aulas.test.js y 	ests/aula.test.js se adaptaron (los medios ahora están en la Biblioteca). **Navegador, dos orígenes** (localhost:8080 adulto y 127.0.0.1:8080 alumno, Google y nube simulados): el adulto habilita e invita, la nube queda con los 13 medios solo en Biblioteca/ y el aula sin medios; el alumno entra, baja su curso, guarda los 13 medios con su contenido en local y abre una sesión **sin conexión** con las imágenes (blobs) cargadas y 0 peticiones a Google; al volver la conexión el adulto lo ve «Conectado». No se probó el service worker (el servidor de Python no deja instalarlo) ni audio real.

### Fase 23 — Varios alumnos por perfil (fichas) ✔ hecha
- `aulas.js` / `sync-aula.js`: `alumnos/<correo>/` por invitado (editor solo él); el adulto lee cada subcarpeta y guarda lo del alumno bajo su ficha (`aFicha`); la ficha se crea al invitar y se completa al conectarse. El alumno escribe en su subcarpeta, publica solo `perfilPublicable` y sus almacenes, y combina el perfil del curso con el suyo (`combinarPerfil`).
- **«Alumnos» (`js/adulto/alumnos.js`):** por cada perfil (curso), su lista de alumnos, cada uno con estado, dispositivos, **Ver estadísticas** (abre Progreso de **su ficha**), Quitar acceso y Desvincular. Textos sin «niño» para el perfil.
- **Progreso, «Qué le cuesta», exportar y Álbum del adulto:** aceptan una ficha (con `contenidoDe`) y muestran arriba de quién son («Víctor · perfil Lectura inicial»). El selector de perfil del adulto **no** mezcla fichas con perfiles: a las fichas se llega desde «Alumnos».
- `borrarPerfil` también borra las fichas del curso y sus registros; quitar acceso **no** borra la ficha (las estadísticas se quedan).
- **Acepta si**, en el navegador con dos orígenes y la nube simulada: dos alumnos del mismo perfil juegan y sus estadísticas aparecen **separadas** en el adulto; un cambio de ajuste del curso llega a los dos sin pisar su etapa ni sus ajustes automáticos; el alumno A no puede leer ni escribir la carpeta de B (403).

**Decisiones de implementación (fase 23)** — 638 pruebas en verde (eran 635); versión 0.40.0; sin archivos nuevos en la app (`PRECACHE` igual); la base sube a la versión 4 (almacén `alumnos`):
- **CAMBIO respecto al dibujo de la idea (manda la tabla «Quién puede tocar qué»):** las carpetas de los alumnos **no están dentro del aula**. En Drive el lector de una carpeta hereda lectura de todo lo de dentro, así que con `Curso · X/alumnos/<correo>/` un alumno habría podido leer la carpeta de su compañero (la tabla dice «Otro alumno: no la ve» y la prueba pide 403). Queda: `Leo Conmigo/Curso · X/` (aula, lectores) y, **hermana** de ella, `Leo Conmigo/Alumnos · X/` (privada, `leoConmigo='alumnos'`, nunca se comparte) con una carpeta `<correo>/` por invitado (`leoConmigo='del-alumno'`, propiedades `perfilId` y `email`, **editor solo ese correo**). El alumno encuentra la suya porque se la compartieron directamente (`carpetaPropia` en `aulas.js`: solo vale una cuyo dueño es el del aula) y `aula.json` v2 guarda su `carpetaId`. Verificado: Sofía ve 0 archivos en la carpeta de Pedro y leer, escribir o crear allí da 404 (Drive falso: 403/404; en las pruebas de Node y en el navegador).
- **`core/aula.js`:** `permisosExtranos` revisa `alumnos/<correo>` (solo su dueño como editor; **cualquier** otro correo, incluso lector u otro invitado del mismo curso, es «Otro correo con acceso a la carpeta de un alumno»), el contenedor `alumnos` (solo el dueño) y la carpeta `del-alumno/` de antes (solo se compara con el aula, que es de donde hereda). Ya no se descuenta un permiso extraño de una carpeta de alumno contra el del aula (no hereda).
- **`sync-aula.js`:** el **adulto** lee `alumno.json` y los dispositivos de la carpeta de cada invitado (solo archivos cuyo dueño es ese correo; un `alumno.json` de otro dueño dentro de la carpeta de un alumno se ignora con aviso), lo pasa por `filtrarEntrantes` + `aFicha` y lo guarda **solo** bajo su ficha con `vistaDeFichas` (`js/store-perfil.js`, nueva: solo ve y escribe fichas y registros de fichas **de ese curso**; rechaza todo lo demás con `ErrorVistaPerfil`). Nunca mezcla lo del alumno en el perfil del curso: el avance, `progresos` y `niveles` llevan el id de la ficha (dos alumnos con la misma palabra no chocan), y el perfil del alumno (`perfilPublicable`) queda en `ficha.estado`. El adulto publica en `adulto.json` solo el curso, sin recibir nada del alumno. El **alumno** publica solo `perfilPublicable(perfil)` (etapa, ajustes automáticos y avisos; nada del curso) y combina cada vez el perfil del curso con el suyo (`combinarPerfil`, escribe el resultado en su perfil local solo si cambió): un ajuste manual del curso llega a todos; los automáticos y la etapa de cada alumno se conservan; si el adulto pone un ajuste en «Lo elijo yo», su valor llega a todos.
- **Fichas:** almacén `alumnos` (`{ id: 'ficha:<curso>:<correo>', cursoId, email, nombre, creado, estado }`, índice `cursoId`), en `ALMACENES_RESPALDO` y por tanto en la copia de seguridad y en la sincronización personal del adulto (no viaja por el aula). Se crea al invitar (`asegurarFicha`) y al sincronizar; quitar acceso **no** la borra (en «Alumnos» sale como «Antiguos alumnos», con sus estadísticas). `borrarPerfil` borra las fichas del curso y su avance (`planDeBorradoDePerfil({ fichas })`).
- **Migración de aulas de la fase 22** (automática en `aulaLista`: crear aula, invitar o sincronizar): crea `Alumnos · X/` y la carpeta de cada invitado (editor solo él), crea las fichas, **retira a todos como editores** de la `del-alumno/` de antes (se queda como solo lectura, dentro del aula) y pone en `aula.json` el `carpetaId` de cada alumno. Mientras un alumno no vuelva a sincronizar con la versión nueva, el adulto aún lee su `alumno.json` y sus dispositivos de la carpeta de antes (su avance pasa a su ficha). Nada se borra de Drive (fase 26). Un celular de alumno con la versión nueva busca su carpeta **cada vez** (`sincronizarComoAlumno`): si el adulto migró, deja de escribir en la de antes aunque la recordara.
- **Pantallas del adulto:** `sujetoDeEstadisticas(ruta)` (`js/contexto.js`) devuelve el perfil activo o, si la ruta termina en `/ficha/<id>`, la ficha y su curso (`contenidoDe`). Progreso, «Qué le cuesta» (con exportar y copiar para IA) y Álbum aceptan `#/adulto/progreso/ficha/<id>` (igual para `analisis` y `album`): leen palabras y frases del curso y el avance de la ficha, muestran «Víctor · perfil Lectura inicial», no tienen los botones que cambian el avance («Ya la sabe», «Empezar de nuevo»…) y llevan un «← Alumnos». El Álbum de una ficha es una vista nueva y de solo lectura (monedas, calcomanías, álbumes completos y el actual; el tamaño es del curso). El selector de perfil no mezcla fichas. En «Alumnos» cada alumno tiene sus botones **Ver estadísticas / Qué le cuesta / Álbum / Quitar acceso**; «Ver lo jugado en este celular» queda para el avance del propio adulto con el perfil.
- **Límites conocidos:** (1) los avisos de ajustes automáticos de cada alumno se ven en su `ficha.estado` pero no hay pantalla que los muestre ni los «deshaga» (anotado en la fase 20): se ajusta el curso; (2) la fusión del perfil en el alumno compara por `updatedAt` el perfil resultante, no campo a campo (suficiente: cada campo tiene un solo dueño); (3) el servidor de pruebas `tests/servidor.py` ahora también escucha en `127.0.0.2` (solo loopback) para tener un tercer origen y probar dos alumnos reales; si ya hay otro servidor viejo en `127.0.0.1:8080`, hay que pararlo antes (si no, cada origen ve una «nube» distinta); (4) el texto de ayuda, `privacidad.html` y el README siguen hablando de «aula» y «subcarpeta» en lo que no cambió: se repasa en las fases 25 y 26.
- **Pruebas:** en `tests/aulas.test.js`: dos alumnos del mismo perfil (carpetas, fichas y avance separados, ids distintos de `progresos`/`niveles`, nada bajo el curso; A no lee, escribe ni crea en la carpeta de B y al revés; la app de A solo escribe en la suya), un ajuste del curso que llega a los dos sin pisar su etapa ni sus automáticos, el alumno que publica solo su parte del perfil, migración de un aula de la fase 22 (carpetas por alumno, fichas, sin editores en la de antes, avance de antes en la ficha, el alumno con la carpeta vieja recordada escribe en la nueva), `vistaDeFichas`; adaptadas `aulas`, `aula`, `biblioteca`, `borrar-perfil` y `respaldo`. **Navegador con tres orígenes** (adulto `localhost:8080`, Pedro `127.0.0.1:8080`, Sofía `127.0.0.2:8080`, Google y nube simulados): el adulto habilita, invita a los dos y migración/ficha se crean; los dos descargan el curso, juegan (avance distinto: Pedro 33 %, Sofía 83 %) y publican; en el adulto las estadísticas aparecen **separadas** en Progreso, «Qué le cuesta» y Álbum de cada ficha, el curso no recibe nada (0 sesiones, 0 progresos); un cambio de ajustes del curso (letra grande, mayúsculas) llega a los dos y cada uno conserva su etapa (1 y 2) y su ensayos por sesión (6 y 12); Sofía no ve ni toca la carpeta de Pedro (0 archivos, 404). Se encontró y arregló de paso un `null` visible en Progreso cuando no había panel «Otras actividades» (el `replaceChildren` nativo). No se probó: el service worker (el servidor de pruebas no lo instala) ni el juego real por la interfaz (el avance se sembró con las funciones del motor).

### Fase 24 — Menú adulto reducido en el celular del alumno, contenido de la familia y respaldo en su Drive ✔ hecha
- **Candado en el celular del alumno:** vuelve a dibujarse; al pasarlo abre **el mismo panel `#/adulto`** con el menú reducido (lista blanca de rutas del rol alumno en `acceso.js`; ver «Menú adulto en el celular del alumno»). Los editores de palabras, frases, libros y álbumes se **reutilizan**: lo del curso se ve con la etiqueta «Del curso» y sin editar ni borrar; lo nuevo se guarda con `origen: 'familia'`. Una ruta adulta fuera de la lista lleva al panel reducido.
- **Publicar lo de la familia:** el alumno publica en `alumno.json` todo su avance y `contenidoFamilia` (sin blobs), y sube los medios de la familia a `alumnos/<correo>/familia/` (archivos de su cuenta).
- **En el adulto:** `contenidoFamilia` se guarda aparte por ficha; Progreso y «Qué le cuesta» de la ficha muestran esas palabras y frases con la marca «De la familia». En la ficha, los botones **«Traer el material de la familia»** (baja `familia/medio-*` a un almacén local aparte, fuera de la sincronización personal) y **«Quitarlo de mi celular»** (borra solo esas copias locales; confirma; no toca Drive).
- **Respaldo:** en el celular del alumno corre también la sincronización personal (`js/sync.js`) con su cuenta (`drive.appdata`, que ya pidió al entrar con el permiso del aula; si no, se pide desde el panel reducido). Sube todo lo del celular **menos** los medios de la Biblioteca y del catálogo. Al reinstalar y entrar con su Gmail: primero baja su `appDataFolder` (su avance y lo de la familia) y después el curso.
- **Acepta si:** la familia agrega una palabra con foto y voz y el alumno la juega; sus **estadísticas sí** aparecen en la ficha del adulto con el nombre de la palabra y la marca «De la familia»; su foto y su voz **no** están en el celular del adulto hasta tocar «Traer el material de la familia», y desaparecen de él con «Quitarlo de mi celular» sin cambiar nada en el Drive del alumno (Drive falso); nada de la familia entra a `palabras` del adulto, a su `appDataFolder` ni a la Biblioteca; el contenido del curso no se puede editar desde el panel reducido; las rutas Alumnos, Cuenta, Ajustes, Apariencia, Copia de seguridad y Perfiles no se abren en el rol alumno; borrar la base del alumno y volver a entrar recupera su avance y lo de la familia.

**Decisiones de implementación (fase 24)** — 647 pruebas en verde (eran 638); versión 0.41.0; `js/store-familia.js` y `js/material-familia.js` nuevos en `PRECACHE`; la base sube a la versión 5 (almacén `contenidoFamilia`):
- **Menú reducido:** `rutaPermitidaAlumno` (`core/dispositivo-alumno.js`, pura) es la lista blanca: `/adulto` (el panel de siempre), `vocabulario`, `palabra/<id>`, `frases`, `libros`, `album`, `progreso`, `analisis` y `ayuda`. `acceso.js` ya no bloquea al alumno: `habilitarAdulto()`/`adultoHabilitado()` valen igual y `puedeAbrirRutaAdulta(ruta)` + `destinoSiNoPasa()` (con `guardia(ruta)` y `siNoPasa` como función en `router.js`) llevan cualquier otra ruta adulta al panel reducido (Alumnos, Cuenta, Ajustes, Fondo, Tienda, Perfiles, Asistente, Copia de seguridad y «Acerca de»). El candado «Config» vuelve a dibujarse en el inicio del alumno. `adulto/panel.js` oculta en el alumno la cuenta de Google, los avisos de ajustes automáticos, Tienda, Ajustes, Fondo, Perfiles, Alumnos y Copia de seguridad.
- **Lo del curso no se toca, lo nuevo es de la familia — en un solo lugar:** `obtenerStore()` envuelve el almacén con `envolverParaFamilia` (`js/store-familia.js` + `aplicarOrigenDeFamilia` en `core/curso.js`). En un dispositivo de alumno, `guardar`/`guardarVarios`/`borrar` sobre `palabras, frases, libros, calcomaniasPropias, premios` y `medios` marcan lo nuevo con `origen: 'familia'` (también sus fotos y voces: el `origen` anterior del medio, `foto`/`grabacion`, no lo usa nadie más) y lanzan `ErrorCurso` si el registro ya existe y es del curso. La sincronización escribe con `importar` y no pasa por ahí. Los editores reutilizados solo se ajustaron en lo visible: etiqueta «Del curso» / «De la familia» y sin Editar, Pausar, orden ni borrar en lo del curso (`vocabulario`, `editor-palabra`, `frases`, `libros`); `borrarMedio` ignora un `ErrorCurso` (no borra una voz del catálogo ni un medio del curso).
- **~~Álbumes~~ (CORREGIDO por el punto 4 de «Lo que agregó el usuario al aprobar»):** la primera versión de la fase 24 limitaba a la familia a láminas sueltas y sin Tienda porque los álbumes cargados viven en el perfil (del curso). El usuario pidió que Tienda y Álbum estén **completos** para la familia (álbumes con portada, sobre y láminas; premios; monedas). Se resuelve en el segundo commit de la fase 24 (ver más abajo).
- **Publicar la familia (`sync-aula.js`, alumno):** `alumno.json` lleva `contenidoFamilia` (`separarFamilia`, sin blobs) y todo su avance (también el de las palabras de la familia, en `progresos`); la palabra viaja solo en `contenidoFamilia`. Las fotos y voces de la familia suben a `familia/` **dentro de su propia carpeta** (`alumnos/<correo>/` → `familia/`, `leoConmigo='familia'`, archivos de su cuenta): la carpeta se crea solo cuando hay material (`aulas.js`), cada medio se sube una vez y un medio borrado se quita de `familia/`. Si cambia la lista, el archivo se reescribe.
- **El adulto (`sync-aula.js`, `aulas.js`, `alumnos.js`):** `limpiarContenidoFamilia` + `filasDeContenidoFamilia` guardan la lista por ficha en el almacén `contenidoFamilia` (`vistaDeFichas` lo acepta solo con `fichaId` del curso; entra a la copia de seguridad y a la sincronización personal del adulto porque lleva solo nombres, sin fotos ni voces). Nunca entra a `palabras`/`frases`/`libros`, ni al aula, ni a la Biblioteca. Progreso y «Qué le cuesta» de una ficha suman esas palabras y frases con la marca «De la familia» (`registrosDeFamilia`). En «Alumnos», bajo cada alumno con material, se cuenta lo que agregó y están los botones **«Traer el material de la familia»** (`traerMaterialDeFamilia`: lee `familia/medio-*` cuyo dueño es ese correo y los guarda en `meta` con `js/material-familia.js`, **no** en `medios`: así nunca van a su sincronización personal ni a su copia de seguridad; se pueden ver y oír ahí mismo y se usan como miniaturas en «Qué le cuesta») y **«Quitarlo de mi celular»** (confirma; borra solo esa copia local). `borrarPerfil` borra también esas filas y el material traído.
- **Respaldo del alumno (`nube-alumno.js`):** `respaldarAlumno()` corre la sincronización personal de siempre (`js/sync.js`, `appDataFolder` con la cuenta del alumno) después de cada sincronización del aula y, al entrar o reinstalar (`descargarAula`), **antes** del aula (recupera avance, lo de la familia y sus fotos y voces) y otra vez al final. Un fallo ahí solo se avisa en la consola y nunca frena el aula. `planDeMedios` no sube los medios con `origen: 'biblioteca'` (los del curso se vuelven a bajar de la Biblioteca); los del catálogo ya no se subían.
- **Límites conocidos:** (1) un medio de la familia que se borra y deja de usarse sale de `familia/` solo mientras su id siga en la lista de «ya sincronizados» (se anota al subirlo; un borrado hecho antes de la primera subida no deja archivo); (2) el material traído guarda todo el contenido de `familia/` de esa carpeta, aunque ya no lo use ninguna palabra; (3) la familia no puede agregar álbumes con portada ni premios (ver arriba); (4) el permiso `drive.appdata` del respaldo lo pide ya el inicio de sesión del alumno; si faltara, el respaldo falla en silencio y se reintenta; (5) el servidor de pruebas con varios orígenes se vuelve lento cuando la «nube» simulada pesa cientos de KB (las fotos en base64): a veces hay que repetir «Seguir descargando»; (6) la ayuda, `privacidad.html` y el README aún no hablan del menú reducido ni del material de la familia (fase 25).
- **Pruebas:** `tests/familia.test.js` (nuevo): la lista blanca de rutas, `aplicarOrigenDeFamilia` y el almacén envuelto (nuevo = familia, el curso intacto, en el adulto no hace nada), `planDeMedios`, el plan de borrado, `vistaDeFichas` con `contenidoFamilia`, y de punta a punta con el Drive falso: la familia agrega una palabra con foto y voz → queda en `familia/` con archivos del alumno, su lista y su avance llegan a la ficha del adulto sin entrar a `palabras`, `medios`, el aula ni la Biblioteca; el adulto no escribe en carpetas de alumnos; «Traer» lo baja aparte de `medios`; «Quitar» solo borra la copia local; otro alumno del curso no recibe ni ve nada; el borrado se propaga; y el respaldo en el `appDataFolder` del alumno y su recuperación al reinstalar (sin los medios del curso). `acceso` y `aula`/`respaldo`/`borrar-perfil` adaptadas; `tests/drive-falso.js` entiende el `appDataFolder` de cada cuenta. **Navegador (adulto `localhost:8080` y alumno `127.0.0.1:8080`, Google y nube simulados):** el candado «Config» está en el inicio del alumno; con el modo adulto abierto aparece el panel con solo Vocabulario, Frases, Libros, Progreso, Qué le cuesta, Álbum y Ayuda; Ajustes, Alumnos, Cuenta, Perfiles, Respaldo, Tienda, Fondo, Asistente y Acerca de lo devuelven al panel; el vocabulario marca «Del curso» sin Editar; el alumno agrega «abuela» **por el editor, con foto y voz** (foto y micrófono falsos) y queda «De la familia» con foto y audio como medios de la familia; tras sincronizar, `familia/` tiene los 2 archivos de su cuenta y su `appDataFolder` el respaldo (`data.json` y esos 2 medios, ninguno del curso); en el adulto la ficha muestra «abuela · De la familia · 2/3», `palabras` y `medios` del adulto siguen con lo del curso, «Traer el material» baja 2 archivos (1 foto y 1 voz, visibles y audibles; `medios` sigue en 13) y «Quitarlo» deja 0 sin tocar el Drive; al borrar los datos del alumno y volver a entrar recuperó su avance, su sesión, la palabra «abuela» y sus 2 medios con contenido. No se probó: el candado real (mantener 3 s y la suma: se probó abriendo el modo adulto con la marca de sesión, como en fases anteriores), el service worker ni el juego real de una sesión con la palabra de la familia (el avance se sembró con las funciones del motor); la bajada de los medios del curso tras reinstalar quedó a medias por la lentitud del servidor de pruebas (esa parte no cambió respecto de la fase 22).

**Corrección de la fase 24 — Tienda y Álbum completos para la familia (segundo commit; 650 pruebas en verde; versión 0.42.0; la base sube a la versión 6)** — por el punto 4 de «Lo que agregó el usuario al aprobar»; reemplaza la decisión «Álbumes» de arriba:
- **Álbumes de la familia:** almacén nuevo `colecciones` (`{ id, perfilId, nombre, medioPortadaId, medioSobreId, colorPortada?, creado, origen: 'familia' }`), porque `perfil.colecciones` es del curso y no se toca. Sus láminas son `calcomaniasPropias` con `coleccionId` (también `origen: 'familia'`). `listarColecciones({ perfil, propias, familiares })` (`core/colecciones.js`) los mezcla con el álbum de la app y los del curso y marca `esFamilia`; `js/colecciones.js` (`cargarColecciones`) y `js/albumes.js` (`comprarSobre`, `ganarCalcomania`) los leen, así que el niño los ve, gana láminas y compra sobres de ellos con la lógica de siempre. La pantalla Álbum del alumno (`adulto/album.js`) usa el mismo panel de álbumes cargados: crea, edita (nombre, portada, sobre, color, láminas) y quita los de la familia en `colecciones`; los del curso (y el de la app) se ven con «Del curso», sin Editar ni Quitar; no tiene ajustes del álbum ni pruebas/reinicio (del adulto del curso).
- **Premios y monedas:** la Tienda del alumno (`adulto/tienda.js`, ya en la lista blanca de rutas) crea, edita, pausa y quita premios de la familia (`origen: 'familia'`; los del curso, «Del curso», solo se ven), entrega o anula canjes y **da monedas** (`regalo`). «Corregir el saldo» queda solo para el adulto del curso. **Un solo saldo:** `cargarMonedas`/`saldo` de siempre sumando los movimientos del alumno (jugando + `regalo` − `canje` − sobres): ningún cálculo aparte.
- **Orden (respuesta del usuario: «todo mezclado», regla de fecha confirmada):** `ordenarPorCreacion` (`core/colecciones.js`) y `ordenarPremios`/`premiosVisibles` (`core/album.js`): lo que no tiene `creado` (el álbum de la app, los álbumes cargados anteriores y los premios anteriores) va primero y conserva su orden (los premios por `orden`); todo lo nuevo, del curso o de la familia, lleva `creado` (`nuevaColeccion`, `nuevoPremio`; al editar se conserva) y va detrás por fecha. En la Tienda del adulto, las flechas de orden solo cambian el `orden` de lo anterior a esta regla.
- **Publicar y respaldar:** `colecciones` entra a `CLAVES_FAMILIA` (así a `contenidoFamilia` y a `separarFamilia`), a `ALMACENES_RESPALDO` (respaldo del alumno y copia de seguridad) y a `ALMACENES_DEL_PERFIL` (sus portadas y sobres cuentan como medios del curso/perfil para subirlos a `familia/`); `sync-aula.js` del alumno la lee. Sus medios (portada, sobre, láminas, foto del premio) van a `alumnos/<correo>/familia/` y nunca al Drive del adulto ni a la Biblioteca; los movimientos (monedas, canjes) viajan como todo el avance del alumno. Al reinstalar, `respaldarAlumno` los recupera.
- **Al adulto, en la ficha del alumno (Álbum de la ficha):** `resumenDeMonedas` (`core/album.js`): **saldo**, **monedas dadas por la familia** (movimientos `regalo`), **premios canjeados** (con su nombre y si ya se entregó) y **avance en los álbumes de la familia** (láminas pegadas de cada uno; la lista llega en `contenidoFamilia`, sin imágenes). Sus imágenes solo con «Traer el material de la familia»; «Alumnos» cuenta también álbumes y premios agregados.
- **Límites:** (1) la familia no puede cambiar el tamaño del álbum ni las monedas por lección (son del curso) ni las láminas del álbum de la app; (2) un álbum de la familia sin láminas no cuenta (como los del curso); (3) las láminas sueltas de la familia entran al álbum de la app solo si ese álbum no tiene lista de láminas fijada por el adulto; (4) «Corregir el saldo» no está para la familia.
- **Pruebas:** `tests/familia.test.js` (+3): el orden mezclado y su regla de fecha (álbumes y premios), y de punta a punta con el Drive falso: la familia crea álbum (portada, sobre, 2 láminas), premio con foto, da 100 monedas, compra un sobre del álbum de la familia y canjea → un solo saldo (ganado + dado − sobre − canje), todo `origen: 'familia'`, lista en `contenidoFamilia`, los 5 medios en `familia/` y ninguno en la Biblioteca ni en el celular del adulto, estadística de la ficha igual al saldo del alumno, y respaldo/recuperación al reinstalar de `colecciones`, premios y monedas. **Navegador** (alumno en `127.0.0.1:8080` con datos locales y adulto en `localhost:8080` con una ficha sembrada): la Tienda del alumno muestra «Dar monedas», el premio del curso «Del curso» sin botones y el nuevo «De la familia» con Editar/Quitar; dar 20 monedas y crear el premio (con emoji) por la pantalla; crear un álbum de la familia por la pantalla con 4 imágenes (portada, sobre y 2 láminas → 4 medios `familia`; `perfil.colecciones` intacto); la pantalla del niño lista «Mi álbum, Dinos, Los abuelos» y compra un sobre del álbum de la familia (saldo 20 → 15); y la ficha en el adulto muestra saldo 75, 100 monedas dadas por la familia, 1 premio canjeado («Paseo con los abuelos · entregado») y «Los abuelos · 1 de 3 láminas pegadas». **No se repitió** en el navegador la sincronización con la nube simulada de estos nuevos almacenes (cubierta con el Drive falso en Node; la del resto de la familia sí se hizo en el primer commit de la fase).

### Fase 25 — Migración real, ayuda y textos ✔ hecha
- Actualización automática de aulas v1 (fase 22) probada con un aula creada por la 0.36 en la nube simulada, con un alumno ya conectado.
- Ayuda del adulto, `privacidad.html`, «Acerca de», `README.md` y `docs/google-cloud.md` con la Biblioteca, los cursos con varios alumnos, el menú adulto reducido del celular del alumno, el contenido de la familia (sus estadísticas llegan; su material solo con el botón) y el Drive del alumno (y el aviso de que un alumno invitado puede abrir cualquier archivo de la Biblioteca fuera de la app). Repaso de textos: «perfil» y «alumno», sin «niño» para el perfil.
- `PRECACHE` y `VERSION` al día; estado en `CLAUDE.md`.
- **Acepta si:** `npm test` en verde, la prueba de punta a punta (dos alumnos en un curso, uno con contenido de la familia) repetida tras `location.reload()` y con el service worker activo, y la ayuda revisada.

**Decisiones de implementación (fase 25)** — 651 pruebas en verde (eran 650); versión 0.43.0; sin archivos nuevos en la app (`PRECACHE` igual):
- **Textos al día:** la ayuda del adulto (`adulto/ayuda.js`) cuenta ahora el perfil como curso, las fichas, la Biblioteca, el celular del alumno con su menú reducido, lo que agrega la familia (palabras, frases, libros, álbumes completos, premios y monedas, con «Del curso» / «De la familia»), las estadísticas de la ficha, «Traer el material de la familia» y «Quitarlo de mi celular», y una sección «Si ya tenías alumnos de una versión anterior» (se reorganiza sola, no se pierde nada ni se borra nada de Drive; la limpieza es la fase 26); también dice que cada alumno invitado puede leer **toda** la Biblioteca fuera de la app. «Acerca de» (`acerca.js`), `privacidad.html` (fecha 17 de nov. de 2026: Biblioteca, curso, carpeta por alumno, lo de la familia en el Drive del alumno y qué le llega al adulto), el README (curso/ficha, carpetas de Drive, menú reducido, familia, actualizar, tres orígenes de prueba), `docs/google-cloud.md` (permisos `drive` y `drive.appdata`) y el panel «Alumnos» ya no hablan de «aula» ni «subcarpeta/del-alumno». Los mensajes visibles que decían «aula» ahora dicen «curso» (`drive.js`, `aulas.js`, `nube-alumno.js`, «Alumnos»: «Curso al día», «por subir al curso»…). Quedan «aula»/`del-alumno` solo en nombres internos (`aula.json`, `aulas.js`, la propiedad `leoConmigo='aula'`), comentarios, pruebas y la sección histórica de este plan: no se cambian porque son formatos ya escritos en Drive.
- **Migración (revisada y probada, sin cambiar código de migración):** al actualizar, (1) la base local sube sola de versión (3 → 6) y conserva todo lo del adulto: se probó en el navegador creando una base «vieja» versión 3 con un perfil, palabra, progreso, foto, premio y monedas, y cargando la app nueva: los datos están intactos, existen los almacenes nuevos (`alumnos`, `colecciones`, `contenidoFamilia`) y todas las pantallas abren; (2) en Drive, la primera vez que el adulto abre «Alumnos» (o sincroniza o invita) `aulaLista` migra por partes y es repetible: Biblioteca (`drive.mover`, mismo id de archivo, sin volver a subir), carpeta por alumno, fichas y retiro de los editores de la `del-alumno/` de antes (solo permisos: **ningún archivo se borra**); (3) el celular del alumno con la versión nueva encuentra su carpeta nueva en cada sincronización aunque recordara la de antes. Prueba nueva (`tests/biblioteca.test.js`): un aula tal como la dejó la 0.36 con un alumno ya conectado, con sesiones y avance; tras la migración todos los archivos de antes siguen en Drive, el adulto no hizo ningún `DELETE` de archivos, el avance de antes está en su ficha y no en el curso, y el alumno actualizado conserva sus palabras, sesiones y fotos, y sus sesiones nuevas llegan a la ficha. Las migraciones de las fases 21, 22 y 23 siguen cubiertas por sus pruebas.
- **Límites:** (1) la prueba con el **service worker activo** no se hizo (el servidor de Python no deja instalarlo); sí se repitió la carga de la app tras recargar (`location.reload()`/navegar) con la base migrada; (2) el texto de la ayuda dice que la limpieza de repetidos «todavía no está en esta versión»: hay que cambiarlo cuando exista la fase 26; (3) `PLAN.md` conserva los nombres históricos («aula») en las secciones de las ampliaciones 3 y 4.

### Fase 26 — Ver y limpiar lo redundante en el Drive del adulto ✔ hecha
- **Pantalla nueva** en el modo adulto: **«Espacio en Drive»** (en Cuenta, solo con sesión iniciada). Botón «Revisar mi Drive»: recorre `appDataFolder` y `Leo Conmigo/` (Biblioteca y aulas) **solo leyendo**, y muestra por grupo cuántos archivos son, cuánto pesan (`size` de Drive) y dónde están:
  - **Voces del catálogo copiadas:** `medio-*` de medios con `origen: 'catalogo'` (o unidos en la fase 21) en `appDataFolder`, en aulas o en la Biblioteca. Ya vienen en la app.
  - **Copias repetidas:** el mismo medio (mismo `id`, o mismo contenido: igual `md5Checksum` y tamaño) en más de un lugar (p. ej. un aula v1 y la Biblioteca).
  - **Medios sin uso:** `medio-*` cuyo medio ya no existe, está borrado o no lo usa ningún perfil ni curso.
  - **Restos de aulas viejas:** `medio-*` que quedaron dentro de un aula v1 después de migrar.
- Cada grupo se puede abrir para ver la lista (nombre, lugar, tamaño) y tiene su botón **«Eliminar estos archivos»**, con una confirmación que dice cuántos archivos, cuánto espacio y que **no se puede deshacer**. Se borran con la API de Drive solo los archivos de esa lista, y nunca: archivos de `alumnos/<correo>/` (son del alumno), `data.json`, `adulto.json`, `aula.json`, ni un medio que hoy use algún perfil, curso o alumno (se vuelve a comprobar justo antes de borrar). Al terminar, se muestra cuánto se liberó.
- La lógica que clasifica los archivos es pura (`core/limpieza.js`, con pruebas): recibe las listas de Drive y los registros del almacén y devuelve los grupos.
- **Acepta si:** con el Drive falso lleno como lo habría dejado la 0.36 (voces del catálogo en `appDataFolder` y en un aula, un aula v1 migrada, un medio borrado con su archivo aún en Drive), la pantalla muestra cada grupo con su número y tamaño; eliminar un grupo borra exactamente esos archivos y nada más; un medio en uso o un archivo de un alumno nunca aparece en ningún grupo; después de limpiar, la sincronización personal y la del aula siguen funcionando y el alumno sigue jugando.

**Decisiones de implementación (fase 26)** — 657 pruebas en verde (eran 651); versión 0.44.0; `js/core/limpieza.js` y `js/adulto/espacio.js` en `PRECACHE`:
- **Pantalla:** `#/adulto/espacio` («Espacio en Drive»), con enlace en «Cuenta» (solo con la sesión iniciada; hace falta además el permiso de Drive). «Revisar mi Drive» **solo lee** (`aulas.revisarEspacio()`: respaldo oculto, Biblioteca, cada curso y la carpeta `del-alumno/` de antes) y muestra el total y cuatro grupos, cada uno con cuántos archivos son, cuánto pesan, una lista donde **se eligen cuáles** (casillas) y su botón «Eliminar estos archivos» (con los marcados y su tamaño). El texto de la ayuda que decía que la limpieza «todavía no está» ahora la explica.
- **Qué entra en cada grupo (`clasificarEspacio`, pura):** **Restos de versiones anteriores** = `medio-*` que quedaron dentro de un curso ya migrado (repetidos de la Biblioteca o sin uso) y la carpeta `del-alumno/` de antes, que solo se ofrece cuando cada alumno que tenía avance ahí ya tiene su `alumno.json` en su carpeta nueva; **Voces del catálogo copiadas** = `medio-*` de medios `origen: 'catalogo'` (también los unidos en la fase 21 con `conservarEnDrive`) en el respaldo, la Biblioteca o un curso, salvo un medio viejo sin `ruta` que algún perfil todavía use; **Fotos y voces sin uso** = `medio-*` cuyo medio no existe, está borrado o no lo usa ningún perfil/curso/ficha (en el respaldo oculto solo si no existe o está borrado: la copia de seguridad de un medio que existe se queda); **Copias repetidas** = el mismo archivo más de una vez a la vista (se queda la de la Biblioteca). La comparación es por nombre/id; el contenido (`md5Checksum`) se pide a Drive pero no se usa para decidir (dos ids distintos son dos medios y se pueden estar usando).
- **Nunca (reglas de la pantalla):** `data.json`, `adulto.json`, `aula.json`, `alumno.json` ni `dispositivo-*.json`; nada de `alumnos/<correo>/` ni de `familia/` (son del alumno: ni siquiera entran a la revisión); un medio que hoy usa algún perfil, curso o ficha; un curso que todavía no se migró (sin Biblioteca: se avisa «abre Alumnos»). Al eliminar se **vuelve a leer y clasificar** (`seleccionVigente`): lo marcado que ya no es eliminable (p. ej. empezó a usarse) se deja y se cuenta como «ya no se podía eliminar».
- **Papelera, no borrado definitivo (a pedido del usuario, vía su sesión; distinto del «se borran… no se puede deshacer» de la primera versión de este plan):** todo lo que está a la vista en Mi unidad (Biblioteca, cursos, carpeta de antes) se manda a la **papelera de Drive** (`drive.papelera`, `PATCH {trashed:true}`, se recupera desde allí). La excepción es el respaldo oculto (`appDataFolder`): Drive no tiene papelera para esa carpeta, así que ahí se **borra de verdad** (con `drive.borrar`) y la confirmación lo dice por separado. Al mandar la carpeta `del-alumno/` de antes a la papelera, la app deja de leerla (`carpetaAlumnoId: null`). Después de eliminar muestra cuánto se liberó y vuelve a revisar.
- **Pruebas:** `tests/limpieza.test.js` (nuevo, 5: clasificación por grupo con tamaños, lo intocable, cursos sin migrar y carpeta de antes sin superar, repetidos, selección vigente) y una de punta a punta en `tests/biblioteca.test.js` con el Drive falso lleno como lo dejó la 0.36 (aula con medios dentro y una sola `del-alumno/`, un repetido, un huérfano y, en el respaldo, una voz del catálogo, un medio borrado y la copia de seguridad de uno que existe): revisar solo hace GET; cada grupo con su número y tamaño; la copia de seguridad, lo que se usa y los archivos JSON no aparecen; la carpeta de antes no se ofrece hasta que el alumno actualiza; al eliminar se marca por error un medio en uso y se omite; lo visible queda en la papelera (`trashed`) y solo el respaldo se borra; tras limpiar no queda nada que ofrecer y la sincronización del adulto y la del alumno siguen (con sus sesiones y su `alumno.json` intactos). Se amplió el Drive falso (`size`, `md5Checksum`, papelera y los `appDataFolder` por cuenta). **Navegador** (adulto con la nube simulada): «Ver el espacio en Drive» desde «Cuenta»; «Revisar» muestra 4 archivos (87 KB) en 3 grupos; se desmarca uno y se elimina el otro (la confirmación dice que va a la papelera); luego se elimina la voz del catálogo del respaldo (el mensaje «Listo: se eliminaron 1 archivo y se liberaron 78 KB»); en la nube simulada el huérfano queda `trashed`, la voz del respaldo desaparece, el desmarcado sigue, los 13 medios de la Biblioteca y la carpeta del alumno intactos.
- **Límites:** (1) no se probó la papelera con el Drive real (la API usada es `files.update` con `trashed: true`; un archivo que pertenece a otra cuenta dentro de la carpeta de antes depende de los permisos reales de Drive); (2) no se comparan contenidos entre ids distintos (ver arriba); (3) lo del respaldo oculto que se borra no se puede recuperar; (4) la pantalla requiere conexión y el permiso de Drive de las aulas.

### Cambio posterior (pedido por el usuario el 2026-11-17): la foto es del alumno, no del perfil
- **El perfil (curso) ya no lleva foto:** «Agregar perfil» (antes «Agregar otro niño»), el asistente «Nuevo perfil» y el editor de Perfiles no la piden. Un perfil antiguo con foto la conserva hasta que el adulto toca «Quitar la foto del perfil» (en Editar).
- **Foto del alumno** (`medioFotoAlumnoId`, en `CAMPOS_DEL_ALUMNO` de `core/curso.js`): la pone la familia **en el celular del alumno** (panel reducido › «Foto del alumno», con «Usar la foto que tenía el perfil» para pasarle la del curso). Es un medio `origen: 'familia'`: su archivo va a `alumnos/<correo>/familia/` y al respaldo del alumno; nunca a la Biblioteca ni al Drive del adulto (el usuario eligió este camino; no cambia la tabla «Quién puede tocar qué»). `combinarPerfil` nunca la trae del curso, `perfilPublicable` publica solo su id y la ficha del adulto lo recibe en `estado`.
- **Dónde se ve:** `fotoQueSeMuestra(perfil)` (la del alumno; si no, la antigua del perfil) en el inicio del niño y en el panel; en «Alumnos» del adulto, junto a cada ficha, solo después de «Traer el material de la familia». Lógica en `js/foto-alumno.js`, pantalla en `js/adulto/foto-alumno.js`, pruebas en `tests/curso.test.js` y `tests/familia.test.js`.

### Fuera de alcance (preguntar antes)
- Que el adulto pase contenido de la familia a un curso, o que la familia lo comparta con otros alumnos.
- Que el adulto juegue «como» un alumno o edite el avance de una ficha.
- Audios propios por curso (el usuario dijo que no existen).

---

## Ampliación 5 — Fases 27 a 32: modo «Escritura» experimental (pedida el 2026-11-17, aprobada por el usuario el 2026-11-17 con «Lo que respondió el usuario al aprobar»)

> **Para Sonnet:** cada fase se hace en **su propia sesión** (el usuario lo pidió para no llenar el contexto): haz **solo la fase que te pidieron**, ciérrala con su commit y termina. Lee antes §2, §4 con sus «Decisiones de implementación», las fases 12 a 14 (registro, análisis, autoajuste) y la Ampliación 4 (curso, fichas, familia, «Quién puede tocar qué»). Luego `js/core/progreso.js`, `js/core/sesion.js`, `js/core/controlador.js`, `js/core/intento.js`, `js/core/registro.js`, `js/core/analisis.js`, `js/core/autoajuste.js`, `js/core/silabas.js`, `js/core/silabeo.js`, `js/core/curso.js`, `js/silabas-voz.js`, `js/actividades/S3.js`, `js/actividades/secuencia.js`, `js/nino/inicio.js`, `js/nino/sesion.js`, `js/nino/premio.js`, `js/nino/elegir.js`. Usa `graphify query` antes de leer código. Una fase a la vez, en orden, con su lista de aceptación, `npm test` en verde, prueba en el navegador, `graphify update .` y un commit. **No dupliques lógica:** el dominio, Leitner, avance rápido, elogios, premio de fin de sesión, álbumes, monedas, registro y análisis ya existen; el modo Escritura los **reutiliza** (se amplían con parámetros, no se copian).

### Qué pidió el usuario
1. Un botón nuevo **«Escritura»** en el inicio del niño. Es **experimental**: solo funciona en el modo adulto hasta que el adulto lo habilite con una **casilla por perfil**.
2. El botón lleva a una pantalla de sílabas con este **orden de aprendizaje** (20 niveles). En el modo adulto se configura en qué nivel va, y dentro del juego hay un **menú para elegir a qué nivel pasar**.

   | Nivel | Categoría | Dificultad |
   |---|---|---|
   | `E01` | Vocales | Muy fácil |
   | `E02` | Sílabas directas | Fácil |
   | `E03` | Sílabas con CH | Fácil |
   | `E04` | Sílabas con LL | Fácil |
   | `E05` | Sílabas con Ñ | Fácil |
   | `E06` | Sílabas con QU | Media |
   | `E07` | Sílabas con GU y GÜ | Media |
   | `E08` | Sílabas con R y RR | Media |
   | `E09` | Sílabas inversas | Media |
   | `E10` | Sílabas mixtas | Media |
   | `E11` | Trabadas con L | Difícil |
   | `E12` | Trabadas con R | Difícil |
   | `E13` | Combinaciones TL | Avanzada |
   | `E14` | Diptongos | Avanzada |
   | `E15` | Triptongos | Avanzada |
   | `E16` | Hiatos | Avanzada |
   | `E17` | Palabras | Progresiva |
   | `E18` | Oraciones | Progresiva |
   | `E19` | Lectura de textos | Progresiva |
   | `E20` | Dictados | Progresiva |

3. Sale una **palabra al azar** del nivel elegido, con su imagen o sonido. Abajo, una caja por sílaba. Se muestran las sílabas de la palabra **más 0 a 4 sílabas que no son** (cuántas, se configura en el modo adulto). El niño las **arrastra** a su caja: si es correcta, la caja se pone **verde**; si no, **roja** y la sílaba **vuelve a su lugar**. Al completar la palabra se **lee sílaba por sílaba** y luego se da el mismo estímulo visual y auditivo que en la lectura. **Tocar** una sílaba (sin arrastrarla) **dice su sonido**.
4. Al terminar una palabra se pasa a la siguiente. **Avance automático** y configuraciones en un menú **«Escritura»** del adulto.
5. **Estadísticas**: qué le es más fácil, tiempos de sesión y todo lo necesario para que una IA lo analice y vaya calibrando. En resumen: **todo lo que tiene la lectura, aplicado a la escritura**.

### Lo que respondió el usuario al aprobar (obligatorio; manda sobre cualquier otra parte de esta ampliación)
1. **Botón y administrador.** «Escritura» es un botón del **panel principal del niño**, junto a Tienda y Álbum. Mientras la escritura **no** esté habilitada para el perfil, el botón solo aparece si la **cuenta de Google con sesión iniciada es de un administrador**, y lleva **encima** la etiqueta **«Modo administrador»**. Los administradores se configuran en el **modo adulto**:
   - Lista `administradores` (correos) en la pantalla **Cuenta** («Administradores (funciones experimentales)»): agregar y quitar correos; la primera vez se ofrece «Hacerme administrador» con la cuenta iniciada. Se guarda en `meta` y viaja en la sincronización personal del adulto (sus otros dispositivos), **nunca** al aula ni a la Biblioteca.
   - `esAdministrador()` (nuevo, en `js/acceso.js`): `true` solo si hay sesión de Google, el correo está en la lista y **no** es el dispositivo de un alumno (`esAlumno()` → siempre `false`). Sin sesión de Google no hay administrador.
   - Con la casilla del perfil **habilitada**, el botón aparece para todos y **sin** la etiqueta.
2. **Se respetan las reglas del §2.** Por defecto `formaDeMover: 'tocar'` (tocar la sílaba la dice y la toma; tocar la caja la pone: sin arrastrar) y `colorError: 'suave'` (sin rojo: la pieza se atenúa y vuelve). «Arrastrar» y «rojo» quedan solo como opciones que el adulto puede elegir a mano en el menú Escritura. **Esto reemplaza los valores por defecto de la tabla «Cambios explícitos a las reglas del §2».**
3. **Perfil de prueba.** Lo que se juega en **modo administrador** (escritura no habilitada para el perfil, o «Probar Escritura» desde el panel adulto) **sí guarda estadísticas**, pero en un **perfil de prueba** aparte, nunca en el perfil real:
   - Es una ficha de prueba con id determinista `prueba:<perfilId>` que lee el contenido del perfil con `contenidoDe` (como las fichas de la Ampliación 4) y guarda sus `progresos`, `niveles`, `sesiones`, `respuestas`, `calcomanias` y `movimientos` con `perfilId = prueba:<perfilId>` (usar `aFicha`/`ALMACENES_DE_FICHA`, sin duplicar).
   - No se publica en el aula ni cuenta para el autoajuste del perfil real; se ve en el progreso y el análisis de escritura como «Perfil de prueba», con un botón «Borrar los datos de prueba» (con confirmación).
   - Reemplaza la fila «Lo que hace "Probar Escritura"» (ya no es `prueba: true` sin guardar).
4. **«tl» junto:** el banco divide «a-tle-ta», «a-tlas», «a-tlán-ti-co» (el nivel `E13` lo supone).
5. **Oraciones (`E18`):** al abrir el nivel aparece un **interruptor** grande «Por palabras / Por sílabas» (también elegible en el menú Escritura del adulto como valor inicial `piezasOracion: 'palabras' | 'silabas'`, por defecto `'palabras'`). Por palabras: una caja por palabra. Por sílabas: una caja por sílaba, con un espacio visible entre palabras. Al completar se lee igual (por palabra o por sílaba, según el interruptor). El dictado (`E20`) sigue siendo de palabras.
6. **Premios:** la escritura da los mismos premios que la lectura (lámina del álbum al terminar la sesión; las monedas siguen saliendo de completar álbumes). En el perfil de prueba también, pero en su propio álbum y saldo (los de la ficha de prueba).
7. **Voces que faltan:** la fase 32 deja la lista en `data/escritura/faltan-voces.txt`; **al terminar la fase 32, recuérdale al usuario esa ruta** para que genere las voces.
8. **Fuentes:** guardadas en [docs/escritura-fuentes.md](docs/escritura-fuentes.md); «Acerca de» y la ayuda las toman de ahí.

### Base pedagógica (lo que se encontró al investigar)
- **No hay un método de escritura con evidencia fuerte y específica para el síndrome de Down** como el de lectura global. Lo que sí hay:
  - **Troncoso y del Cerro** (*Síndrome de Down: lectura y escritura*): después de la etapa global viene la **etapa analítica, que empieza por las sílabas directas**, en pasos muy pequeños, siempre con palabras que el niño ya conoce, y las etapas son **cíclicas** (se vuelve atrás sin problema). Separan **escribir (componer palabras)** de **la caligrafía (el trazo)**: componer con piezas móviles evita la carga motora. El orden pedido (vocales → directas → dígrafos → inversas → mixtas → trabadas → diptongos/hiatos → palabras → frases → textos → dictado) es el orden clásico del método silábico en español y es coherente con ellas.
  - El español es una **ortografía transparente**: la **sílaba** es la unidad natural para empezar a escribir (por eso se usan sílabas y no letras sueltas, salvo las vocales).
  - **Cajas de Elkonin**: una caja por unidad sonora, donde el niño pone cada pieza. Es exactamente la franja de cajas que pidió el usuario (aquí, una caja por sílaba).
  - **Instrucción explícita de deletreo** en niños con síndrome de Down (programas tipo SPARK y MULTILIT, Down Syndrome Education International): mejora la escritura de las palabras enseñadas, pero **generaliza poco a palabras nuevas**. Consecuencias para el diseño: (a) palabras **nuevas** hechas con sílabas ya dominadas (como `S4` en la lectura), (b) **dictado** al final, (c) medir la **generalización** (acierto al primer intento en la **primera vez** que ve una palabra) como métrica propia para la IA.
  - Se mantienen el **aprendizaje sin error** (§2.1), el **repaso espaciado** (Leitner, §4) y las **palabras con significado personal primero** (§2.3): las palabras del vocabulario del perfil (con sus fotos y voces) tienen prioridad sobre las del banco.
- Fuentes: [Down Syndrome Education International — hallazgos del programa de lectura y lenguaje](https://www.down-syndrome.org/en-us/research/projects/reading-language-intervention/findings), [revisión de lectura y escritura en síndrome de Down (DSE)](https://cdn.down-syndrome.org/pubs/a/reviews-2128.pdf), [MULTILIT con niños con síndrome de Down (Flinders)](https://researchnow.flinders.edu.au/en/publications/using-the-multilit-literacy-instruction-program-with-children-who/), [cajas de Elkonin](https://en.wikipedia.org/wiki/Elkonin_boxes), [manual del profesor «Síndrome de Down: palabras, palabras»](https://www.orientacionandujar.es/wp-content/uploads/2015/07/Sindrome-de-DOWN-palabras-palabras-Manual_Profesor.pdf).

### Cambios explícitos a las reglas del §2 (los pidió el usuario; valen **solo** en el modo Escritura)
| Regla | Lo que cambia | Cómo se suaviza |
|---|---|---|
| §2.9 «nada de arrastrar» | Las sílabas se **arrastran**. | Ajuste `formaDeMover`: `'arrastrar'` (por defecto) o `'tocar'` (tocar la sílaba la dice y la «toma»; tocar una caja la pone). Con `'arrastrar'` también vale soltar sobre cualquier caja vacía cercana (zona de soltar = la caja + 24 px). Piezas ≥ 88 px, separación generosa, un solo dedo (`esSegundoDedo`), bloqueo de 400 ms. |
| §2.1 y §5 «nunca rojo» | La caja equivocada se pone **roja** un momento. | Ajuste `colorError`: `'rojo'` (por defecto, como pidió el usuario: rojo suave `#e07a7a`, 600 ms, sin sonido de error, sin vibración, sin cruz) o `'suave'` (la pieza solo se atenúa, como en la lectura). La ayuda sin error sigue: tras **2 errores** en la misma caja, la sílaba correcta se ilumina en amarillo y late, y se dice; la palabra queda «con ayuda». El niño nunca pierde. |

Todo lo demás del §2 sigue igual (sesiones cortas, éxito asegurado, fatiga, sin puntajes ni cronómetro, refuerzo breve, no se evalúa el habla).

### Decisiones tomadas (por defecto; el usuario puede cambiarlas al aprobar)
| Tema | Decisión |
|---|---|
| Habilitar | `ajustes.escritura.habilitada` (por defecto `false`), casilla **«Escritura (experimental)»** en el menú Escritura del adulto y también en la lista de Perfiles (una por perfil). Apagada: el niño **no ve** el botón; el adulto sí puede abrirla con **«Probar Escritura»** desde su panel. Prendida: el botón aparece en el inicio del niño. |
| Lo que hace «Probar Escritura» | Una sesión completa en la vista del niño, con la marca `prueba: true`: **no guarda** progreso, niveles, respuestas ni da calcomanía. Al salir vuelve al panel del adulto. |
| De dónde salen las palabras | (1) Las palabras activas del perfil, clasificadas solas por nivel (con su foto y su voz); (2) un **banco incluido** `data/escritura/banco.json` con palabras chilenas y simples por nivel (emoji y búsqueda de ARASAAC). Las del perfil van primero; el banco completa. El adulto puede apagar palabras del banco y agregar las suyas (el editor de palabras de siempre). |
| A qué nivel pertenece una palabra | Al nivel **más alto** de los rasgos que tiene (p. ej. «chocolate» → `E03` CH; «plátano» → `E11`). En una sesión del nivel N salen ~70 % palabras del nivel N y ~30 % repasos de niveles menores ya practicados. |
| Unidad de las piezas | `E01`: una **vocal** (la imagen es de algo que empieza con esa vocal: «a» de abeja; una sola caja). `E02`–`E17`: **sílabas**. `E18` Oraciones: las piezas son **palabras** (una caja por palabra, la frase con imagen, como F3 pero arrastrando). `E19` Lectura de textos: un texto corto (2–3 frases, de cuentos y libros del perfil o del banco) donde **una palabra** falta y se arma con sílabas; al completar se lee todo el texto con resaltado. `E20` Dictados: **sin imagen**, solo audio (botón para volver a oír); se arma la palabra con sílabas. |
| Sílabas que no son (distractoras) | 0 a 4. Ajuste del adulto `maxSilabasExtra` (0–4, por defecto 4) y nivel automático por perfil (como el nivel de opciones del §4): empieza en **0**, sube 1 con ≥ 80 % de palabras al primer intento en las últimas 10, baja 1 con < 50 %; nunca pasa `maxSilabasExtra`. Con «Lo elijo yo», el adulto fija un número. Fáciles primero (otra consonante y otra vocal: «ma» vs «te»); con ≥ 2 extras, una parecida (misma consonante u otra vocal: «ma» vs «me»; en inversas, la invertida: «al» vs «la»). Nunca una sílaba que también esté en la palabra. |
| Orden de las cajas | El niño puede llenar las cajas **en cualquier orden** (se registra el orden). Es correcta si el texto de la sílaba es el de esa caja (dos cajas con la misma sílaba aceptan cualquiera de las dos piezas iguales). |
| Al completar | Se lee sílaba por sílaba (cada caja se resalta al sonar; mp3 de `data/voces/silabas/` o voz sintética), luego la palabra entera (su voz grabada o la del catálogo o sintética), luego elogio + animación ≤ 1,5 s (`elogios.js`, misma intensidad de celebración y vibración que la lectura). Después, la siguiente palabra. |
| Fin de sesión | El **mismo premio** que la lectura: lámina/calcomanía con `terminarLeccion` (y la elección de álbum de `nino/elegir.js` si hay varios). Las monedas siguen saliendo solo de completar álbumes (Ampliación 2). Una sesión de escritura cuenta para el álbum igual que una de lectura. |
| Palabras por sesión | `palabrasPorSesion` 4–12, por defecto **6** (escribir una palabra tarda más que un ensayo de lectura). Automático como `ensayosPorSesion` (±1, tope 10). |
| Dominio y repaso | Los mismos del §4 sobre el par (palabra, nivel): `progresos` con `actividad: 'E07'` y `elementoId` = id de la palabra (las del banco: `esc:<texto>`). Acierto al primer intento = todas las piezas puestas sin ningún error. Leitner, avance rápido (3 primeros perfectos → dominada provisional), «aprendida» y control de 30 días, **igual** que la lectura (mismas funciones de `core/progreso.js`). |
| Avance automático de nivel | `ajustes.automaticos.nivelEscritura` (true): sube al siguiente nivel cuando ≥ 80 % de las palabras disponibles del nivel (mínimo 4) están dominadas o aprendidas. Nunca baja solo: con < 50 % en las últimas 3 sesiones del nivel, solo una **sugerencia** al adulto. Una vez por día. Queda en `cambiosAutomaticos` con «Deshacer» / «Entendido» (como la fase 14). |
| Niveles bloqueados y forzados | `nivelesBloqueados` / `nivelesForzados` (como las etapas). Un nivel sin al menos 3 palabras disponibles se salta solo y se avisa al adulto. |
| Menú de niveles en el juego | Botón grande (≥ 88 px) en una esquina de la pantalla de escritura que abre una cuadrícula de niveles; cada uno se muestra con una **pieza de ejemplo** («a e i», «ma», «cha», «lla», «ña», «que», «gue», «rra», «al», «sol», «pla», «tra», «tla», «cie», «guau», «dí·a», una palabra, una frase, un texto, un altavoz) y se dice al tocarlo. Ajuste `eleccionNino`: `'alcanzados'` (por defecto: el actual y los anteriores), `'todos'` o `'ninguno'` (sin botón). Elegir otro nivel **no** cambia el nivel actual guardado: es solo para esa sesión. |
| Fatiga | Como §2.6: 3 palabras seguidas con error → la siguiente es una ya dominada con 0 extras y la sesión termina tras ella. |
| Curso y alumno (Ampliación 4) | **Del curso**: todo `ajustes.escritura` salvo lo automático (`habilitada`, `maxSilabasExtra`, `colorError`, `formaDeMover`, `eleccionNino`, `nivelesBloqueados`, `nivelesForzados`, palabras del banco apagadas, `automaticos.nivelEscritura`, `automaticos.palabrasEscritura`). **Del alumno** (mientras estén en «Automático»): `nivelEscritura` y `palabrasPorSesion` de escritura; los niveles de extras van en `niveles` (`id: <perfil>:E07`), que ya es del alumno. Actualizar `CAMPOS_DEL_*` / `AJUSTES_DEL_*` de `core/curso.js` (su prueba falla si un campo queda sin repartir). |
| Familia en el celular del alumno | Ve Progreso y «Qué le cuesta» de escritura del alumno; **no** ve ni cambia el menú Escritura (es del curso). Las palabras de la familia (`origen: 'familia'`) también entran a la escritura. |

### Datos
```js
// sin almacenes nuevos: se reutilizan progresos, niveles, sesiones y respuestas
perfil.ajustes.escritura = {
  habilitada: false, nivelEscritura: 'E01', palabrasPorSesion: 6, maxSilabasExtra: 4,
  colorError: 'rojo' | 'suave', formaDeMover: 'arrastrar' | 'tocar', eleccionNino: 'alcanzados' | 'todos' | 'ninguno',
  nivelesBloqueados: [], nivelesForzados: [], bancoApagado: ['esc:<texto>', ...], silabasExtraManual: null | 0..4,
}
perfil.ajustes.automaticos += { nivelEscritura: true, palabrasEscritura: true, silabasExtra: true }
progreso   { id: `${perfilId}:${elementoId}:E07`, ..., actividad: 'E07' }          // igual que hoy
nivel      { id: `${perfilId}:E07`, actividad: 'E07', opciones → extras (0–4), ultimos }  // `extras` en vez de `opciones`
sesion     { ..., tipo: 'escritura', nivel: 'E07', nivelElegidoPorNino?: true, ensayos: [...] }   // las de lectura no llevan tipo o llevan 'lectura'
respuesta  { ...lo de la fase 12, modo: 'escritura', actividad: 'E07', unidad: 'vocal'|'silaba'|'palabra',
             huecos: [texto], fichas: [{ id, texto, distractor }], extras,
             toques: [{ fichaId, texto, hueco, correcto, ms, forma: 'arrastre'|'toque' }],
             escuchasPieza: [{ texto, ms }],         // toques para oír una sílaba (no son errores)
             erroresPorHueco: [n, ...], primeraVez,  // primeraVez: nunca antes vio esta palabra en escritura (generalización)
             ordenLlenado: [indiceHueco, ...], conAyudaVisual }
// data/escritura/banco.json: { version, palabras: [{ texto, silabas, nivel, emoji, arasaacBusqueda, voz? }] }
```
**Separar lectura y escritura (obligatorio, con pruebas):** todo lo que hoy mira sesiones, respuestas o progresos de la lectura debe **ignorar** las de escritura: `core/estadisticas.js`, `core/analisis.js`, `core/autoajuste.js` (las «últimas 3 sesiones» son de lectura), `crearSesion`, `hayQuePracticar`, desbloqueo de etapas y `estaAprendida` de la lectura. Usar una sola función `esDeEscritura(registro)` (`actividad` que empieza con `E` o `tipo: 'escritura'`) en `core/escritura/comun.js`.

### Fase 27 — Núcleo puro: niveles, banco y piezas (sin DOM) ✔ hecha
- `js/core/escritura/niveles.js`: `NIVELES` (los 20, con nombre, dificultad, pieza de ejemplo y unidad), `rasgosDe(silabas)` y `nivelDe(palabra)` (clasifica por el rasgo más alto: vocal sola; directas = todas CV con consonante simple; `ch`, `ll`, `ñ`, `qu`, `gue/gui/güe/güi`, `r` fuerte/`rr`; inversas = VC; mixtas = CVC; trabadas `pl bl cl gl fl` / `pr br tr dr cr gr fr`; `tl`; diptongo / triptongo dentro de una sílaba; hiato = dos vocales en sílabas vecinas; `E17` = 4 o más sílabas o mezcla de 3 rasgos).
- `data/escritura/banco.json`: **al menos 12 palabras por nivel** de `E01` a `E17` (`E13` y `E15` tienen pocas en español: mínimo 4), concretas e ilustrables, con su división en sílabas **escrita a mano** (no calculada). Frases cortas para `E18` y 6 textos cortos para `E19`. Sin rojo en los emoji elegidos si hay alternativa.
- `js/core/escritura/piezas.js`: `armarPiezas({ palabra, extras, aleatorio, nivel })` → huecos y fichas mezcladas (que no queden en orden si se puede evitar, como `S3`); `silabasParecidas` y `silabasLejanas` para las distractoras.
- `core/silabas.js` no se cambia (la división del banco es explícita; ver la pregunta sobre «tl»).
- **Acepta si:** pruebas de `nivelDe` con ≥ 60 palabras (todas las del banco caen en su nivel declarado; una prueba lo recorre entero), de `armarPiezas` (0–4 extras, nunca una distractora igual a una sílaba de la palabra, parecidas solo con ≥ 2 extras, reproducible con semilla), y del banco (válido, sin repetidos, cada nivel con su mínimo). `npm test` en verde.

**Decisiones de implementación (fase 27):**
- Archivos: `js/core/escritura/{comun,niveles,piezas}.js`, `data/escritura/banco.json`, `tests/escritura-nucleo.test.js` (28 pruebas); `sw.js` y `VERSION` 0.45.0. `core/silabas.js` no se tocó.
- `niveles.js`: `NIVELES` (id, numero, nombre, dificultad, ejemplo, unidad: `vocal` en E01, `palabra` en E18, `silaba` en el resto), `nivelPorId`, `indiceDeNivel`, `nivelSiguiente`, `analizarSilaba` (ataque / núcleo / coda; `qu`, `gu` + e/i y `gü` van en el ataque; una `y` final tras vocal es vocal), `rasgosDe(silabas)` (ids de nivel de menor a mayor; `E02` = hay sílabas directas) y `nivelDe(palabra | silabas)`.
- **Regla de `E17` (corrige la lista de la fase, que chocaba con los ejemplos del usuario):** `E17` si la palabra mezcla **3 o más rasgos especiales** (`E03`–`E16`) o si tiene **4 o más sílabas y ningún rasgo especial** (solo directas). Una palabra larga con un rasgo propio se queda en su nivel: «chocolate» → `E03`, «plátano» → `E11`, «a-tlán-ti-co» → `E13` (respuestas 4 de la aprobación). Por eso `E02`–`E10` también pueden tener palabras de 4 sílabas.
- Rasgos: `r` fuerte = inicial de palabra o tras sílaba que acaba en n/l/s (la `r` suave entre vocales es directa); `E09` = vocal + consonante, `E10` = consonante + vocal + consonante (también las trabadas con coda: «plan» es `E11`); diptongo = 2 vocales en una sílaba, triptongo = 3; hiato = sílaba que acaba en vocal seguida de una que empieza con vocal. La `h` cuenta como consonante.
- **Banco** (249 palabras, 13 frases, 6 textos): `{ version, palabras: [{ texto, silabas, nivel, emoji, arasaacBusqueda, voz?, modelo? }], frases: [{ texto, palabras: [{ texto, silabas }], emoji, arasaacBusqueda }], textos: [{ id, frases, falta: { texto, silabas }, emoji, arasaacBusqueda }] }`. Sin rojo en los emoji salvo donde no hay alternativa (tomate, fresa). `voz` solo cuando el mp3 ya existe en `data/voces/`; las demás las lista la fase 32.
- **`E01`**: la pieza es la vocal; la entrada lleva `texto: 'a'` (la pieza), `silabas: ['a']` y `modelo: 'abeja'` (la imagen, y lo que se dice al empezar). Hay varias entradas con la misma vocal, así que el id de elemento es `idDeBanco` (`comun.js`): `esc:<modelo ?? texto>` en minúsculas (`esc:abeja`). Las palabras de `E02`+ siguen siendo `esc:<texto>`.
- Oraciones (`E18`) se arman con `armarPiezas({ palabra: <frase>, nivel: 'E18', por: 'palabras' | 'silabas' })`: por palabras, una caja por palabra; por sílabas, una por sílaba y `inicioDePalabra` marca dónde empieza cada palabra (para el espacio visible). La primera palabra lleva mayúscula en las cajas («Ma-má»); las distractoras se comparan sin mayúsculas ni tildes. `E19` y `E20` se arman como una palabra más (`falta` de un texto, o la palabra del dictado).
- `armarPiezas({ palabra, extras, aleatorio, nivel, por, evitar, reserva })` → `{ unidad, huecos, inicioDePalabra, fichas: [{ id, texto, distractor }], extras }`. `extras` se recorta a 0–4. Con ≥ 2 extras sale **una** parecida (otra vocal con la misma consonante, la invertida, la sílaba sin su consonante final o la trabada sin su segunda consonante; `gue`→`gui`, `go` nunca → `ge`) y el resto son lejanas: otra consonante **y** otra vocal que **cualquiera** de las sílabas de la palabra (si no alcanzan, que la de una sola sílaba). `evitar` saca sílabas de las distractoras (la fase 31 pasará aquí las confundidas). En `E01` las extras son otras vocales; en oraciones por palabras, palabras de `reserva` (`PALABRAS_DE_RELLENO` por defecto).
- `esDeEscritura(registro)`: `actividad` `E`+número, `tipo: 'escritura'` (sesiones) o `modo: 'escritura'` (respuestas). La fase 28 lo aplica en los módulos de lectura (esta fase no cambió ninguno).

### Fase 28 — Motor de escritura: intento, sesión, progreso, registro y autoajuste (puro) ✔ hecha
- `js/core/escritura/intento.js`: `crearIntentoEscritura(ensayo, ahoraMs)`, `soltar(intento, { fichaId, hueco, forma }, ms)` → `'correcto' | 'incorrecto' | 'ignorado'` (bloqueo 400 ms, hueco ya lleno = ignorado), `escuchar(intento, fichaId, ms)`, ayuda tras `ERRORES_PARA_AYUDA = 2` en la misma caja, `completo`, `correctoAlPrimerIntento`.
- `js/core/escritura/sesion.js`: `crearSesionEscritura({ perfil, palabras, progresos, niveles, nivel, fecha, aleatorio, dificultades })` con las reglas del §4 adaptadas: máx. 2 palabras nuevas, ~30 % repaso, primera y última fáciles, sin repetir seguidas, fatiga con `reservaFacil`. **Reutiliza** de `core/progreso.js` `registrarEnsayo` (con `avanceRapido`), Leitner y `estaAprendida`; si alguna está atada a las actividades de lectura, se le agrega un parámetro (sin cambiar su comportamiento para la lectura: las pruebas de lectura no se tocan).
- Nivel de extras: la misma lógica del nivel de opciones con rango 0–4 (`ajustarNivel({ min, max })`), sin duplicarla.
- `core/controlador.js`: cuarto modo de ensayo `escritura` (o un `crearControladorEscritura` que comparta lo común; elegir lo que menos duplique). `avanzar()` devuelve `guardar.respuesta` con `construirRespuestaEscritura` (en `core/registro.js`).
- `core/autoajuste.js`: reglas de escritura (nivel, palabras por sesión, extras) que solo miran sesiones `tipo: 'escritura'`, una vez por día, «a mano → Lo elijo yo».
- `esDeEscritura` y la separación de lectura y escritura (ver «Datos») con pruebas en cada módulo afectado.
- `tests/simulador.js`: niño simulado escribiendo; medir cuántas sesiones tarda en pasar de `E02` a `E03` (lento / medio / rápido) y dejarlo anotado en «Decisiones de implementación».
- **Acepta si:** pruebas del intento (correcto, incorrecto vuelve, ayuda tras 2, hueco lleno, piezas iguales intercambiables, bloqueo), de la sesión (nuevas ≤ 2, repasos, fatiga), del dominio y Leitner sobre `E*`, del registro, del autoajuste de escritura y de que **ninguna** estadística, análisis, autoajuste ni sesión de lectura cambia con sesiones de escritura en el almacén.

**Decisiones de implementación (fase 28):**
- Archivos nuevos: `js/core/escritura/{intento,elementos,sesion,controlador}.js` y `tests/escritura-motor.test.js` (46 pruebas; `npm test`: 731 en verde). `sw.js` y `VERSION` 0.46.0. Sin DOM ni almacenes nuevos.
- **Cambios en módulos de la lectura (sin cambiar su comportamiento; sus pruebas no se tocaron):** `progreso.js` (`registrarEnNivel` ahora llama a `ajustarNivel(nivel, correcto, { min, max, tope, campo })`, la misma regla para `opciones` 2–4 y `extras` 0–4); `sesion.js` (`crearSesion` acepta `puedePracticar(elemento)` —los que no pueden solo se repasan— y `maxActividadSeguida`; ambos con el valor de siempre por defecto); `registro.js` (los campos comunes pasaron a `camposComunes`); `controlador.js` (reexporta `crearControladorEscritura` y `hayQueEscribir`: el cuarto «modo» vive en su propio controlador, que comparte `iniciarCurso`/`registrarRespuesta`/fatiga, `resultadoDelIntento`, elogios y `aplicarResultado` en vez de copiarlos).
- **Actividad = nivel.** Cada palabra tiene un solo progreso: `<perfil>:<elementoId>:E07` (su nivel); el nivel de extras es `<perfil>:E07` con `extras` en lugar de `opciones`. `crearSesionEscritura` llama a `crearSesion` con las actividades `E01…N`, `puedeHacer = (e, a) => e.nivel === a`, `puedePracticar = e.nivel === nivelElegido` (los niveles anteriores solo entran como repaso o control de aprendidas) y `puedeSerOpcion = () => false`; después pone `extras` a cada ensayo: 0 en los fáciles (primero, último y cierre) y, en el resto, `extrasEfectivos` (el nivel automático con tope `maxSilabasExtra`, o `silabasExtraManual` si `automaticos.silabasExtra` está en «Lo elijo yo»). `palabrasPorSesion` reemplaza a `ensayosPorSesion`. En la escritura **no hay límite de 3 seguidos de la misma actividad** (todas las de práctica son del mismo nivel).
- **`opciones` del historial = piezas mostradas** (cajas + extras): con una sola pieza el ensayo no cuenta para el avance rápido (como el ensayo de una opción en la lectura); Leitner, `estaAprendida`, control de 30 días y avance rápido son los mismos. `primeraVez` del registro = el progreso de (palabra, nivel) no tenía historial.
- **Elementos** (`elementosDeEscritura({ palabras, frases, banco, bancoApagado })`): las palabras del perfil (con imagen) se clasifican con `nivelDe`; las del banco completan (la del perfil gana si el texto es igual; `E01` siempre del banco); `E18` = frases del perfil y del banco; `E19` = los 6 textos del banco (la palabra que falta; **los libros del perfil quedan para la fase 29 o después: la función acepta cualquier elemento con `nivel` y `palabra`**); `E20` = las mismas palabras de `E02`–`E17` con `nivel: 'E20'` y `dictado: true` (su progreso es aparte: actividad `E20`). `MIN_PALABRAS_POR_NIVEL = 3`; `nivelEfectivo` salta los niveles bloqueados o sin palabras suficientes (los forzados cuentan como abiertos); `nivelesElegibles` implementa `eleccionNino`.
- **Intento** (`escritura/intento.js`): `soltar` devuelve `{ intento, efecto: 'ignorado'|'correcto'|'incorrecto', completo }`; una pieza equivocada **no queda en ninguna caja** (vuelve), suma a `erroresPorHueco` y a `errores`; con `ERRORES_PARA_AYUDA = 2` en la misma caja `ayudaActual` da `{ hueco, fichaId }` (la ayuda se apaga al poner esa caja; `conAyudaVisual` queda en true). Se compara el texto sin importar mayúsculas (la «Ma» de una oración) pero sí con tilde. `escuchar` anota `escuchasPieza` y no toca el bloqueo de 400 ms. `resultadoDelIntento` de la lectura sirve tal cual (usa `errores.length`).
- **Registro** (`construirRespuestaEscritura`): todos los campos de la fase 12 (`etapa: null`, `nivelOpciones: null`, `opciones: []`) más `modo: 'escritura'`, `unidad`, `huecos`, `fichas`, `extras`, `nivelExtras`, `toques`, `escuchasPieza`, `erroresPorHueco`, `ordenLlenado`, `primeraVez`; `errores` = `{ id: <texto de la pieza>, texto, hueco, ms }` (así las confusiones «pa → ba» de la fase 31 salen con las mismas funciones). La sesión guardada lleva `tipo: 'escritura'`, `nivel`, `nivelElegidoPorNino?` e `interrumpida?`.
- **Separación lectura / escritura (`esDeEscritura`):** `respuestasAnalizables` (y con ella `analizar`, confusiones, listas…), `construirExportacion` (sesiones y respuestas), `resumenGeneral`, `precisionSemanal`, `historialDeSesiones`, `ultimasSesiones` y la regla de `maxOpciones` de `evaluarAutoajuste` ignoran lo de escritura. `precisionSemanal`, `historialDeSesiones`, `respuestasAnalizables` y `ultimasSesiones` aceptan `{ escritura: true }` para leer lo contrario (lo usarán las fases 30 y 31). `crearSesion` y `crearControlador` de la lectura no cambian con progresos, niveles ni respuestas de escritura en el almacén (prueba con planes idénticos).
- **Autoajuste** (`evaluarAutoajusteEscritura`, en `core/autoajuste.js`; solo mira sesiones `tipo: 'escritura'` del propio perfil): `palabrasEscritura` (±1 entre 4 y 10; baja con 2 cansancios de 3, > 15 min o una interrumpida; sube sin cansancio, ≥ 80 % y < 10 min); `nivelEscritura` (sube al siguiente nivel abierto con ≥ 80 % de las palabras del nivel dominadas y mínimo 4; con < 50 % en las últimas 3 sesiones del mismo nivel solo deja una **sugerencia**). Una vez por día, solo en «Automático»; `deshacerCambio` devuelve el valor dentro de `ajustes.escritura` y deja «Lo elijo yo». **Las sílabas extra no las toca el autoajuste:** las lleva el nivel de cada actividad (`niveles`). `NOMBRES` suma los dos ajustes nuevos; la sugerencia de etapa ahora mira solo sugerencias de `ajuste: 'etapa'`.
- **Ajustes:** `normalizarAjustesEscritura` en `modelos.js` (por defecto `habilitada: false`, `nivelEscritura: 'E01'`, `palabrasPorSesion: 6`, `maxSilabasExtra: 4`, `silabasExtraManual: null`, **`colorError: 'suave'`, `formaDeMover: 'tocar'`, `piezasOracion: 'palabras'`**, `eleccionNino: 'alcanzados'`; lo forzado gana sobre lo bloqueado); `automaticos` suma `nivelEscritura`, `palabrasEscritura` y `silabasExtra`. Por eso cuatro pruebas viejas que comparaban la forma exacta de los ajustes (`curso`, `aulas`, `fase14`) ahora esperan los campos nuevos; no cambió ninguna regla de la lectura.
- **Curso y alumno:** `AJUSTES_DE_ESCRITURA_DEL_ALUMNO` (`nivelEscritura`, `palabrasPorSesion`, mientras su marca esté en «Automático») en `core/curso.js`; `combinarPerfil` y `perfilPublicable` los reparten dentro de `ajustes.escritura` (el alumno publica solo esos dos). `AJUSTES_DEL_ALUMNO` no cambia: `escritura` entra sola en `AJUSTES_DEL_CURSO` y su prueba de reparto sigue en verde.
- **Ficha de prueba** (`core/curso.js`): `idDePrueba(perfilId)` = `prueba:<perfilId>`, `esIdDePrueba`, `perfilDePrueba`, `fichaDePrueba(perfil)` (`{ id, cursoId, nombre: 'Perfil de prueba', esPrueba: true }`; `contenidoDe` da el perfil real), `esDePrueba(registro)` y `registrosDePrueba(registros, perfilId?)` (para «Borrar los datos de prueba»). `crearControladorEscritura({ perfil, perfilId: idDePrueba(perfil.id), progresos, niveles })` guarda todo con ese `perfilId` (`ctl.esPrueba`); `evaluarAutoajusteEscritura` no hace nada con un perfil de prueba y descarta sesiones de otros perfiles. **Pendiente para las fases 29–30:** que el aula y la nube ignoren lo que tenga `esDePrueba` al publicar (hoy `aFicha` ya descarta todo lo que no sea del curso), y que el panel use `precisionSemanal(..., { escritura: true })`.
- **Piezas por sílaba en oraciones:** `armarEnsayoEscritura` pasa `ajustes.escritura.piezasOracion` a `armarPiezas` (`por`); con `'silabas'` el ensayo trae `inicioDePalabra` (el espacio visible) y `porSilabas: true`.
- **Ritmo medido con `simularEscritura` (`tests/simulador.js`; niño virtual que juega con el controlador completo y el autoajuste; un día de descanso por semana, avance rápido activo):** de `E02` a `E03` tarda, con 5 semillas, **lento** (acierta 30 % la primera vez, +4 % por vez) **44–55 sesiones (51–64 días)**, **medio** (40 %, +8 %) **21–29 sesiones (24–33 días)** y **rápido** (60 %, +12 %) **15–17 sesiones (17–19 días)**; sin avance rápido, el medio tarda lo mismo (23 sesiones, semilla 1). La sílaba extra sube hasta 4 en el niño medio/rápido y hasta 1–3 en el lento. El freno es que `E02` tiene ≥ 12 palabras y se exige el 80 % dominado, con 2 nuevas por sesión: si el ritmo del niño lento parece largo, el ajuste a tocar es `PROPORCION_PARA_SUBIR_NIVEL` o sumar palabras nuevas por sesión (no se cambió ningún umbral del §4).

### Fase 29 — Pantalla del niño ✔ hecha
- Botón **«Escritura»** en `nino/inicio.js` (ícono de lápiz sobre sílabas, color propio con contraste AA, ≥ 88 px), solo si `ajustes.escritura.habilitada` y hay al menos un nivel con 3 palabras.
- `#/nino/escritura` (`js/nino/escritura.js` + `js/actividades/escritura.js` para dibujar): modelo arriba (imagen y altavoz; en `E20` solo altavoz; en `E19` el texto con la caja), cajas debajo, piezas abajo. Consigna hablada «Arma la palabra» (sin texto escrito). Al empezar dice la palabra.
- **Arrastre con Pointer Events** (`pointerdown`/`move`/`up`, `setPointerCapture`, `touch-action: none` solo en las piezas): umbral 10 px para distinguir toque de arrastre; un toque dice la sílaba (cuenta en `escuchasPieza`); la pieza sigue al dedo; al soltar sobre una caja se evalúa; fuera de una caja vuelve sin contar como error. Respetar `prefers-reduced-motion` (la vuelta es instantánea). Modo `'tocar'` como alternativa. Teclado: Tab/Enter para tomar y poner (accesibilidad y pruebas sintéticas).
- Verde al acertar (la pieza queda fija), rojo o suave al errar según `colorError`, ayuda amarilla tras 2 errores. Al completar: lectura por sílaba con resaltado, palabra entera, elogio y animación, y la siguiente.
- Menú de niveles (ver «Decisiones»), candado de siempre para salir al adulto, mismo premio de fin de sesión, sesión interrumpida guardada con `interrumpida: true`.
- Funciona en celular vertical y acostado (sin desplazamiento horizontal a 375 px; recordar la regla de CSS de `@media` después de la regla base).
- `tests/navegador/actividades.html?a=E07&extras=2` muestra cualquier nivel con datos de ejemplo.
- **Acepta si:** en el navegador una sesión de 6 palabras se juega entera por arrastre simulado (eventos de puntero) y por toques; una pieza equivocada vuelve y la caja se pone roja (o solo se atenúa con `'suave'`); tocar una pieza la dice; al completar se oye sílaba por sílaba (espía de `HTMLMediaElement.prototype.play` / `speechSynthesis.speak`); el fin de sesión da la lámina; con la casilla apagada el niño no ve el botón.

**Decisiones de implementación (fase 29):**
- Archivos nuevos: `js/actividades/escritura.js` (dibujo y gestos; `renderEscritura`, `partesDelTexto`), `js/nino/escritura.js` (pantalla en `#/nino/escritura`) y `tests/escritura-pantalla.test.js` (8 pruebas: texto de `E19` y `esAdministrador`). Cambios: `js/acceso.js`, `js/autoajuste.js`, `js/nino/{inicio,premio,elegir}.js`, `js/app.js`, `css/app.css`, `tests/navegador/actividades.html`; `sw.js` y `VERSION` 0.47.0.
- **Administrador (`js/acceso.js`):** `esAdministrador()` es **síncrona**: lee el correo de `localStorage.leo_cuenta_google` (la misma que guarda `auth.js`) y lo busca en una lista en memoria. Esa lista sale de `meta` (clave `administradores`, `CLAVE_ADMINISTRADORES`) con `await cargarAdministradores(store)`, que llaman `inicio.js` y la pantalla antes de usarla. **Para la fase 30:** al editar la lista en Cuenta, guardar con `store.escribirMeta('administradores', [...])` y llamar a `establecerAdministradores(lista)`. En el dispositivo de un alumno siempre es `false`. Para sembrarla en pruebas: `store.escribirMeta('administradores', ['correo@…'])` y una cuenta en `localStorage.leo_cuenta_google` (`{"email":"…"}`).
- **Botón** (`botonEscritura` en `inicio.js`, clase `menu-escritura`, morado `#6a3d9a`): con la casilla `ajustes.escritura.habilitada` el botón sale para todos y sin etiqueta; sin ella, solo si `esAdministrador()`, dentro de una celda con la etiqueta «Modo administrador» (`.esc-etiqueta-admin`) encima. Siempre exige al menos un nivel con 3 palabras (el banco se lee de `data/escritura/banco.json`; sin red cuentan solo las del perfil).
- **Modo de prueba:** la pantalla juega en la ficha `prueba:<perfilId>` cuando la escritura **no** está habilitada (y entra solo un administrador). Todo —progresos, niveles, respuestas, sesión, calcomanía y monedas— queda con ese `perfilId`; el premio usa `{ ...perfil, id: idDePrueba(perfil.id) }` (su álbum y saldo; las láminas propias del perfil no se ven ahí y un álbum cargado que se elija vuelve al álbum de la app). El autoajuste de escritura no corre en prueba. **Para «Probar Escritura» (fase 30):** `pedirPrueba()` exportado por `nino/escritura.js` deja que entre el adulto aunque la casilla esté prendida o apagada (se gasta al montar); hoy la prueba solo se activa con la casilla apagada.
- **Premio:** `terminarLeccion(store, perfil, ajustes, { coleccionId, volverA })`, `establecerPremio({…, volverA})` y `establecerEleccion({…, perfil, volverA})` aceptan a dónde vuelve el botón «Volver a jugar» (por defecto `/nino/sesion`); la escritura pasa `/nino/escritura`. `aplicarAutoajusteEscritura(store, perfilId, elementos, hoy)` (nuevo, en `js/autoajuste.js`) cierra la sesión del perfil real.
- **Gestos** (`js/actividades/escritura.js`): tocar una pieza la dice (`escuchar`, no es error); con `formaDeMover: 'tocar'` (por defecto) además la «toma» y tocar una caja la pone; con `'arrastrar'` solo la dice y se arrastra con Pointer Events (un solo dedo con `isPrimary`, umbral de 10 px, `setPointerCapture` si se puede, `touch-action: none` solo en las piezas, margen de 24 px alrededor de la caja vacía más cercana; soltar lejos de las cajas la devuelve sin error; el clic que sigue a un arrastre se ignora 300 ms). El teclado (Enter sobre una pieza, `pointerType` vacío) siempre la toma, y Enter sobre la caja la pone. `prefers-reduced-motion`: la vuelta es instantánea y la ayuda no late. Error: `'suave'` atenúa la pieza 600 ms; `'rojo'` pone la caja en `#e07a7a`/`#fbe4e4` 600 ms (sin sonido, vibración ni cruz). Ayuda (tras 2 errores en la misma caja): caja y pieza amarillas que laten, y se dice la sílaba correcta una vez.
- **Flujo de una palabra** (`nino/escritura.js`): consigna «Arma la palabra» solo al empezar la pantalla; se dice el modelo con `decirTexto` (grabación del perfil, clip de `data/voces/` o voz sintética; en `E19` el texto entero; en `E01` la imagen, p. ej. «abeja»); al poner la última pieza se bloquea todo, cada caja se resalta mientras suena su sílaba en minúscula (mp3 de `data/voces/silabas/` o voz sintética, mínimo 300 ms por caja aunque no haya voz), suena la palabra entera, se pone todo en verde, elogio + confeti + vibración (según `intensidadCelebracion`) y, tras 1,4 s (0,7 suave, 0,5 ninguna), la siguiente. `ajustes.sonido` apagado: se mantienen los resaltados sin voz. Guardado igual que la lectura (progreso, nivel de extras y respuesta por palabra; sesión al final) y la sesión a medias (casa, cambiar de nivel o salir) con `interrumpida: true`.
- **E18:** al abrir el nivel (primera vez en la pantalla) aparece el interruptor «Por palabras / Por sílabas» (la opción `piezasOracion` del adulto sale resaltada); lo elegido vale para lo que queda de esa pantalla y no se guarda. Por sílabas, cada palabra se separa con un hueco visible. `E19`: el texto con un hueco (un tramo subrayado) y la palabra aparece al completar; `E20`: solo el altavoz grande.
- **Menú de niveles:** botón de 88 px (`.esc-boton-niveles`) a la derecha de la casa (acostado, debajo de ella); solo aparece con 2 o más niveles elegibles (`nivelesElegibles` con `eleccionNino`; `'ninguno'` lo oculta). Muestra solo los elegibles, cada uno con su pieza de ejemplo y su número; tocar uno lo dice (menos `E20`) y 700 ms después arranca una sesión de ese nivel con `nivelElegidoPorNino: true` (guarda la actual como interrumpida si ya había algo); no cambia el nivel guardado.
- **Disposición:** sin `.zona-modelo` (sus reglas de la lectura chocaban): `.esc-modelo`, `.esc-cajas`, `.esc-piezas`, todo con `100dvh` y sin desplazamiento; probado a 375 × 667 (sin scroll horizontal, 6 piezas en 2 filas) y a 740 × 360 acostado (rejilla de 2 columnas: modelo a la izquierda; cajas y piezas a la derecha, 4 piezas por fila). `tests/navegador/actividades.html?a=E07&extras=2` (también `&mover=arrastrar&error=rojo&oracion=silabas&i=N&ayuda`) muestra y deja jugar cualquier nivel con una palabra del banco.
- **Probado en el navegador** (`tests/servidor.py`, espías de `speechSynthesis.speak`, `HTMLMediaElement.prototype.play` y `navigator.vibrate`): una sesión de 6 palabras de `E01` por toques en modo administrador (todo en `prueba:P1`; nada con el id real; lámina y movimiento en `prueba:P1`; «Volver a jugar» regresa a la escritura); una sesión por arrastre simulado con rojo (3 palabras, terminó por fatiga, quedó en `P1`, sin etiqueta con la casilla prendida); el botón no aparece sin administrador ni casilla; menú de niveles, `interrumpida` al salir, interruptor de `E18`, ayuda tras 2 errores y `E19`. **Sin probar en dispositivos táctiles reales** (arrastre con dedo, audio en iPhone).

### Fase 30 — Menú «Escritura» del adulto y progreso ✔ hecha
- Panel del adulto: tarjeta **«Escritura (experimental)»** → `#/adulto/escritura`: casilla «Habilitar para este perfil», nivel actual (con «Automático» / «Lo elijo yo»), palabras por sesión, sílabas que no son (máximo y «Automático»), forma de mover, color del error, qué niveles puede elegir el niño, bloquear/forzar niveles, lista de palabras por nivel (del perfil y del banco, con casilla para apagar las del banco) y **«Probar Escritura»**.
- Casilla «Escritura» también en `#/adulto/perfiles` (una por perfil).
- `#/adulto/escritura/progreso` (y `/ficha/<id>` para cada alumno): por nivel, palabras nuevas / en práctica / dominadas / aprendidas; tabla por palabra; historial de sesiones de escritura (fecha, duración, nivel, palabras, al primer intento, con ayuda, interrumpida); precisión semanal con `ui/grafico-semanal.js`.
- Avisos «La app ajustó…» de escritura en el panel con «Deshacer».
- `rutaPermitidaAlumno`: en el celular del alumno, solo el progreso y el análisis de escritura (no el menú de ajustes).
- `VERSION` y `PRECACHE` (incluido `data/escritura/banco.json`).
- **Acepta si:** el adulto habilita un perfil y el botón aparece en el niño; «Probar» no deja ningún registro; los ajustes se guardan y respetan; el progreso y el historial muestran una sesión jugada; la ficha de un alumno muestra su progreso de escritura (nube simulada, `tests/navegador/simular-aulas.js`); el celular del alumno no abre `#/adulto/escritura`.

**Decisiones de implementación (fase 30):**
- Archivos nuevos: `js/adulto/escritura.js` (menú, `#/adulto/escritura`), `js/adulto/escritura-progreso.js` (`#/adulto/escritura/progreso`, `…/ficha/<id>` y `…/prueba`), `js/core/escritura/estadisticas.js` (puro: `estadoDeEscritura`, `tablaDeEscritura`, `resumenPorNivel`, `resumenDeEscritura`, `historialDeEscritura`) y `tests/escritura-adulto.test.js` (9 pruebas). Cambios: `acceso.js`, `cuenta.js`, `panel.js`, `perfiles.js`, `app.js`, `core/{sync,borrar-perfil,dispositivo-alumno}.js`, `sync.js`, `nino/escritura.js`; `sw.js` y `VERSION` 0.48.0. `npm test`: 748 en verde.
- **Administradores:** panel «Administradores (funciones experimentales)» en Cuenta (agregar y quitar correos; «Hacerme administrador (<correo>)» cuando la lista está vacía y hay sesión de Google). `guardarAdministradores(store, lista)` (en `acceso.js`) escribe `meta.administradores` y `meta.administradoresFecha` y actualiza la memoria. **Sincronización personal:** `armarDocumento({ …, administradores: { lista, fecha } })` agrega ese campo opcional a `data.json`; `fusionarAdministradores(local, remoto)` deja ganar la fecha más reciente (también al quitar al último) y `sync.js` la aplica; nunca va a las aulas ni a la Biblioteca (esas no usan `armarDocumento`).
- **Menú Escritura:** casilla «Habilitar», «Probar Escritura» (`pedirPrueba()` + `#/nino/escritura`: juega SIEMPRE en la ficha de prueba, esté o no prendida la casilla), «Borrar los datos de prueba» con confirmación (también en el progreso de prueba), nivel actual (Automático / Lo elijo yo; cambiarlo a mano pasa a «Lo elijo yo»), palabras por sesión 4–12, sílabas que no son (máximo, y «Automático» o un número fijo en `silabasExtraManual`), forma de mover, color del error, `piezasOracion`, `eleccionNino`, Automático / Abrir ahora / Bloquear por nivel (`nivelesForzados`/`nivelesBloqueados`, con cuántas palabras tiene) y las palabras de cada nivel con casilla para apagar las del banco (`bancoApagado`). Cada cambio se guarda al instante sobre el perfil más reciente. Casilla «Escritura (experimental)» también en `#/adulto/perfiles` (la misma `habilitada`).
- **Perfil de prueba:** `registrosDeLaPrueba`/`contarDatosDePrueba`/`borrarDatosDePrueba` (en `core/borrar-perfil.js`) recorren `ALMACENES_DE_FICHA` con `perfilId = prueba:<perfilId>`; `borrarPerfil` también borra la prueba de ese perfil. El progreso de prueba se ve en `#/adulto/escritura/progreso/prueba` como «Perfil de prueba»; el progreso real avisa con un enlace si hay datos de prueba.
- **Progreso:** resumen (practicadas, dominadas, aprendidas, sesiones, última), tabla por nivel (nuevas / en práctica / dominadas / aprendidas), gráfico semanal con `precisionSemanal(…, { escritura: true })`, tabla por palabra paginada con filtro de nivel (incluye el dictado `E20` como fila aparte) e historial (fecha, nivel, duración, palabras, a la primera, con ayuda, cansancio, interrumpida, «nivel elegido por el niño»). «Aprendida» = dominada con repaso acertado en caja 5 (`estaAprendida`).
- **Avisos:** los «La app ajustó…» de escritura salen solos en el panel con «Deshacer» (el aviso de la fase 14 es genérico y `NOMBRES` ya trae los ajustes de escritura).
- **Celular del alumno:** `rutaPermitidaAlumno` abre `/adulto/escritura/progreso` y `…/ficha/<id>` (no `/prueba` ni el menú); su panel muestra «Progreso de escritura» solo si el curso la habilitó. La fase 31 debe permitir también el análisis de escritura.
- **Probado en el navegador:** administrador desde Cuenta (meta + fecha), cambios del menú guardados con «Lo elijo yo» y `bancoApagado`, «Probar» con la casilla prendida (etiqueta «Modo administrador» y ficha de prueba), progreso real y de prueba, borrar solo lo de prueba y casilla de Perfiles. **Sin probar:** la sincronización de la lista con un Drive real (solo pruebas unitarias) y el menú en el celular de un alumno con la nube simulada.

### Fase 31 — «Qué le cuesta» de escritura y exportación para IA ✔ hecha
- `js/core/escritura/analisis.js` (puro; usa los ayudantes de `core/analisis.js` sin copiarlos): por palabra (índice de dificultad con la misma fórmula, `audioPorEnsayo` = escuchas de la palabra + de piezas), **por sílaba** (cuántas veces se puso bien/mal, tiempo hasta ponerla), **por nivel** (tasa, tiempo mediano por palabra, sesiones), **confusiones de sílabas** («pa → ba: 4 veces», «al → la», con su nivel), **posición del error** (primera / del medio / última sílaba), **generalización** (acierto al primer intento en palabras vistas por primera vez, por nivel), duración de sesiones y franja del día.
- `#/adulto/analisis`: una pestaña o sección **«Escritura»** con «Le cuestan más», «Le salen fácil», «Sílabas que confunde», «Nivel más difícil», «Palabras nuevas que escribió bien a la primera» (barras azules, nunca rojas).
- La prioridad a lo difícil y el uso de confusiones como distractoras de la fase 14 valen también aquí (sílaba confundida no se usa de distractora mientras la tasa sea < 80 %; con ≥ 80 % se usa a propósito una vez por sesión).
- **Exportar para IA:** el JSON de `construirExportacion` suma una sección `escritura` (con su `esquema` y su `metodo`: orden de niveles, regla de dominio, qué es una pieza, que el rojo es solo informativo) y las respuestas de escritura; el resumen Markdown suma 3–5 líneas de escritura sin pasar los 4 000 caracteres; la pregunta sugerida pide también «qué sílabas reforzar y si conviene cambiar el nivel o las sílabas extra». «Ocultar el nombre» también cubre la escritura.
- **Acepta si:** con un set fijo de respuestas de escritura en `tests/`, las listas, confusiones de sílabas, posiciones y generalización salen exactas; la exportación trae la sección y se vuelve a leer; la sección de lectura no cambia.

**Decisiones de implementación (fase 31):**
- Archivos nuevos: `js/core/escritura/analisis.js` (puro), `js/adulto/analisis-escritura.js` (solo dibuja) y `tests/escritura-analisis.test.js` (20 pruebas). Cambios: `core/analisis.js`, `core/escritura/{piezas,sesion,controlador}.js`, `adulto/analisis.js`, `adulto/escritura.js`, `contexto.js`, `nino/escritura.js`, `css/app.css`, `tests/escritura-motor.test.js` (la prueba de separación ahora compara la exportación sin su sección `escritura`); `sw.js` y `VERSION` 0.49.0. `npm test`: 768 en verde.
- **Análisis** (`analizarEscritura(respuestas, { sesiones, perfilId, hoy, dias })`): usa los ayudantes de la lectura sin copiarlos (`respuestasAnalizables(…, { escritura: true })`, `metricasPorPalabra`, `resumenPorActividad`, `actividadMasDificil`, `resumenPorHora`, `mediana`, índice y tendencia). Una fila por **(palabra, nivel)** con `clave = elementoId:nivel` (el dictado `E20` es aparte; en `E01` el texto mostrado es la imagen, «abeja»); `audioPorEnsayo` = `repeticionesAudio` + `escuchasPieza`. Lo propio: `metricasDeSilabas` (apariciones, `sinError`, errores, tasa, tiempo desde el toque anterior, `confiable` con ≥ 3), `confusionesDeSilabas` («pa → ba», mínimo 2 veces, con sus niveles), `posicionDelError` (primera / medio / última; solo palabras de 2 cajas o más), `generalizacion` (palabras con `primeraVez` armadas sin error, total y por nivel), `resumenPorNivelDeEscritura` + `nivelMasDificil` (≥ 5 ensayos), `resumenDeSesionesEscritura` y la franja del día. Todo filtra por **un** perfil: `perfilId` = el real o `prueba:<id>` (por defecto, lo que no es de prueba).
- **Pantalla:** `#/adulto/analisis` suma la sección «Escritura (experimental)» (le cuestan más, le salen fácil, sílabas que confunde y que le cuestan, dónde se equivoca, nivel más difícil con todos los niveles, palabras nuevas bien a la primera; barras `.barra-esc` azules, nunca rojas) cuando hay datos; `#/adulto/analisis/prueba` (y `…/progreso/prueba`) muestra solo el «Perfil de prueba»: `sujetoDeEstadisticas` entiende ahora el sufijo `/prueba` (`esPrueba: true`). Enlaces desde el menú Escritura. El celular de un alumno ve la sección en su análisis normal (la ruta `analisis` ya estaba permitida).
- **Exportación:** `construirExportacion({ …, prueba })` suma `escritura` (solo si hay respuestas o sesiones de escritura; sin ellas, el JSON de lectura es idéntico al de antes) con `esquema` (`ESQUEMA_ESCRITURA`), `metodo` (`METODO_ESCRITURA`: orden de niveles, qué es una pieza, regla de dominio, que el rojo es solo informativo), `prueba`, `ajustes`, métricas por palabra, sílabas, confusiones, posición, por nivel, generalización, duración, sesiones y respuestas. Con `prueba: true` lleva solo los datos de `prueba:<perfilId>` y `prueba: true`; sin pedirlo, la prueba no aparece nunca en la exportación del niño. «Ocultar el nombre» cubre la escritura (se aplica a todo el objeto). El resumen Markdown (`resumenParaIA({ …, escritura })`) suma `## Escritura` con 3 a 5 líneas y `PREGUNTA_ESCRITURA` («qué sílabas reforzar y si conviene cambiar el nivel o las sílabas extra»), sin pasar de 4 000 caracteres. Hay una importación circular a propósito entre `core/analisis.js` y `core/escritura/analisis.js` (solo se usan dentro de funciones).
- **Prioridad a lo difícil y confusiones en la sesión:** `nino/escritura.js` calcula el análisis del perfil que juega (real o de prueba) y se lo pasa a `crearControladorEscritura({ dificultades: dificultadesDeEscritura(analisis), analisisEscritura })`; `armarEnsayoEscritura` acepta `analisis` y `yaUsadas`. `ajustesDeConfusiones`: si la caja de la sílaba objetivo tiene tasa < 80 % (o pocos datos), su confusión va a `evitar` (nunca de distractora); con ≥ 80 % se pasa a `incluir` **una sola vez por sesión** (y solo con sílabas extra > 0). `armarPiezas` ganó el parámetro `incluir` (la sílaba pedida va primero entre las distractoras; nunca una que esté en la palabra). Sin análisis todo queda como antes (prueba con la misma semilla).
- **Probado en el navegador:** con 12 respuestas sembradas en el perfil real y 12 en `prueba:P1`: la sección en `#/adulto/analisis`, la vista aparte `#/adulto/analisis/prueba`, la exportación real (solo `P1`, `prueba: false`) y la de prueba (12 respuestas, `prueba: true`, lectura vacía) y el resumen copiado con las líneas de escritura. **Sin probar:** el ajuste de distractoras con una sesión jugada de punta a punta en el navegador (cubierto por pruebas unitarias).

### Fase 32 — Voces, ayuda y cierre ✔ hecha
- Script en `herramientas/` (PowerShell o Node) que lista las sílabas del banco **sin mp3** en `data/voces/silabas/` y las palabras sin voz del catálogo, en `data/escritura/faltan-voces.txt`, para que el usuario las genere con sus scripts de voces. Mientras tanto se usa la voz sintética (una sílaba suelta en voz sintética puede sonar mal: avisarlo en la ayuda).
- Ayuda del adulto (sección «Escritura (experimental)»: qué es, el orden, los dos cambios a las reglas y cómo suavizarlos, qué hace sola), «Acerca de» (fuentes de la base pedagógica), `privacidad.html` (nada nuevo sale del dispositivo), README y CLAUDE.md.
- **Acepta si:** el script corre y deja la lista; ayuda y textos al día; prueba de punta a punta en el navegador con un perfil nuevo: habilitar, jugar 2 sesiones, ver el progreso, el análisis y exportar.

**Decisiones de implementación (fase 32):**
- **Script** `herramientas/listar-voces-escritura.mjs` (también `npm run voces-escritura`; `--solo-resumen` solo imprime los números): lee `data/escritura/banco.json`, `data/voces/indice.json` y las tablas de `js/silabas-voz.js` y `js/frases-voz.js` (solo lectura) y escribe `data/escritura/faltan-voces.txt` con cuatro secciones, cada fila con el archivo al que va el mp3: (1) **sílabas de las palabras del banco** sin mp3 en `data/voces/silabas/` (incluye las vocales de `E01`); (2) **sílabas que pueden salir como «sílabas que no son»** (las parecidas y lejanas de cada sílaba del banco, según `piezas.js`) sin mp3: menos urgentes, solo suenan si el niño toca una pieza equivocada; (3) **palabras sin voz** en `data/voces/` (las del banco —en `E01`, la imagen: «abeja»—, y las palabras de las frases y textos que no tienen frase grabada); (4) **ejemplos del menú de niveles** sin voz. Con el banco de hoy faltan **79 sílabas del banco**, **373 sílabas de distractoras**, **177 palabras** y **7 ejemplos de nivel**. El archivo se vuelve a generar corriendo el script después de agregar voces; para cada voz nueva hay que anotarla en `js/silabas-voz.js` (sílabas) o en `data/voces/indice.json` (palabras) y en `PRECACHE` de `sw.js`. `tests/escritura-voces.test.js` comprueba que lo impreso y el archivo coinciden.
- **Ayuda** (`ayuda.js`): sección «Escritura (experimental)» (qué es, el orden de los niveles, cómo habilitarla y el modo administrador, los dos cambios a las reglas y cómo suavizarlos, las sílabas que no son, lo que hace sola, el menú de niveles y el interruptor de oraciones, progreso y análisis, y el aviso de que una sílaba suelta en voz sintética puede sonar mal). **«Acerca de»** (`acerca.js`): sección «Escritura (experimental): en qué se basa» con las fuentes de `docs/escritura-fuentes.md` y su límite. **`privacidad.html`**: nada nuevo sale del dispositivo (ni de Drive); la lista de administradores nunca va a los alumnos. **README**: sección «Modo "Escritura"» con el script. `VERSION` 0.50.0.
- **Prueba de punta a punta** (`localhost:8080`, perfil nuevo `N1`, espías de voz y vibración): habilitar desde el menú Escritura, jugar **2 sesiones** de 6 palabras (quedaron en `N1`, 12 respuestas y 2 láminas, nada de prueba), ver el progreso (4 palabras practicadas, 2 sesiones), «Qué le cuesta» con su sección de escritura y exportar (`escritura` con 12 respuestas y 2 sesiones, `prueba: false`). Después se borró el perfil de prueba de esa base. `npm test`: 769 en verde.
- **Observación fuera de alcance:** en `sw.js` el archivo `data/voces/silabas/con.mp3` está en `PRECACHE` pero no existe en `data/voces/silabas/` (viene de antes de la Ampliación 5); conviene generarlo o quitarlo.

### Preguntas abiertas
Contestadas: ver «Lo que respondió el usuario al aprobar».

### Dónde va cada respuesta del usuario (para no olvidarla en su fase)
- Fase 27: «tl» junto en el banco (4); fuentes ya en `docs/escritura-fuentes.md` (8).
- Fase 28: ficha de prueba `prueba:<perfilId>` en el núcleo (3): que sus sesiones no cuenten para el autoajuste del perfil real; piezas por sílaba en oraciones (5).
- Fase 29: botón en el panel del niño con «Modo administrador» y `esAdministrador()` (1); valores por defecto `tocar` / `suave` (2); interruptor de oraciones (5); premios (6), en la ficha de prueba si es modo administrador (3).
- Fase 30: lista de administradores en Cuenta (1); «Probar Escritura» con el perfil de prueba y «Borrar los datos de prueba» (3); `piezasOracion` (5).
- Fase 31: el perfil de prueba en el análisis y la exportación, separado del real (3).
- Fase 32: `faltan-voces.txt` y recordarle la ruta al usuario (7).

### Fuera de alcance (preguntar antes)
- Escritura a mano (trazar letras con el dedo) y teclado en pantalla.
- Letras sueltas como piezas (fuera de las vocales de `E01`).
- Evaluar lo que el niño dice en voz alta (§2.11 sigue).

---

## Ampliación 6 — Fases 33 a 39: modo «Hablar» (diagnóstico y práctica de la articulación) (pedida el 2026-11-25, aprobada por el usuario el 2026-11-25 con «Lo que respondió el usuario al aprobar»)

> **Para Sonnet:** la sección «Lo que respondió el usuario al aprobar» **manda sobre el resto** de esta ampliación. Las fuentes están en [docs/habla-fuentes.md](docs/habla-fuentes.md): si investigas algo nuevo, agrégalo ahí. Cada fase en **su propia sesión**, solo la que te pidieron, con su lista de aceptación, `npm test` en verde, prueba en el navegador, `graphify update .` y un commit. Lee antes §2, §4, las fases 12 a 14, la Ampliación 4 («Quién puede tocar qué», fichas) y la Ampliación 5 (cómo se separó un modo nuevo de la lectura con `esDeEscritura`, el perfil de prueba y el modo administrador): **este modo copia ese patrón, no lo reinventa.** Usa `graphify query` antes de leer código.

### Qué pidió el usuario
1. Un modo de **reconocimiento de voz** para una persona con síndrome de Down, **muy sensible** y **orientado al español**, que detecte **qué sonidos debe practicar** para mejorar su dicción y lo vaya **guiando**.
2. Que funcione **sin conexión en el celular**.
3. Que haga un **diagnóstico inicial** y que **mejore su análisis** a medida que interactúa con la persona.
4. Investigar qué librería es la mejor opción y dejar un plan para implementarla.

### Lo que respondió el usuario al aprobar (obligatorio; manda sobre cualquier otra parte de esta ampliación)
1. **Es para un adolescente de 14 años** con síndrome de Down. Consecuencias (las decidió Claude como experto, ver 5):
   - Palabras, imágenes y frases **de su edad** (colegio, celular, fútbol, música, amigos, comida), nunca infantiles. Pictogramas ARASAAC o fotos; nada de dibujos de bebé.
   - Elogios y consignas con tono juvenil y chileno, sin diminutivos: «¡Bien!», «¡Eso!», «¡Buena!», «¡Se escuchó clarito!» (solo cuando el análisis lo da por bueno; si no, elogio por intentarlo: «¡Buena voz!», «¡Bien intentado!»). Los premios (álbum, monedas) siguen igual.
   - A los 14 años ya no se mira «lo que corresponde a su edad»: se espera **todo** el sistema de sonidos del español. El orden de adquisición solo se usa para **empezar por la base** (un sonido temprano que falla va antes que uno tardío).
   - En adolescentes con SD la baja inteligibilidad viene sobre todo de un componente **motor** del habla (Wilson 2019) y lo que más la mejora es **hablar claro y fuerte** (Darling-White y McHugh 2025). Por eso, además de los sonidos, hay un recorrido **«Habla clara»** (`H7`, ver la práctica guiada) que se trabaja siempre en paralelo.
2. **Se aprueba el cambio a §2.11** tal como está en «Cambios explícitos a las reglas del §2».
3. **Grabaciones: solo en el celular**, con dos opciones a mano:
   - **«Subir a Drive»** en cada grabación (una por una), desde «Escuchar y marcar» o el detalle de una respuesta.
   - **«Respaldo completo en Drive»** de todas las grabaciones del alumno (y **«Restaurar»** desde ese respaldo en otro celular).
   - Van a una carpeta **visible** (para poder mostrárselas a quien quiera): en el adulto, `Leo Conmigo/Grabaciones/<alumno>/`; en el celular del alumno, su carpeta `alumnos/<correo>/habla/` (la ve el adulto). Archivos `AAAA-MM-DD_<palabra>_<id>.webm` + `grabaciones.json` con las marcas. Nunca suben solas: siempre por un botón.
4. **El modelo se descarga** desde la app la primera vez (no va dentro del repositorio ni en `PRECACHE`). Se aloja en **Hugging Face** (permite archivos grandes y CORS); la URL y su SHA-256 van en `js/config.js`. Después queda en el celular y funciona sin conexión.
5. **No hay fonoaudióloga: Claude actúa como experto.** Las decisiones clínicas (batería, orden de los sonidos, técnicas de práctica) quedan escritas en esta ampliación con su fuente. La app igual dice al adulto que **no es un diagnóstico clínico** y recomienda mostrar el informe a una fonoaudióloga si es posible.
6. **Guardar las fuentes** para futuras consultas: [docs/habla-fuentes.md](docs/habla-fuentes.md).
7. **Diagnóstico con palabras comunes y con los sonidos que más cuestan** (como la r): ver «El diagnóstico inicial», que se reescribió así.

### Lo que se encontró al investigar

**1. El reconocimiento de voz común no sirve para esto.** Los reconocedores de palabras (Web Speech API, Whisper, Vosk) están hechos para adivinar *qué palabra quiso decir* la persona: corrigen solos hacia la palabra del diccionario y así **esconden** justamente los errores de articulación que queremos ver. Además rinden mal con el habla del síndrome de Down: un estudio de 2025 encontró que el mejor sistema comercial llegaba a ~67 % de palabras bien reconocidas ([Springer, UAIS 2025](https://link.springer.com/article/10.1007/s10209-025-01197-4)). Para la dicción hace falta reconocer **fonemas** (sonidos), no palabras, y comparar lo que dijo con lo que **debía** decir.

**2. Opciones comparadas (todas probadas contra «sin conexión en el celular» y «app estática sin compilación»):**

| Opción | Qué entrega | Sin conexión en Android | Peso | Veredicto |
|---|---|---|---|---|
| Web Speech API (`SpeechRecognition`, `processLocally`) | Palabras | Solo en Chrome 139+ si el paquete de idioma existe; el español en Chrome **no está confirmado** (sí en Edge) y la instalación falla en algunos navegadores ([MDN](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally), [Chromium](https://groups.google.com/a/chromium.org/g/chrome-ai-dev-preview-discuss/c/Rlyc2uAsFCY)) | 0 (lo baja el navegador) | **Descartada** para diagnóstico: corrige hacia palabras y no da fonemas ni confianza por sonido. |
| Whisper (whisper.cpp / Transformers.js) | Palabras | Sí | 75 MB a 1,5 GB | **Descartada:** normaliza y «alucina» palabras correctas; lento en celulares de gama media. |
| Vosk (`vosk-browser`, Kaldi en WASM) | Palabras con confianza; gramática cerrada | Sí | ~40 MB (español pequeño) | **Plan C**: sirve para «¿dijo la palabra?» con una lista cerrada, no para saber qué sonido falló. |
| **ZIPA-CR pequeño** (Zipformer + CTC, 64 M parámetros, reconoce fonemas IPA de cualquier idioma, ACL 2025; modelo **CC BY 4.0**, código MIT) | **Fonemas** (127 símbolos) con probabilidad por cuadro | Sí, con `onnxruntime-web` (WASM; WebGPU si hay) | **70,7 MB** (`model.int8.onnx` **oficial** en [`anyspeech/zipa-small-crctc-300k`](https://huggingface.co/anyspeech/zipa-small-crctc-300k); también fp16 132 MB y fp32 260 MB). No hay que exportar nada. | **Elegida (plan A)**: según el paper, la versión de 64 M supera a modelos previos de 300 M ([ZIPA, arXiv](https://arxiv.org/abs/2505.23170v1), [repositorio](https://github.com/lingjzhu/zipa)). **No usar** las variantes `ns` (CC BY-NC-SA). |
| wav2vec2 Large «CommonPhone» (Klumpp; 6 idiomas con español, 101 fonemas IPA, error de fonemas 8,8 % en español, CC0) | Fonemas | Sí, con `onnxruntime-web` | ~320 MB en int8 (300 M parámetros) | **Plan B** si ZIPA no rinde: más pesado y lento, pero entrenado con español ([modelo](https://huggingface.co/pklumpp/Wav2Vec2_CommonPhone)). |

Hay un precedente que confirma que el camino es viable: un reconocedor de fonemas wav2vec2 exportado a ONNX int8 (~355 MB) que corre en el navegador para puntuar pronunciación en inglés ([speako](https://huggingface.co/robg/speako-phoneme-recognizer)). No existe uno listo para español: lo armamos con ZIPA + nuestra propia lógica.

**Lo que se sabe del ONNX de ZIPA (del repositorio oficial, `inference/inference.py` y `inference/utils.py`; lo no verificado lo confirma la fase 33):**
- **Entrada:** no es la onda cruda sino **fbank log-Mel de 80 bandas** estilo Kaldi (lhotse `FbankConfig(num_filters=80, dither=0.0, snip_edges=False)`), audio mono a 16 kHz, sin normalización aparte. Entradas del grafo: `x` (float32 `[1, T, 80]`) y `x_lens` (int64 `[1]`). Ventana 25 ms y paso 10 ms son los valores por defecto de lhotse (**a verificar**). Hay que **reescribir ese fbank en JavaScript** (puro, en `core/habla/fbank.js`) y compararlo con lhotse.
- **Salida:** `log_probs` `[T', 127]` (primer resultado del grafo; nombre y factor de submuestreo **a verificar**). Tokens en `tokens.txt` (`símbolo id`): `<blk>` = 0 (blanco de CTC), `<sos/eos>` = 1, `<unk>` = 2, `▁` = 3 (límite de palabra: se ignora), `a`…`z` = 4–29 y luego símbolos IPA hasta 126 (`ɾ` = 80, `β` = 122, `θ` = 123, `χ` = 124).
- **Decodificación de referencia:** argmax por cuadro, saltar el blanco y juntar repetidos (CTC voraz).
- **Sin datos por idioma:** el paper no da la precisión en español; la mide la fase 33.

**3. El método: «bondad de la pronunciación» (GOP) con alineación forzada.** Es la técnica estándar de los evaluadores de pronunciación:
1. El texto que debía decir («perro») pasa por un **G2P propio** (texto → fonemas, fácil en español porque la ortografía es transparente): `/ˈpe.ro/`.
2. El modelo da, para cada cuadro de audio, la probabilidad de cada fonema.
3. Se **alinea** el audio con los fonemas esperados (Viterbi sobre CTC) y se calcula para cada fonema cuánto más probable es el esperado que el mejor competidor (**GOP**).
4. En paralelo se decodifica **libremente** (sin decirle qué esperar) y se compara con lo esperado: así se ve **qué** salió en vez del sonido (`/r/` → `/l/`: «pelo»), si **se omitió** o si **se agregó** algo.
5. Con esa comparación se detectan los **procesos de simplificación fonológica**, que es como trabajan los fonoaudiólogos en Chile.

**4. Lo que dice la evidencia sobre el habla en el síndrome de Down (en español):** errores de **simplificación estructural** y **sustituciones sistemáticas** ([Vergara et al., Rev. Investigación en Logopedia 2026](https://revistas.ucm.es/index.php/RLOG/article/download/104526/4564456576556/4564456782585)); en niños chilenos con SD, omisión de un segmento en los **diptongos** ([Rev. Chilena de Fonoaudiología](https://revfono.uchile.cl/index.php/RCDF/article/download/75807/79426/314903)); el método de elicitación (nombrar la imagen vs. repetir) cambia el perfil fonológico que se obtiene ([tesis de Vergara Ponce, U. de Oviedo](https://digibuo.uniovi.es/dspace/bitstream/handle/10651/63316/TD_PatricioVergaraPonce.pdf?sequence=2)); comparación de procesos entre síndromes en Hidalgo y Garayzábal 2019 ([RLOG](https://revistas.ucm.es/index.php/RLOG/es/article/view/62942)). Sobre la intervención: un ensayo controlado mostró que niños y jóvenes con SD **mejoran su articulación con retroalimentación visual** (electropalatografía, [Wood et al. 2018](https://strathprints.strath.ac.uk/64380/1/Wood_etal_IJLCD2018_The_use_of_electropalatography_in_the_treatment_of_speech.pdf)); trabajar la **intensidad de la voz** también dio resultados preliminares (LSVT LOUD). Y sobre la tecnología: los reconocedores **personalizados** al hablante mejoran mucho con habla atípica ([JSLHR 2024](https://pubs.asha.org/doi/10.1044/2024_JSLHR-24-00045), [Google, arXiv 2024](https://arxiv.org/pdf/2412.19315)).

**Consecuencias para el diseño:**
- La máquina **nunca decide sola**: propone, y el **adulto confirma** escuchando la grabación. Esas confirmaciones son las que hacen que el análisis «aprenda» a esta persona.
- **Sensibilidad alta** significa marcar como «posible error» incluso diferencias sutiles, pero **solo para el adulto**; un sonido pasa a «a practicar» recién con evidencia repetida.
- No se re-entrena la red en el celular (demasiado pesado). Lo que aprende es la **calibración**: umbrales por persona y por sonido, sus confusiones típicas y **plantillas de su propia voz** cuando lo dice bien.
- **No es un diagnóstico clínico**: es una observación para el adulto y para la fonoaudióloga, con informe exportable.

### Cambios explícitos a las reglas del §2 (aprobados, respuesta 2; valen **solo** en el modo Hablar)
| Regla | Lo que cambia | Cómo se protege a la persona |
|---|---|---|
| §2.11 «No se evalúa el habla» | La app **escucha y analiza** lo que dice. | El resultado **nunca se muestra a la persona** ni cambia lo que ve: no hay «mal», puntaje, rojo, cruz ni sonido de error. Siempre recibe elogio **por intentarlo** («¡Bien intentado!», «¡Buena voz!»; tono de la respuesta 1). Si el análisis ve un posible error, como mucho se ofrece **una** vez más el modelo («Escucha otra vez… ahora tú») y luego se sigue igual, con elogio. Lo que dijo no decide aciertos de la lectura ni de la escritura. |
| §2.9 «solo toques simples» | Se habla en vez de tocar. | Un solo botón grande de micrófono (≥ 120 px); también se puede usar **sin tocar** (escucha sola tras el modelo, se corta con el silencio). |

Todo lo demás del §2 sigue igual: sesiones cortas, éxito asegurado (~70 % de cosas que ya dice bien), fatiga (3 intentos seguidos con posible error → una fácil y termina con premio), sin cronómetro ni tiempo límite, apoyo visual siempre, pantalla tranquila.

### Decisiones tomadas (por defecto; el usuario puede cambiarlas al aprobar)
| Tema | Decisión |
|---|---|
| Habilitar | Igual que la Escritura: `ajustes.habla.habilitada` (por defecto `false`), casilla **«Hablar (experimental)»**; mientras esté apagada el botón **«Hablar»** del inicio solo aparece en **modo administrador** (`esAdministrador()`), con su etiqueta, y guarda en la ficha `prueba:<perfilId>`. |
| Descarga del modelo | Desde Hugging Face (respuesta 4). No va en `PRECACHE`. En el menú «Hablar» del adulto: **«Preparar el modo Hablar (≈ N MB)»**, con aviso de espacio (`navigator.storage.estimate`), barra de avance, comprobación SHA-256 y guardado en la caché `leo-habla-modelo-v1`. Después funciona **sin conexión**. Se puede borrar desde «Espacio». |
| Motor | `onnxruntime-web` copiado a `vendor/onnxruntime/` (sin compilación), en un **Web Worker** (`js/habla/trabajador.js`) para no congelar la pantalla. WASM con SIMD por defecto; WebGPU si está y la fase 33 muestra que es más rápido. Hilos múltiples solo si la fase 33 comprueba que el aislamiento entre orígenes (COOP/COEP) no rompe Google ni ARASAAC. |
| Captura | `getUserMedia` mono → `AudioWorklet` → 16 kHz `Float32`. `noiseSuppression` y `echoCancellation`: lo que la fase 33 mida como mejor (el supresor de Android puede borrar consonantes suaves como /s/ o /f/). Detección de voz (VAD) con energía y piso de ruido adaptativo (puro, probado); Silero VAD (~2 MB) solo si la energía falla con ruido real. Máximo 6 s por intento. |
| Variante del español | **Chile** (§0). El G2P y el comparador aceptan como **correctas** las variantes dialectales: seseo (no hay /θ/), yeísmo (ll = y), /s/ final aspirada u omitida («lo' perro'»), /d/ entre vocales o final debilitada («cansao», «verdá»), «tr» y «ch» chilenas, **/r/ asibilada** (muy común en Chile), /x/ suave ante e/i, b/d/g suaves entre vocales. Interruptor `aspiracionAceptada` (por defecto `true`). |
| Sensibilidad | `ajustes.habla.sensibilidad`: `'alta'` (por defecto, como pidió el usuario), `'media'`, `'baja'`. Mueve el umbral de GOP para marcar «posible error» **para el adulto**. No cambia nada de lo que ve la persona. |
| Quién marca | Después de cada sesión (o en el momento, con «Escuchar y marcar»), el adulto oye cada grabación dudosa y toca **«Bien» / «Casi» / «No»** y, si quiere, «En vez de ___ dijo ___» (con botones de sonidos, sin teclear IPA). En el **diagnóstico inicial** se recomienda hacerlo en el momento (modo «con adulto al lado», por defecto). |
| Grabaciones | Se guardan **solo en el dispositivo** (almacén `grabaciones`), las dudosas hasta que el adulto las marque y luego 30 días; las marcadas «Bien» que se eligen como **plantilla** se guardan siempre (máx. 5 por sonido). Solo suben a Drive con los botones «Subir a Drive» (una) o «Respaldo completo en Drive» (todas), respuesta 3; no van en la sincronización automática ni en la copia de seguridad `.json` de siempre. Lo que sí viaja son los **resultados** (números y marcas), como las respuestas de hoy. |
| Fichas y curso (Ampliación 4) | Del **curso**: `habilitada`, `sensibilidad`, `aspiracionAceptada`, objetivos fijados a mano, sonidos bloqueados. Del **alumno**: su perfil fonético, calibración, plantillas, objetivos automáticos y nivel en cada jerarquía. La familia en el celular del alumno puede **hacer sesiones y marcar grabaciones** (es quien más lo escucha); no cambia los ajustes del curso. |

### Quién puede tocar qué en el modo Hablar (obligatorio; se suma a la tabla de la Ampliación 4)
| Quién | Qué puede hacer | Qué no puede |
|---|---|---|
| **El adolescente** (modo niño, en cualquier dispositivo) | Hacer el diagnóstico y las sesiones; oír el modelo y su propia grabación justo después de decirla («Escúchate»). | Ver marcas, GOP, procesos, informes ni ajustes; borrar o subir grabaciones. |
| **El adulto** (su dispositivo) | Todo: ajustes del curso, descargar o borrar el modelo, marcar, elegir plantillas, objetivos a mano, informes, subir y respaldar grabaciones hechas en **su** dispositivo, ver los resultados (números y marcas) que llegan de los demás. | Oír grabaciones hechas en otro celular si nadie las subió (nunca viajan solas). |
| **La familia** (menú reducido en el celular del alumno) | Descargar el modelo en ese celular, marcar y oír las grabaciones de ese celular, subirlas o respaldarlas en `alumnos/<correo>/habla/`, ver Progreso y «Qué le cuesta» de habla. | Cambiar ajustes del curso (sensibilidad, habilitar, objetivos a mano, bloqueados). |
| **La ficha de prueba** (`prueba:<perfilId>`, modo administrador) | Igual que la Escritura: guarda todo aparte y se borra con «Borrar los datos de prueba». | Contar para el perfil real, la calibración real ni el aula. |

### El diagnóstico inicial (actividad `H0`)
- **Batería** `data/habla/diagnostico.json` en **dos partes** (respuesta 7), con palabras concretas e ilustrables y de su edad (emoji + búsqueda ARASAAC, como el banco de escritura). Juntas cubren **cada fonema del español chileno al inicio, entre vocales y al final de sílaba**, los **grupos** `pl bl kl gl fl pr br tr dr kr gr fr`, **diptongos** y palabras de **1 a 5 sílabas**. La cobertura se revisa contra los procesos del TEPROSIF-R (estructura de la sílaba, sustitución y asimilación), **sin copiar sus ítems ni láminas**.
  - **A. «Palabras de todos los días»** (24): las que más usa y que más le sirve que se entiendan. Miden la **inteligibilidad funcional**: hola, gracias, sí, agua, casa, mamá, papá, comer, baño, colegio, amigo, celular, fútbol, música, perro, auto, leche, pan, café, bueno, quiero, tengo, dos, tres.
  - **B. «Sonidos que cuestan»** (40): los que más fallan en el SD y en el español (róticas, grupos, /s/, diptongos, palabras largas), cada uno en varias posiciones:
    - /r/ fuerte: ratón, rojo, radio (inicio); carro, tierra, guitarra (entre vocales); sonrisa (tras n).
    - /ɾ/ suave: pera, loro, naranja (entre vocales); puerta, verde, árbol, mar (final de sílaba).
    - Grupos con r: tren, brazo, fresa, grande, crema, dragón, profesor, primo.
    - Grupos con l: plato, blanco, clase, globo, flor.
    - /s/, /l/, /ʝ/: sol, mesa, semana, luna, llave, pollo.
    - Diptongos: nieve, peine, huevo, ciudad.
    - Palabras largas: bicicleta, mariposa, computador, helicóptero, refrigerador.
  - **Del perfil primero (§2.3):** si una palabra de su vocabulario cubre el mismo sonido en la misma posición, **reemplaza** a la del banco (su nombre, el de su colegio, su equipo de fútbol).
  - **Orden:** cada tramo mezcla ~2/3 de la parte A y ~1/3 de la B (empieza y termina con una fácil), para que no sienta que todo le cuesta.
- **Cómo se pide cada palabra:** primero **nombrar la imagen** (sin modelo); si no dice nada en 5 s o dice otra cosa, la app **dice la palabra y la persona repite**. Se registra cuál fue (`elicitacion: 'nombrar' | 'repetir'`), porque cambia el perfil (Vergara Ponce).
- **En tramos cortos:** 5 sesiones de ~13 palabras (fatiga, §2.4). Se puede pausar y seguir otro día.
- **Resultado (pantalla del adulto «Diagnóstico inicial»):**
  1. **Inventario de sonidos:** cuáles produce bien, cuáles a veces, cuáles nunca (por posición).
  2. **Procesos de simplificación** encontrados con su frecuencia: reducción de grupo consonántico («plato» → «pato»), omisión de consonante final, omisión de sílaba átona («pelota» → «tota»), sustitución de vibrantes (/ɾ/ y /r/ → /l/, /d/), frontalización y posteriorización (/k/ ↔ /t/), asimilación, sonorización o ensordecimiento, simplificación de diptongos.
  3. **Inteligibilidad estimada** (porcentaje de palabras en que todos los fonemas pasaron el umbral) y **estimulabilidad** (cuánto mejora cuando repite tras el modelo).
  4. **Sonidos sugeridos para practicar** (máximo 2 a la vez, más «Habla clara» siempre), con el porqué. Prioridad (respuesta 1, de mayor a menor peso):
     1. **Cuánto afecta lo que se le entiende**: lo frecuente que es el sonido en la parte A y en su vocabulario × cuánto falla.
     2. **Estimulabilidad**: si mejora al repetir tras el modelo, se logra antes (primero un éxito).
     3. **La base primero**: según el orden aproximado de adquisición del español (vocales y /p b m n t k/ → /l f s x tʃ ʝ g d ɲ/ → /ɾ/ y grupos con l → /r/ y grupos con r). Un sonido temprano que falla va antes que uno tardío.
     4. **Los visibles primero** a igual peso (/p b m f/ y la lengua entre los dientes se ven en el espejo: aprovecha su fortaleza visual).
     El orden vive en `core/habla/fonemas.js` con su fuente y el adulto puede fijar o bloquear objetivos a mano.
  5. Botón **«Informe para la fonoaudióloga»** (página imprimible / PDF con tablas y ejemplos de audio solo si el adulto los adjunta).

### La práctica guiada (actividades `H1`–`H7`)
Sigue la jerarquía clásica de la terapia de articulación: **oír → sonido → sílaba → palabra → frase**, con pares mínimos y siempre apoyo visual (§2.7).

| Código | Actividad | Qué hace la persona | ¿Usa micrófono? |
|---|---|---|---|
| `H1` | Escucha y elige | Oye «rata» o «lata» y toca la imagen (pares mínimos del sonido objetivo). Discriminar antes de producir. | No (toques, como L1) |
| `H2` | Mi boca hace… | Ve cómo se pone la boca (ilustración SVG simple y, si quiere, **espejo** con la cámara frontal, sin grabar) y repite el sonido solo o alargado («sssss», «rrrr»). | Sí |
| `H3` | Sílabas | Repite sílabas con el sonido («ra re ri ro ru», «pla ple…»). | Sí |
| `H4` | Repite la palabra | Imagen + modelo hablado → repite. Posición del sonido: inicial → entre vocales → final. | Sí |
| `H5` | Nombra la imagen | Imagen sin modelo → la nombra (si no puede, pasa a `H4` con modelo, sin «error»). | Sí |
| `H6` | Di la frase | Frases cortas del perfil (F1–F3) que contienen el sonido. | Sí |
| `H7` | Habla clara | Frases de la parte A dichas **fuerte y despacio**, sílaba por sílaba con un golpe visual por sílaba («co-le-gio»). Mide volumen (RMS) y sílabas por segundo; se elogia hablar fuerte y a buen ritmo. Recorrido aparte que siempre está (Darling-White y McHugh 2025). | Sí |

**Técnicas por sonido** (las que usa la terapia de articulación; van en `data/habla/tecnicas.json` con su texto para el adulto y su ilustración):
- **/r/ fuerte:** casi siempre es lo último. Se llega por pasos: /ɾ/ suave entre vocales («pera») → /ɾ/ tras /t/ o /d/ («tres», «dragón», donde el golpe de lengua sale solo) → «d-d-d» rápido con la lengua arriba hasta que suena «rrr» → sílabas «rra rre rri» → palabras. Se acepta la /r/ asibilada chilena. Si en 8 semanas no avanza, la app lo dice al adulto y sugiere seguir con otros sonidos (no insistir hasta frustrar).
- **/ɾ/ suave:** desde la /d/ rápida entre vocales («eda» rápido → «era»).
- **Grupos (pl, tr…):** primero separados con una vocal corta («pe-lato» → «plato»), luego juntos cada vez más rápido.
- **/s/:** sonido largo «sssss» con los dientes juntos y sonrisa (se ve en el espejo); en Chile se acepta la /s/ final aspirada.
- **/l/:** la punta de la lengua toca detrás de los dientes de arriba, visible con la boca abierta.
- **Diptongos:** se dicen las dos vocales separadas y se van juntando («pu-er-ta» → «puer-ta»).
- **Palabras largas:** aplaudir o tocar una vez por sílaba (como `H7`), luego sin apoyo.

- **Mientras habla:** una onda tranquila que se mueve con su voz (le muestra que lo están escuchando y anima a hablar fuerte, sin colores de acierto o error).
- **Avance:** cada sonido objetivo tiene su nivel en la jerarquía; los pares (sonido, actividad) usan el motor del §4 (Leitner, avance rápido, «aprendida»), **reutilizando** `core/progreso.js` y `crearSesion` con un parámetro, como hizo la Escritura. Se sube de actividad con ≥ 80 % de intentos que el análisis (o el adulto) da por buenos en las últimas 10; se sugiere bajar con < 50 %, nunca solo.
- **Sesión:** ~8 intentos, ~70 % con sonidos que ya dice bien o palabras fáciles, ~30 % el objetivo; el mismo premio que la lectura (lámina, álbum, monedas por álbumes).

### Cómo mejora el análisis con el uso
1. **Calibración por persona:** cada marca del adulto («Bien» / «No») es un ejemplo con su GOP. Por cada (persona, fonema) se ajusta en línea una **regresión logística** pequeña (GOP → probabilidad de que el adulto diga «Bien»), con un **prior** común mientras haya pocos ejemplos (< 10). Así el umbral se acomoda a su voz y a su forma de hablar. Puro, en `core/habla/calibracion.js`.
2. **Plantillas de su propia voz:** las grabaciones marcadas «Bien» de un sonido se guardan como plantilla; los intentos nuevos también se comparan con ellas (**DTW sobre posteriorgramas** del modelo, técnica clásica para habla atípica). Si se parece a «su /r/ bien dicha», cuenta a favor aunque el modelo general dude.
3. **Matriz de confusiones personal:** qué pone en lugar de qué (/r/ → /l/ 70 %). Ayuda a decodificar mejor (se le da al decodificador libre un sesgo hacia sus confusiones conocidas) y a elegir los pares mínimos de `H1`.
4. **Estimación por sonido con incertidumbre:** para cada (fonema, posición) una Beta(aciertos, errores) con olvido suave (las últimas semanas pesan más). Un sonido pasa a «a practicar» si la probabilidad de producirlo bien es < 0,6 **con al menos 6 observaciones**, y a «logrado» con > 0,85 en 10 seguidas y en **palabras no practicadas**.
5. **Sondas de generalización:** cada 2 semanas, 6 palabras nunca practicadas con los sonidos trabajados (como `primeraVez` en la Escritura). Es la medida de avance real.
6. **Re-diagnóstico** cada 3 meses (o cuando el adulto quiera), comparado con el anterior en el mismo informe.
7. **Exportación para IA** (`construirExportacion`, sección `habla`): GOP por fonema, marcas del adulto, confusiones, procesos, historial; sin audio.

### Datos
```js
perfil.ajustes.habla = {
  habilitada: false, sensibilidad: 'alta' | 'media' | 'baja', aspiracionAceptada: true,
  conAdulto: true,               // diagnóstico con el adulto al lado
  objetivosManuales: [],          // fonemas fijados por el adulto (manda sobre lo automático)
  bloqueados: [],                 // sonidos que no se trabajan (p. ej. por indicación de la fono)
  intentosPorSesion: 8, espejo: false,
}
perfil.ajustes.automaticos += { objetivosHabla: true, nivelHabla: true }
// almacenes nuevos (subir la versión de IndexedDB):
grabacion { id, perfilId, respuestaId, blob (solo local), ms, plantilla: false, fonema?, caduca?,
            driveFileId?, subidaEn? }   // solo con «Subir a Drive» o «Respaldo completo en Drive»
fonetica  { id: `${perfilId}:${fonema}:${posicion}`, perfilId, fonema, posicion, a, b,   // Beta
            calibracion: { w0, w1, n }, confusiones: { [fonema]: n }, estado: 'sin-datos'|'a-practicar'|'en-practica'|'logrado' }
diagnostico { id, perfilId, fecha, items: [...], resumen: { inventario, procesos, inteligibilidad, estimulabilidad, sugeridos } }
respuesta  { ...fase 12, modo: 'habla', actividad: 'H0'..'H7', objetivo: 'perro', esperado: ['p','e','r','o'],
             elicitacion: 'nombrar'|'repetir', decodificado: ['p','e','l','o'],
             fonemas: [{ esperado, gop, alineado: [ini, fin], probable, plantilla? }],
             procesos: ['sustitucion-vibrante'], posibleError, marcaAdulto?: 'bien'|'casi'|'no', dijoEnVez?: {...},
             grabacionId?, msVoz, volumen }
```
**Separar lectura, escritura y habla (obligatorio, con pruebas):** `esDeHabla(registro)` (`actividad` `H`+número o `modo: 'habla'`) en `core/habla/comun.js`; todo lo que hoy ignora la escritura con `esDeEscritura` debe ignorar también el habla (conviene una sola `esDeOtroModo` para no olvidar ninguno). Actualizar `CAMPOS_DEL_*` / `AJUSTES_DEL_*` y `ALMACENES_DE_FICHA` de `core/curso.js`.

### Fase 33 — Prueba técnica del modelo (antes de escribir la app)
Se divide en **33a** (la hace Sonnet en el PC) y **33b** (la hace el usuario con celulares). La fase 34 puede empezar con 33a cerrada; la 35 espera a 33b.

**33a — En el PC**
- **Motor:** copiar a `vendor/onnxruntime/` la última versión estable de `onnxruntime-web` (el `.mjs` del paquete y sus `.wasm`; anotar la versión exacta y su licencia MIT). Sin npm en la app: solo archivos copiados.
- **Modelo:** usar el `model.int8.onnx` **oficial** de `anyspeech/zipa-small-crctc-300k` (no exportar nada). Fijar la URL a un **commit** del repositorio (`https://huggingface.co/anyspeech/zipa-small-crctc-300k/resolve/<commit>/model.int8.onnx`) y anotar su SHA-256 y tamaño en `js/config.js` (`MODELO_HABLA`). Copiar `tokens.txt` a `data/habla/tokens-zipa.txt` (pequeño, va al repositorio y a `PRECACHE`). No subir el `.onnx` al repositorio: para probar se descarga a una carpeta ignorada por git (`.modelos/`, agregar a `.gitignore`).
- **Fbank en JavaScript:** `js/core/habla/fbank.js`, puro y con pruebas: Kaldi fbank de 80 bandas, 16 kHz, dither 0, `snip_edges` falso y el resto de parámetros por defecto de lhotse (ventana Povey, preénfasis 0,97, quitar DC, FFT 512, piso del logaritmo). `herramientas/habla/fbank-referencia.py` (se corre una vez con `pip install lhotse soundfile`) genera `tests/datos/fbank-referencia.json` con 3 audios cortos (silencio, tono, voz sintética) y la prueba compara: **error absoluto medio < 0,01** por banda. Si falta algún parámetro, se lee en el código de lhotse y se anota aquí.
- **Grafo:** con un script en Python (`onnx`) o Netron, anotar nombres de entradas y salidas, forma de la salida y **factor de submuestreo** (cuántos ms dura un cuadro de salida).
- **Símbolos:** `data/habla/simbolos.json`: cada uno de los 127 tokens de ZIPA → fonema del inventario chileno o «otro» (unir alófonos: `β`→b, `ð`→d, `ɣ`→g, `ʃ`→tʃ en la variante chilena, `h` en coda → s aspirada, `ɹ̝`/`ʐ` → r asibilada; `θ` → «otro» porque en Chile no se usa). Prueba: todo fonema del inventario tiene al menos un token.
- **Banco de pruebas:** `tests/navegador/habla-banco.html`: carga el modelo (desde `.modelos/` o la URL), elige WASM o WebGPU, mide tiempo de carga, tiempo por segundo de audio (RTF) y memoria, graba con el micrófono o abre un `.wav`/`.webm`, y muestra los fonemas decodificados (CTC voraz) ya traducidos con `simbolos.json`. Correrlo en el PC con 5 palabras de voz sintética es-CL y anotar los resultados.
- **Acepta 33a si:** `npm test` en verde (fbank igual a lhotse), el banco de pruebas decodifica en el PC algo reconocible para «perro», «plato» y «casa», y las medidas del PC están anotadas en «Decisiones de implementación».

**33b — Con celulares (la hace el usuario; Sonnet deja las instrucciones en `docs/habla-prueba-celular.md`)**
- Abrir el banco de pruebas en **2 celulares Android reales** (uno de gama media) y anotar carga, RTF con WASM y WebGPU, y memoria.
- Grabar un set de prueba con el mismo banco (se guarda en el celular y se exporta como archivo): ~20 palabras de la batería dichas bien por un adulto, las mismas dichas «con errores» a propósito («pato» por «plato», «pelo» por «perro», «tes» por «tres»), y, si se puede, ~20 dichas por el adolescente.
- **Acepta 33b si:** RTF < 0,5 en el de gama media, < 3 s por palabra desde que termina de hablar, y la decodificación encuentra al menos 8 de cada 10 errores provocados. Si no, se prueba fp16 / WebGPU y, si tampoco, el **plan B** (CommonPhone, que sí hay que exportar). La decisión final (peso, velocidad, precisión, licencia) queda en «Decisiones de implementación».

#### Decisiones de implementación (fase 33a) — hecha el 2026-11-25
**Qué quedó en el repositorio**
- `vendor/onnxruntime/`: `onnxruntime-web` **1.31.1** (MIT; el paquete no trae LICENSE, va `LICENSE-ONNXRUNTIME.txt`), nueve archivos copiados tal cual: `ort.wasm.min.mjs` (+ `ort-wasm-simd-threaded.{mjs,wasm}`, 14,8 MB), `ort.webgpu.min.mjs` (+ `…asyncify.{mjs,wasm}`, 28,7 MB) y `ort.jspi.min.mjs` (+ `…jspi.{mjs,wasm}`, 17,9 MB). El paquete 1.31 **ya no usa los `jsep`**: cada bundle pide su propio `.wasm`. Ver `vendor/onnxruntime/LEEME.md`.
- `js/config.js` → `MODELO_HABLA = { commit, url, sha256, bytes }`: `model.int8.onnx` del commit `2f458a4dd4102d49d2c7e54d9ccf69c660866256` de `anyspeech/zipa-small-crctc-300k`, **70 677 672 bytes**, SHA-256 `8f0505173e4606b4afe041f19477b38d6a72a98a19863562749066dc496e86ae` (comprobado al descargar con `Invoke-WebRequest` y también dentro del navegador con `crypto.subtle`). La descarga desde Hugging Face funciona con CORS y con `Range` (probado con un `fetch` desde `localhost`). Licencia del modelo: CC BY 4.0 (la API de HF la declara así). El `.onnx` va en `.modelos/` (en `.gitignore`).
- `data/habla/tokens-zipa.txt` (127 líneas, del mismo commit) y `data/habla/simbolos.json` (generado por `herramientas/habla/generar-simbolos.mjs`).
- `js/core/habla/fbank.js` (fbank), `js/core/habla/decodificar.js` (CTC voraz y traducción con `simbolos.json`: `leerTokens`, `decodificarVoraz`, `traducirSegmentos`, `fonemasComoTexto`, `MS_POR_CUADRO`).
- `herramientas/habla/fbank-referencia.py` + `tests/datos/fbank-referencia.json`; pruebas `tests/fbank.test.js` y `tests/habla-simbolos.test.js`.
- `tests/navegador/habla-banco.html` (banco de pruebas, también con el set de grabaciones de la 33b) y `docs/habla-prueba-celular.md`. `tests/servidor.py` acepta `AISLAR=1` (COOP/COEP) para probar hilos de WASM.
- `sw.js`: `PRECACHE` lleva `fbank.js`, `decodificar.js`, `tokens-zipa.txt` y `simbolos.json`; `VERSION` 0.53.27. **El modelo y `vendor/onnxruntime/` no van** (la fase 35 decide qué `.wasm` precachea).

**Lo verificado del grafo (con `onnx` y `onnxruntime` en Python, y con el navegador)**
- **Entradas:** `x` float32 `[N, T, 80]` y `x_lens` int64 `[N]` (N y T dinámicos). **Salidas:** `log_probs` float32 `[N, T', 127]` y `log_probs_len` int64 `[N]`. Es **log-softmax** (la suma de `exp` por cuadro da 1,000). Metadatos: opset 13, `model_type: zipformer2_ctc`, «non-streaming zipformer2 CTC», cuantizado con `onnxruntime.quant`.
- **Submuestreo:** `T' = (T − 7) // 2` (100→46, 200→96, 300→146 cuadros; una palabra de 0,68 s = 68 → 30). Cada cuadro de entrada dura 10 ms, así que **cada cuadro de salida dura 20 ms** (`MS_POR_CUADRO`). Contra lo que decía el plan, la salida no es de 40 ms.
- El texto decodificado empieza casi siempre con el token `▁` (límite de palabra), que se ignora.

**Fbank (lo que faltaba confirmar)** — leído de `lhotse/features/kaldi/layers.py` v1.33: 16 kHz, ventana 400 muestras (25 ms), paso 160, `snip_edges=False` → `cuadros = (n + 80) // 160` con relleno de bordes que **repite** la muestra del borde (`torch.flip` de los primeros/últimos k, no el `reflect` de numpy; k izquierdo = 120), quitar DC por cuadro, **preénfasis 0,97 con el primer valor repetido**, ventana Povey (`hann` no periódica ^ 0,85), FFT 512, espectro de **potencia**, 80 filtros mel «estilo torchaudio» (bajo 20 Hz, alto −400 → 7600 Hz, 256 columnas sin Nyquist, mel = 1127·ln(1 + f/700)), `log(max(x, 1,1920929e-7))`, sin energía y sin dither. El audio entra en **[−1, 1]** (muestra/32768), no en enteros. Medido contra lhotse (3 audios: silencio, tono, voz sintética de formantes): error absoluto medio **2,8e−7 / 1,0e−4 / 3,0e−6** (máximo 1,3e−3), muy por debajo del 0,01 exigido.

**`simbolos.json`** — 127 tokens: 4 especiales, 70 a fonemas, 38 «otro» (se conserva el IPA para ver *qué* dijo en vez de lo esperado) y 15 modificadores (aspirado, largo, nasalizado… se ignoran). **Inventario chileno** (26): `a e i o u`, deslizadas `j w`, oclusivas `p b t d k g`, africada `tʃ`, fricativas `f s h x ʝ`, nasales `m n ɲ`, lateral `l` y vibrantes `ɾ r ř` (`ř` = rótica asibilada; `h` = /s/ aspirada). Uniones: `β ð ɣ ʋ v`→`b d g`; `ʃ`→`tʃ`; `ɹ ɻ ʐ ʂ`→`ř`; `ʎ ɟ ʒ ʑ`→`ʝ` (yeísmo); `ç χ`→`x`; `ɛ ɔ ɪ ʊ ɑ ɐ æ`→`e o i u a`; `θ` → «otro» (seseo). **Cosas que la fase 34 debe saber:** (1) ZIPA no tiene símbolo de africada: «ch» sale como `t` + `ʃ`, y la alineación tiene que juntarlos; (2) `ʂ` está en `ř` porque la «tr» chilena suena `[ʈʂ]`; (3) `j` es a la vez deslizada y «y» suave: el comparador debe tratar `j ≈ ʝ`; (4) las equivalencias `r ≈ ɾ ≈ ř` y `h ≈ s` en coda las decide `core/habla/` (el banco usa una versión simple). Es un primer cuadro: se afina con las pruebas reales (33b) y se anota aquí lo que cambie.

**Medidas en el PC** (AMD Ryzen de 8 núcleos y 16 hilos, 16 GB; el navegador de pruebas es el Chromium 156 de la app de escritorio; palabras de voz sintética es-CL del repositorio, `data/voces/*.mp3`, de 0,7 a 1,1 s)
| | WASM 1 hilo | WASM 4 hilos (con `AISLAR=1`) | WebGPU (Asyncify o JSPI, int8) |
|---|---|---|---|
| Carga de la sesión | 1,8 a 4,0 s (la descarga local de 67 MB tarda ~0,3 s) | 1,8 s | 3,2 a 5,1 s |
| Primera inferencia (1 s de silencio) | 150 a 220 ms | 150 ms | **3,2 s** (compila shaders) |
| **RTF** (mediana de 3 a 5) | **0,085 a 0,12** | **0,050 a 0,061** | **1,05 a 1,6** (más lento que tiempo real) |
| Por palabra (≈ 0,7 s) | ~60 ms de modelo + 1 a 2 ms de fbank | ~37 ms | ~1 s |
- **Memoria:** `WebAssembly.Memory` de **190 MB** tras cargar y correr (no baja) + ~72 MB de heap de JS (los 67 MB del modelo en bytes, que se pueden soltar tras crear la sesión). Orden de magnitud: **250 a 270 MB**. La página no puede leer su memoria total (`measureUserAgentSpecificMemory` no existe en este navegador y en Android tampoco): el banco suma las memorias WASM.
- **WebGPU con el int8 no sirve:** las operaciones cuantizadas (`MatMulInteger`…) no corren en GPU, y el modelo queda más lento que el tiempo real. Si en la 33b hiciera falta WebGPU habría que probar `model.fp16.onnx` (132 MB). Decisión provisional: **WASM, por defecto con 1 hilo** (los hilos exigen aislar la página entre orígenes con COOP/COEP, que rompe Google Identity y ARASAAC; la fase 35 solo los activa si no rompe nada).
- **Micrófono:** el banco graba con `MediaRecorder` (48 kHz) y remuestrea a 16 kHz mono con `OfflineAudioContext`; con un micrófono falso (`getUserMedia` reemplazado por un stream con `plato.mp3`) dio `p l a t o`. En el celular de verdad lo prueba la 33b.

**Lo decodificado (CTC voraz, ya traducido; esperado entre paréntesis)**
`perro` → `p e r o` ✓ · `plato` → `p l a t o` ✓ · **`casa` → `g a s a`** (esperado `k a s a`: la voz sintética pronuncia la «c» muy sonora, el modelo la oye `g`; ojo, una oclusiva sorda/sonora dudosa va a dar «posibles errores» falsos de sonoridad: lo debe absorber la calibración de la fase 38) · `tres` → `t ɾ ɛ s` → `t ɾ e s` ✓ (una «r» de grupo sale vibrante simple, normal) · `pelo`, `pato`, `sol`, `luna`, `flor`, `brazo`, `agua` (`a g w a`) ✓ · `bicicleta` → `b i s i k l e t a` y `mariposa` → `m a ɾ i p o s a` (sin «esperado» cargado, a ojo bien) · `nieve` → `n j e w e` (la «v» entre vocales se oye `w`, que debe unirse con `b`; la fase 34 lo trata como alófono). **De 14 palabras probadas, todas reconocibles; de las 12 con «esperado» escrito, 10 coinciden y las 2 que difieren son matices de sonoridad o de aproximante (`casa`, `nieve`), no sonidos perdidos.** («colegio» y «ciudad» no existen en `data/voces/`.)

**Lo que debe saber quien haga la fase 35 y la 33b**
- El **fbank toma ~1 ms por palabra**: no necesita Worker propio, pero la inferencia (60 ms en PC, quizá 0,5 s en un celular modesto) sí debe ir en un Worker.
- `pages.yml` solo copia `index.html`, `manifest.webmanifest`, `sw.js`, `css`, `data`, `fonts`, `icons` y `js`: **hay que agregar `vendor/`** (y revisar `privacidad.html`) para que la app publicada cargue `onnxruntime`. El banco de pruebas no se publica (`tests/`): en el celular se abre desde el servidor del PC (ver `docs/habla-prueba-celular.md`, con `adb reverse` o la bandera `unsafely-treat-insecure-origin-as-secure`, porque el micrófono pide una página segura).
- La 33b (con celulares) la hace el usuario: **está pendiente**. La 34 puede empezar.

### Fase 34 — Núcleo puro de fonética (sin DOM)
- `js/core/habla/`: `fonemas.js` (inventario es-CL con rasgos: punto, modo, sonoridad; orden aproximado de adquisición), `g2p.js` (texto → fonemas con sílabas y acento, reutiliza `core/silabas.js`; alófonos aceptables por dialecto), `alineacion.js` (Viterbi CTC forzado y alineación por edición entre esperado y decodificado), `gop.js`, `procesos.js` (de la alineación a los procesos de simplificación), `comun.js` (`esDeHabla`).
- **Acepta si:** G2P con ≥ 80 palabras (incluidas las de §7 y casos chilenos), alineación y GOP con posteriores sintéticos conocidos, cada proceso detectado con ≥ 3 ejemplos, y las variantes dialectales no cuentan como error. `npm test` en verde.

### Fase 35 — Captura y motor en el navegador
- `js/habla/captura.js` (micrófono, `AudioWorklet`, 16 kHz, VAD), `js/habla/trabajador.js` (Worker con `onnxruntime-web`), `js/habla/modelo.js` (descarga, SHA-256, caché, borrar), `js/habla/analizar.js` → `analizar(audio, palabra)` = fonemas + GOP + procesos.
- `sw.js`: el código y `vendor/onnxruntime/` en `PRECACHE` (sube `VERSION`); el modelo **no** (va a su caché propia, como las sílabas del diccionario).
- **Acepta si:** funciona sin red tras la descarga (modo avión), la pantalla no se congela durante el análisis, el micrófono falso de §10 da un resultado, y `privacidad.html` sigue siendo cierta (ningún audio sale del dispositivo).

### Fase 36 — Diagnóstico inicial
- `data/habla/diagnostico.json`, `js/core/habla/diagnostico.js` (elegir ítems con el vocabulario del perfil primero, cobertura, resumen), pantalla `H0` del niño (`js/nino/hablar.js`), pantalla adulta **«Escuchar y marcar»** y **«Diagnóstico inicial»** (`js/adulto/habla-diagnostico.js`) con el informe imprimible.
- Grabaciones a Drive (respuesta 3): `js/habla/grabaciones-drive.js` con «Subir a Drive» por grabación, «Respaldo completo en Drive» y «Restaurar», en las carpetas visibles de la respuesta 3, reutilizando `js/drive.js` y los permisos de la Ampliación 4 (sin nuevos alcances de OAuth si se puede; si hace falta uno, anotarlo en `docs/google-cloud.md`). Se prueba con la nube simulada (`crearNubeFalsa`).
- **Acepta si:** la batería cubre todos los fonemas y grupos en sus posiciones (prueba), las palabras son de su edad, el resumen sale bien con respuestas simuladas, se puede hacer en 5 tramos, y subir, respaldar y restaurar grabaciones funciona en la nube simulada sin que nada suba solo.

### Fase 37 — Práctica guiada
- `H1`–`H7` en `js/actividades/`, `data/habla/tecnicas.json`, selección de objetivos (`core/habla/objetivos.js`, con la prioridad del diagnóstico), sesión y controlador reutilizando los del §4 con un parámetro (sin duplicar), ilustraciones de la boca (SVG simples, sin rojo), espejo opcional, elogio por intentar, premio de siempre.
- **Acepta si:** nunca aparece un mensaje, color o sonido de error para la persona (prueba con el análisis forzado a «posible error»), la fatiga funciona y las sesiones de habla no cambian nada de la lectura ni la escritura.

### Fase 38 — Aprendizaje continuo y «Qué le cuesta al hablar»
- `core/habla/calibracion.js`, `plantillas.js` (DTW), `perfil-fonetico.js` (Beta con olvido, estados), sondas, re-diagnóstico, autoajuste una vez al día con «Deshacer» (fase 14), sección «Hablar» en `#/adulto/analisis` y en la exportación.
- `tests/simulador.js`: persona simulada con errores conocidos (/r/ → /l/ 80 %, reducción de grupos 60 %) y un «adulto» que marca bien el 95 %: medir en cuántas sesiones la calibración encuentra los dos objetivos y deja de marcar lo que ya dice bien.

### Fase 39 — Privacidad, ayuda y prueba real
- Ayuda del adulto, «Acerca de» (licencias: modelo ZIPA **CC BY 4.0, con atribución obligatoria** a sus autores, onnxruntime MIT, fuentes en `docs/habla-fuentes.md`), `privacidad.html` (micrófono, qué se guarda, que no es diagnóstico clínico), README.
- **Lo hace el usuario:** probar con él durante 2 a 4 semanas y, si se puede, mostrar el informe a una fonoaudióloga.

### Preguntas abiertas
Contestadas: ver «Lo que respondió el usuario al aprobar».

### Dónde va cada respuesta del usuario (para no olvidarla en su fase)
- Fase 33: el modelo se descarga desde Hugging Face (4): el int8 oficial de ZIPA con la URL fijada a un commit; solo si se cae al plan B (exportado por nosotros) el usuario lo sube a su propia cuenta de Hugging Face y la URL va en `js/config.js`.
- Fase 34: /r/ asibilada y demás variantes chilenas aceptadas; orden de adquisición con su fuente (1, 5).
- Fase 35: descarga desde la app con SHA-256 (4).
- Fase 36: batería en dos partes, de su edad (1, 7); subir y respaldar grabaciones (3); aviso «no es diagnóstico clínico» (5).
- Fase 37: tono juvenil de elogios y consignas, `H7` «Habla clara» y técnicas por sonido (1, 5).
- Fase 38: prioridad de objetivos para 14 años (1).
- Fase 39: fuentes de [docs/habla-fuentes.md](docs/habla-fuentes.md) en «Acerca de» y la ayuda (6); `privacidad.html` con las subidas a Drive (3).

### Fuera de alcance (preguntar antes)
- Re-entrenar la red neuronal con la voz de la persona (se calibra, no se re-entrena).
- Conversación libre o reconocimiento de frases largas espontáneas.
- Voz, tono, fluidez (tartamudeo) y deglución: solo articulación.
- Enviar audio a cualquier servidor.

---

## 10. Notas para el desarrollo

- **Git:** commit al cerrar cada fase con un mensaje claro. **No hacer `git push`** (no puede autenticarse desde este equipo): el usuario sube los cambios.
- **Pruebas locales:** servir la carpeta en `http://localhost:<puerto>` (por ejemplo `npx serve .` o `python -m http.server 8080`); ese origen debe estar autorizado en el cliente OAuth «MindSpark» para la fase 7.
- **`CLIENT_ID`:** tomarlo del código de ZenBan o ApiTrack, o pedírselo al usuario. Recordarle agregar `https://mindsparkapps.github.io` y el `localhost` usado como orígenes autorizados.
- Sin frameworks ni librerías externas salvo que una fase lo justifique y el usuario lo apruebe.
- Todo el texto de la interfaz, el código (nombres de funciones y variables) y los comentarios en español.
- Probar en Chrome de Android y en Safari de iPhone/iPad: son los que más fallan con audio, `MediaRecorder` y almacenamiento.
