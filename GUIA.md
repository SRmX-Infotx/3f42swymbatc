# Guía del código: Taller de melamina

La app es HTML, CSS y JavaScript sin librerías ni pasos de compilación. Se edita el archivo y se sube.

## Qué hay en cada archivo

| Archivo | Para qué |
|---|---|
| `index.html` | Estructura de la pantalla, estilos (CSS) y lista de archivos que se cargan |
| `version.js`, `versiones.json`, `sw.js` | Número de versión, historial de cambios y uso sin internet |
| `modelo.js` | Cálculos: piezas, reglas de armado, cortes, pasos y costos. No toca la pantalla |
| `pdf.js` | Herramientas para escribir un PDF |
| `vista3d.js` | Motor que pinta el 3D |
| `01-datos.js` | Variables principales, límites de medidas, guardar, abrir y deshacer |
| `02-dibujo.js` | Dibujo de frente y lo que se arrastra en él |
| `03-escena-3d.js` | Qué se ve en el 3D, abrir puertas, cámara y gestos |
| `04-diseno.js` | Pestaña Diseño |
| `05-cortes.js` | Pestaña Cortes |
| `06-precio.js` | Pestaña Precio y candado |
| `07-lugar.js` | Paredes, esquinas, ventanas, cubierta y asistente |
| `08-instalacion.js` | Unión de muebles y pasos de instalación |
| `09-armado.js` | Pestaña Armado y vistas Cliente, Diseñador e Instalador |
| `10-taller.js` | Ajustes del taller y función `panel()` |
| `11-documentos.js` | PDF de cortes, armado, montaje y presupuesto |
| `12-manual.js` | Manual de cuidado para el cliente |
| `13-acciones.js` | Lo que hace cada botón |
| `14-buscar.js` | Pestaña Buscar |
| `15-empleados.js` | Empleados y enlaces de trabajo y de avance |
| `16-inicio.js` | Página principal |
| `17-foto.js` | Mueble desde una foto |
| `18-video.js` | Reproducir los pasos en 3D |
| `19-visor-pdf.js` | Visor de PDF |
| `20-eventos.js` | Toques, campos y botones de la barra |
| `app.js` | Arranque y actualizaciones |

Los archivos se cargan en el orden de `index.html`. Todos comparten las mismas variables y funciones, así que **un nombre no se puede repetir** en dos archivos.

## Variables principales

- `J`: el proyecto abierto. `J.items` son sus muebles.
- `S`: el mueble que se está viendo.
- `G`: ajustes del taller (melaminas, herrajes, precios, empleados).
- `R`: resultado de calcular `S` (piezas, avisos y medidas).
- `$('id')`: busca un elemento de la pantalla por su id.

## Cómo fluye un cambio

1. Tocas un botón con `data-a="top" data-v="over"`.
2. `20-eventos.js` busca la función `top` en la lista `A` de `13-acciones.js` y la ejecuta.
3. `act()` recalcula, redibuja y guarda.

En los campos, `data-p="S.W"` indica qué dato cambia: aquí, el ancho del mueble.

## Cambios frecuentes

| Quiero... | Dónde |
|---|---|
| Cambiar un texto de la pantalla | Busca la frase en todos los archivos |
| Cambiar los límites de una medida | `LIM`, en `01-datos.js` |
| Cambiar un mueble de plantilla | `PRESETS`, en `modelo.js` |
| Cambiar melaminas o bisagras de fábrica | `newMats` y `newHinges`, en `modelo.js` |
| Cambiar los colores de la app | `:root`, en `index.html` |
| Cambiar los consejos del manual | `careOf()`, en `12-manual.js` |

### Agregar un botón

1. Escríbelo en el panel que corresponda: `btn('miBoton', 'Texto del botón', 'valor')`.
2. En `13-acciones.js`, agrega su función:
   - En `A` si cambia el mueble: `miBoton(c, q, v) { S.W = 900; }`. Aquí `c` es la columna y `q` el espacio elegido. Se puede deshacer.
   - En `B` si no cambia el mueble: `miBoton(v) { ... }`.

### Agregar un dato nuevo al mueble

1. Ponle un valor inicial en `BASE`, en `modelo.js`.
2. Léelo en `cleanS`, en `01-datos.js`. Si no lo haces, se pierde al volver a abrir la app.
3. Úsalo en `calc`, en `modelo.js`, si cambia las piezas.

## Sacar una versión nueva

Hazlo siempre que cambies algo. Si no, los dispositivos que ya tienen la app no reciben el cambio.

1. `version.js`: cambia `VERSION` (fecha y hora) y `APP` (número).
2. `sw.js`: en `V`, pon **la misma fecha y hora** después de `taller-melamina-`.
3. `versiones.json`: agrega arriba el número, la fecha y los cambios.
4. Sube a GitHub estos tres archivos junto con los que cambiaste.
5. En la app, pulsa **Actualizar**.

Si agregas un archivo nuevo, ponlo también en `index.html` y en la lista `F` de `sw.js`. Si uno de esa lista falta en GitHub, la actualización no se instala.

## Antes de subir

- Guarda una copia de los archivos que funcionan.
- Descarga una copia de tus datos: **Inicio > Ajustes del taller > Copia de seguridad**.
- Prueba en una computadora: abre `index.html` con doble clic. Ahí la app empieza vacía y no toca tus proyectos.
- Si la pantalla sale en blanco, abre la consola del navegador (F12). Dice el archivo y la línea del error.
