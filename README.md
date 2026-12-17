# Nuestro Adviento de Amor 2.0

Calendario de Adviento para dos hecho con React, Vite, Tailwind CSS y Framer Motion. Cada regalo se abre a las 00:00 del día correspondiente en `America/Santiago`. La edición inicial corresponde a diciembre de 2026. Los regalos quedan disponibles después del 24 y el progreso se guarda en el navegador.

## Instalar y ejecutar

Necesitas Node.js 22.12 o posterior.

```bash
npm ci
npm run dev
```

Abre la dirección que muestra Vite. El progreso se guarda por navegador y origen. Para recuperar tus días abiertos, usa el mismo dominio y puerto que usaste antes.

El álbum **Recuerdos** reúne las fotos de los regalos abiertos. Al tocarlas se abre el original y puedes deslizar para pasar de una a otra. En Nochebuena, toca el sobre para desplegar la carta. La cabecera y el día 14 comparten el mismo reproductor.

## Personalizar el regalo

Edita [src/calendar.config.ts](src/calendar.config.ts):

| Campo | Qué contiene |
| --- | --- |
| `year` | Año de la edición y de los desbloqueos. Cambiarlo inicia un registro de progreso para ese año. |
| `togetherSince` | Inicio de la relación en formato `AAAA-MM-DD`. La fecha inicial es el 1 de mayo de 2026. **Tiempo juntos** permite cambiarla o restaurarla en el dispositivo. |
| `to`, `from` | Dedicatoria de portada y firma. |
| `welcome`, `locked` | Mensaje de bienvenida y aviso de los regalos bloqueados. |
| `days` | Las frases y las sorpresas, ordenadas del 1 al 24. |
| `photos` | Ruta, texto alternativo y pie de cada foto. Cada día con fotos toma sus identificadores de aquí. |
| `memories`, `final` | Los recuerdos, los párrafos de la carta final, su galería y su mensaje. |
| `song` | Título y ruta del audio. |

Para agregar una foto, guarda el archivo en `public/media` y usa una ruta como `/media/nuestra-foto.jpg` en `photos.comienzo.src`. Si la reemplazas, actualiza su miniatura `thumbnail` o quita ese campo para usar el original en ambos tamaños. Para cambiar la canción, guarda el audio en la misma carpeta y edita `song.src` y `song.title`. La melodía original empieza al pulsar reproducir.

La página es estática y los archivos que publiques, incluidas las fotos, quedan accesibles mediante su URL. El desbloqueo es parte de la experiencia y utiliza el reloj del dispositivo.

## Probar las sorpresas

Abre `http://localhost:5173/?modo=prueba` mientras ejecutas `npm run dev`. Puedes seleccionar una fecha antes del 1 de diciembre o cualquiera de los 24 días. La simulación empieza el día 24 con todas las sorpresas disponibles y usa su propio registro de progreso.

```bash
npm test
npm run build
npm run preview
```

La compilación genera `dist/`. El selector de prueba solo funciona en el servidor de desarrollo. Puedes añadir `?modo=prueba` en la vista previa de la compilación para comprobar que la página usa la fecha real.

## Instalar como aplicación

La compilación incluye el manifiesto, los iconos y el servicio de caché sin conexión. Para probarlo en este computador abre la URL de `npm run preview` en localhost o 127.0.0.1. Una vez guardados los archivos en el navegador, puedes volver a abrir el calendario, las fotos y el audio sin conexión.

En iPhone abre la página desde una dirección HTTPS en Safari, pulsa **Compartir** y elige **Agregar a Inicio**. Activa **Abrir como app web** y pulsa **Agregar**. En Chrome o Edge usa **Instalar aplicación** si aparece en la barra de direcciones o en el menú. La vista de desarrollo de Vite omite el servicio de caché. [Guía de Apple para iPhone](https://support.apple.com/es-cl/guide/iphone/iphea86e5236/ios)

## Publicar en Vercel

1. Sube los archivos del proyecto y el `package-lock.json` a un repositorio Git.
2. En Vercel, usa una cuenta personal con plan Hobby, selecciona **Add New → Project** e importa el repositorio.
3. Comprueba que la raíz apunta a la carpeta con `package.json`. `vercel.json` ya define el preset Vite, `npm ci`, `npm run build` y la salida `dist`.
4. Selecciona **Deploy** y comparte la URL que genere Vercel.

[Documentación oficial de Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)
