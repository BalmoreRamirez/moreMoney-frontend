// Espejo de backend/src/utils/fechasCuotas.js y cronogramaCredito.js (SPEC-029).
function ultimoDia(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()
}

function fechaIso(year, monthIndex, dia) {
  const base = new Date(Date.UTC(year, monthIndex, 1))
  const y = base.getUTCFullYear()
  const m = base.getUTCMonth()
  return new Date(Date.UTC(y, m, Math.min(dia, ultimoDia(y, m)))).toISOString().slice(0, 10)
}

/** Banco: una cuota por mes desde la fecha de inicio (día ajustado a fin de mes). */
export function fechasCuotasBanco(fechaInicio, totalCuotas) {
  const [year, month, day] = String(fechaInicio).slice(0, 10).split('-').map(Number)
  return Array.from({ length: totalCuotas }, (_, i) => fechaIso(year, month - 1 + i + 1, day))
}

/** Tarjeta: cada cuota vence en el día de pago del corte que la incluye (DEC-007). */
export function fechasCuotasTarjeta(fechaCompra, diaCorte, diaPago, totalCuotas) {
  const [year, month, day] = String(fechaCompra).slice(0, 10).split('-').map(Number)
  const monthIndex = month - 1
  const corteMismoMes = day <= Math.min(diaCorte, ultimoDia(year, monthIndex))
  const corteMonth = monthIndex + (corteMismoMes ? 0 : 1)
  const primerPagoMonth = corteMonth + (diaPago <= diaCorte ? 1 : 0)
  return Array.from({ length: totalCuotas }, (_, i) => fechaIso(year, primerPagoMonth + i, diaPago))
}

/** Fecha civil legible sin desfase de zona horaria (YYYY-MM-DD → 03/12/2026). */
export function formatFechaCorta(valor) {
  if (!valor) return '—'
  const [y, m, d] = String(valor).slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}
