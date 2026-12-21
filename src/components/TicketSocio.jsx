import './TicketSocio.css'
import { useNavigate, useParams } from 'react-router-dom'
import { IoPrint, IoCaretBack } from "react-icons/io5"
import { useGestion } from './ZonaGestion'
import { anoDe, cuotasUnicas, idsDe } from '../lib/cuotas'
import Logo from './Logo'
import Pagina from './Pagina'
import BotonVolver from './BotonVolver'

export default function TicketSocio() {
   const navigate = useNavigate()
   const { IdCuota } = useParams()
   const { socios } = useGestion()

   const cuota = cuotasUnicas(socios).find(cuota => String(cuota.IdCuota) === IdCuota)
   if (!cuota) return <Pagina titulo="Resguardo"><p>No existe la cuota #{IdCuota}</p><BotonVolver /></Pagina>

   const sociosCuota = socios.filter(socio => idsDe(cuota).includes(socio.IdSocio))

   return (<>
      <div className="ticket font-mono flex flex-col items-center">
         <h3 className='text-xl'>Cuota #{cuota.IdCuota}</h3>
         <div className='my-3 flex flex-col items-center'>
            {sociosCuota.map(socio => (
               <h2 className='text-2xl font-bold text-center' key={socio.IdSocio}>{socio.NombreTitular.toUpperCase()} {socio.ApellidosTitular.toUpperCase()}</h2>
            ))}
         </div>
         <h3 className='text-lg font-bold mt-1 mb-2'>PAGO CUOTA {anoDe(cuota)}</h3>
         <h3 className='mt-1'>Fecha pago: {cuota.FechaPago}</h3>
         <h3 className='mt-1'>Importe pagado: {cuota.Importe}€</h3>
         {cuota.Nota && <h3 className='font-bold m-1'>Nota: {cuota.Nota}</h3>}
         <p className='mt-4 text-center italic'>¡Gracias por colaborar con la Asociación de Vecinos de Sierra!</p>
         <Logo className="w-3/4 mx-auto mt-4" />
      </div>

      <div className="no-print flex justify-center mt-[50px]">
         <button className="flex items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" onClick={() => window.print()}> <IoPrint className='mr-3' /> Imprimir resguardo</button>
      </div>

      <div className="no-print flex justify-center mt-[50px]">
         <button className="flex items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" onClick={() => navigate("/")}> <IoCaretBack className='mr-3' /> Volver al listado</button>
      </div>
   </>)
}
