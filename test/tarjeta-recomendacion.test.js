import assert from 'node:assert/strict'
import { test } from 'node:test'
import { estimarPagoCompraHoy } from '../src/utils/tarjetaRecomendacion.js'

const dias = (corte, pago, y, m, d) =>
  estimarPagoCompraHoy({ dia_corte: corte, dia_pago: pago }, new Date(y, m - 1, d)).diasHastaPago
const iso = f => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
const pago = (corte, pagoDia, y, m, d) =>
  iso(estimarPagoCompraHoy({ dia_corte: corte, dia_pago: pagoDia }, new Date(y, m - 1, d)).fechaPago)

test('casos de las tarjetas reales el 2026-12-01', () => {
  assert.equal(dias(24, 18, 2026, 12, 1), 48) // agricola clásica: Mejor hoy · 48 días
  assert.equal(dias(24, 14, 2026, 12, 1), 44) // BAC2
  assert.equal(dias(18, 10, 2026, 12, 1), 40) // BAC1
  assert.equal(dias(10, 7, 2026, 12, 1), 37)  // Promerica
  assert.equal(dias(2, 2, 2026, 12, 1), 32)   // xd
  assert.equal(dias(6, 1, 2026, 12, 1), 31)   // gold
})

test('pago en el mismo mes cuando dia_pago > dia_corte', () => {
  assert.equal(pago(5, 20, 2026, 12, 1), '2026-12-20')
})

test('hoy igual al día de corte entra en ese corte', () => {
  assert.equal(pago(10, 25, 2026, 12, 10), '2026-12-25')
  assert.equal(pago(10, 25, 2026, 12, 11), '2027-01-25')
})

test('días inexistentes se limitan al fin de mes', () => {
  // corte 31 -> 28 feb; pago 15 <= 31 cae en marzo
  assert.equal(pago(31, 15, 2026, 2, 1), '2026-03-15')
  assert.equal(dias(31, 15, 2026, 2, 1), 42)
  assert.equal(pago(31, 15, 2026, 2, 1), '2026-03-15')
})

test('pago 31 en febrero se limita al 28', () => {
  assert.equal(pago(1, 31, 2026, 1, 2), '2026-02-28')
})

test('datos inválidos no producen estimación', () => {
  assert.equal(dias(null, 5, 2026, 12, 1), null)
  assert.equal(dias(0, 5, 2026, 12, 1), null)
})

import { calcularCortesTarjeta } from '../src/utils/tarjetaRecomendacion.js'

test('cortes y pagos de las tarjetas reales el 2026-12-01', () => {
  const c = calcularCortesTarjeta({ dia_corte: 24, dia_pago: 18 }, new Date(2026, 11, 1))
  assert.equal(iso(c.corteActual), '2026-11-24')
  assert.equal(iso(c.pagoCorteActual), '2026-12-18')
  assert.equal(iso(c.corteEnProceso), '2026-12-24')
  assert.equal(iso(c.pagoCorteEnProceso), '2027-01-18')
})

test('cortes con pago en el mismo mes y cambio de año', () => {
  const c = calcularCortesTarjeta({ dia_corte: 5, dia_pago: 20 }, new Date(2027, 0, 3))
  assert.equal(iso(c.corteActual), '2026-12-05')
  assert.equal(iso(c.pagoCorteActual), '2026-12-20')
  assert.equal(iso(c.corteEnProceso), '2027-01-05')
  assert.equal(iso(c.pagoCorteEnProceso), '2027-01-20')
})

test('cortes en día de corte inexistente (31) y hoy igual al corte', () => {
  const c = calcularCortesTarjeta({ dia_corte: 31, dia_pago: 15 }, new Date(2026, 1, 28))
  assert.equal(iso(c.corteActual), '2026-02-28')
  assert.equal(iso(c.corteEnProceso), '2026-03-31')
  assert.equal(iso(c.pagoCorteActual), '2026-03-15')
  assert.equal(calcularCortesTarjeta({ dia_corte: null, dia_pago: 5 }), null)
})
