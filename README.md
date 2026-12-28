# Hamster Run 2

Con Node 24, ejecuta `npm ci` y `npm run dev`. Usa la dirección que indique Vite. El editor está en Ajustes durante el desarrollo.

Toca, haz clic o pulsa espacio para saltar. Mantén para subir más, vuelve a pulsar para el doble salto y desliza hacia abajo o pulsa ↓ para rodar. Mantén al tocar una pared o liana para ganar altura. Esc pausa. Las tres bellotas dan estrellas al llegar. Los cacahuetes acumulados desbloquean personajes y el saldo permite comprar estelas.

Para probar la PWA ejecuta `npm run build` y `npm run preview -- --port 4917`. Usa HTTPS o localhost y deja terminar la primera descarga antes de desconectar. La partida se guarda en el almacenamiento local de ese origen. El editor no se publica.

Consulta AGENTS.md para pruebas y CONTENT.md para catálogos y mapas.

## GitHub Pages

1. Sube el proyecto a un repositorio de GitHub con rama predeterminada `main` o `master`. Incluye `.github/workflows/pages.yml` y `package-lock.json`. La carpeta `dist` se genera en GitHub.
2. En **Settings → Pages → Build and deployment → Source** selecciona **GitHub Actions**.
3. En **Actions → Publicar Hamster Run 2 → Run workflow**, selecciona la rama predeterminada y lanza la primera publicación. Los siguientes pushes a esa rama activan el flujo automáticamente.

El flujo usa Node 24, instala con npm ci, ejecuta lint y pruebas, compila y publica únicamente dist. La URL aparece en el entorno github-pages. La acción configure-pages obtiene la subruta que Vite y la PWA usan para los recursos, el manifiesto y el service worker. Si cambias el dominio o el nombre del repositorio, vuelve a lanzar el flujo.

Para reproducir la prueba de subruta en macOS o Linux, con Chromium de Playwright instalado, ejecuta lo siguiente.

```sh
PAGES_BASE_PATH=/HamsterRun2 npm run build
PAGES_BASE_PATH=/HamsterRun2 node pages-test.mjs
```

La prueba abre la versión compilada, espera al service worker, desconecta el navegador y empieza una carrera desde el mapa. Ejecuta `npm run build` sin esa variable para volver a generar la versión de raíz.

[Catálogo y guía de animaciones](ANIMACIONES.md) · [Galería local de GIF](previews/index.html)

## Actualizaciones

La PWA busca versiones nuevas al abrir, recuperar el foco o la conexión y cada minuto en primer plano, sin reutilizar la caché HTTP del service worker. Instala el nuevo conjunto de recursos y lo aplica al volver al inicio; no interrumpe una carrera ni una oleada. Conserva el guardado existente, estadísticas y juego sin conexión.

Después de compilar, ejecuta `node pwa-update.mjs` con Chromium de Playwright instalado para reproducir dos despliegues con la caché HTTP de diez minutos, la actualización diferida y la recarga sin conexión. Si compilaste con PAGES_BASE_PATH, usa ese mismo valor para la prueba.


## Analítica anónima

Analítica de uso: AlonApi contabiliza aperturas y acciones de juego, navegador y tipo de dispositivo de forma agregada. No utiliza cookies de analítica ni guarda IP, User-Agent completo ni identificadores personales. Respeta las preferencias DNT y GPC. Se envían únicamente eventos y valores numéricos de juego al API central, sin credenciales ni datos de cuenta. Solo en el dominio HTTPS de producción; errores de red nunca bloquean la partida. No se estiman visitantes únicos.
