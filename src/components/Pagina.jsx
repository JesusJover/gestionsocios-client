import { useEffect } from "react"
import Header from "./Header"
import Footer from "./Footer"

export default function Pagina({ titulo, children }) {
   useEffect(() => {
      document.title = titulo
   }, [titulo])

   return (
      <div className="min-h-screen p-4 font-mono">
         <Header />
         <main className="mt-[50px] flex flex-col items-center">{children}</main>
         <Footer />
      </div>
   )
}
