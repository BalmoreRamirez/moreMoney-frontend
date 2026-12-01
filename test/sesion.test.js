import test from 'node:test'
import assert from 'node:assert/strict'
import { debeCerrarSesion } from '../src/utils/sesion.js'

const err = (status, url) => ({ response: { status }, config: { url } })

test('401 del login no cierra sesión', () => {
  assert.equal(debeCerrarSesion(err(401, '/auth/login')), false)
})
test('401 en otras rutas cierra sesión', () => {
  assert.equal(debeCerrarSesion(err(401, '/tarjetas')), true)
})
test('otros códigos o sin respuesta no cierran sesión', () => {
  assert.equal(debeCerrarSesion(err(500, '/tarjetas')), false)
  assert.equal(debeCerrarSesion(new Error('red')), false)
})
