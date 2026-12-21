import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Auth0Provider } from '@auth0/auth0-react'
import { RouterProvider } from 'react-router-dom'
import './index.css'
import { router } from './router'

if (window.location.hostname.startsWith('www.')) {
  // Auth0 y la API solo admiten el dominio sin www
  window.location.replace(window.location.href.replace('//www.', '//'))
} else {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Auth0Provider
        domain="vecinosdesierra.eu.auth0.com"
        clientId="oW021rG2BB2cBtTVFP3fvrwwX6sSXrKU"
        authorizationParams={{
          redirect_uri: `${window.location.origin}/socios`,
          audience: 'gestionsocios-api-asoc'
        }}
        onRedirectCallback={appState => router.navigate(appState?.volverA ?? '/', { replace: true })}
      >
        <RouterProvider router={router} />
      </Auth0Provider>
    </StrictMode>
  )
}
