<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4" @mousedown.self="close" @keydown.esc="close">
        <div
          class="absolute inset-0"
          style="background:var(--color-overlay);backdrop-filter:blur(6px)"
        />
      <div
        class="relative w-full max-w-lg rounded-2xl p-6 shadow-card overflow-y-auto max-h-[90vh]"
        style="background:var(--color-surface);border:1px solid var(--color-border)"
      >
        <h2 class="text-base font-semibold" style="color:var(--color-text-primary)">{{ credito ? 'Editar crédito' : 'Nuevo crédito recibido' }}</h2>
        <p class="mt-1 text-xs" style="color:var(--color-text-secondary)">{{ credito ? 'Solo se puede editar mientras no tenga cuotas pagadas; se regenera el cronograma.' : origenFijo === 'tarjeta' ? 'Crédito tomado con fondos de una tarjeta.' : 'Préstamo que tú recibiste para cubrir un gasto.' }}</p>

        <form novalidate class="mt-5 flex flex-col gap-4" @submit.prevent="submit">
          <div>

            <FloatLabel variant="on" class="block w-full"><input v-model="form.nombre" id="float-CreditoFormModal-nombre" type="text" required class="fintech-input w-full" :class="{ 'p-filled': form.nombre !== '' && form.nombre != null }" @blur="v$.nombre.$touch()" /><label for="float-CreditoFormModal-nombre" class="text-xs" style="color:var(--color-text-secondary)">Nombre / descripción<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            <p v-if="v$.nombre.$error" class="mt-1 text-[11px]" style="color:var(--color-danger)">{{ v$.nombre.$errors[0].$message }}</p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>

              <FloatLabel variant="on" class="block w-full"><input v-model.number="form.capital" id="float-CreditoFormModal-capital" type="number" min="0.01" step="0.01" required class="fintech-input w-full" :class="{ 'p-filled': form.capital !== '' && form.capital != null }" @blur="v$.capital.$touch()" /><label for="float-CreditoFormModal-capital" class="text-xs" style="color:var(--color-text-secondary)">Capital recibido ($)<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            <p v-if="v$.capital.$error" class="mt-1 text-[11px]" style="color:var(--color-danger)">{{ v$.capital.$errors[0].$message }}</p>
            </div>
            <div>

              <FloatLabel variant="on" class="block w-full"><input v-model.number="form.num_cuotas" id="float-CreditoFormModal-num_cuotas" type="number" min="1" step="1" required class="fintech-input w-full" :class="{ 'p-filled': form.num_cuotas !== '' && form.num_cuotas != null }" @blur="v$.num_cuotas.$touch()" /><label for="float-CreditoFormModal-num_cuotas" class="text-xs" style="color:var(--color-text-secondary)">Número de cuotas<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            <p v-if="v$.num_cuotas.$error" class="mt-1 text-[11px]" style="color:var(--color-danger)">{{ v$.num_cuotas.$errors[0].$message }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>

              <FloatLabel variant="on" class="block w-full"><select v-model="form.tipo_interes" id="float-CreditoFormModal-tipo_interes" required class="fintech-input w-full" :class="{ 'p-filled': form.tipo_interes !== '' && form.tipo_interes != null }" @blur="v$.tipo_interes.$touch()">
                <option value="simple">Interés simple</option>
                <option value="compuesto">Interés compuesto</option>
              </select><label for="float-CreditoFormModal-tipo_interes" class="text-xs" style="color:var(--color-text-secondary)">Tipo de interés<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            <p v-if="v$.tipo_interes.$error" class="mt-1 text-[11px]" style="color:var(--color-danger)">{{ v$.tipo_interes.$errors[0].$message }}</p>
            </div>
            <div>

              <FloatLabel variant="on" class="block w-full"><input v-model.number="form.tasa_display" id="float-CreditoFormModal-tasa_display" type="number" min="0" max="100" step="0.01" required class="fintech-input w-full" :class="{ 'p-filled': form.tasa_display !== '' && form.tasa_display != null }" @blur="v$.tasa_display.$touch()" /><label for="float-CreditoFormModal-tasa_display" class="text-xs" style="color:var(--color-text-secondary)">Tasa mensual (%)<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            <p v-if="v$.tasa_display.$error" class="mt-1 text-[11px]" style="color:var(--color-danger)">{{ v$.tasa_display.$errors[0].$message }}</p>
              <p class="mt-1 text-[10px]" style="color:var(--color-text-secondary)">Ej: 3 = 3% por mes</p>
            </div>
          </div>

          <!-- Origen del crédito -->
          <div v-if="!origenFijo">
            <p class="mb-1.5 text-[11px] font-semibold uppercase tracking-wide" style="color:var(--color-text-muted)">Origen del crédito</p>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="o in ORIGENES" :key="o.value" type="button"
                class="rounded-lg px-3 py-2 text-xs font-medium transition-all"
                :style="origen === o.value
                  ? 'background:var(--color-brand-light);color:var(--color-brand);border:1px solid var(--color-brand-border)'
                  : 'background:var(--color-surface-mid);color:var(--color-text-secondary);border:1px solid transparent'"
                @click="origen = o.value"
              >{{ o.label }}</button>
            </div>
          </div>

          <div v-if="origen === 'tarjeta'">
            <FloatLabel variant="on" class="block w-full"><select v-model.number="form.tarjeta_id" id="float-CreditoFormModal-tarjeta_id" required class="fintech-input w-full" :class="{ 'p-filled': form.tarjeta_id !== '' && form.tarjeta_id != null }">
              <option v-for="t in tarjetasConCuentaPago" :key="t.id" :value="t.id">{{ t.nombre }} — disponible {{ formatCurrency(disponibleParaCredito(t)) }}</option>
            </select><label for="float-CreditoFormModal-tarjeta_id" class="text-xs" style="color:var(--color-text-secondary)">Tarjeta<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            <p v-if="!tarjetasConCuentaPago.length" class="mt-1 text-[11px]" style="color:var(--color-danger)">Ninguna tarjeta tiene cuenta de pago configurada.</p>
            <p v-else-if="excedeDisponible" class="mt-1 text-[11px]" style="color:var(--color-danger)">El capital supera el disponible de la tarjeta.</p>
            <p v-else class="mt-1 text-[11px]" style="color:var(--color-text-muted)">Las cuotas se pagan con el pago del corte de la tarjeta.</p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>

              <FloatLabel variant="on" class="block w-full"><input v-model="form.fecha_inicio" id="float-CreditoFormModal-fecha_inicio" type="date" required class="fintech-input w-full" :class="{ 'p-filled': form.fecha_inicio !== '' && form.fecha_inicio != null }" @blur="v$.fecha_inicio.$touch()" /><label for="float-CreditoFormModal-fecha_inicio" class="text-xs" style="color:var(--color-text-secondary)">Fecha de inicio<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            <p v-if="v$.fecha_inicio.$error" class="mt-1 text-[11px]" style="color:var(--color-danger)">{{ v$.fecha_inicio.$errors[0].$message }}</p>
            </div>
            <div>

              <FloatLabel variant="on" class="block w-full"><select v-model.number="form.cuenta_id" id="float-CreditoFormModal-cuenta_id" required class="fintech-input w-full" :class="{ 'p-filled': form.cuenta_id !== '' && form.cuenta_id != null }" @blur="v$.cuenta_id.$touch()">
                <option v-for="c in cuentas" :key="c.id" :value="c.id">{{ c.nombre }}</option>
              </select><label for="float-CreditoFormModal-cuenta_id" class="text-xs" style="color:var(--color-text-secondary)">Cuenta donde entra el dinero<span aria-hidden="true" style="color:var(--color-danger)"> *</span></label></FloatLabel>
            <p v-if="v$.cuenta_id.$error" class="mt-1 text-[11px]" style="color:var(--color-danger)">{{ v$.cuenta_id.$errors[0].$message }}</p>
            </div>
          </div>

          <!-- Propósito opcional -->
          <div>

            <FloatLabel variant="on" class="block w-full"><input v-model="form.proposito_tipo" id="float-CreditoFormModal-proposito_tipo" type="text" class="fintech-input w-full" :class="{ 'p-filled': form.proposito_tipo !== '' && form.proposito_tipo != null }"  /><label for="float-CreditoFormModal-proposito_tipo" class="text-xs" style="color:var(--color-text-secondary)">Propósito (opcional)</label></FloatLabel>
          </div>

          <!-- Resumen de amortización -->
          <div v-if="resumen" class="rounded-xl px-4 py-3 text-xs space-y-1" style="background:var(--color-surface-mid);border:1px solid var(--color-border)">
            <p class="font-semibold mb-2" style="color:var(--color-text-secondary)">Resumen estimado</p>
            <div class="flex justify-between" style="color:var(--color-text-secondary)">
              <span>Cuota mensual</span>
              <span class="font-mono" style="color:var(--color-text-secondary)">{{ formatCurrency(resumen.installment) }}</span>
            </div>
            <div class="flex justify-between" style="color:var(--color-text-secondary)">
              <span>Total intereses</span>
              <span class="font-mono" style="color:var(--color-alert)">{{ formatCurrency(resumen.totalInterest) }}</span>
            </div>
            <div v-if="fechasPago" class="flex justify-between" style="color:var(--color-text-secondary)">
              <span>Primer pago</span>
              <span class="font-mono">{{ formatFechaCorta(fechasPago.primero) }}</span>
            </div>
            <div v-if="fechasPago" class="flex justify-between" style="color:var(--color-text-secondary)">
              <span>Último pago</span>
              <span class="font-mono">{{ formatFechaCorta(fechasPago.ultimo) }}</span>
            </div>
            <div class="flex justify-between" style="color:var(--color-text-secondary)">
              <span>Total a pagar</span>
              <span class="font-mono font-semibold" style="color:var(--color-text-primary)">{{ formatCurrency(resumen.totalPayment) }}</span>
            </div>
          </div>

          <p v-if="errorMsg" class="text-xs text-danger">{{ errorMsg }}</p>

          <div class="flex gap-3 pt-2">
            <button type="button" class="btn-ghost flex-1" @click="close">
              Cancelar
            </button>
            <button type="submit" :disabled="saving" class="btn-brand flex-1 disabled:opacity-50">
              {{ saving ? 'Guardando…' : (credito ? 'Guardar cambios' : 'Registrar crédito') }}
            </button>
          </div>
        </form>
      </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { useVuelidate } from '@vuelidate/core'
import { buildFormRules } from '../utils/formValidation'
import { todayDateInput } from '../utils/dates'
import { ref, computed, watch } from 'vue'
import { useCuentasStore } from '../stores/cuentas'
import { useTarjetasStore } from '../stores/tarjetas'
import { formatCurrency }  from '../utils/currency'
import { calculateCreditSchedule } from '../utils/creditSchedule'
import { fechasCuotasBanco, fechasCuotasTarjeta, formatFechaCorta } from '../utils/fechasCredito'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  // Si es 'tarjeta', el formulario solo crea créditos sobre tarjeta (sin selector de origen).
  origenFijo: { type: String, default: '' },
  tarjetaIdInicial: { type: [Number, String], default: '' },
  // Crédito a editar (SPEC-028); si es null, el formulario crea uno nuevo.
  credito: { type: Object, default: null },
})
const emit  = defineEmits(['update:modelValue', 'saved'])

