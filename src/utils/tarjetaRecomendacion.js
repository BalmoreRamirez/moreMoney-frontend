function fechaLocalConDia(year, monthIndex, dia) {
  const ultimoDia = new Date(year, monthIndex + 1, 0).getDate()
  return new Date(year, monthIndex, Math.min(dia, ultimoDia))
}

function diferenciaDias(fechaInicio, fechaFin) {
  const inicioUTC = Date.UTC(fechaInicio.getFullYear(), fechaInicio.getMonth(), fechaInicio.getDate())
  const finUTC = Date.UTC(fechaFin.getFullYear(), fechaFin.getMonth(), fechaFin.getDate())
  return Math.round((finUTC - inicioUTC) / 86_400_000)
}

/** Estima la fecha límite para una compra hecha hoy, siguiendo el ciclo del calendario. */
export function estimarPagoCompraHoy(tarjeta, ahora = new Date()) {
  const diaCorte = Number(tarjeta?.dia_corte)
  const diaPago = Number(tarjeta?.dia_pago)
  if (![diaCorte, diaPago].every(dia => Number.isInteger(dia) && dia >= 1 && dia <= 31)) {
    return { fechaPago: null, diasHastaPago: null }
  }

  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate())
  const corteMesActual = fechaLocalConDia(hoy.getFullYear(), hoy.getMonth(), diaCorte)
  const fechaCorte = hoy <= corteMesActual
    ? corteMesActual
    : fechaLocalConDia(hoy.getFullYear(), hoy.getMonth() + 1, diaCorte)

  // El calendario asocia al corte el pago de ese mes salvo que el día de pago
  // sea igual o anterior al corte; en ese caso el pago cae el mes siguiente.
  const desplazamientoPago = diaPago <= diaCorte ? 1 : 0
  const fechaPago = fechaLocalConDia(
    fechaCorte.getFullYear(),
    fechaCorte.getMonth() + desplazamientoPago,
    diaPago,
  )

  return { fechaPago, diasHastaPago: diferenciaDias(hoy, fechaPago) }
}

/**
 * Cortes de una tarjeta a la fecha dada: el último corte ocurrido (a pagar) y el siguiente
 * (en proceso), cada uno con su fecha de pago según el ciclo del calendario.
 */
export function calcularCortesTarjeta(tarjeta, ahora = new Date()) {
  const diaCorte = Number(tarjeta?.dia_corte)
  const diaPago = Number(tarjeta?.dia_pago)
  if (![diaCorte, diaPago].every(dia => Number.isInteger(dia) && dia >= 1 && dia <= 31)) return null

  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate())
  const corteMes = fechaLocalConDia(hoy.getFullYear(), hoy.getMonth(), diaCorte)
  const corteActual = hoy >= corteMes
    ? corteMes
    : fechaLocalConDia(hoy.getFullYear(), hoy.getMonth() - 1, diaCorte)
  const corteEnProceso = fechaLocalConDia(corteActual.getFullYear(), corteActual.getMonth() + 1, diaCorte)
  const desplazamiento = diaPago <= diaCorte ? 1 : 0
  const pagoDe = corte => fechaLocalConDia(corte.getFullYear(), corte.getMonth() + desplazamiento, diaPago)

  return {
    corteActual,
    pagoCorteActual: pagoDe(corteActual),
    corteEnProceso,
    pagoCorteEnProceso: pagoDe(corteEnProceso),
  }
}
