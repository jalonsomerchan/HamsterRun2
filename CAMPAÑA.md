# Auditoría de campaña

Tiempo de simulación en segundos con Rojo a velocidad de juego 1× en fácil, normal y difícil. Cada fila incluye 36 carreras completas sin poderes ni daño (18 por la ruta principal y 18 recogiendo las tres bellotas), y 72 salidas por control hasta el siguiente o la meta (cuatro desfases en cada dificultad, con cada personaje). Retos cuenta bloques, huecos, túneles, enemigos y pasadas de jefe. Altas y bajas cuentan plataformas y entradas subterráneas disponibles. Nivel de dificultad de diseño sobre cinco. Ejecuta `node tools/verify-campaign.mjs` para actualizar.

ID | Mapa | Segundos | Dificultad | Retos | Enemigos | Pasadas | Secciones | Altas | Bajas | Controles | Fallos
---|---|---|---|---|---|---|---|---|---|---|---
1 | Primeros pasos | 150.6 / 126.0 / 104.7 | 1 | 25 | 0 | 0 | 3 | 59 | 0 | 5 | 0
2 | Entre margaritas | 157.8 / 132.0 / 109.6 | 1 | 29 | 5 | 0 | 3 | 54 | 0 | 5 | 0
3 | Pétalos al vuelo | 167.3 / 140.0 / 116.3 | 1 | 34 | 3 | 0 | 3 | 55 | 0 | 5 | 0
4 | Bajo la cerca | 176.9 / 148.0 / 122.9 | 1 | 40 | 2 | 0 | 3 | 37 | 5 | 5 | 0
5 | Charcos de abril | 184.0 / 154.0 / 127.9 | 1 | 49 | 2 | 0 | 4 | 50 | 3 | 7 | 0
6 | El gran salto | 193.6 / 162.0 / 134.6 | 1 | 46 | 1 | 0 | 4 | 44 | 2 | 7 | 0
7 | El rey del jardín | 208.0 / 174.0 / 144.5 | 1 | 58 | 4 | 7 | 4 | 32 | 4 | 8 | 0
8 | Roble viejo | 188.8 / 158.0 / 131.2 | 1 | 42 | 3 | 0 | 4 | 58 | 1 | 7 | 0
9 | Verdes lianas | 192.4 / 161.0 / 133.7 | 1 | 39 | 1 | 0 | 4 | 57 | 1 | 7 | 0
10 | Copas al viento | 197.2 / 165.0 / 137.0 | 1 | 39 | 2 | 0 | 4 | 52 | 2 | 7 | 0
11 | Ramas rotas | 200.8 / 168.0 / 139.5 | 1 | 42 | 1 | 0 | 4 | 49 | 1 | 7 | 0
12 | Bosque profundo | 203.2 / 170.0 / 141.2 | 1 | 59 | 3 | 0 | 4 | 45 | 3 | 7 | 0
13 | Atajo de musgo | 206.8 / 173.0 / 143.7 | 1 | 51 | 3 | 0 | 4 | 44 | 9 | 7 | 0
14 | La gran ardilla | 213.9 / 179.0 / 148.7 | 2 | 57 | 2 | 7 | 4 | 40 | 2 | 8 | 0
15 | La entrada | 223.6 / 187.1 / 155.4 | 2 | 54 | 1 | 0 | 4 | 39 | 13 | 7 | 0
16 | Agua abajo | 227.5 / 190.7 / 158.7 | 2 | 53 | 2 | 0 | 4 | 27 | 11 | 7 | 0
17 | Cobre y vapor | 236.0 / 197.7 / 164.4 | 2 | 58 | 6 | 0 | 4 | 30 | 9 | 7 | 0
18 | El colector | 242.6 / 203.1 / 168.8 | 2 | 64 | 3 | 0 | 4 | 43 | 12 | 7 | 0
19 | Bajo la ciudad | 248.5 / 208.1 / 173.0 | 2 | 67 | 4 | 0 | 4 | 41 | 15 | 7 | 0
20 | Contracorriente | 255.7 / 214.1 / 178.0 | 2 | 74 | 3 | 0 | 4 | 43 | 10 | 7 | 0
21 | La guardiana | 266.2 / 223.1 / 185.5 | 3 | 77 | 7 | 7 | 4 | 30 | 8 | 9 | 0
22 | Desayuno | 261.0 / 218.4 / 181.4 | 2 | 68 | 7 | 0 | 4 | 57 | 6 | 7 | 0
23 | Pan tostado | 266.0 / 222.7 / 185.1 | 2 | 70 | 4 | 0 | 4 | 62 | 1 | 7 | 0
24 | Entre cucharas | 271.7 / 227.5 / 189.1 | 2 | 69 | 3 | 0 | 4 | 50 | 8 | 7 | 0
25 | Sal y pimienta | 278.6 / 233.3 / 193.9 | 2 | 64 | 6 | 0 | 4 | 46 | 7 | 15 | 0
26 | Vasos de cristal | 284.6 / 238.3 / 198.1 | 2 | 87 | 3 | 0 | 4 | 59 | 4 | 15 | 0
27 | Migas voladoras | 291.8 / 244.3 / 203.1 | 3 | 84 | 7 | 0 | 4 | 56 | 3 | 15 | 0
28 | Batido sorpresa | 305.6 / 255.8 / 212.6 | 3 | 71 | 5 | 7 | 4 | 43 | 6 | 15 | 0
29 | Primer hielo | 302.2 / 253.1 / 210.5 | 3 | 83 | 6 | 0 | 4 | 61 | 1 | 15 | 0
30 | Nieve polvo | 310.1 / 259.7 / 215.8 | 3 | 90 | 8 | 0 | 4 | 66 | 1 | 15 | 0
31 | Paso helado | 316.1 / 264.8 / 220.2 | 3 | 89 | 8 | 0 | 4 | 55 | 3 | 15 | 0
32 | Ventisca | 322.0 / 270.0 / 224.6 | 3 | 98 | 10 | 0 | 4 | 57 | 3 | 15 | 0
33 | El glaciar | 329.5 / 276.2 / 229.7 | 3 | 91 | 3 | 0 | 5 | 63 | 3 | 9 | 0
34 | Avalancha | 337.3 / 282.7 / 235.1 | 3 | 95 | 3 | 0 | 5 | 52 | 6 | 9 | 0
35 | La cumbre | 344.1 / 288.4 / 239.9 | 3 | 112 | 9 | 0 | 5 | 60 | 2 | 19 | 0
36 | Bola de nieve | 355.0 / 297.7 / 247.7 | 4 | 112 | 7 | 7 | 5 | 61 | 2 | 11 | 0
37 | La cadena | 370.4 / 310.1 / 257.7 | 3 | 115 | 6 | 0 | 5 | 63 | 10 | 19 | 0
38 | Cajas sorpresa | 375.0 / 314.1 / 261.2 | 3 | 114 | 6 | 0 | 5 | 66 | 6 | 19 | 0
39 | El taller | 383.2 / 320.9 / 266.7 | 3 | 123 | 7 | 0 | 5 | 72 | 5 | 19 | 0
40 | Sin frenos | 388.4 / 325.3 / 270.5 | 4 | 142 | 14 | 0 | 5 | 60 | 8 | 19 | 0
41 | Resortes | 396.6 / 332.1 / 276.0 | 4 | 135 | 7 | 0 | 5 | 79 | 2 | 19 | 0
42 | A toda cuerda | 402.9 / 337.5 / 280.5 | 4 | 145 | 10 | 0 | 5 | 57 | 7 | 19 | 0
43 | Turno de noche | 409.5 / 343.1 / 285.3 | 4 | 140 | 10 | 0 | 5 | 64 | 8 | 19 | 0
44 | El autómata | 421.8 / 353.2 / 293.6 | 4 | 135 | 8 | 7 | 5 | 61 | 5 | 19 | 0
45 | Orilla dorada | 409.8 / 343.1 / 285.2 | 4 | 118 | 9 | 0 | 5 | 91 | 10 | 19 | 0
46 | Mar de espuma | 413.2 / 346.3 / 288.0 | 4 | 123 | 11 | 0 | 5 | 73 | 9 | 19 | 0
47 | Marea baja | 420.9 / 352.5 / 293.0 | 4 | 122 | 10 | 0 | 5 | 73 | 12 | 19 | 0
48 | Surf al sol | 428.3 / 358.5 / 297.9 | 4 | 134 | 7 | 0 | 5 | 98 | 2 | 19 | 0
49 | Arrecife | 432.6 / 362.3 / 301.2 | 4 | 145 | 12 | 0 | 5 | 98 | 10 | 19 | 0
50 | Bahía secreta | 437.8 / 366.8 / 305.0 | 4 | 144 | 11 | 0 | 5 | 81 | 11 | 19 | 0
51 | El faro | 445.6 / 373.1 / 310.1 | 4 | 152 | 10 | 0 | 5 | 98 | 4 | 19 | 0
52 | Tenazas | 454.3 / 380.5 / 316.3 | 5 | 128 | 8 | 7 | 5 | 85 | 11 | 19 | 0
53 | Puente levadizo | 449.2 / 376.0 / 312.4 | 5 | 124 | 11 | 0 | 6 | 105 | 10 | 23 | 0
54 | Galería lunar | 454.6 / 380.6 / 316.3 | 5 | 159 | 13 | 0 | 6 | 91 | 8 | 23 | 0
55 | Bajo llave | 460.5 / 385.5 / 320.4 | 5 | 149 | 13 | 0 | 6 | 84 | 17 | 23 | 0
56 | El gran salón | 466.4 / 390.5 / 324.5 | 5 | 151 | 13 | 0 | 6 | 101 | 7 | 23 | 0
57 | Magia azul | 473.2 / 396.1 / 329.1 | 5 | 158 | 10 | 0 | 6 | 112 | 2 | 23 | 0
58 | La mazmorra | 476.9 / 399.4 / 332.1 | 5 | 151 | 13 | 0 | 6 | 90 | 18 | 23 | 0
59 | Última torre | 485.7 / 406.6 / 337.9 | 5 | 160 | 12 | 0 | 6 | 107 | 4 | 23 | 0
60 | Dulces sueños | 496.5 / 415.7 / 345.4 | 5 | 161 | 12 | 7 | 6 | 95 | 8 | 23 | 0
