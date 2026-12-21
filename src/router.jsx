import { createBrowserRouter, Navigate } from 'react-router-dom'
import ZonaGestion from './components/ZonaGestion'
import TicketSocio from './components/TicketSocio'
import IndexRoute from './routes/IndexRoute'
import SocioRoute from './routes/SocioRoute'
import AnadirSocioRoute from './routes/AnadirSocioRoute'
import AnadirCuotaRoute from './routes/AnadirCuotaRoute'
import CarnetSocio from './routes/CarnetSocio'
import EditarSocioRoute from './routes/EditarSocioRoute'
import InformeRoute from './routes/InformeRoute'

export const rutas = [
  // Pública: es el enlace que reciben los socios por SMS
  { path: '/carnetsocio/:IdCarnet', element: <CarnetSocio /> },
  {
    // Todo lo demás exige iniciar sesión
    element: <ZonaGestion />,
    children: [
      { path: '/', element: <IndexRoute /> },
      { path: '/socio/:IdSocio', element: <SocioRoute /> },
      { path: '/ticketcuota/:IdCuota', element: <TicketSocio /> },
      { path: '/nuevosocio', element: <AnadirSocioRoute /> },
      { path: '/editarsocio/:IdSocio', element: <EditarSocioRoute /> },
      { path: '/nuevacuota', element: <AnadirCuotaRoute /> },
      { path: '/informes/:ano?', element: <InformeRoute /> },
    ]
  },
  { path: '*', element: <Navigate to="/" replace /> }
]

export const router = createBrowserRouter(rutas, { basename: '/socios' })
