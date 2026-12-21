import { Link } from "react-router-dom"
import EstadoCuota from "./EstadoCuota"

export default function FilaSocio({ socio }) {
   return (<>
      <Link to={`/socio/${socio.IdSocio}`} className="block m-3 hover:font-bold">
         <span className="inline-block mr-3">[#{socio.IdSocio}] {socio.NombreTitular.toUpperCase()} {socio.ApellidosTitular.toUpperCase()}</span>
         <EstadoCuota socio={socio} />
      </Link>
      <hr />
   </>)
}
