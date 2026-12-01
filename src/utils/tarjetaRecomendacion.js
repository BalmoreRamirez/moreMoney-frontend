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

const isoLocal = fecha => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`

/** Fecha de pago estimada de una compra hecha en `fechaIso` (YYYY-MM-DD), según el ciclo del calendario. */
export function estimarPagoDeCompra(tarjeta, fechaIso) {
  const diaCorte = Number(tarjeta?.dia_corte)
  const diaPago = Number(tarjeta?.dia_pago)
  const partes = String(fechaIso ?? '').slice(0, 10).split('-').map(Number)
  if (partes.length !== 3 || partes.some(n => !Number.isInteger(n))) return null
  if (![diaCorte, diaPago].every(dia => Number.isInteger(dia) && dia >= 1 && dia <= 31)) return null

  const [year, month, day] = partes
  const corteMes = fechaLocalConDia(year, month - 1, diaCorte)
  const compra = new Date(year, month - 1, day)
  const corte = compra <= corteMes ? corteMes : fechaLocalConDia(year, month, diaCorte)
  return fechaLocalConDia(corte.getFullYear(), corte.getMonth() + (diaPago <= diaCorte ? 1 : 0), diaPago)
}

/**
 * Reparte lo pendiente de una tarjeta en: vencido (su pago ya pasó), a pagar (próximo pago)
 * y en proceso (compras posteriores al último corte). `compras` usa `fecha_compra`; `cuotas` usa `fecha`.
 */
export function clasificarPendientesTarjeta(tarjeta, { compras = [], cuotas = [] } = {}, ahora = new Date()) {
  const cortes = calcularCortesTarjeta(tarjeta, ahora)
  if (!cortes) return null

  const hoy = isoLocal(new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()))
  const corteActual = isoLocal(cortes.corteActual)
  const finDeMes = fecha => isoLocal(new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0))
  // El pago del último corte sigue vigente si es hoy o posterior; si ya pasó, solo queda el del corte en proceso.
  const esDelCorteActual = isoLocal(cortes.pagoCorteActual) >= hoy
  const finMesPagoActual = finDeMes(cortes.pagoCorteActual)
  const finMesPagoEnProceso = finDeMes(cortes.pagoCorteEnProceso)

  const resultado = {
    cortes,
    esDelCorteActual,
    vencido: { compras: [], cuotas: [] },
    aPagar: { compras: [], cuotas: [] },
    enProceso: { compras: [], cuotas: [] },
  }

  for (const compra of compras) {
    const fecha = String(compra.fecha_compra).slice(0, 10)
    if (fecha > corteActual) {
      resultado.enProceso.compras.push(compra)
      continue
    }
    const pago = estimarPagoDeCompra(tarjeta, fecha)
    resultado[isoLocal(pago) < hoy ? 'vencido' : 'aPagar'].compras.push(compra)
  }

  // Las cuotas se asignan por el mes de su vencimiento, igual que el calendario.
  for (const cuota of cuotas) {
    const fecha = String(cuota.fecha).slice(0, 10)
    if (fecha < hoy) resultado.vencido.cuotas.push(cuota)
    else if (esDelCorteActual && fecha <= finMesPagoActual) resultado.aPagar.cuotas.push(cuota)
    else if (fecha > (esDelCorteActual ? finMesPagoActual : hoy) && fecha <= finMesPagoEnProceso) resultado.enProceso.cuotas.push(cuota)
  }

  // Próximo pago: el del corte a pagar si aún tiene algo pendiente; si no, el del corte en proceso.
  const aPagarTieneAlgo = resultado.aPagar.compras.length + resultado.aPagar.cuotas.length > 0
  const enProcesoTieneAlgo = resultado.enProceso.compras.length + resultado.enProceso.cuotas.length > 0
  resultado.proximoEs = aPagarTieneAlgo || (esDelCorteActual && !enProcesoTieneAlgo) ? 'aPagar' : 'enProceso'
  resultado.proximoPago = resultado.proximoEs === 'aPagar' ? cortes.pagoCorteActual : cortes.pagoCorteEnProceso

  return resultado
}
