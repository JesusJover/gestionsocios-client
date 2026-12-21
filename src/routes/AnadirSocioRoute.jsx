import { IoPersonAdd } from "react-icons/io5"
import Pagina from "../components/Pagina"
import FormularioSocio from "../components/FormularioSocio"

export default function AnadirSocioRoute() {
   return (
      <Pagina titulo="Añadir socio">
         <FormularioSocio
            ruta="/nuevosocio"
            titulo="Añadir nuevo soci@"
            tituloExito="Socio añadido correctamente"
            textoBoton="Añadir socio"
            Icono={IoPersonAdd}
         />
      </Pagina>
   )
}
