import { useState } from "react"
import FilaSocio from "./FilaSocio"
import { sociosPagados } from "../lib/cuotas"

const Dato = ({ nombre, valor }) => (
   <p className="mx-3 font-bold">{nombre}: <span className="inline-block w-[35px]">{valor}</span></p>
)

// Para que "garcia" encuentre "García"
const normalizar = texto => texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

export default function TablaSocios({ socios }) {
   const [busqueda, setBusqueda] = useState("")
   const anoActual = new Date().getFullYear()
   const filtrados = socios.filter(socio =>
      normalizar(`${socio.NombreTitular} ${socio.ApellidosTitular}`).includes(normalizar(busqueda.trim())))

   return (
      <div className="flex flex-col md:items-center bg-slate-50 rounded my-5 p-2">
         <div className="m-2 flex justify-center items-center flex-wrap gap-3">
            <div className="inline-block text-right">
               <Dato nombre="Listado de socios" valor={socios.length} />
               <Dato nombre={`Pagados en ${anoActual}`} valor={sociosPagados(socios, anoActual)} />
               <Dato nombre={`Pagados en ${anoActual - 1}`} valor={sociosPagados(socios, anoActual - 1)} />
               <Dato nombre={`Pagados ${anoActual} en Estanco`} valor={sociosPagados(socios, anoActual, "Estanco")} />
               <Dato nombre={`Pagados ${anoActual} en Centro Social`} valor={sociosPagados(socios, anoActual, "Centro social")} />
            </div>
            <input className="border border-gray-200 p-2 rounded-lg" value={busqueda} onChange={e => setBusqueda(e.target.value)} type="search" aria-label="Buscar socios" placeholder="Buscar socios" />
         </div>

         {filtrados.map(socio => <FilaSocio key={socio.IdSocio} socio={socio} />)}
      </div>
   )
}
