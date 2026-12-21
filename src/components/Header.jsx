import { Link } from "react-router-dom"
import Logo from "./Logo"

export default function Header() {
   return (
      <header>
         <Link to="/"><Logo className="w-1/4 mx-auto max-w-[300px] min-w-[150px]" /></Link>
      </header>
   )
}
