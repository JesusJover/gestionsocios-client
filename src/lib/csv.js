// CSV para Excel en español: separado por ";", con coma decimal y BOM para las tildes
export function crearCSV(filas) {
   const celda = valor => {
      let texto = typeof valor === 'number' ? String(valor).replace('.', ',') : String(valor ?? '')
      // Que Excel no ejecute como fórmula lo que haya escrito alguien en una nota
      if (typeof valor !== 'number' && /^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`
      return `"${texto.replaceAll('"', '""')}"`
   }
   return '\uFEFF' + filas.map(fila => fila.map(celda).join(';')).join('\r\n')
}

export function descargarCSV(nombre, filas) {
   const url = URL.createObjectURL(new Blob([crearCSV(filas)], { type: 'text/csv;charset=utf-8' }))
   const enlace = document.createElement('a')
   enlace.href = url
   enlace.download = nombre
   enlace.click()
   setTimeout(() => URL.revokeObjectURL(url), 1000)
}
