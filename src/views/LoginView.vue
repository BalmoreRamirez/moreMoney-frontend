<template>
  <div class="login-root">

    <!-- ── Panel izquierdo (branding) ──────────────────────── -->
    <div class="left-panel">
      <!-- Círculos decorativos de fondo -->
      <div class="deco-circle deco-circle--1" />
      <div class="deco-circle deco-circle--2" />
      <div class="deco-circle deco-circle--3" />

      <!-- Iconos flotantes decorativos -->
      <span class="float-icon" style="top:12%;left:8%;font-size:42px;opacity:.07">account_balance</span>
      <span class="float-icon" style="top:22%;right:10%;font-size:28px;opacity:.06">credit_card</span>
      <span class="float-icon" style="bottom:28%;left:12%;font-size:36px;opacity:.06">trending_up</span>
      <span class="float-icon" style="bottom:15%;right:8%;font-size:30px;opacity:.07">savings</span>
      <span class="float-icon" style="top:48%;left:6%;font-size:22px;opacity:.05">payments</span>
      <span class="float-icon" style="top:38%;right:6%;font-size:22px;opacity:.05">bar_chart</span>

      <!-- Contenido central del branding -->
      <div class="left-content">
        <!-- Logo -->
        <div class="logo-wrap">
          <div class="logo-icon">
            <span class="material-symbols-outlined" style="font-size:28px;color:var(--color-brand-strong)">account_balance</span>
          </div>
          <span class="logo-text">moreMoney</span>
        </div>

        <h2 class="brand-headline">Tu dinero,<br>bajo control.</h2>
        <p class="brand-sub">Gestiona tarjetas, préstamos, inversiones<br>y cuentas desde un solo lugar.</p>

      </div>
    </div>

    <!-- ── Panel derecho (formulario) ─────────────────────── -->
    <div class="right-panel">
      <div class="login-install">
        <InstallAppButton />
      </div>
      <div class="form-box fintech-card px-6 py-8 sm:px-8 sm:py-9">
        <div class="mobile-brand" aria-label="moreMoney">
          <div class="mobile-brand-icon">
            <span class="material-symbols-outlined" aria-hidden="true">account_balance</span>
          </div>
          <span class="mobile-brand-name">moreMoney</span>
        </div>

        <!-- Cabecera del form -->
        <div class="form-header">
          <h1 class="form-title">Bienvenido</h1>
          <p class="form-subtitle">Ingresa tus credenciales para continuar</p>
        </div>

        <!-- Form -->
        <form class="login-form" aria-label="Iniciar sesión" novalidate @submit.prevent="handleLogin">

          <!-- Usuario -->
          <div class="field">

            <div class="input-wrap" :class="{ focused: focusedField === 'usuario', invalid: v$.usuario.$error }">
              <span class="material-symbols-outlined input-icon" aria-hidden="true">person</span>
              <FloatLabel variant="on" class="block w-full"><input
                v-model="form.usuario"
                id="login-usuario"
                type="text"
                autocomplete="username"
                class="login-input" :class="{ 'p-filled': form.usuario !== '' && form.usuario != null }"
                required
                :aria-invalid="v$.usuario.$error"
                :aria-describedby="v$.usuario.$error ? 'login-usuario-error' : undefined"
                @focus="focusedField = 'usuario'"
                @blur="focusedField = null"
              /><label for="login-usuario" class="text-xs">Usuario<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            </div>
            <p v-if="v$.usuario.$error" id="login-usuario-error" class="field-error" role="alert">{{ v$.usuario.$errors[0].$message }}</p>
          </div>

          <!-- Contraseña -->
          <div class="field">

            <div class="input-wrap has-toggle" :class="{ focused: focusedField === 'contrasena', invalid: v$.contrasena.$error }">
              <span class="material-symbols-outlined input-icon" aria-hidden="true">lock</span>
              <FloatLabel variant="on" class="block w-full"><input
                v-model="form.contrasena"
                id="login-contrasena"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                class="login-input" :class="{ 'p-filled': form.contrasena !== '' && form.contrasena != null }"
                required
                :aria-invalid="v$.contrasena.$error"
                :aria-describedby="v$.contrasena.$error ? 'login-contrasena-error' : undefined"
                @focus="focusedField = 'contrasena'"
                @blur="focusedField = null"
              /><label for="login-contrasena" class="text-xs">Contraseña<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
              <button
                type="button"
                class="toggle-pw"
                :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                :aria-pressed="showPassword"
                @click="showPassword = !showPassword"
              >
                <span class="material-symbols-outlined" aria-hidden="true" style="font-size:18px">
                  {{ showPassword ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
            <p v-if="v$.contrasena.$error" id="login-contrasena-error" class="field-error" role="alert">{{ v$.contrasena.$errors[0].$message }}</p>
          </div>

          <!-- Error -->
          <div v-if="errorMsg" class="error-msg" role="alert" aria-live="polite">
            <span class="material-symbols-outlined" style="font-size:16px">error</span>
            {{ errorMsg }}
          </div>

          <!-- Submit -->
          <button type="submit" :disabled="loading" class="submit-btn">
            <span v-if="loading" class="material-symbols-outlined animate-spin" style="font-size:18px">progress_activity</span>
            <span>{{ loading ? 'Ingresando…' : 'Ingresar' }}</span>
          </button>
        </form>

      </div>
    </div>
  </div>
</template>

<script setup>
import { useVuelidate } from '@vuelidate/core'
import { required, helpers } from '@vuelidate/validators'
import { computed } from 'vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import InstallAppButton from '../components/InstallAppButton.vue'

const router    = useRouter()
const authStore = useAuthStore()

const form          = ref({ usuario: '', contrasena: '' })
const rules = computed(() => ({
  usuario: { required: helpers.withMessage('El usuario es obligatorio.', required) },
  contrasena: { required: helpers.withMessage('La contraseña es obligatoria.', required) },
}))
const v$ = useVuelidate(rules, form)
const errorMsg      = ref('')
const loading       = ref(false)
const showPassword  = ref(false)
const focusedField  = ref(null)

async function handleLogin() {
  errorMsg.value = ''
  if (!(await v$.value.$validate())) return
  loading.value = true
  try {
    await authStore.login(form.value)
    router.push({ name: 'dashboard' })
  } catch {
    errorMsg.value = 'Credenciales inválidas. Intenta de nuevo.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* ── Layout ────────────────────────────────────────────── */
.login-root {
  display: flex;
  min-height: 100vh;
  min-height: 100dvh;
  background: var(--color-primary);
}

/* ── Panel izquierdo ─────────────────────────────────── */
.left-panel {
  position: relative;
  display: none;
  flex: 1;
  overflow: hidden;
  background: var(--color-brand-light);
}
@media (min-width: 900px) { .left-panel { display: flex; align-items: center; justify-content: center; } }

.deco-circle {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}
.deco-circle--1 {
  width: 420px; height: 420px;
  top: -100px; right: -80px;
  background: color-mix(in srgb, var(--color-brand) 12%, transparent);
}
.deco-circle--2 {
  width: 280px; height: 280px;
  bottom: -60px; left: -60px;
  background: color-mix(in srgb, var(--color-brand) 8%, transparent);
}
.deco-circle--3 {
  width: 180px; height: 180px;
  top: 42%; left: 55%;
  background: color-mix(in srgb, var(--color-brand) 6%, transparent);
}

.float-icon {
  font-family: 'Material Symbols Outlined';
  position: absolute;
  pointer-events: none;
  color: var(--color-brand-strong);
}

/* ── Contenido branding ─────────────────────────────── */
.left-content {
  position: relative;
  z-index: 2;
  padding: 48px;
  max-width: 420px;
}

.logo-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 48px;
}
.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px; height: 44px;
  border-radius: 12px;
  background: var(--sidebar-logo-icon-bg);
  border: 1px solid var(--sidebar-active-border);
}
.logo-text {
  font-size: 20px;
  font-weight: 800;
  color: var(--color-text-primary);
  letter-spacing: -0.02em;
}

.brand-headline {
  font-size: 40px;
  font-weight: 800;
  line-height: 1.15;
  color: var(--color-text-primary);
  letter-spacing: -0.03em;
  margin-bottom: 16px;
}
.brand-sub {
  font-size: 14px;
  line-height: 1.65;
  color: var(--color-text-secondary);
  margin-bottom: 40px;
}

/* ── Panel derecho ──────────────────────────────────── */
.right-panel {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 24px 16px;
  background: var(--color-primary);
}
.login-install {
  position: absolute;
  top: max(16px, env(safe-area-inset-top, 0px));
  right: max(16px, env(safe-area-inset-right, 0px));
  z-index: 2;
}
@media (min-width: 900px) {
  .right-panel {
    width: 440px;
    flex-shrink: 0;
    padding: 48px 40px;
  }
}

.form-box {
  width: 100%;
  max-width: 400px;
}

.mobile-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 0 auto 30px;
}
.mobile-brand-icon {
  display: flex;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: var(--color-brand-light);
  color: var(--color-brand-strong);
}
.mobile-brand-icon .material-symbols-outlined { font-size: 22px; }
.mobile-brand-name {
  color: var(--color-brand-strong);
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.form-header {
  margin-bottom: 32px;
}
.form-title {
  font-size: clamp(25px, 5vw, 29px);
  font-weight: 800;
  color: var(--color-brand-strong);
  letter-spacing: -0.03em;
  margin-bottom: 6px;
}
.form-subtitle {
  font-size: 13px;
  color: var(--color-text-secondary);
}

/* ── Campos ─────────────────────────────────────────── */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.field-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-secondary);
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0;
  min-height: 52px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
}
.input-wrap.focused,
.input-wrap:focus-within {
  border-color: var(--color-brand-strong);
  box-shadow: 0 0 0 3px var(--color-brand-focus), 0 2px 8px color-mix(in srgb, var(--color-brand) 8%, transparent);
}
.input-wrap.invalid:not(.focused) { border-color: var(--color-danger); }
.input-wrap:focus-within .input-icon { color: var(--color-brand-strong); }
.input-wrap.invalid .input-icon { color: var(--color-danger); }

