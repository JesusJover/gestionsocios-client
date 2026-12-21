import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Auth0 vuelve a /socios (sin barra final), que Vite no sirve. En producción lo resuelve Apache.
const redirigirBase = {
   name: 'redirigir-base',
   configureServer(server) {
      server.middlewares.use((req, res, next) => {
         if (!/^\/socios(\?|$)/.test(req.url)) return next()
         res.writeHead(302, { Location: req.url.replace('/socios', '/socios/') }).end()
      })
   },
}

export default defineConfig(({ command, mode }) => {
   if (command === 'build' && !loadEnv(mode, process.cwd()).VITE_API_URL) {
      throw new Error('Falta VITE_API_URL: crea .env.production a partir de .env.production.example')
   }
   return {
      base: '/socios/',
      plugins: [react(), redirigirBase],
      // Auth0 solo admite volver a localhost:3001, así que el puerto es fijo
      server: { port: 3001, strictPort: true },
      preview: { port: 3001, strictPort: true },
      test: { environment: 'happy-dom', env: { VITE_API_URL: 'https://api.test' } },
   }
})
