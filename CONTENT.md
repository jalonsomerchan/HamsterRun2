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

validate en src/engine/levels.ts detecta límites, huecos excesivos, plataformas demasiado altas, interferencias con túneles, controles peligrosos y número de bellotas. Es una heurística. La prueba de carrera en src/game.test.ts simula el trayecto con un controlador automático y comprueba la meta, sin certificar todas las rutas de colección. Deja 240 unidades libres después de un control y 80 antes.

campaign.mjs contiene las secuencias originales de sectores. Ejecutarlo con node campaign.mjs sobrescribe los 60 JSON originales. No es necesario para construir ni para usar el editor. Para un sector procedural nuevo sigue el patrón de sector en src/engine/levels.ts, añade una clave a recipes y habilítala en codes según el modo. Usa solo la semilla para variar el trazado.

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

Añade public/w8.webp panorámico 2:1, con laterales aptos para reflejarse. Añade el nombre Búho astral a bosses/index.ts y el patrón fjc al final de su lista de fases. Las letras son claves de motions. Si has ampliado frames con una fila libre, asigna los índices 73 y 74 a obstacle y sprite respectivamente en las expresiones de reserva del mundo y del jefe. Si ya los ocupan otros personajes, elige dos celdas libres. Usa el nivel 61 anterior con world 8, length 5100 y time 22. Añade estas tres piezas al array items.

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
