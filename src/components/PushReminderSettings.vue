<template>
  <button
      v-if="supported"
      class="topbar-icon-btn push-reminder-trigger"
      type="button"
      :aria-label="active ? 'Administrar recordatorios de pago' : 'Activar recordatorios de pago'"
      :title="active ? 'Administrar recordatorios de pago' : 'Activar recordatorios de pago'"
      @click="openSettings"
    >
      <span class="material-symbols-outlined text-[18px]">{{ active ? 'notifications_active' : 'notifications' }}</span>
  </button>

    <Teleport to="body">
      <div v-if="showDialog" class="push-dialog-backdrop" @click.self="closeDialog" @keydown.esc="closeDialog">
        <section class="push-dialog" role="dialog" aria-modal="true" aria-labelledby="push-title">
          <div class="push-dialog-icon">
            <span class="material-symbols-outlined">{{ active ? 'notifications_active' : 'notifications' }}</span>
          </div>
          <h2 id="push-title">Recordatorios de pago</h2>
          <p v-if="active">Recibirás un aviso el día anterior y el día del vencimiento, a las 8:00 a. m. hora de El Salvador.</p>
          <p v-else>Recibe un aviso el día anterior y el día del vencimiento, a las 8:00 a. m. hora de El Salvador. Los mensajes no muestran importes ni nombres financieros.</p>
          <p v-if="iosNeedsInstall" class="push-dialog-note">Instala MoreMoney en la pantalla de inicio para activar notificaciones en iPhone o iPad.</p>
          <p v-else-if="permissionDenied" class="push-dialog-note">Las notificaciones están bloqueadas en el navegador. Permítelas en la configuración del sitio y vuelve a intentarlo.</p>
          <p v-else-if="!serverReady" class="push-dialog-note">El servidor todavía no tiene configurado el envío de notificaciones.</p>
          <p v-if="errorMessage" class="push-dialog-error" role="alert">{{ errorMessage }}</p>
          <div class="push-dialog-actions">
            <button class="btn-ghost flex-1" type="button" @click="closeDialog">Cerrar</button>
            <button
              v-if="active"
              class="btn-ghost flex-1"
              type="button"
              :disabled="loading"
              @click="disableNotifications"
            >{{ loading ? 'Guardando…' : 'Desactivar' }}</button>
            <button
              v-else
              class="btn-brand flex-1"
              type="button"
              :disabled="loading || !serverReady || iosNeedsInstall || permissionDenied"
              @click="enableNotifications"
            >{{ loading ? 'Activando…' : 'Activar' }}</button>
          </div>
        </section>
      </div>
  </Teleport>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import api from '../utils/api'

const supported = ref(false)
const serverReady = ref(false)
const active = ref(false)
const loading = ref(false)
const showDialog = ref(false)
const errorMessage = ref('')
const publicKey = ref('')
let subscription = null

const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
const iosNeedsInstall = computed(() => isIos && !isStandalone())
const permissionDenied = computed(() => supported.value && Notification.permission === 'denied')

function decodeVapidKey(key) {
  const padded = key + '='.repeat((4 - key.length % 4) % 4)
  const binary = window.atob(padded.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(binary, character => character.charCodeAt(0))
}

async function loadState() {
  try {
    const { data } = await api.get('/notificaciones/vapid-public-key')
    publicKey.value = data.publicKey
    serverReady.value = Boolean(publicKey.value)
  } catch {
    serverReady.value = false
  }
  const registration = await navigator.serviceWorker.getRegistration()
  if (registration) {
    subscription = await registration.pushManager.getSubscription()
    active.value = Boolean(subscription)
  }
}

function openSettings() {
  errorMessage.value = ''
  showDialog.value = true
}

function closeDialog() {
  if (!loading.value) showDialog.value = false
}

async function enableNotifications() {
  if (loading.value) return
  errorMessage.value = ''
  if (!serverReady.value || !publicKey.value) return
  loading.value = true
  let nuevaSuscripcion = false
  try {
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') {
      errorMessage.value = 'No se concedió permiso para mostrar notificaciones.'
      return
    }
    const registration = await navigator.serviceWorker.ready
    subscription = await registration.pushManager.getSubscription()
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeVapidKey(publicKey.value) })
      nuevaSuscripcion = true
    }
    await api.post('/notificaciones/suscripciones', subscription.toJSON())
    active.value = true
    showDialog.value = false
  } catch (error) {
    if (nuevaSuscripcion && subscription) {
      await subscription.unsubscribe().catch(() => {})
      subscription = null
      active.value = false
    }
    errorMessage.value = error.response?.data?.error || 'No se pudieron activar los recordatorios. Inténtalo de nuevo.'
  } finally {
    loading.value = false
  }
}

async function disableNotifications() {
  if (loading.value || !subscription) return
  loading.value = true
  errorMessage.value = ''
  try {
    await api.delete('/notificaciones/suscripciones', { data: { endpoint: subscription.endpoint } })
    await subscription.unsubscribe()
    subscription = null
    active.value = false
    showDialog.value = false
  } catch (error) {
    errorMessage.value = error.response?.data?.error || 'No se pudo desactivar esta suscripción.'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  supported.value = 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator
  if (supported.value) await loadState()
})
</script>

<style scoped>
.push-reminder-trigger {
  display: inline-flex;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  color: var(--color-text-secondary);
  cursor: pointer;
}
.push-reminder-trigger:hover, .push-reminder-trigger:focus-visible {
  border-color: var(--color-brand-border);
  background: var(--color-brand-light);
  color: var(--color-brand-strong);
}
.push-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 20px;
  background: var(--color-overlay);
  backdrop-filter: blur(4px);
}
.push-dialog {
  width: min(100%, 380px);
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: 22px;
  background: var(--color-surface);
  color: var(--color-text-primary);
  box-shadow: var(--shadow-float);
}
.push-dialog-icon {
  display: grid;
  width: 44px;
  height: 44px;
  margin-bottom: 16px;
  place-items: center;
  border-radius: 14px;
  background: var(--color-brand-light);
  color: var(--color-brand-strong);
}
.push-dialog h2 { font-size: 17px; font-weight: 700; }
.push-dialog p { margin-top: 8px; color: var(--color-text-secondary); font-size: 14px; line-height: 1.6; }
.push-dialog-note { color: var(--color-alert-text) !important; }
.push-dialog-error { color: var(--color-danger) !important; }
.push-dialog-actions { display: flex; gap: 10px; margin-top: 20px; }
.push-dialog-actions button { min-height: 42px; }
</style>