const cuentasStore = useCuentasStore()
const cuentas      = computed(() => cuentasStore.cuentas)
const tarjetasStore = useTarjetasStore()
const ORIGENES = [{ value: 'banco', label: 'Banco directo' }, { value: 'tarjeta', label: 'Sobre tarjeta' }]
const origen = ref('banco')
const tarjetasConCuentaPago = computed(() => tarjetasStore.todas.filter(t => t.cuenta_pago_id))
const tarjetaElegida = computed(() => tarjetasConCuentaPago.value.find(t => t.id === form.value.tarjeta_id))
function disponibleParaCredito(tarjeta) {
  const disponibleActual = Number(tarjeta.saldo_disponible)
  const creditoActualEnTarjeta = props.credito
    && Number(props.credito.tarjeta_id) === Number(tarjeta.id)
    ? Number(props.credito.capital)
    : 0
  const disponible = disponibleActual + creditoActualEnTarjeta
  return Number.isFinite(disponible) ? Math.round(disponible * 100) / 100 : 0
}
const excedeDisponible = computed(() => {
  if (origen.value !== 'tarjeta' || !tarjetaElegida.value) return false
  const capitalCentavos = Math.round(Number(form.value.capital) * 100)
  const disponibleCentavos = Math.round(disponibleParaCredito(tarjetaElegida.value) * 100)
  return Number.isFinite(capitalCentavos) && capitalCentavos > disponibleCentavos
})

