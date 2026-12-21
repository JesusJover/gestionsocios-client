import { useAuth0 } from "@auth0/auth0-react"

export default function Footer() {
   const { user, isAuthenticated, logout } = useAuth0()
   if (!isAuthenticated) return null

   return (
      <footer className="no-print m-5 flex justify-center items-center text-slate-500">
         <button className="text-center" onClick={() => logout({ logoutParams: { returnTo: window.location.origin + "/socios" } })}>
            Sesión iniciada con {user.email} <br /> Cerrar sesión
         </button>
      </footer>
   )
}
