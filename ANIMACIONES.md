# Animaciones de Hamster Run 2

## Revisar el arte

Abre [la galería local](previews/index.html) en un navegador. Cada título enlaza al PNG y cada secuencia tiene un GIF en previews/nombre/estado.gif. Los GIF se repiten para revisarlos. PixiJS aplica el indicador loop del catálogo. La transparencia del GIF es binaria y la del PNG conserva los bordes suavizados. Solo los PNG y el catálogo forman parte del juego.

Los originales public/frames.webp y public/atlas.webp se conservan para el escenario y como respaldo. El manifiesto src/animation/available.json enumera las hojas listas. La carga de un nivel usa la ruta base de Vite y solicita las hojas correspondientes a sus actores. En los modos procedurales también se preparan los enemigos que pueden aparecer en los siguientes sectores. El service worker almacena una copia para jugar sin red.

## Convenciones

Usa identificadores en minúsculas sin tildes y con guiones. Los archivos public/animations/nombre.png tienen celdas cuadradas, fondo transparente real, sin líneas divisorias ni sombra de suelo. Se numeran desde 0 de izquierda a derecha y luego hacia abajo. En el anclaje por defecto, el centro horizontal es 0,5 y la base de apoyo está al 93,75 % de la altura. Reserva margen transparente en todos los lados. Los protagonistas miran a la derecha y los contrincantes a la izquierda.

| Tipo | Columnas × filas | Celda | PNG |
| --- | --- | --- | --- |
| Protagonista | 8 × 8 | 112 | 896 × 896 |
| Enemigo | 4 × 5 | 96 | 384 × 480 |
| Jefe | 4 × 7 | 144 | 576 × 1008 |

La distribución base del héroe es carrera, reposo, salto y caída, aterrizaje y daño, derrota, celebración, deslizamiento y salto doble, planeo e impulso. Cada pareja ocupa media fila. Los contrincantes usan una fila por estado en orden idle, move, attack, hurt, defeat. Los jefes añaden anticipate y recover. Comprueba los índices efectivos en src/animation/catalog.ts antes de sustituir un dibujo. Es posible omitir celdas o reordenarlas en un clip.

## Añadir actores

1. Registra el personaje, enemigo o jefe en src/content siguiendo CONTENT.md. Conserva los índices existentes. En src/animation/catalog.ts añade el nombre al final de heroNames o bossNames, o asigna su ID a rivalNames. Los nombres de los enemigos son independientes de las fases de jefe.
2. Usa la plantilla de su tipo. Para cambiar el ritmo u orden sobrescribe solo el clip de ese actor después de crear su registro. El siguiente ejemplo usa una variante del enemigo 14 con ID 25 y una secuencia de marcha de seis pasos.
3. Genera los PNG y las vistas previas, examina el resultado y ejecuta las pruebas. Comprueba los cambios de dirección y evita dilatar la silueta para simular una acción.

```ts
// En src/content/enemies/index.ts
enemies[25] = { motion: "h", armor: false, rate: 1.1 };

// En src/animation/catalog.ts, después de la función rival y del mapa rivals
rivals[25] = rival("hormiga-azul", false);
rivals[25].clips.move = {
  frames: [4, 5, 6, 7, 6, 5],
  fps: 14,
  loop: true,
};
rivals[25].anchor = [0.5, 0.9375];
```

Para otro héroe con el mismo conjunto de acciones añade el nombre al final de heroNames. Para un jefe añade su nombre a bossNames en el mismo índice que su mundo y crea las siete filas. El renderizador identifica las entidades por objeto y conserva su fase aunque el sprite reutilizado cambie de índice. Los fotogramas se crean al cargar la textura. El tamaño visual size y el anclaje no cambian la posición ni las colisiones.

## Estados y tiempo

El reproductor de src/animation/player.ts avanza con segundos simulados. Al cambiar de estado empieza por la primera celda. Un clip sin bucle conserva la última pose. La pausa congela la fase, el reinicio crea reproductores nuevos y la pantalla final dispone de un breve intervalo visual con la física detenida. El control de velocidad de carrera toma el desplazamiento físico. El planeo requiere descenso limitado y botón pulsado. Las señales de encuentro responden a la distancia real al jugador. El impacto sigue perteneciendo a sim.ts. onDefeat guarda una posición solo visual para el daño y la derrota tras retirar la colisión.

Una secuencia puede sustituirse editando frames, fps y loop. Para una acción que no existe en la simulación hace falta una señal física y una regla de selección. No añadas efectos de daño a la reproducción de un fotograma.

## Comprobar

Con Node 24 ejecuta npm ci, npm run lint, npm test y npm run build. Para verificar las capturas ejecuta npm run dev y, en otra terminal, URL=http://127.0.0.1:5173/ node tools/check-animation.mjs adaptando la dirección al puerto de Vite. Con la compilación servida en el puerto 4917 ejecuta node tools/restart.mjs. Se necesitan Chromium y WebKit de Playwright. Las pruebas por tamaño de pantalla no miden el rendimiento de teléfonos físicos.

## Empaquetar y exportar

Guarda el original de trabajo fuera de public. El argumento del empaquetador es el nombre de archivo sin extensión. Acepta una cuadrícula con separación transparente y calcula los cortes dentro de una banda alrededor de cada división. Alinea por la base, salvo los voladores con anclaje central. Usa escala común y limita las poses más grandes para conservar margen. Comprueba el PNG con fondo claro y oscuro después del recorte. Para reexportar una hoja ya normalizada conserva su escala con la opción de hoja preparada, por ejemplo `node tools/pack.mjs rojo --ready`.

```sh
node tools/pack.mjs hormiga-azul /ruta/hormiga-azul.png
node tools/inspect-atlases.mjs --all
```

Para los seis héroes originales se puede pasar un segundo PNG de poses de habilidad con seis filas de cuatro dibujos ordenadas como heroNames. El empaquetador coloca esas poses en los huecos 14, 15, 32 y 33. Se utilizan para double de Rojo, jump de Azul, fast de Turbo, glide de Ardilla, roll de Erizo y find de Chispa. Esta última señal se dispara al atraer un premio a más de 38 unidades. Si la hoja de entrada ya incluye esas poses no hace falta el segundo PNG. ALPHA_MIN controla el umbral de limpieza de la imagen de origen. El valor normal es 65. Para la fuente de Chispa con velo translúcido se usó 225.

```sh
node tools/pack.mjs rojo /ruta/rojo.png /ruta/habilidades.png
ALPHA_MIN=225 node tools/pack.mjs chispa /ruta/chispa.png /ruta/habilidades.png
node tools/inspect-atlases.mjs --all
```

El empaquetador actualiza available.json y exporta un GIF por clip. El inspector regenera previews/index.html y comprueba dimensiones, transparencia del contorno, índices y número de imágenes por GIF. Las fuentes de generación no se distribuyen en la PWA. Los PNG finales son los originales de producción versionables. Evita volver a cuantizarlos para ajustar únicamente el ritmo.

Para la comprobación conjunta ejecuta `URL=http://127.0.0.1:5173/ node tools/cast.mjs` contra Vite. Crea ocho escenas temporales con los catálogos reales y verifica que se solicitan las 30 hojas sin errores ni avisos de respaldo. No guarda cambios en los JSON. Las capturas de prueba quedan en /tmp/hr-anims.
