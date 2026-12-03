import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateCreditSchedule } from '../src/utils/creditSchedule.js'

// SPEC-029 CA-05: la cuota final nunca falla ni queda negativa.
test('barrido de cronogramas: sin cuotas negativas y la suma de capitales iguala el capital', () => {
  for (const tipo of ['simple', 'compuesto']) {
    for (const capital of [0.05, 0.1, 0.5, 1, 3.33, 10, 99.99, 190, 1000, 12345.67]) {
      for (const tasa of [0, 0.005, 0.01, 0.02, 0.05, 0.1, 0.15]) {
        for (let n = 1; n <= 60; n++) {
          if (Math.round(capital * 100) < n) continue
          const r = calculateCreditSchedule({ capital, monthlyRate: tasa, installments: n, interestType: tipo })
          const etiqueta = `${tipo} ${capital}/${tasa}/${n}`
          assert.equal(r.rows.length, n, etiqueta)
          assert.ok(r.rows.every((x) => x.capital >= 0 && x.interest >= 0 && x.total >= 0), `negativa ${etiqueta}`)
          const suma = r.rows.reduce((s, x) => s + x.capital, 0)
          assert.ok(Math.abs(suma - capital) < 0.005, `suma ${etiqueta}`)
        }
      }
    }
  }
})
