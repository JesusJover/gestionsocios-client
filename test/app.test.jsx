import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

const auth = vi.hoisted(() => ({}))
vi.mock('@auth0/auth0-react', () => ({ useAuth0: () => auth }))

import { rutas } from '../src/router'
import { crearCSV } from '../src/lib/csv'
import { anosConCuotas, importeDe, informeAnual, sociosPagados } from '../src/lib/cuotas'

const compartida = { IdCuota: 2, IdSocios: '1,10', FechaPago: '15/12/2024', Importe: '20', MetodoPago: 'Estanco', Nota: '' }
const vieja = { IdCuota: 1, IdSocios: '1', FechaPago: '3/2/2023', Importe: '10', MetodoPago: 'Centro social', Nota: '' }
const socios = [
   { IdSocio: 1, NombreTitular: 'Ana', ApellidosTitular: 'García', Telefono: '', FechaAlta: '1/1/2023', cuotas: [vieja, compartida], cuotaPagada: false },
   { IdSocio: 10, NombreTitular: 'Luis', ApellidosTitular: '', Telefono: '600000010', FechaAlta: '1/1/2024', cuotas: [compartida], cuotaPagada: true, carnet: { IdCarnet: 'aaaa' } },
   { IdSocio: 11, NombreTitular: 'Eva', ApellidosTitular: '', Telefono: '', FechaAlta: '1/1/2024', cuotas: [], cuotaPagada: false },
]

