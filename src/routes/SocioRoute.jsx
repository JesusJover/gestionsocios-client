import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { IoReceipt, IoCard, IoPencil, IoMail } from "react-icons/io5"
import Pagina from "../components/Pagina"
import BotonVolver from "../components/BotonVolver"
import EstadoCuota from "../components/EstadoCuota"
import MensajeError from "../components/MensajeError"
import { useGestion } from "../components/ZonaGestion"

const TEXTO_SMS = { listo: "Enviar carnet SMS", enviando: "Enviando...", enviado: "SMS enviado" }

export default function SocioRoute() {
   const navigate = useNavigate()
   const { IdSocio } = useParams()
   const { socios, api } = useGestion()
   const [sms, setSms] = useState("listo")
   const [error, setError] = useState(null)

   const socio = socios.find(socio => String(socio.IdSocio) === IdSocio)
   if (!socio) return <Pagina titulo="Socio"><p>No existe el socio #{IdSocio}</p><BotonVolver /></Pagina>

   async function enviarSMS() {
      setSms("enviando")
      setError(null)
      try {
         await api(`/sendcarnet/${socio.IdSocio}`, { method: "POST" })
         setSms("enviado")
      } catch (error) {
         setError(error)
         setSms("listo")
      }
   }

   return (
      <Pagina titulo={`Socio #${socio.IdSocio}`}>
         <h2 className="text-2xl text-center">Socio #{socio.IdSocio} {socio.NombreTitular.toUpperCase()} {socio.ApellidosTitular.toUpperCase()}</h2>
         <EstadoCuota socio={socio} className="text-center text-lg mt-3" />

         <h4 className="mt-3 text-xl text-center">Teléfono: {socio.Telefono || <span className="text-red-500">(no almacenado)</span>}</h4>
         <h4 className="text-xl text-center">Primera alta: {socio.FechaAlta}</h4>

         <div className="flex flex-wrap justify-center gap-3 my-5">
            <button onClick={() => navigate(`/editarsocio/${socio.IdSocio}`)} className="py-2 px-3 bg-orange-500 text-white rounded-xl">
               <IoPencil className="inline-block mr-2" />
               Editar datos
            </button>
            {socio.cuotaPagada && socio.carnet && (
               <button onClick={() => navigate(`/carnetsocio/${socio.carnet.IdCarnet}`)} className="py-2 px-3 bg-green-500 text-white rounded-xl">
                  <IoCard className="inline-block mr-2" />
                  Ver carnet de socio
               </button>
            )}
            {socio.cuotaPagada && socio.Telefono && (
               <button onClick={enviarSMS} disabled={sms !== "listo"} className="py-2 px-3 bg-rose-500 disabled:opacity-60 text-white rounded-xl">
                  <IoMail className="inline-block mr-2" />
                  {TEXTO_SMS[sms]}
               </button>
            )}
         </div>
         <MensajeError error={error} />

         <div className="mt-[60px] m-5 p-2 bg-slate-50 rounded-lg">
            <h3 className="text-xl text-center">Historial de cuotas</h3>
            {socio.cuotas.length === 0 && <p className="text-center">No hay cuotas</p>}
            {socio.cuotas.map(cuota => (
               <div key={cuota.IdCuota} className="flex justify-between items-center flex-wrap m-2">
                  <p className="inline-block mr-4 text-center">Cuota #{cuota.IdCuota}</p>
                  <p className="inline-block mr-4 text-center">{cuota.FechaPago}</p>
                  <p className="inline-block mr-4 text-center">{cuota.Importe}€</p>
                  <p className="inline-block mr-4 text-center">{cuota.MetodoPago}</p>
                  <button onClick={() => navigate(`/ticketcuota/${cuota.IdCuota}`)} className="text-sm flex items-center bg-blue-400 hover:bg-blue-700 text-white py-2 px-2 rounded"> <IoReceipt className="mr-2" /> Resguardo de cuota</button>
               </div>
            ))}
         </div>
         <BotonVolver />
      </Pagina>
   )
}
