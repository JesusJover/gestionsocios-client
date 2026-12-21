import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { IoPersonAdd } from "react-icons/io5"
import Select from "react-select"
import Loader from "../components/Loader"
import Pagina from "../components/Pagina"
import BotonVolver from "../components/BotonVolver"
import MensajeError from "../components/MensajeError"
import { useGestion } from "../components/ZonaGestion"

const CUOTA_POR_SOCIO = 10

export default function AnadirCuotaRoute() {
   const navigate = useNavigate()
   const { socios, api, recargar } = useGestion()
   const [enviando, setEnviando] = useState(false)
   const [error, setError] = useState(null)
   const [cuota, setCuota] = useState(null)
   const [seleccion, setSeleccion] = useState([])
   const [datos, setDatos] = useState({
      importe: 0,
      fecha: new Date().toLocaleDateString("en-CA"), // AAAA-MM-DD en hora local
      metodoPago: "Estanco",
      nota: "",
   })

   const cambiar = event => setDatos({ ...datos, [event.target.name]: event.target.value })
   const opciones = socios.map(socio => ({ value: socio.IdSocio, label: `${socio.NombreTitular} ${socio.ApellidosTitular}` }))

   async function enviar(event) {
      event.preventDefault()
      setEnviando(true)
      setError(null)
      try {
         const IdSocios = seleccion.map(socio => socio.value)
         setCuota(await api("/nuevacuota", { method: "POST", body: { ...datos, IdSocios } }))
      } catch (error) {
         setError(error)
      }
      setEnviando(false)
   }

   if (enviando) return <Pagina titulo="Añadir cuota"><Loader /></Pagina>

   if (cuota) {
      const nombres = enviado => cuota.sms
         .filter(sms => sms.enviado === enviado)
         .map(sms => seleccion.find(socio => socio.value === sms.IdSocio)?.label)
         .join(", ")
      return (
         <Pagina titulo="Añadir cuota">
            <h1 className="text-3xl text-center">Cuota añadida correctamente</h1>
            <div className="mt-3 flex flex-col items-center gap-2 text-center">
               <p>Socios: {seleccion.map(socio => socio.label).join(", ")}</p>
               <p>IdCuota: {cuota.IdCuota}</p>
               <p>Importe: {cuota.Importe}€</p>
               <p>Fecha de pago: {cuota.FechaPago}</p>
               <p>Lugar de pago: {cuota.MetodoPago}</p>
               {nombres(true) && <p className="py-1 px-2 bg-green-200 rounded-lg">Carnet enviado por SMS a: {nombres(true)}</p>}
               {nombres(false) && <p className="py-1 px-2 bg-amber-200 rounded-lg">Sin SMS (sin teléfono válido o fallo de envío): {nombres(false)}</p>}
            </div>
            <button onClick={() => { navigate(`/ticketcuota/${cuota.IdCuota}`); recargar() }} className="flex justify-center items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mt-5">
               Generar resguardo
            </button>
            <BotonVolver onClick={recargar} />
         </Pagina>
      )
   }

   return (
      <Pagina titulo="Añadir cuota">
         <h1 className="text-3xl text-center mb-[30px]">Añadir nueva cuota</h1>
         <MensajeError error={error} />
         <form className="mt-3 flex flex-col gap-5 w-full max-w-[600px]" onSubmit={enviar}>
            <div className="flex flex-col gap-2">
               <label htmlFor="socios">Seleccione los socios: </label>
               <Select
                  isMulti
                  inputId="socios"
                  required
                  placeholder="Introduce nombre o apellido de los socios"
                  options={opciones}
                  noOptionsMessage={() => "No hay socios con ese nombre o apellido"}
                  value={seleccion}
                  onChange={valor => {
                     setSeleccion(valor)
                     setDatos({ ...datos, importe: valor.length * CUOTA_POR_SOCIO })
                  }}
               />
            </div>
            <div className="flex items-center gap-2">
               <label htmlFor="importe">Importe: </label>
               <input type="number" name="importe" id="importe" min="0" step="0.01" value={datos.importe} onChange={cambiar} className="ml-3 p-2 max-w-[100px]" required /> €
            </div>
            <div className="flex items-center gap-2">
               <label htmlFor="fecha">Fecha de pago: </label>
               <input type="date" name="fecha" id="fecha" value={datos.fecha} onChange={cambiar} className="ml-3 p-2" required />
            </div>
            <div className="flex items-center gap-2">
               <label htmlFor="metodoPago">Lugar de pago: </label>
               <select name="metodoPago" id="metodoPago" value={datos.metodoPago} onChange={cambiar}>
                  <option value="Estanco">Estanco</option>
                  <option value="Centro social">Centro Social</option>
               </select>
            </div>
            <div className="flex flex-col gap-2">
               <label htmlFor="nota">Nota: </label>
               <textarea name="nota" id="nota" value={datos.nota} onChange={cambiar} maxLength={500} placeholder="Escribir nota..." className="ml-3 p-2" />
            </div>
            <button type="submit" className="flex justify-center items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
               <IoPersonAdd className="inline mr-2" />
               Registrar cuota
            </button>
         </form>
      </Pagina>
   )
}
