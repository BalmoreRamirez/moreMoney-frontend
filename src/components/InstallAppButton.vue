<template>
  <button
      v-if="visible"
      class="topbar-icon-btn install-app-trigger"
      type="button"
      :aria-label="isIos ? 'Cómo instalar MoreMoney' : 'Instalar MoreMoney'"
      :title="isIos ? 'Cómo instalar MoreMoney' : 'Instalar MoreMoney'"
      @click="installOrExplain"
    >
      <span class="material-symbols-outlined text-[18px]">{{ isIos ? 'ios_share' : 'install_mobile' }}</span>
  </button>

    <Teleport to="body">
      <div v-if="showHelp" class="install-dialog-backdrop" @click.self="showHelp = false" @keydown.esc="showHelp = false">
        <section class="install-dialog" role="dialog" aria-modal="true" aria-labelledby="install-title">
          <div class="install-dialog-icon">
            <span class="material-symbols-outlined">{{ isIos ? 'ios_share' : 'install_mobile' }}</span>
          </div>
          <h2 id="install-title">Instalar MoreMoney</h2>
          <p v-if="isIos">En Safari, toca <strong>Compartir</strong> y elige <strong>Añadir a pantalla de inicio</strong>.</p>
          <p v-else>Usa la opción <strong>Instalar aplicación</strong> del menú de tu navegador para añadir MoreMoney a tu dispositivo.</p>
          <button class="btn-brand install-dialog-close" type="button" @click="showHelp = false">Entendido</button>
        </section>
      </div>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const installPrompt = ref(null)
const showHelp = ref(false)
const isStandalone = ref(false)
const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const visible = computed(() => !isStandalone.value && (Boolean(installPrompt.value) || isIos))

function updateStandalone() {
  isStandalone.value = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}

function onBeforeInstall(event) {
  event.preventDefault()
  installPrompt.value = event
}

function onInstalled() {
  installPrompt.value = null
  isStandalone.value = true
}

async function installOrExplain() {
  if (installPrompt.value) {
    await installPrompt.value.prompt()
    await installPrompt.value.userChoice
    installPrompt.value = null
    return
  }
  showHelp.value = true
}

onMounted(() => {
  updateStandalone()
  window.matchMedia('(display-mode: standalone)').addEventListener('change', updateStandalone)
  window.addEventListener('beforeinstallprompt', onBeforeInstall)
  window.addEventListener('appinstalled', onInstalled)
})

onBeforeUnmount(() => {
  window.matchMedia('(display-mode: standalone)').removeEventListener('change', updateStandalone)
  window.removeEventListener('beforeinstallprompt', onBeforeInstall)
  window.removeEventListener('appinstalled', onInstalled)
})
</script>

<style scoped>
.install-app-trigger {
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
.install-app-trigger:hover, .install-app-trigger:focus-visible {
  border-color: var(--color-brand-border);
  background: var(--color-brand-light);
  color: var(--color-brand-strong);
}
.install-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 20px;
  background: var(--color-overlay);
  backdrop-filter: blur(4px);
}
.install-dialog {
  width: min(100%, 360px);
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: 22px;
  background: var(--color-surface);
  color: var(--color-text-primary);
  box-shadow: var(--shadow-float);
}
.install-dialog-icon {
  display: grid;
  width: 44px;
  height: 44px;
  margin-bottom: 16px;
  place-items: center;
  border-radius: 14px;
  background: var(--color-brand-light);
  color: var(--color-brand-strong);
}
.install-dialog h2 { font-size: 17px; font-weight: 700; }
.install-dialog p { margin-top: 8px; color: var(--color-text-secondary); font-size: 14px; line-height: 1.6; }
.install-dialog strong { color: var(--color-text-primary); }
.install-dialog-close { width: 100%; margin-top: 20px; }
</style>