let respuestas
beforeEach(() => {
   Object.assign(auth, {
      isAuthenticated: true, isLoading: false, error: undefined, user: { email: 'a@test' },
      loginWithRedirect: vi.fn(async () => {}), getAccessTokenSilently: vi.fn(async () => 'token'), logout: vi.fn(),
   })
   respuestas = { '/socios': [200, socios] }
   vi.stubGlobal('fetch', vi.fn(async url => {
      const [status, datos] = respuestas[url.replace('https://api.test', '')]
      return new Response(JSON.stringify(datos), { status })
   }))
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const abrir = ruta => render(<RouterProvider router={createMemoryRouter(rutas, { initialEntries: [ruta] })} />)

it('lista los socios con el año correcto y busca sin tildes', async () => {
   abrir('/')
   expect(await screen.findByText('Cuota caducada en 2024')).toBeTruthy()
   expect(screen.getByText('Sin cuotas')).toBeTruthy()
   fireEvent.change(screen.getByLabelText('Buscar socios'), { target: { value: 'garcia' } })
   expect(screen.getByText(/ANA GARCÍA/)).toBeTruthy()
   expect(screen.queryByText(/LUIS/)).toBeNull()
})

it.each([['/socio/10', /Socio #10 LUIS/], ['/ticketcuota/2', 'PAGO CUOTA 2024'], ['/editarsocio/1', 'Editar soci@'], ['/nuevacuota', 'Añadir nueva cuota'], ['/socio/99', 'No existe el socio #99']])(
   '%s se puede abrir directamente', async (ruta, texto) => {
      abrir(ruta)
      expect(await screen.findByText(texto)).toBeTruthy()
   })

it('sin sesión lleva al login y recuerda la página, sin pedir datos', async () => {
   auth.isAuthenticated = false
   abrir('/socio/10')
   await vi.waitFor(() => expect(auth.loginWithRedirect).toHaveBeenCalledWith({ appState: { volverA: '/socio/10' } }))
   expect(fetch).not.toHaveBeenCalled()
})

it('muestra el error si el usuario no tiene permiso', async () => {
   respuestas['/socios'] = [403, { error: 'Sin permiso' }]
   abrir('/')
   expect((await screen.findByRole('alert')).textContent).toBe('Sin permiso')
})

it('si falla el alta conserva lo escrito', async () => {
   respuestas['/nuevosocio'] = [500, { error: 'Fallo' }]
   abrir('/nuevosocio')
   fireEvent.change(await screen.findByLabelText('Nombre'), { target: { value: 'Pepe' } })
   fireEvent.click(screen.getByRole('button', { name: 'Añadir socio' }))
   expect((await screen.findByRole('alert')).textContent).toBe('Fallo')
   expect(screen.getByLabelText('Nombre').value).toBe('Pepe')
})

it('el carnet es público', async () => {
   auth.isAuthenticated = false
   respuestas['/carnet/aaaa'] = [200, socios[1]]
   respuestas['/carnet/x'] = [404, { error: 'no' }]
   abrir('/carnetsocio/aaaa')
   expect(await screen.findByText('Pagaste tu cuota el 15/12/2024')).toBeTruthy()
   cleanup()
   abrir('/carnetsocio/x')
   expect(await screen.findByText(/No se ha encontrado/)).toBeTruthy()
   expect(auth.loginWithRedirect).not.toHaveBeenCalled()
})

it('los recuentos no repiten las cuotas compartidas', () => {
   expect(sociosPagados(socios, 2024)).toBe(2)
   expect(sociosPagados(socios, 2025)).toBe(0)
   expect(anosConCuotas(socios, 2026)).toEqual([2026, 2024, 2023])
})

it('calcula el informe de un año', () => {
   expect(informeAnual(socios, 2024)).toMatchObject({
      recaudado: 20, sociosPagados: 2, altas: 2, sinRenovar: [],
      porLugar: [{ lugar: 'Estanco', socios: 2, pagos: 1, importe: 20 }],
      cuotas: [{ IdCuota: 2, socios: [{ texto: '1º ANA GARCÍA', duplicadoDe: null }, { texto: '2º LUIS', duplicadoDe: null }] }],
   })
   expect(informeAnual(socios, 2025).sinRenovar.map(socio => socio.IdSocio)).toEqual([1, 10])
})

it('numera a los socios por orden de pago en el año y marca los duplicados', async () => {
   const cuota = (IdCuota, IdSocios, FechaPago) => ({ ...vieja, IdCuota, IdSocios, FechaPago })
   const cuotas = [cuota(1, '11', '10/3/2025'), cuota(2, '1,10', '9/2/2025'), cuota(3, '1', '1/12/2025')]
   const conCuotas = socios.map(socio => ({ ...socio, cuotas: cuotas.filter(c => c.IdSocios.split(',').includes(String(socio.IdSocio))) }))
   expect(informeAnual(conCuotas, 2025).cuotas.map(c => c.socios.map(s => [s.texto, s.duplicadoDe?.IdCuota])))
      .toEqual([[['1º ANA GARCÍA', undefined], ['2º LUIS', undefined]], [['3º EVA', undefined]], [['1º ANA GARCÍA', 2]]])

   respuestas['/socios'] = [200, conCuotas]
   abrir('/informes/2025')
   expect(await screen.findAllByText(/^Duplicado/)).toHaveLength(1)
   expect(screen.getByText('Duplicado: ya pagó en la cuota #2 (9/2/2025)').parentElement.className).toContain('text-red-600')
})

it('lista en mayúsculas a quienes no han renovado', async () => {
   const anterior = { ...vieja, FechaPago: `1/2/${new Date().getFullYear() - 1}` }
   respuestas['/socios'] = [200, [{ ...socios[0], cuotas: [anterior] }]]
   abrir('/informes')
   expect(await screen.findByRole('link', { name: 'ANA GARCÍA' })).toBeTruthy()
})

it('entiende los importes con formato español', () => {
   expect(['10', '10,50', '1.000,00 €', ''].map(Importe => importeDe({ Importe }))).toEqual([10, 10.5, 1000, 0])
})

it('el CSV escapa separadores y neutraliza fórmulas', () => {
   expect(crearCSV([['a;b', 'di "hola"', '=1+1', 10.5]])).toBe(`\uFEFF"a;b";"di ""hola""";"'=1+1";"10,5"`)
})

it('muestra el informe y cambia de año', async () => {
   abrir('/informes/2024')
   expect(await screen.findByText('Informe de cuotas 2024')).toBeTruthy()
   expect(screen.getByText('1º ANA GARCÍA')).toBeTruthy()
   expect(screen.getByText('2º LUIS')).toBeTruthy()
   fireEvent.change(screen.getByLabelText('Año'), { target: { value: '2023' } })
   expect(await screen.findByText('Informe de cuotas 2023')).toBeTruthy()
   expect(screen.getByText('1º ANA GARCÍA')).toBeTruthy()
})
