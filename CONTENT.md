# Contenido

Los módulos citados están en src/content excepto donde se indique. Los registros son acumulativos. Las posiciones de mundos y corredores forman parte de las partidas guardadas. No reordenes filas. Los ejemplos siguientes son adiciones independientes.

## Nivel

En desarrollo abre Ajustes y Editor de niveles. Elige la pieza, toca el plano y desplázate horizontalmente. Toca una pieza para eliminarla. Probar usa el motor normal sin registrar progreso. Exportar JSON descarga el mapa. Cambia nombre e ID antes de guardarlo como nivel nuevo. Para ampliar el castillo a nueve niveles cambia su 8 a 9 en worlds/index.ts y añade levels/61.json. Actualiza el texto de la tarjeta Aventura en App.tsx.

```json
{
 "id":61,"world":7,"name":"La biblioteca","length":3000,"difficulty":3,"time":13,
 "items":[
  {"x":310,"y":30,"k":"nut","w":40,"id":0},
  {"x":500,"y":96,"k":"ledge","w":320,"id":0},
  {"x":595,"y":128,"k":"secret","w":40,"id":0},
  {"x":720,"y":128,"k":"acorn","w":40,"id":0},
  {"x":1100,"y":0,"k":"enemy","w":40,"id":24},
  {"x":1500,"y":0,"k":"check","w":40,"id":0},
  {"x":1750,"y":35,"k":"acorn","w":40,"id":0},
  {"x":2110,"y":0,"k":"gap","w":75,"id":0},
  {"x":2610,"y":35,"k":"acorn","w":40,"id":0}
 ]
}
```

X avanza a la derecha, Y crece hacia arriba y cero es el suelo. Diez unidades equivalen a un metro. length marca la meta y time son segundos. w es el ancho. Las plataformas parten de x y los objetos se centran en x. La ruta principal usa el suelo continuo excepto gap. El camino superior usa ledge, moving, break, vine, wall y spring. under abre el desvío inferior al agacharse. secret concede cinco cacahuetes. Usa tunnel con y 34 y w 130, slide con w 290 y under con w 310. Los tipos ice, belt, flow, tide y magic modifican el suelo. block usa el obstáculo del mundo.

validate en src/engine/levels.ts detecta límites, huecos excesivos, plataformas demasiado altas, interferencias con túneles, controles peligrosos y número de bellotas. Es una heurística. La prueba de carrera en src/game.test.ts simula el trayecto con un controlador automático y comprueba la meta, sin certificar todas las rutas de colección. Deja 400 unidades libres después de un control y 80 antes.

campaign.mjs contiene las secuencias originales de sectores. El comando `node campaign.mjs` escribe propuestas en `campaign/build`. No pases la carpeta de mapas publicados como destino. La campaña actual incorpora ediciones posteriores que no están en las frases originales. No es necesario para construir ni para usar el editor. Para un sector procedural nuevo sigue el patrón de sector en src/engine/levels.ts, añade una clave a recipes y habilítala en codes según el modo. Usa solo la semilla para variar el trazado.

## Atlas y animación

public/atlas.webp tiene ocho columnas de 192 px, filas desde cero. Retratos 0 a 5, enemigos 6 a 19 y 23 a 24, cacahuete 20, bellota 21 y vida 22. public/frames.webp tiene ocho columnas de 160 px y empieza en el índice global 33. Para añadir celdas amplía la altura por filas completas. Centra cada figura con transparencia y dos píxeles libres. Los héroes miran a la derecha y los rivales a la izquierda.

Las primeras 24 celdas de frames son grupos de cuatro por personaje. La carrera usa las cuatro a 12 fps. La segunda se usa para aterrizar y deslizarse, la tercera para subir y la cuarta para caer y recibir daño. Las transformaciones, el giro y las partículas están en src/engine/render.ts. El reposo y la victoria animan el retrato mediante .portrait y .victory en src/index.css. Los obstáculos ocupan 57 a 64 y los jefes 65 a 72.

## Personaje y habilidad

Para un séptimo personaje añade esta fila antes de map en characters/index.ts.

```ts
["Brisa","Planea y atrae tesoros",120,1.04,"breeze"],
```

Añade al objeto skills en src/engine/sim.ts la entrada siguiente.

```ts
breeze: {glide:1.6,range:105,second:0.95},
```

El tercer campo de la fila es la cantidad histórica de cacahuetes y el cuarto multiplica el salto. glide son segundos, range es radio y second multiplica el segundo impulso. slide admite fast y roll. El séptimo corredor usa los fotogramas 73 a 76. Para su retrato añade una fila a atlas.webp y usa su celda 40. Actualiza el tamaño de fondo de i en index.css a 800% 600%, y calcula las posiciones de cada icono como columna × 100/7 y fila × 100/5 en porcentajes. En App y GameView asigna al nuevo retrato la posición 0% 100% para no ocupar la castaña. Comprueba salto, daño y victoria.

## Enemigo

Para una variante que reutilice la imagen de la hormiga añade al final de enemies/index.ts lo siguiente.

```ts
motions.pulse = t => [35*Math.sin(2*t),18*Math.max(0,Math.sin(5*t))]
enemies[25] = {motion:"pulse",rate:1.1,armor:false}
```

Sustituye la celda 25 de atlas.webp por la hormiga de la 14. Las antiguas celdas 25 a 32 están libres porque los jefes usan frames. Añade 25 al listado de enemigos del mundo y al selector de Editor.tsx. Usa en items la pieza siguiente.