const today = todayDateInput()
const form  = ref({
  nombre:       '',
  capital:      '',
  tipo_interes: 'simple',
  tasa_display: '',
  num_cuotas:   '',
  fecha_inicio: today,
  cuenta_id:    '',
  tarjeta_id:   '',
  proposito_tipo: '',
})
const v$ = useVuelidate(buildFormRules(form, { required: { nombre: 'El nombre', tipo_interes: 'El tipo de interés', cuenta_id: 'La cuenta' }, positive: { capital: 'El capital' }, ranges: { tasa_display: { label: 'La tasa de interés', min: 0, max: 100 } }, integers: { num_cuotas: { label: 'El número de cuotas', min: 1 } }, dates: { fecha_inicio: 'La fecha de inicio' } }), form)

const saving   = ref(false)
const errorMsg = ref('')

watch(() => props.modelValue, (open) => {
  if (!open) return
  v$.value.$reset()
  saving.value   = false
  errorMsg.value = ''
  form.value     = { nombre: '', capital: '', tipo_interes: 'simple', tasa_display: '', num_cuotas: '', fecha_inicio: today, cuenta_id: '', tarjeta_id: '', proposito_tipo: '' }
  origen.value   = props.origenFijo || 'banco'
  form.value.tarjeta_id = props.origenFijo === 'tarjeta' && props.tarjetaIdInicial ? Number(props.tarjetaIdInicial) : ''
  if (props.credito) {
    const c = props.credito
    form.value = {
      nombre: c.nombre, capital: parseFloat(c.capital), tipo_interes: c.tipo_interes,
      tasa_display: parseFloat((parseFloat(c.tasa_mensual) * 100).toFixed(4)),
      num_cuotas: c.num_cuotas, fecha_inicio: String(c.fecha_inicio).slice(0, 10),
      cuenta_id: c.cuenta_id, tarjeta_id: c.tarjeta_id || '', proposito_tipo: c.proposito_tipo || '',
    }
    origen.value = c.tarjeta_id ? 'tarjeta' : 'banco'
  }
  tarjetasStore.fetchTodas()
  cuentasStore.fetchCuentas()
})

