import { Link, useNavigate, useParams } from "react-router-dom"
import { IoDownload, IoPrint } from "react-icons/io5"
import Pagina from "../components/Pagina"
import BotonVolver from "../components/BotonVolver"
import { useGestion } from "../components/ZonaGestion"
import { anosConCuotas, informeAnual } from "../lib/cuotas"
import { descargarCSV } from "../lib/csv"

const euros = importe => importe.toLocaleString("es-ES", { style: "currency", currency: "EUR" })

const Cifra = ({ nombre, valor }) => (
   <div className="bg-slate-50 print:border rounded-lg p-3 text-center min-w-[150px]">
      <p className="text-2xl font-bold">{valor}</p>
      <p>{nombre}</p>
   </div>
)

const Tabla = ({ columnas, children }) => (
   <div className="overflow-x-auto">
      <table className="w-full text-left">
         <thead>
            <tr className="border-b-2">{columnas.map(columna => <th key={columna} className="p-2">{columna}</th>)}</tr>
         </thead>
         <tbody>{children}</tbody>
      </table>
   </div>
)

const Fila = ({ celdas }) => (
   <tr className="border-b break-inside-avoid">{celdas.map((celda, i) => <td key={i} className="p-2 align-top">{celda}</td>)}</tr>
)

const avisoDuplicado = cuota => `Duplicado: ya pagó en la cuota #${cuota.IdCuota} (${cuota.FechaPago})`

const SocioPago = ({ texto, duplicadoDe }) => (
   <div className={duplicadoDe ? "text-red-600" : ""}>
      <p>{texto}</p>
      {duplicadoDe && <p className="text-xs mb-1">{avisoDuplicado(duplicadoDe)}</p>}
   </div>
)

const textoCSV = ({ texto, duplicadoDe }) => duplicadoDe ? `${texto} (${avisoDuplicado(duplicadoDe)})` : texto

export default function InformeRoute() {
   const navigate = useNavigate()
   const { socios } = useGestion()
   const anoActual = new Date().getFullYear()
   const anos = anosConCuotas(socios, anoActual)
   const pedido = Number(useParams().ano)
   const ano = anos.includes(pedido) ? pedido : anoActual
   const informe = informeAnual(socios, ano)

   const descargar = () => descargarCSV(`cuotas-${ano}.csv`, [
      ["Cuota", "Fecha", "Socios", "Importe", "Lugar", "Nota"],
      ...informe.cuotas.map(cuota =>
         [cuota.IdCuota, cuota.FechaPago, cuota.socios.map(textoCSV).join(", "), cuota.importe, cuota.MetodoPago, cuota.Nota]),
   ])

   return (
      <Pagina titulo={`Informe de cuotas ${ano}`}>
         {/* El resguardo fija un tamaño de página de ticket; aquí se imprime en A4 */}
         <style>{"@page { size: A4; margin: 1.5cm; }"}</style>

         <h1 className="text-3xl text-center">Informe de cuotas {ano}</h1>

         <div className="no-print flex flex-wrap justify-center items-center gap-3 mt-5">
            <label htmlFor="ano">Año</label>
            <select id="ano" value={ano} onChange={e => navigate(`/informes/${e.target.value}`, { replace: true })} className="border border-gray-200 p-2 rounded-lg">
               {anos.map(ano => <option key={ano}>{ano}</option>)}
            </select>
            <button onClick={() => window.print()} className="flex items-center bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
               <IoPrint className="mr-2" /> Imprimir o guardar PDF
            </button>
            <button onClick={descargar} className="flex items-center bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
               <IoDownload className="mr-2" /> Descargar para Excel
            </button>
         </div>

         <div className="flex flex-wrap justify-center gap-3 mt-[30px]">
            <Cifra nombre="Socios al día" valor={informe.sociosPagados} />
            <Cifra nombre="Recaudado" valor={euros(informe.recaudado)} />
            <Cifra nombre="Altas nuevas" valor={informe.altas} />
            <Cifra nombre={`Sin renovar de ${ano - 1}`} valor={informe.sinRenovar.length} />
         </div>

         <div className="w-full max-w-[900px]">
            <h2 className="text-xl font-bold mt-[40px] mb-2">Por lugar de pago</h2>
            <Tabla columnas={["Lugar", "Socios", "Pagos", "Importe"]}>
               {informe.porLugar.map(({ lugar, socios, pagos, importe }) =>
                  <Fila key={lugar} celdas={[lugar, socios, pagos, euros(importe)]} />)}
            </Tabla>

            <h2 className="text-xl font-bold mt-[40px] mb-2">Pagos ({informe.cuotas.length})</h2>
            <Tabla columnas={["Cuota", "Fecha", "Socios", "Importe", "Lugar", "Nota"]}>
               {informe.cuotas.map(cuota => <Fila key={cuota.IdCuota}
                  celdas={[`#${cuota.IdCuota}`, cuota.FechaPago, cuota.socios.map(socio => <SocioPago key={socio.id} {...socio} />), euros(cuota.importe), cuota.MetodoPago, cuota.Nota]} />)}
            </Tabla>
            {informe.cuotas.length === 0 && <p className="p-2">No hay pagos en {ano}.</p>}

            <h2 className="text-xl font-bold mt-[40px] mb-2">Pagaron en {ano - 1} y no en {ano} ({informe.sinRenovar.length})</h2>
            <Tabla columnas={["Socio", "Nombre", "Teléfono"]}>
               {informe.sinRenovar.map(socio => <Fila key={socio.IdSocio} celdas={[
                  `#${socio.IdSocio}`,
                  <Link to={`/socio/${socio.IdSocio}`} className="hover:font-bold">{`${socio.NombreTitular} ${socio.ApellidosTitular}`.toUpperCase()}</Link>,
                  socio.Telefono]} />)}
            </Tabla>
         </div>
         <div className="no-print"><BotonVolver /></div>
      </Pagina>
   )
}
