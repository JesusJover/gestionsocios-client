// Las fechas vienen de la hoja como D/M/AAAA y la cuota vale por año natural

const anoDeFecha = fecha => Number(fecha?.split('/')[2]) || null

export const anoDe = cuota => anoDeFecha(cuota.FechaPago)

// Los importes llegan con el formato español de la hoja: "10", "10,50", "1.000,00 €"
export function importeDe(cuota) {
   return Number(cuota.Importe.replace(/[^\d,-]/g, '').replace(',', '.')) || 0
}

export function idsDe(cuota) {
   return cuota.IdSocios.split(',').map(id => parseInt(id))
}

// Año de la última cuota pagada por el socio, o null si no tiene ninguna
export function ultimoAnoPagado(socio) {
   return socio.cuotas.reduce((max, cuota) => Math.max(max, anoDe(cuota) ?? 0), 0) || null
}

// Todas las cuotas, sin repetir las que comparten varios socios
export function cuotasUnicas(socios) {
   return [...new Map(socios.flatMap(socio => socio.cuotas).map(cuota => [cuota.IdCuota, cuota])).values()]
}

const contarSocios = cuotas => new Set(cuotas.flatMap(idsDe)).size

export function sociosPagados(socios, ano) {
   return contarSocios(cuotasUnicas(socios).filter(cuota => anoDe(cuota) === ano))
}

// Años con alguna cuota, más el actual, del más reciente al más antiguo
export function anosConCuotas(socios, anoActual) {
   const anos = new Set([anoActual, ...cuotasUnicas(socios).map(anoDe).filter(Boolean)])
   return [...anos].sort((a, b) => b - a)
}

const sumar = cuotas => cuotas.reduce((total, cuota) => total + importeDe(cuota), 0)

// Para ordenar fechas D/M/AAAA
const ordenFecha = fecha => {
   const [dia, mes, ano] = fecha.split('/').map(Number)
   return ano * 10000 + mes * 100 + dia
}

export function informeAnual(socios, ano) {
   const cuotas = cuotasUnicas(socios)
      .filter(cuota => anoDe(cuota) === ano)
      .sort((a, b) => ordenFecha(a.FechaPago) - ordenFecha(b.FechaPago) || a.IdCuota - b.IdCuota)
   const pagoEn = (socio, ano) => socio.cuotas.some(cuota => anoDe(cuota) === ano)
   // Orden en que cada socio pagó por primera vez en el año: 1º, 2º, 3º...
   const orden = new Map([...new Set(cuotas.flatMap(idsDe))].map((id, i) => [id, i + 1]))
   const primeraCuota = id => cuotas.find(cuota => idsDe(cuota).includes(id))
   const lugares = [...new Set(cuotas.map(cuota => cuota.MetodoPago))].sort()

   return {
      ano,
      cuotas: cuotas.map(cuota => ({
         ...cuota,
         importe: importeDe(cuota),
         socios: idsDe(cuota).map(id => {
            const socio = socios.find(socio => socio.IdSocio === id)
            const nombre = socio ? `${socio.NombreTitular} ${socio.ApellidosTitular}`.trim().toUpperCase() : `SOCIO #${id}`
            const primera = primeraCuota(id)
            return {
               id,
               texto: `${orden.get(id)}º ${nombre}`,
               // Si ya había pagado este año, la cuota en la que lo hizo
               duplicadoDe: primera.IdCuota === cuota.IdCuota ? null : primera,
            }
         }),
      })),
      recaudado: sumar(cuotas),
      sociosPagados: contarSocios(cuotas),
      altas: socios.filter(socio => anoDeFecha(socio.FechaAlta) === ano).length,
      porLugar: lugares.map(lugar => {
         const suyas = cuotas.filter(cuota => cuota.MetodoPago === lugar)
         return { lugar: lugar || 'Sin indicar', socios: contarSocios(suyas), pagos: suyas.length, importe: sumar(suyas) }
      }),
      // Pagaron el año anterior pero no este
      sinRenovar: socios.filter(socio => pagoEn(socio, ano - 1) && !pagoEn(socio, ano)),
   }
}
