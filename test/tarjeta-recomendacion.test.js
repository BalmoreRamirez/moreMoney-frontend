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

import { estimarPagoDeCompra, clasificarPendientesTarjeta } from '../src/utils/tarjetaRecomendacion.js'

test('fecha de pago de una compra según su ciclo (corte 24, pago 18)', () => {
  const t = { dia_corte: 24, dia_pago: 18 }
  assert.equal(iso(estimarPagoDeCompra(t, '2026-10-13')), '2026-11-18')
  assert.equal(iso(estimarPagoDeCompra(t, '2026-10-24')), '2026-11-18')
  assert.equal(iso(estimarPagoDeCompra(t, '2026-10-25')), '2026-12-18')
  assert.equal(iso(estimarPagoDeCompra(t, '2026-12-28')), '2027-02-18')
  assert.equal(estimarPagoDeCompra(t, 'x'), null)
})

test('separa vencido, a pagar y en proceso como el calendario (caso real 2026-12-01)', () => {
  const t = { dia_corte: 24, dia_pago: 18 }
  const r = clasificarPendientesTarjeta(t, {
    compras: [
      { id: 1, fecha_compra: '2026-10-13', monto: 316.95 }, // pago 18 nov: vencido
      { id: 2, fecha_compra: '2026-10-24', monto: 10 },     // pago 18 nov: vencido
      { id: 3, fecha_compra: '2026-10-25', monto: 22.85 },  // pago 18 dic
      { id: 4, fecha_compra: '2026-11-03', monto: 2.1 },    // pago 18 dic
      { id: 5, fecha_compra: '2026-11-25', monto: 5 },      // en proceso
    ],
    cuotas: [
      { id: 'a', fecha: '2026-11-18', monto: 43.68 },       // vencida
      { id: 'b', fecha: '2026-12-18', monto: 43.68 },       // a pagar
      { id: 'c', fecha: '2027-01-18', monto: 43.68 },       // futura: no aparece
    ],
  }, new Date(2026, 11, 1))

  assert.deepEqual(r.vencido.compras.map(c => c.id), [1, 2])
  assert.deepEqual(r.aPagar.compras.map(c => c.id), [3, 4])
  assert.deepEqual(r.enProceso.compras.map(c => c.id), [5])
  assert.deepEqual(r.vencido.cuotas.map(c => c.id), ['a'])
  assert.deepEqual(r.aPagar.cuotas.map(c => c.id), ['b'])
  assert.equal(r.esDelCorteActual, true)
  assert.equal(iso(r.proximoPago), '2026-12-18')
})

test('si el pago del último corte ya pasó, el próximo pago es el del corte en proceso', () => {
  // corte 5, pago 20; hoy 25 dic: el pago del 20 dic ya pasó.
  const t = { dia_corte: 5, dia_pago: 20 }
  const r = clasificarPendientesTarjeta(t, {
    compras: [
      { id: 1, fecha_compra: '2026-11-30', monto: 50 },     // corte 5 dic, pago 20 dic: vencido
      { id: 2, fecha_compra: '2026-12-10', monto: 30 },     // en proceso (corte 5 ene, pago 20 ene)
    ],
    cuotas: [
      { id: 'a', fecha: '2026-12-20', monto: 10 },          // vencida
      { id: 'b', fecha: '2027-01-20', monto: 10 },          // próximo pago
    ],
  }, new Date(2026, 11, 25))

  assert.equal(r.esDelCorteActual, false)
  assert.equal(iso(r.proximoPago), '2027-01-20')
  assert.deepEqual(r.vencido.compras.map(c => c.id), [1])
  assert.deepEqual(r.vencido.cuotas.map(c => c.id), ['a'])
  assert.deepEqual(r.aPagar.compras, [])
  assert.deepEqual(r.enProceso.compras.map(c => c.id), [2])
  assert.deepEqual(r.enProceso.cuotas.map(c => c.id), ['b'])
})

test('una compra con pago hoy no está vencida', () => {
  const t = { dia_corte: 24, dia_pago: 18 }
  const r = clasificarPendientesTarjeta(t, { compras: [{ id: 1, fecha_compra: '2026-10-13', monto: 1 }] }, new Date(2026, 10, 18))
  assert.deepEqual(r.aPagar.compras.map(c => c.id), [1])
  assert.deepEqual(r.vencido.compras, [])
})

test('con el corte actual ya pagado, el próximo pago es el del corte en proceso con sus cuotas (caso DEMO QA)', () => {
  // corte 23, pago 17; hoy 1 dic: el pago del 17 dic ya se confirmó (no quedan pendientes en ese ciclo).
  const t = { dia_corte: 23, dia_pago: 17 }
  const r = clasificarPendientesTarjeta(t, {
    compras: [
      { id: 1, fecha_compra: '2026-11-28', monto: 30 },     // en proceso
      { id: 2, fecha_compra: '2026-12-01', monto: 12.75 },  // en proceso
    ],
    cuotas: [
      { id: 'tc', fecha: '2027-01-17', monto: 100 },        // pago de enero
      { id: 'cr', fecha: '2027-01-17', monto: 109 },        // pago de enero
      { id: 'lejana', fecha: '2027-02-17', monto: 100 },    // aún no corresponde
    ],
  }, new Date(2026, 11, 1))

  assert.equal(r.proximoEs, 'enProceso')
  assert.equal(iso(r.proximoPago), '2027-01-17')
  assert.deepEqual(r.aPagar.compras, [])
  assert.deepEqual(r.aPagar.cuotas, [])
  assert.deepEqual(r.enProceso.compras.map(c => c.id), [1, 2])
  assert.deepEqual(r.enProceso.cuotas.map(c => c.id), ['tc', 'cr'])
  assert.deepEqual(r.vencido.cuotas, [])
})

test('sin pendientes, el próximo pago es el del corte vigente (con $0)', () => {
  const t = { dia_corte: 24, dia_pago: 18 }
  const r = clasificarPendientesTarjeta(t, { compras: [], cuotas: [] }, new Date(2026, 11, 1))
  assert.equal(r.proximoEs, 'aPagar')
  assert.equal(iso(r.proximoPago), '2026-12-18')
})

test('con el corte a pagar vigente, sus cuotas del mes de pago no se mezclan con las del siguiente', () => {
  const t = { dia_corte: 24, dia_pago: 18 }
  const r = clasificarPendientesTarjeta(t, {
    compras: [{ id: 1, fecha_compra: '2026-11-03', monto: 2.1 }],
    cuotas: [
      { id: 'dic', fecha: '2026-12-18', monto: 43.68 },
      { id: 'ene', fecha: '2027-01-18', monto: 43.68 },
    ],
  }, new Date(2026, 11, 1))
  assert.equal(r.proximoEs, 'aPagar')
  assert.deepEqual(r.aPagar.cuotas.map(c => c.id), ['dic'])
  assert.deepEqual(r.enProceso.cuotas.map(c => c.id), ['ene'])
})
