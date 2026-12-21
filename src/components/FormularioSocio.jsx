import { useState } from "react"
import Loader from "./Loader"
import MensajeError from "./MensajeError"
import BotonVolver from "./BotonVolver"
import { useGestion } from "./ZonaGestion"

// Formulario compartido por "añadir" y "editar"
export default function FormularioSocio({ socio, ruta, titulo, tituloExito, textoBoton, Icono }) {
   const { api, recargar } = useGestion()
   const [enviando, setEnviando] = useState(false)
   const [error, setError] = useState(null)
   const [guardado, setGuardado] = useState(null)
   const [datos, setDatos] = useState({
      nombre: socio?.NombreTitular ?? "",
      apellidos: socio?.ApellidosTitular ?? "",
      telefono: socio?.Telefono ?? "",
   })

   const cambiar = event => setDatos({ ...datos, [event.target.name]: event.target.value })

   async function enviar(event) {
      event.preventDefault()
      setEnviando(true)
      setError(null)
      try {
         setGuardado(await api(ruta, { method: "POST", body: { ...datos, IdSocio: socio?.IdSocio } }))
      } catch (error) {
         setError(error)
      }
      setEnviando(false)
   }

   if (enviando) return <Loader />

   if (guardado) return (<>
      <h1 className="text-3xl text-center">{tituloExito}</h1>
      <div className="mt-3 flex flex-col items-center gap-2">
         <p>IdSocio: {guardado.IdSocio}</p>
         <p>Nombre: {guardado.NombreTitular}</p>
         <p>Apellidos: {guardado.ApellidosTitular}</p>
         <p>Teléfono: {guardado.Telefono || "(no introducido)"}</p>
      </div>
      <BotonVolver onClick={recargar} />
   </>)

   return (<>
      <h1 className="text-3xl text-center mb-[30px]">{titulo}</h1>
      <MensajeError error={error} />
      <form className="mt-3 flex flex-col gap-5" onSubmit={enviar}>
         <div className="flex items-center gap-2">
            <label htmlFor="nombre">Nombre</label>
            <input type="text" name="nombre" id="nombre" value={datos.nombre} onChange={cambiar} maxLength={100} placeholder="Introduce nombre" className="ml-3 p-2" required />
         </div>
         <div className="flex items-center gap-2">
            <label htmlFor="apellidos">Apellidos</label>
            <input type="text" name="apellidos" id="apellidos" value={datos.apellidos} onChange={cambiar} maxLength={150} placeholder="Introduce apellidos" className="ml-3 p-2" />
         </div>
         <div className="flex items-center gap-2">
            <label htmlFor="telefono">Teléfono</label>
            <input type="tel" name="telefono" id="telefono" value={datos.telefono} onChange={cambiar} pattern="[0-9]{9}" title="9 cifras, sin espacios" placeholder="Introduce teléfono" className="ml-3 p-2" />
         </div>
         <button type="submit" className="flex justify-center items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
            <Icono className="inline mr-2" />
            {textoBoton}
         </button>
      </form>
   </>)
}
