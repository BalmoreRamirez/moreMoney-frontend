import test from 'node:test'
import assert from 'node:assert/strict'
import { ref } from 'vue'
import { buildFormRules } from '../src/utils/formValidation.js'

// Ejecuta cada regla de un campo y devuelve los nombres de las que fallan.
function fallos(schema, campo, valor) {
  const rules = buildFormRules(ref({}), schema).value[campo]
  return Object.entries(rules).filter(([, r]) => !(r.$validator ?? r)(valor)).map(([n]) => n)
}

test('optionalRanges acepta vacío, 0 y positivos; rechaza negativos, texto y 3 decimales', () => {
  const s = { optionalRanges: { x: 'El saldo' } }
  for (const v of ['', null, 0, '0', 25, '25.5']) assert.deepEqual(fallos(s, 'x', v), [], String(v))
  assert.deepEqual(fallos(s, 'x', -1), ['minValue'])
  assert.ok(fallos(s, 'x', 'abc').includes('decimal'))
  assert.deepEqual(fallos(s, 'x', 1.234), ['twoDecimalPlaces'])
})

test('optionalPositive acepta vacío y >= 0.01; rechaza 0', () => {
  const s = { optionalPositive: { x: 'El precio' } }
  for (const v of ['', null, 0.01, 5]) assert.deepEqual(fallos(s, 'x', v), [], String(v))
  assert.deepEqual(fallos(s, 'x', 0), ['positive'])
})

test('conditionalRequired solo exige cuando se cumple la condición', () => {
  let cuando = false
  const s = { conditionalRequired: { x: { label: 'La cuenta', when: () => cuando } } }
  assert.deepEqual(fallos(s, 'x', ''), [])
  cuando = true
  assert.deepEqual(fallos(s, 'x', ''), ['required'])
  assert.deepEqual(fallos(s, 'x', 3), [])
})

test('conditionalPositive y conditionalInteger evalúan solo con la condición activa', () => {
  const sp = { conditionalPositive: { x: { label: 'El monto', when: () => true } } }
  assert.deepEqual(fallos(sp, 'x', 10), [])
  assert.ok(fallos(sp, 'x', 0).includes('positive'))
  const si = { conditionalInteger: { x: { label: 'Cuotas', when: () => true, min: 1, max: 12 } } }
  assert.deepEqual(fallos(si, 'x', 6), [])
  assert.deepEqual(fallos(si, 'x', 13), ['maxValue'])
  assert.ok(fallos(si, 'x', 0).includes('minValue'))
  const off = { conditionalInteger: { x: { label: 'Cuotas', when: () => false, min: 1, max: 12 } } }
  assert.deepEqual(fallos(off, 'x', 99), [])
})
