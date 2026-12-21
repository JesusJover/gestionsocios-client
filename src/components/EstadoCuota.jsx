import { ultimoAnoPagado } from "../lib/cuotas"

export default function EstadoCuota({ socio, className = "" }) {
   const ultimoAno = ultimoAnoPagado(socio)
   const color = socio.cuotaPagada ? "bg-green-200" : "bg-red-200"
   return (
      <div className={`inline-block py-1 px-2 rounded-lg ${color} ${className}`}>
         {socio.cuotaPagada ? "Cuota pagada" : ultimoAno ? `Cuota caducada en ${ultimoAno}` : "Sin cuotas"}
      </div>
   )
}
