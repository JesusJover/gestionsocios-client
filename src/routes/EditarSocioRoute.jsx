import { useParams } from "react-router-dom"
import { IoPencil } from "react-icons/io5"
import Pagina from "../components/Pagina"
import BotonVolver from "../components/BotonVolver"
import FormularioSocio from "../components/FormularioSocio"
import { useGestion } from "../components/ZonaGestion"

export default function EditarSocioRoute() {
   const { IdSocio } = useParams()
   const { socios } = useGestion()
   const socio = socios.find(socio => String(socio.IdSocio) === IdSocio)

   return (
      <Pagina titulo="Editar socio">
         {socio
            ? <FormularioSocio
               socio={socio}
               ruta="/editarsocio"
               titulo="Editar soci@"
               tituloExito="Socio editado correctamente"
               textoBoton="Guardar cambios"
               Icono={IoPencil}
            />
            : <><p>No existe el socio #{IdSocio}</p><BotonVolver /></>}
      </Pagina>
   )
}
