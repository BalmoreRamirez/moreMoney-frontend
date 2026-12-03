import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../utils/api'
import { useCuentasStore } from './cuentas'
import { useTarjetasStore } from './tarjetas'

export const useCreditosStore = defineStore('creditos', () => {
  const creditos = ref([])
  const credito  = ref(null)
  const loading  = ref(false)
  const error    = ref(null)

  async function fetchCreditos(params = {}) {
    loading.value = true
    error.value   = null
    try {
      const { data } = await api.get('/creditos', { params })
      creditos.value = data.data
    } catch (e) {
      error.value = e.response?.data?.error || 'Error al cargar créditos'
    } finally {
      loading.value = false
    }
  }

  async function fetchCredito(id) {
    loading.value = true
    error.value   = null
    try {
      const { data } = await api.get(`/creditos/${id}`)
      credito.value = data
    } catch (e) {
      error.value = e.response?.data?.error || 'Error al cargar crédito'
    } finally {
      loading.value = false
    }
  }

  async function createCredito(payload) {
    const { data } = await api.post('/creditos', payload)
    await Promise.all([fetchCreditos(), useCuentasStore().fetchCuentas(), useTarjetasStore().fetchTodas()])
    return data
  }

  async function updateCredito(id, payload) {
    const { data } = await api.put(`/creditos/${id}`, payload)
    await Promise.all([fetchCreditos(), useCuentasStore().fetchCuentas(), useTarjetasStore().fetchTodas()])
    return data
  }

  async function deleteCredito(id) {
    await api.delete(`/creditos/${id}`)
    await Promise.all([fetchCreditos(), useCuentasStore().fetchCuentas(), useTarjetasStore().fetchTodas()])
  }

  async function pagarCuota(creditoId, cuotaId, payload) {
    const { data } = await api.post(`/creditos/${creditoId}/cuotas/${cuotaId}/pagar`, payload)
    credito.value = data
    await useCuentasStore().fetchCuentas()
    return data
  }

  return {
    creditos, credito, loading, error,
    fetchCreditos, fetchCredito, createCredito, updateCredito, deleteCredito, pagarCuota,
  }
})
