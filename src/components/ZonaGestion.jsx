import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Outlet, useLocation, useOutletContext } from "react-router-dom"
import { useAuth0 } from "@auth0/auth0-react"
import { pedir } from "../lib/api"
import Header from "./Header"
import Footer from "./Footer"
import Loader from "./Loader"
import MensajeError from "./MensajeError"

// Envuelve las pantallas privadas: exige sesión, carga los socios una vez y los
// comparte. Así cualquier pantalla funciona también al recargar la página.
export default function ZonaGestion() {
   const { isAuthenticated, isLoading, error: errorSesion, loginWithRedirect, getAccessTokenSilently } = useAuth0()
   const location = useLocation()
   const redirigiendo = useRef(false)
   const [socios, setSocios] = useState(null)
   const [error, setError] = useState(null)

   const iniciarSesion = useCallback(() => {
      if (redirigiendo.current) return
      redirigiendo.current = true
      loginWithRedirect({ appState: { volverA: location.pathname } }).catch(error => {
         redirigiendo.current = false
         setError(error)
      })
   }, [loginWithRedirect, location.pathname])

   // Petición a la API con la sesión del usuario
   const api = useCallback(async (ruta, opciones) => {
      let token
      try {
         token = await getAccessTokenSilently()
      } catch {
         throw new Error('Tu sesión ha caducado. Recarga la página para volver a entrar.')
      }
      return pedir(ruta, { ...opciones, token })
   }, [getAccessTokenSilently])

   // Mientras carga se muestra el Loader en lugar de datos antiguos
   const recargar = useCallback(async () => {
      setError(null)
      setSocios(null)
      try {
         setSocios(await api('/socios'))
      } catch (error) {
         setError(error)
      }
   }, [api])

   useEffect(() => {
      if (!isLoading && !isAuthenticated && !errorSesion) iniciarSesion()
   }, [isLoading, isAuthenticated, errorSesion, iniciarSesion])

   useEffect(() => {
      if (isAuthenticated) recargar()
   }, [isAuthenticated, recargar])

   const contexto = useMemo(() => ({ socios, api, recargar }), [socios, api, recargar])

   const fallo = errorSesion ?? error
   if (fallo) return (
      <div className="min-h-screen p-4 font-mono">
         <Header />
         <main className="mt-[50px] flex flex-col items-center">
            <MensajeError error={fallo} />
            <button onClick={errorSesion ? iniciarSesion : recargar} className="text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mt-5">
               Reintentar
            </button>
         </main>
         <Footer />
      </div>
   )

   if (!isAuthenticated || !socios) return (
      <div className="h-screen flex justify-center items-center">
         <Loader />
      </div>
   )

   return <Outlet context={contexto} />
}

export const useGestion = () => useOutletContext()