.input-icon {
  font-size: 19px;
  color: var(--color-text-muted);
  width: 43px;
  padding-left: 14px;
  flex-shrink: 0;
  transition: color 0.18s ease;
}
.input-wrap > :deep(.p-floatlabel) {
  flex: 1;
  align-self: stretch;
  min-width: 0;
}

.login-input {
  display: block;
  width: 100%;
  height: 52px;
  padding: 19px 42px 8px 3px;
  font-size: 14px;
  line-height: 1.35;
  color: var(--color-text-primary);
  background: transparent;
  border: none;
  outline: none;
  border-radius: inherit;
  transition: color 0.18s ease;
}
.login-input:focus-visible { outline: none; }
.input-wrap:not(.has-toggle) .login-input { padding-right: 14px; }
.input-wrap :deep(.p-floatlabel-on > label) {
  left: 3px;
  color: var(--color-text-muted);
  font-size: 12px;
  line-height: 1;
  transition: color 0.18s ease, top 0.18s ease;
}
.input-wrap :deep(.p-floatlabel-on:has(.login-input:focus) > label),
.input-wrap :deep(.p-floatlabel-on:has(.login-input.p-filled) > label),
.input-wrap :deep(.p-floatlabel-on:has(.login-input:autofill) > label),
.input-wrap :deep(.p-floatlabel-on:has(.login-input:-webkit-autofill) > label) {
  color: var(--color-brand-hover);
}
.login-input:-webkit-autofill,
.login-input:-webkit-autofill:hover,
.login-input:-webkit-autofill:focus,
.login-input:autofill,
.login-input:autofill:hover,
.login-input:autofill:focus {
  -webkit-text-fill-color: var(--color-text-primary);
  -webkit-box-shadow: 0 0 0 1000px var(--color-surface) inset;
  box-shadow: 0 0 0 1000px var(--color-surface) inset;
  caret-color: var(--color-text-primary);
}
.field-error {
  margin: 0;
  padding-left: 3px;
  color: var(--color-danger);
  font-size: 12px;
  line-height: 1.4;
}

