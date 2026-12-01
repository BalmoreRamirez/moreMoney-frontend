import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../utils/api'

export const useTarjetasStore = defineStore('tarjetas', () => {
  const tarjetas    = ref([])
  const tarjeta     = ref(null)
  const todas       = ref([])
  const total       = ref(0)
  const page        = ref(1)
  const totalPages  = ref(1)
  const loading     = ref(false)
  const error       = ref(null)

  async function fetchTarjetas(p = 1) {
    loading.value = true
    error.value   = null
    try {
      const { data } = await api.get('/tarjetas', { params: { page: p } })
      tarjetas.value   = data.data
      total.value      = data.total
      page.value       = data.page
      totalPages.value = data.totalPages
    } catch (e) {
      error.value = e.response?.data?.error || 'Error al cargar tarjetas'
    } finally {
      loading.value = false
    }
  }

  // Todas las tarjetas (sin paginar) para comparaciones entre tarjetas, como la recomendación.
  async function fetchTodas() {
    try {
      const { data } = await api.get('/tarjetas', { params: { page: 1, limit: 100 } })
      todas.value = data.data
    } catch {
      todas.value = []
    }
  }

  async function fetchTarjeta(id) {
    loading.value = true
    error.value   = null
    tarjeta.value = null
    try {
      const { data } = await api.get(`/tarjetas/${id}`)
      tarjeta.value = data
    } catch (e) {
      error.value = e.response?.data?.error || 'Error al cargar tarjeta'
    } finally {
      loading.value = false
    }
  }

  async function createTarjeta(payload) {
    const { data } = await api.post('/tarjetas', payload)
    await Promise.all([fetchTarjetas(page.value), fetchTodas()])
    return data
  }

  async function updateTarjeta(id, payload) {
    const { data } = await api.put(`/tarjetas/${id}`, payload)
    await Promise.all([fetchTarjetas(page.value), fetchTodas()])
    return data
  }

  async function deleteTarjeta(id) {
    await api.delete(`/tarjetas/${id}`)
    await Promise.all([fetchTarjetas(page.value), fetchTodas()])
  }

  return { tarjetas, tarjeta, todas, total, page, totalPages, loading, error,
           fetchTarjetas, fetchTodas, fetchTarjeta, createTarjeta, updateTarjeta, deleteTarjeta }
})
