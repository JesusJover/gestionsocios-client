# gestionsocios-client

Web de gestión de socios y carnet virtual (React + Vite), publicada en https://vecinosdesierra.com/socios/.
Necesita Node 22 o superior.

## Local

Con la API en marcha en http://localhost:3000:

```sh
npm install
npm run dev     # http://localhost:3001/socios/
npm test
```

El puerto 3001 es fijo porque es el que admite Auth0 para volver tras el login.

## Despliegue

1. `cp .env.production.example .env.production` y poner la URL de la API.
2. `npm run build`
3. Subir el **contenido** de `dist/` a la carpeta `socios` del hosting y borrar la carpeta antigua `static/`.
   **No borrar el `.htaccess`** si lo hay: hace que funcionen los enlaces `/socios/carnetsocio/...` de los SMS.