.toggle-pw {
  position: absolute;
  top: 0;
  right: 2px;
  z-index: 1;
  width: 42px;
  height: 50px;
  padding: 0;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  transition: color 0.18s ease, background-color 0.18s ease;
}
.toggle-pw:hover { color: var(--color-brand-strong); background: var(--color-brand-light); }
.toggle-pw:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: -5px;
}

/* ── Error ──────────────────────────────────────────── */
.error-msg {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 13px;
  color: var(--color-danger);
  background: var(--color-danger-bg);
  border: 1px solid var(--color-danger-border);
}

/* ── Botón submit ───────────────────────────────────── */
.submit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 50px;
  padding: 13px 16px;
  border-radius: 999px;
  border: none;
  background: var(--color-button-primary);
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 5px 14px rgba(48,43,83,0.12);
  transition: background 0.15s, opacity 0.15s, transform 0.15s, box-shadow 0.15s;
  margin-top: 4px;
}
.submit-btn:hover:not(:disabled) {
  background: var(--color-button-hover);
  box-shadow: 0 7px 18px rgba(48,43,83,0.16);
  transform: translateY(-1px);
}


.submit-btn:active:not(:disabled) { transform: translateY(0); }
.submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

/* ── Link registro ──────────────────────────────────── */
.register-link {
  margin-top: 24px;
  text-align: center;
  font-size: 13px;
  color: var(--color-text-secondary);
}
.register-link-a {
  color: var(--color-brand-strong);
  font-weight: 600;
  text-decoration: none;
  margin-left: 4px;
}
.register-link-a:hover { text-decoration: underline; }

@media (min-width: 900px) {
  .mobile-brand { display: none; }
  .form-header { text-align: left; }
}

@media (max-width: 899px) {
  .form-header { text-align: center; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { scroll-behavior: auto !important; transition-duration: 0.01ms !important; }
}
</style>
