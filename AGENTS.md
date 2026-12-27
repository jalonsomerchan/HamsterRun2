# Trabajo en Hamster Run 2

Usa Node 24 y npm ci. Antes de cambiar contenido lee CONTENT.md. Mantén los índices publicados y añade registros al final. Los niveles JSON son la fuente que lee el juego. No regeneres la campaña sobre mapas editados a mano.

1. Para un nivel, añade src/content/levels/N.json y aumenta count en el último mundo. Prueba su recorrido con los seis personajes.
2. Para un mundo añade una fila en worlds, el fondo public/wN.webp, las celdas indicadas en CONTENT.md, un patrón en bosses y los JSON consecutivos.
3. Para un personaje añade la fila en characters, su retrato y cuatro celdas de movimiento. Registra el ID de la habilidad en skills de engine/sim.ts.
4. Para un enemigo registra la trayectoria en motions, asigna motion, rate y armor en enemies y usa su índice en el mundo y el mapa.
5. Para una habilidad añade una combinación de parámetros a skills y prueba la acción con create, jump, down y tick. Para un poder usa content/powerups y s.buff. Conserva los ejemplos y medidas de CONTENT.md.

La física vive en src/engine/sim.ts. Mantén el paso de config.ts independiente de la frecuencia de dibujo. Evita leer el DOM dentro de tick. GameView monta una instancia por carrera. El HUD se actualiza fuera del estado React. El servicio de guardado está en src/save.ts. Migra cualquier cambio incompatible de hr2.

Ejecuta npm test, npm run lint y npm run build. Inicia npm run preview -- --host 127.0.0.1 --port 4917 y ejecuta node modes.mjs y node smoke.mjs en otra terminal. Si faltan los navegadores ejecuta npx playwright install chromium webkit. smoke.mjs simula desconexión después de instalar el service worker en Chromium. URL permite elegir otro servidor y omite la comprobación offline. Comprueba también un teléfono real antes de distribuir.

Para animaciones sigue ANIMACIONES.md. Los registros de src/animation/catalog.ts y las hojas PNG de public/animations tienen prioridad sobre los atlas clásicos. Conserva los WebP de respaldo. Tras modificar hojas o clips ejecuta node tools/inspect-atlases.mjs --all y revisa previews/index.html.

## Campaña, enemigos y fondos

- Edita los JSON publicados directamente, con objetos ordenados por X. Conserva las secciones y migra los controles con legacy. Reserva 400 unidades despejadas tras cada bandera. El catálogo del editor está en src/engine/challenges.ts. Comprueba el margen de entrada y el enlace con el siguiente reto.
- Para un enemigo revisa también el radio del índice espacial en sim.ts. Para un jefe define las fases en content/bosses y las marcas id/pass en el mapa. El render comparte un actor entre pasadas.
- Añade paleta, siluetas y decoración periódica en src/engine/scenery.ts. Mantén la posición ligada a la cámara y libera las texturas al desmontar.
- Ejecuta node tools/verify-campaign.mjs y revisa CAMPAÑA.md. Con Vite de desarrollo en 4918 ejecuta node tools/editor-test.mjs y node tools/check-scenery.mjs. Revisa /tmp/hr-worlds.png. Sobre la compilación ejecuta también node pages-test.mjs, node tools/restart.mjs y node pwa-update.mjs.
