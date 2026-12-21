import { useNavigate } from "react-router-dom"
import { IoCaretBack } from "react-icons/io5"

export default function BotonVolver({ onClick }) {
   const navigate = useNavigate()
   return (
      <button onClick={() => { navigate("/"); onClick?.() }} className="flex justify-center items-center text-xl bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mt-5">
         <IoCaretBack className="inline mr-2" />
         Volver al listado
      </button>
   )
}
