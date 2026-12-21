// Las fechas vienen de la hoja como D/M/AAAA y la cuota vale por año natural

export function anoDe(cuota) {
   return Number(cuota.FechaPago.split('/')[2]) || null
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

// Número de socios que han pagado cada año, del más reciente al más antiguo
export function resumenPorAno(socios) {
   const porAno = new Map()
   for (const cuota of cuotasUnicas(socios)) {
      const ano = anoDe(cuota)
      if (ano) porAno.set(ano, [...(porAno.get(ano) ?? []), cuota])
   }
   return [...porAno]
      .sort(([a], [b]) => b - a)
      .map(([ano, cuotas]) => ({ ano, socios: contarSocios(cuotas) }))
}

export function sociosPorLugar(socios, ano, lugar) {
   return contarSocios(cuotasUnicas(socios).filter(cuota => anoDe(cuota) === ano && cuota.MetodoPago === lugar))
}
