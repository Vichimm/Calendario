# Nuestro Adviento de Amor

Calendario de Adviento para dos hecho con React, Vite, Tailwind CSS y Framer Motion. Cada regalo se abre a las 00:00 del día correspondiente en `America/Santiago`. La edición inicial corresponde a diciembre de 2026. Los regalos quedan disponibles después del 24 y el progreso se guarda en el navegador.

## Instalar y ejecutar

Necesitas Node.js 22.12 o posterior.

```bash
npm ci
npm run dev
```

Abre la dirección que muestra Vite, normalmente `http://localhost:5173`.

## Personalizar el regalo

Edita [src/calendar.config.ts](src/calendar.config.ts):

| Campo | Qué contiene |
| --- | --- |
| `year` | Año de la edición y de los desbloqueos. Cambiarlo inicia un registro de progreso para ese año. |
| `to`, `from` | Dedicatoria de portada y firma. |
| `welcome`, `locked` | Mensaje de bienvenida y aviso de los regalos bloqueados. |
| `days` | Las frases y las sorpresas, ordenadas del 1 al 24. |
| `photos` | Ruta, texto alternativo y pie de cada foto. Cada día con fotos toma sus identificadores de aquí. |
| `memories`, `final` | Los recuerdos, los párrafos de la carta final, su galería y su mensaje. |
| `song` | Título y ruta del audio. |

Para agregar una foto, guarda el archivo en `public/media` y usa una ruta como `/media/nuestra-foto.jpg` en `photos.comienzo.src`. Los marcos muestran un marcador cuando la ruta está vacía o falla la carga. Para poner su canción, guarda un archivo de audio en la misma carpeta y cambia `song.src` y `song.title`. La inclusión de una melodía original permite probar los controles desde el primer momento. El audio empieza al pulsar reproducir.

La página es estática y los archivos que publiques, incluidas las fotos, quedan accesibles mediante su URL. El desbloqueo es parte de la experiencia y utiliza el reloj del dispositivo.

## Probar las sorpresas

Abre `http://localhost:5173/?modo=prueba` mientras ejecutas `npm run dev`. Puedes seleccionar una fecha antes del 1 de diciembre o cualquiera de los 24 días. La simulación empieza el día 24 con todas las sorpresas disponibles y usa su propio registro de progreso.

```bash
npm run build
npm run preview
```

La compilación genera `dist/`. El selector de prueba solo funciona en el servidor de desarrollo. Puedes añadir `?modo=prueba` en la vista previa de la compilación para comprobar que la página usa la fecha real.

## Publicar en Vercel

1. Sube los archivos del proyecto y el `package-lock.json` a un repositorio Git.
2. En Vercel, usa una cuenta personal con plan Hobby, selecciona **Add New → Project** e importa el repositorio.
3. Comprueba que la raíz apunta a la carpeta con `package.json`. `vercel.json` ya define el preset Vite, `npm ci`, `npm run build` y la salida `dist`.
4. Selecciona **Deploy** y comparte la URL que genere Vercel.

[Documentación oficial de Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)
