const API_URL = import.meta.env.VITE_API_URL

export class ErrorApi extends Error {
   constructor(mensaje, status) {
      super(mensaje)
      this.status = status
   }
}

// Petición a la API. Lanza ErrorApi con un mensaje que se puede enseñar al usuario.
export async function pedir(ruta, { token, method = 'GET', body } = {}) {
   let res
   try {
      res = await fetch(API_URL + ruta, {
         method,
         headers: {
            ...(body && { 'Content-Type': 'application/json' }),
            ...(token && { Authorization: `Bearer ${token}` }),
         },
         body: body && JSON.stringify(body),
      })
   } catch {
      throw new ErrorApi('No se pudo conectar con el servidor. Comprueba tu conexión.', 0)
   }

   const datos = await res.json().catch(() => null)
   if (!res.ok || datos === null) throw new ErrorApi(datos?.error ?? 'Ha ocurrido un error, inténtalo de nuevo.', res.status)
   return datos
}