const resumen = computed(() => {
  return calculateCreditSchedule({
    capital: parseFloat(form.value.capital),
    monthlyRate: parseFloat(form.value.tasa_display) / 100,
    installments: parseInt(form.value.num_cuotas),
    interestType: form.value.tipo_interes,
  })
})

// Primer y último pago estimados (SPEC-029): tarjeta usa corte y pago; banco, mes a mes.
const fechasPago = computed(() => {
  const n = parseInt(form.value.num_cuotas)
  if (!resumen.value || !form.value.fecha_inicio || !Number.isInteger(n) || n < 1) return null
  const t = origen.value === 'tarjeta' ? tarjetaElegida.value : null
  if (origen.value === 'tarjeta' && !t) return null
  const fechas = t
    ? fechasCuotasTarjeta(form.value.fecha_inicio, t.dia_corte, t.dia_pago, n)
    : fechasCuotasBanco(form.value.fecha_inicio, n)
  return { primero: fechas[0], ultimo: fechas[n - 1] }
})

function close() { emit('update:modelValue', false) }

async function submit() {
  if (!(await v$.value.$validate())) return
  if (origen.value === 'tarjeta') {
    if (!form.value.tarjeta_id) { errorMsg.value = 'Selecciona la tarjeta.'; return }
    if (excedeDisponible.value) { errorMsg.value = 'El capital supera el disponible de la tarjeta.'; return }
  }
  saving.value   = true
  errorMsg.value = ''
  try {
    emit('saved', {
      nombre:         form.value.nombre,
      capital:        form.value.capital,
      tipo_interes:   form.value.tipo_interes,
      tasa_mensual:   parseFloat((form.value.tasa_display / 100).toFixed(6)),
      num_cuotas:     form.value.num_cuotas,
      fecha_inicio:   form.value.fecha_inicio,
      cuenta_id:      form.value.cuenta_id,
      tarjeta_id:     origen.value === 'tarjeta' ? form.value.tarjeta_id : null,
      proposito_tipo: form.value.proposito_tipo || null,
    })
    close()
  } catch (e) {
    errorMsg.value = e.response?.data?.error || 'Error al guardar'
    saving.value   = false
  }
}
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to       { opacity: 0; }
</style>
