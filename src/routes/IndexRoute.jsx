import { useNavigate } from "react-router-dom"
import { IoReceipt, IoPersonAdd, IoStatsChart } from "react-icons/io5"
import TablaSocios from "../components/TablaSocios"
import Pagina from "../components/Pagina"
import { useGestion } from "../components/ZonaGestion"

export default function IndexRoute() {
   const navigate = useNavigate()
   const { socios } = useGestion()

   return (
      <Pagina titulo="Gestión Socios - Asociación de Vecinos de Sierra">
         <div className="flex flex-wrap justify-center gap-5">
            <button onClick={() => navigate("/nuevosocio")} className="flex items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
               <IoPersonAdd className="inline mr-2" /> Añadir socio
            </button>
            <button onClick={() => navigate("/nuevacuota")} className="flex items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
               <IoReceipt className="inline mr-2" /> Pago de cuota
            </button>
            <button onClick={() => navigate("/informes")} className="flex items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
               <IoStatsChart className="inline mr-2" /> Informes
            </button>
         </div>
         <div className="mt-[30px]">
            <TablaSocios socios={socios} />
         </div>
      </Pagina>
   )
}