```json
{"x":1100,"y":0,"k":"enemy","w":40,"id":25}
```

motion devuelve desplazamientos en unidades sobre el punto de origen. armor impide el pisotón. Prueba las tres velocidades antes de añadir la variante a un sector.

## Mundo y jefe

Para un noveno mundo de un nivel añade esta fila en worlds/index.ts.

```ts
["Observatorio",1,"#86ddff","#453474","stars","7 24"],
```

Añade public/w8.webp panorámico 2:1, con laterales aptos para reflejarse. Añade el nombre Búho astral a bosses/index.ts y el patrón `["f", "j", "c"]` al final de su lista de fases con comillas de TypeScript. Las letras son claves de motions. Si has ampliado frames con una fila libre, asigna los índices 73 y 74 a obstacle y sprite respectivamente en las expresiones de reserva del mundo y del jefe. Si ya los ocupan otros personajes, elige dos celdas libres. Usa el nivel 61 anterior con world 8, length 5100 y time 22. Añade estas tres piezas al array items.

```json
[
 {"x":3100,"y":0,"k":"boss","w":90,"id":0},
 {"x":3850,"y":0,"k":"boss","w":90,"id":1},
 {"x":4600,"y":0,"k":"boss","w":90,"id":2}
]
```

## Poderes

Cada entrada de powerups/index.ts contiene nombre, segundos y símbolo. Por ejemplo, magnet usa ["Imán",9,"U"]. En el mapa coloca {"x":400,"y":34,"k":"magnet","w":40,"id":0}. Recogerlo otra vez reinicia la duración. Los poderes distintos se combinan. El escudo se consume al recibir daño. Al crear un efecto añade su lectura en tick y una prueba en src/game.test.ts.

## Animación por estados

Desde la incorporación de los PNG por actor, las referencias a poses de frames.webp y a retratos clásicos describen el sistema de respaldo. Consulta [ANIMACIONES.md](ANIMACIONES.md) para el flujo actual de altas, anclajes, habilidades y previsualizaciones.

## Edición y pruebas de la campaña

Cada nivel mantiene su ID, longitud, mundo, nombre, posiciones de control y equivalencias anteriores en `legacy`. Para mover una bandera conserva la coordenada antigua como clave de ese diccionario y actualiza también sus alias. Cada sección contiene `x`, `name` y `theme`. Las secciones describen el recorrido. Los objetos que intervienen en la simulación están en `items`, ordenados por X. Mantén entre tres y seis secciones y coloca una bandera en las primeras 200 unidades de cada sección después de la inicial.

En desarrollo, Ajustes → Editor de niveles permite seleccionar otro nivel, saltar a un control o escribir una X. Elige suelo despejado para comenzar la prueba. Simular sin poderes ejecuta los tres ritmos con Rojo. El piloto utiliza pistas geométricas y puede fallar en rutas nuevas aunque sean jugables. Probar abre una carrera manual con el personaje elegido y sin modificar hr2. Repetir conserva el origen de prueba. Exporta el JSON tras revisar las tres bellotas, las salidas de galería y las zonas de aterrizaje.

En `src/engine/challenges.ts` registra una secuencia por clave, título, dificultad de diseño y longitud reservada. `sequence` recibe posición, dificultad entre 1 y 5 e ID de enemigo. Devuelve piezas normales que el editor guarda en el JSON. `fits` reserva aproximación y salida. `timing` prueba una entrada cada 25 ms con Rojo en las tres velocidades, en una pista aislada y con fase inicial cero. Muestra el mayor intervalo continuo común sin daño. Un tramo de aterrizaje corto puede exigir más margen con Azul. Revisa las secuencias encadenadas en el mapa real.

La física avanza a 120 Hz mediante `advance`. El suelo y las plataformas se resuelven antes de los contactos. La superficie más alta cruzada durante la caída sostiene al personaje. Las plataformas rotas vuelven al caer al control. Las bellotas exigen contacto incluso con imán. Para ampliar enemigos, comprueba el alcance horizontal de la trayectoria frente a las celdas de 96 unidades en `sim.ts` y las reservas de dibujo de `render.ts`. Un jefe usa un actor y varias marcas `boss`. El campo `id` elige fase y `pass` la letra dentro de ella, ambos desde cero. Las letras f y d dejan paso al deslizarse, j indica rebote. Deja espacio para la recuperación entre pasadas.

## Paisaje y rendimiento

En `src/engine/scenery.ts` añade una paleta y una silueta por índice de mundo. Dibuja en un lienzo de 1024 × 512 y repite en los desplazamientos −1024, 0 y 1024 cualquier figura que cruce un borde. Las tres texturas se crean al montar la carrera y se liberan al salir. TilingSprite usa escala uniforme y el borde izquierdo de la cámara al 3,5 %, 20 % y 50 %. El suelo se dibuja a escala de juego. Conserva los WebP antiguos para el resto de la interfaz.

Con `npm run dev -- --host 127.0.0.1 --port 4918`, ejecuta `node tools/check-scenery.mjs` y revisa `/tmp/hr-worlds.png`. Comprueba los cambios de periodo y genera 24 vistas. Usa `node tools/editor-test.mjs` para probar el aislamiento del editor. Ambos aceptan URL. Ejecuta `node tools/verify-campaign.mjs` para actualizar [el informe por nivel](CAMPAÑA.md). Los tiempos son de simulación a 1×. Los objetivos de duración se aplican al ritmo normal. El piloto no mide la dificultad percibida por una persona.
