<template>
  <section>
    <!-- Encabezado -->
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold" style="color:var(--color-text-primary)">Préstamos</h1>
      </div>
      <div class="flex items-center gap-2">
        <button
          v-if="filtro !== 'calendario' && selectedPrestamos.length"
          class="btn-brand"
          :title="`Exportar estado de cuenta de ${selectedPrestamos.length} préstamo${selectedPrestamos.length === 1 ? '' : 's'}`"
          @click="exportSelectedStatement"
        >
          <span class="material-symbols-outlined text-[17px]">description</span>
          <span>Estado de cuenta ({{ selectedPrestamos.length }})</span>
        </button>
        <button class="btn-brand" @click="showFormModal = true">
          <span class="material-symbols-outlined text-[18px]">add</span>
          <span class="hidden sm:inline">Nuevo préstamo</span>
        </button>
      </div>
    </div>

    <!-- KPIs -->
    <div v-if="!store.loading && store.prestamos.length" class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div class="fintech-card px-5 py-4">
        <div class="flex items-center gap-2 mb-2">
          <div class="flex h-7 w-7 items-center justify-center rounded-lg" style="background:var(--color-alert-bg)">
            <span class="material-symbols-outlined text-[15px]" style="color:var(--color-alert)">handshake</span>
          </div>
          <span class="text-[10px] font-semibold uppercase tracking-widest" style="color:var(--color-text-muted)">Capital prestado</span>
        </div>
        <p class="font-mono text-xl font-bold" style="color:var(--color-text-primary)">{{ formatCurrency(kpi.capital) }}</p>
      </div>

      <div class="fintech-card px-5 py-4">
        <div class="flex items-center gap-2 mb-2">
          <div class="flex h-7 w-7 items-center justify-center rounded-lg" style="background:var(--color-success-bg)">
            <span class="material-symbols-outlined text-[15px]" style="color:var(--color-success)">check_circle</span>
          </div>
          <span class="text-[10px] font-semibold uppercase tracking-widest" style="color:var(--color-text-muted)">Recuperado</span>
        </div>
        <p class="font-mono text-xl font-bold" style="color:var(--color-success)">{{ formatCurrency(kpi.pagado) }}</p>
        <div class="progress-bar-track mt-1.5">
          <div class="progress-bar-fill" :style="{ width: kpi.pct + '%' }" />
        </div>
        <p class="mt-1 text-[11px]" style="color:var(--color-text-muted)">{{ kpi.pct }}% del total adeudado</p>
      </div>

      <div class="fintech-card px-5 py-4">
        <div class="flex items-center gap-2 mb-2">
          <div
            class="flex h-7 w-7 items-center justify-center rounded-lg"
            :style="kpi.restante > 0 ? 'background:var(--color-alert-bg)' : 'background:var(--color-success-bg)'"
          >
            <span
              class="material-symbols-outlined text-[15px]"
              :style="kpi.restante > 0 ? 'color:var(--color-alert)' : 'color:var(--color-success)'"
            >{{ kpi.restante > 0 ? 'pending' : 'task_alt' }}</span>
          </div>
          <span class="text-[10px] font-semibold uppercase tracking-widest" style="color:var(--color-text-muted)">Por cobrar</span>
        </div>
        <p class="font-mono text-xl font-bold" :style="{ color: kpi.restante > 0 ? 'var(--color-alert)' : 'var(--color-success)' }">
          {{ formatCurrency(kpi.restante) }}
        </p>
      </div>
    </div>

    <!-- Filtros: Activos | Pagados | Todos | Calendario -->
    <div class="mt-5 flex flex-wrap gap-2">
      <button
        v-for="f in FILTROS"
        :key="f.value"
        class="rounded-lg px-3 py-1.5 text-xs font-medium transition-all"
        :style="filtro === f.value
          ? 'background:var(--color-brand-light);color:var(--color-brand);border:1px solid var(--color-brand-border)'
          : 'background:var(--color-surface-mid);color:var(--color-text-secondary);border:1px solid transparent'"
        @click="setFiltro(f.value)"
      >
        {{ f.label }}
      </button>
    </div>

    <!-- Error -->
    <div v-if="store.error" class="mt-4 rounded-xl px-5 py-4 text-sm" style="background:var(--color-danger-bg);color:var(--color-danger)">
      {{ store.error }}
    </div>

    <!-- ── VISTA: LISTA ──────────────────────────────────────── -->
    <template v-else-if="filtro !== 'calendario'">
      <AppDataTable
        class="mt-6"
        :data="store.prestamos"
        :loading="store.loading"
        empty-text="Sin préstamos registrados"
        empty-icon="handshake"
        v-model:selection="selectedPrestamos"
        dataKey="id"
      >
        <Column selectionMode="multiple" headerStyle="width:3rem" />
        <Column field="deudor_nombre" header="Cliente" sortable style="min-width:180px">
          <template #body="{ data: p }">
            <div class="flex items-center gap-3 cursor-pointer" @click="goToDetalle(p.id)">
              <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style="background:var(--color-alert-bg)">
                <span class="material-symbols-outlined text-[16px]" style="color:var(--color-alert)">person</span>
              </div>
              <div class="min-w-0">
                <p class="font-semibold truncate" style="color:var(--color-text-primary)">{{ p.deudor_nombre }}</p>
                <p class="text-[11px] truncate" style="color:var(--color-text-muted)">{{ p.cliente?.contacto || '—' }} · {{ etiquetaPago(p.categoria_pago) }}</p>
              </div>
            </div>
          </template>
        </Column>

        <Column field="fecha_inicio" header="Inicio" sortable style="min-width:125px">
          <template #body="{ data: p }">
            <span style="color:var(--color-text-secondary)">{{ formatFecha(p.fecha_inicio) }}</span>
          </template>
        </Column>

        <Column header="Días restantes" style="min-width:135px">
          <template #body="{ data: p }">
            <span :style="{ color: colorDiasRestantes(p) }">{{ textoDiasRestantes(p) }}</span>
          </template>
        </Column>

        <Column field="estado" header="Estado" sortable style="min-width:100px">
          <template #body="{ data: p }">
            <Tag :value="estadoVisible(p).label" :severity="estadoVisible(p).severity" />
          </template>
        </Column>

        <Column field="capital" header="Capital" sortable style="min-width:120px">
          <template #body="{ data: p }">
            <span class="font-mono font-semibold" style="color:var(--color-text-secondary)">{{ formatCurrency(p.capital) }}</span>
          </template>
        </Column>

        <Column field="interes_generado" header="Interés" sortable style="min-width:130px">
          <template #body="{ data: p }">
            <div>
              <span class="font-mono" style="color:var(--color-text-secondary)">{{ formatCurrency(p.interes_generado) }}</span>
              <p class="text-[10px]" style="color:var(--color-text-muted)">{{ pctTasa(p.tasa_interes_mensual) }}% total</p>
            </div>
          </template>
        </Column>

        <Column field="total_pagado" header="Pagado" sortable style="min-width:120px">
          <template #body="{ data: p }">
            <span class="font-mono font-semibold" style="color:var(--color-success)">{{ formatCurrency(p.total_pagado) }}</span>
          </template>
        </Column>

        <Column field="saldo_pendiente" header="Pendiente" sortable style="min-width:120px">
          <template #body="{ data: p }">
            <span class="font-mono font-semibold" :style="{ color: p.saldo_pendiente <= 0 ? 'var(--color-success)' : 'var(--color-alert)' }">
              {{ formatCurrency(Math.max(0, p.saldo_pendiente)) }}
            </span>
          </template>
        </Column>

        <Column header="Progreso" style="min-width:140px">
          <template #body="{ data: p }">
            <div>
              <div class="flex justify-between text-[10px] mb-1" style="color:var(--color-text-muted)">
                <span>{{ progresoPct(p) }}%</span>
                <span>{{ formatCurrency(p.total_pagado) }} / {{ formatCurrency(p.total_deuda) }}</span>
              </div>
              <div class="progress-bar-track">
                <div
                  class="progress-bar-fill transition-all"
                  :class="p.saldo_pendiente <= 0 ? '' : 'progress-bar-fill--accent'"
                  :style="{ width: progresoPct(p) + '%' }"
                />
              </div>
            </div>
          </template>
        </Column>

        <Column header="" style="min-width:135px;width:135px">
          <template #body="{ data: p }">
            <div class="flex items-center justify-end gap-1">
              <button class="icon-btn" title="Ver detalle" @click="goToDetalle(p.id)">
                <span class="material-symbols-outlined text-[16px]">open_in_new</span>
              </button>
              <template v-if="p.estado === 'activo'">
                <button class="icon-btn" title="Editar" @click="openEdit(p)">
                  <span class="material-symbols-outlined text-[16px]">edit</span>
                </button>
                <button v-if="!p.pagos?.length" class="icon-btn-danger" title="Eliminar" @click="confirmDelete(p)">
                  <span class="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </template>
            </div>
          </template>
        </Column>
      </AppDataTable>
    </template>

    <!-- ── VISTA: CALENDARIO ────────────────────────────────── -->
    <template v-else-if="filtro === 'calendario'">
      <div class="mt-4">

        <!-- Sin datos -->
        <div v-if="!hasCalendarData && !store.loading"
          class="fintech-card flex flex-col items-center gap-3 py-14 text-center">
          <span class="material-symbols-outlined text-4xl" style="color:var(--color-text-muted)">calendar_month</span>
          <p class="text-sm font-medium" style="color:var(--color-text-secondary)">Sin préstamos con duración configurada</p>
          <p class="text-xs" style="color:var(--color-text-muted)">
            Agrega días de duración al crear o editar un préstamo para verlos aquí.
          </p>
        </div>

        <template v-else>
          <!-- Leyenda de colores -->
          <div class="mb-4 flex flex-wrap gap-3">
            <div
              v-for="loan in loansWithRange"
              :key="loan.id"
              class="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-opacity"
              :style="{ background: 'var(--color-surface-mid)', border: '1px solid var(--color-border)' }"
              @click="goToDetalle(loan.id)"
            >
              <span class="h-2.5 w-2.5 rounded-full flex-shrink-0" :style="{ background: loan.color }" />
              <span style="color:var(--color-text-primary)">{{ loan.deudor_nombre }}</span>
              <span style="color:var(--color-text-muted)">· {{ loan.dias_duracion }} días</span>
            </div>
          </div>

          <p class="mb-2 flex items-center gap-1.5 text-xs" style="color:var(--color-text-muted)">
            <span class="material-symbols-outlined text-[15px]" style="color:var(--color-success)">payments</span>
            Total recibido y personas que pagaron por fecha
          </p>

          <!-- Tarjeta del calendario -->
          <div class="fintech-card overflow-hidden">
            <!-- Navegación de mes -->
            <div class="flex items-center justify-between px-5 py-4" style="border-bottom:1px solid var(--color-border)">
              <button class="icon-btn" aria-label="Mes anterior" @click="prevMonth">
                <span class="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <div class="flex items-center gap-3">
                <h3 class="text-sm font-bold capitalize" style="color:var(--color-text-primary)">{{ monthLabel }}</h3>
                <button
                  class="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors"
                  style="background:var(--color-surface-mid);color:var(--color-text-muted)"
                  @click="goToToday"
                >
                  Hoy
                </button>
              </div>
              <button class="icon-btn" aria-label="Mes siguiente" @click="nextMonth">
                <span class="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>

            <!-- Cabeceras de día de la semana -->
            <div class="grid grid-cols-7 px-3 pt-3 pb-1" style="border-bottom:1px solid var(--color-border-soft)">
              <div
                v-for="d in DOW_LABELS"
                :key="d"
                class="text-center text-[11px] font-semibold pb-2"
                style="color:var(--color-text-muted)"
              >{{ d }}</div>
            </div>

            <!-- Celdas de días -->
            <div class="grid grid-cols-7 gap-px p-3" style="background:var(--color-border-soft)">
              <div
                v-for="(cell, idx) in calendarCells"
                :key="idx"
                class="min-h-[56px] rounded-lg p-1.5"
                :style="{
                  background: 'var(--color-surface)',
                  outline: cell && selectedPaymentsDate?.date === cell.dateKey ? '2px solid var(--color-brand)' : 'none',
                  outlineOffset: '-2px',
                }"
              >
                <template v-if="cell">
                  <!-- Número del día -->
                  <div class="mb-1 flex items-center justify-center">
                    <span
                      class="flex h-6 w-6 items-center justify-center rounded-full text-[13px] font-semibold"
                      :style="cell.isToday
                        ? 'background:var(--color-brand);color:#fff'
                        : 'color:var(--color-text-secondary)'"
                    >{{ cell.day }}</span>
                  </div>

                  <button
                    v-if="cell.payments.length"
                    type="button"
                    class="mb-1 block w-full truncate rounded-md px-0.5 py-1 text-[8px] font-bold leading-tight sm:text-[10px]"
                    style="background:var(--color-brand-light);color:var(--color-brand-strong)"
                    :title="`${cell.paymentCount} pagos de ${cell.payerCount} personas · ${formatCurrency(cell.paymentTotalCents / 100)} recibidos`"
                    :aria-label="`Ver ${cell.paymentCount} pagos de ${cell.payerCount} personas el ${formatFecha(cell.dateKey)}: ${formatCurrency(cell.paymentTotalCents / 100)} recibidos`"
                    @click="selectedPaymentsDate = { date: cell.dateKey, payments: cell.payments, totalCents: cell.paymentTotalCents, paymentCount: cell.paymentCount, payerCount: cell.payerCount }"
                  >
                    <span class="block sm:hidden">{{ formatCurrencyCompact(cell.paymentTotalCents) }}</span>
                    <span class="hidden sm:block">{{ formatCurrency(cell.paymentTotalCents / 100) }}</span>
                    <span class="block font-medium sm:hidden">{{ cell.payerCount }} pers.</span>
                    <span class="hidden font-medium sm:block">{{ cell.paymentCount }} pago{{ cell.paymentCount === 1 ? '' : 's' }} · {{ cell.payerCount }} pers.</span>
                  </button>

                  <!-- Barras de préstamos -->
                  <div class="space-y-0.5">
                    <div
                      v-for="loan in cell.loans"
                      :key="loan.id"
                      class="loan-bar"
                      :class="{
                        'loan-bar--start': loan.isStart,
                        'loan-bar--end':   loan.isEnd,
                        'loan-bar--mid':   !loan.isStart && !loan.isEnd,
                      }"
                      :style="{ background: loan.color, color: palette.calendarText }"
                      :title="titlePrestamoCalendario(loan)"
                    >
                      <span
                        v-if="loan.isStart"
                        class="truncate px-1"
                        style="font-size:9px;font-weight:700;line-height:1"
                      >{{ loan.nombre }}</span>
                    </div>
                  </div>
                </template>
              </div>
            </div>

          </div>

          <Teleport to="body">
            <Transition name="modal">
              <div
                v-if="selectedPaymentsDate"
                class="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4"
                @click.self="selectedPaymentsDate = null"
              >
                <div class="absolute inset-0" style="background:var(--color-overlay);backdrop-filter:blur(4px)" @click="selectedPaymentsDate = null" />
                <section
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="prestamos-cobros-modal-title"
                  class="relative flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl shadow-card"
                  style="background:var(--color-surface);border:1px solid var(--color-border)"
                >
                  <header class="flex shrink-0 items-start justify-between gap-4 border-b p-5 sm:p-6" style="border-color:var(--color-border)">
                    <div class="min-w-0">
                      <h2 id="prestamos-cobros-modal-title" class="text-lg font-semibold" style="color:var(--color-text-primary)">
                        Cobros recibidos
                      </h2>
                      <p class="mt-0.5 text-sm" style="color:var(--color-text-secondary)">{{ formatFecha(selectedPaymentsDate.date) }}</p>
                    </div>
                    <button type="button" class="modal-close-btn" aria-label="Cerrar detalle de cobros" @click="selectedPaymentsDate = null">
                      <span class="material-symbols-outlined text-[20px]">close</span>
                    </button>
                  </header>

                  <div class="overflow-y-auto p-5 sm:p-6">
                    <div class="flex items-end justify-between gap-3 rounded-xl p-4" style="background:var(--color-brand-light)">
                      <div>
                        <p class="text-xs font-medium" style="color:var(--color-text-secondary)">Total recibido</p>
                        <p class="mt-1 font-mono text-2xl font-bold" style="color:var(--color-brand-strong)">
                          {{ formatCurrency(selectedPaymentsDate.totalCents / 100) }}
                        </p>
                      </div>
                      <p class="shrink-0 text-right text-xs" style="color:var(--color-text-secondary)">
                        {{ selectedPaymentsDate.paymentCount }} pago{{ selectedPaymentsDate.paymentCount === 1 ? '' : 's' }}<br>
                        {{ selectedPaymentsDate.payerCount }} persona{{ selectedPaymentsDate.payerCount === 1 ? '' : 's' }}
                      </p>
                    </div>

                    <h3 class="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide" style="color:var(--color-text-muted)">Detalle de pagos</h3>
                    <ul class="divide-y" style="border-color:var(--color-border)">
                      <li
                        v-for="payment in selectedPaymentsDate.payments"
                        :key="payment.id"
                        class="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div class="min-w-0 flex-1">
                          <button class="block max-w-full truncate text-left font-medium hover:underline" style="color:var(--color-text-primary)" @click="irAlPrestamo(payment.loanId)">
                            {{ payment.nombre }}<span v-if="payment.nota" class="font-normal" style="color:var(--color-text-muted)"> · {{ payment.nota }}</span>
                          </button>
                          <div class="mt-1 flex flex-wrap items-center gap-2">
                            <span
                              class="inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold"
                              :style="payment.estado === 'pagado'
                                ? 'background:var(--color-success-bg);color:var(--color-success)'
                                : 'background:var(--color-brand-light);color:var(--color-brand-strong)'"
                            >{{ payment.estado === 'pagado' ? 'Finalizado' : 'En proceso' }}</span>
                            <span class="text-[11px]" style="color:var(--color-text-muted)" title="Abonos registrados en este préstamo">
                              {{ payment.abonoCount }} abono{{ payment.abonoCount === 1 ? '' : 's' }}
                            </span>
                          </div>
                        </div>
                        <span class="shrink-0 font-mono font-semibold" style="color:var(--color-success)">
                          {{ formatCurrency(payment.amountCents / 100) }}
                        </span>
                      </li>
                    </ul>
                  </div>
                </section>
              </div>
            </Transition>
          </Teleport>
        </template>
      </div>
    </template>

    <!-- Modales -->
    <PrestamoFormModal v-model="showFormModal" :edit-data="editTarget2" @saved="onSaved" />

    <ConfirmDeleteModal
      v-if="deleteTarget"
      :nombre="deleteTarget.deudor_nombre"
      warning="El egreso del préstamo se conservará en los movimientos de la cuenta; eliminar la ficha no devuelve el dinero."
      :error="deleteErrorMsg"
      :deleting="deleting"
      @confirm="doDelete"
      @cancel="deleteTarget = null; deleteErrorMsg = ''"
    />
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { encodeUrlSegment } from '../utils/urlEncoding'
import { usePrestamosStore } from '../stores/prestamos'
import { useCuentasStore }   from '../stores/cuentas'
import { formatCurrency }    from '../utils/currency'
import AppDataTable       from '../components/AppDataTable.vue'
import PrestamoFormModal  from '../components/PrestamoFormModal.vue'
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.vue'
import { useToast } from '../composables/useToast'
import { exportarEstadoCuentaPrestamosPDF } from '../composables/usePdfExport'
import { todayDateInput } from '../utils/dates'
import { useTheme } from '../composables/useTheme'
import { getChartPalette } from '../utils/chartPalette'

const store        = usePrestamosStore()
const cuentasStore = useCuentasStore()
const router       = useRouter()
const toast        = useToast()
const hoy = ref(todayDateInput())
const { isDark } = useTheme()
const palette = computed(() => getChartPalette(isDark.value))
let timerActualizacionFecha

const FILTROS = [
  { value: 'activo',     label: 'Activos' },
  { value: 'pagado',     label: 'Pagados' },
  { value: '',           label: 'Todos' },
  { value: 'calendario', label: 'Calendario' },
]

const filtro = ref('activo')
const selectedPrestamos = ref([])
const selectedPaymentsDate = ref(null)

const kpi = computed(() => {
  const list     = store.prestamos
  const capital  = list.reduce((s, p) => s + parseFloat(p.capital        || 0), 0)
  const pagado   = list.reduce((s, p) => s + parseFloat(p.total_pagado   || 0), 0)
  const restante = list.reduce((s, p) => s + Math.max(0, parseFloat(p.saldo_pendiente || 0)), 0)
  const activos  = list.filter(p => p.estado === 'activo').length
  const deuda    = list.reduce((s, p) => s + parseFloat(p.total_deuda    || 0), 0)
  const pct      = deuda > 0 ? Math.round((pagado / deuda) * 100) : 0
  return { capital, pagado, restante, activos, pct }
})

onMounted(() => {
  Promise.all([cuentasStore.fetchCuentas(), store.fetchPrestamos({ estado: 'activo' })])
  timerActualizacionFecha = setInterval(() => { hoy.value = todayDateInput() }, 60_000)
})
onUnmounted(() => {
  clearInterval(timerActualizacionFecha)
  window.removeEventListener('keydown', cerrarCobrosConEscape)
})

watch(selectedPaymentsDate, (selected) => {
  if (typeof window === 'undefined') return
  if (selected) window.addEventListener('keydown', cerrarCobrosConEscape)
  else window.removeEventListener('keydown', cerrarCobrosConEscape)
})

function setFiltro(val) {
  selectedPrestamos.value = []
  selectedPaymentsDate.value = null
  filtro.value = val
  if (val === 'calendario') {
    store.fetchPrestamos()
  } else {
    store.fetchPrestamos(val ? { estado: val } : {})
  }
}

function goToDetalle(id) { router.push({ name: 'prestamo-detalle', params: { id: encodeUrlSegment(id) } }) }
function cerrarCobrosConEscape(event) {
  if (event.key === 'Escape') selectedPaymentsDate.value = null
}
function irAlPrestamo(id) {
  selectedPaymentsDate.value = null
  goToDetalle(id)
}
function pctTasa(t) { return parseFloat((parseFloat(t) * 100).toFixed(2)) }
function etiquetaPago(k) { return ({ anticipado: 'Pagó antes', puntual: 'Pagó a tiempo', tardio: 'Pagó tarde', vencido: 'Vencido', pendiente: 'En curso', sin_vencimiento: 'Sin vencimiento' })[k] || '' }
function formatFecha(fecha) {
  if (!fecha) return '—'
  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-SV', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}
function diaCalendario(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) return null
  const [year, month, day] = fecha.split('-').map(Number)
  return Date.UTC(year, month - 1, day) / 86_400_000
}
function diasRestantes(prestamo) {
  const duracion = Number(prestamo.dias_duracion)
  if (prestamo.estado !== 'activo' || !Number.isInteger(duracion) || duracion <= 0) return null
  const inicio = diaCalendario(prestamo.fecha_inicio)
  const actual = diaCalendario(hoy.value)
  if (inicio == null || actual == null) return null
  return inicio + duracion - 1 - actual
}
function textoDiasRestantes(prestamo) {
  if (prestamo.estado === 'pagado') return '—'
  const restantes = diasRestantes(prestamo)
  if (restantes == null) return 'Sin duración'
  if (restantes < 0) return `Vencido hace ${Math.abs(restantes)} día${restantes === -1 ? '' : 's'}`
  if (restantes === 0) return 'Vence hoy'
  return `${restantes} día${restantes === 1 ? '' : 's'}`
}
function colorDiasRestantes(prestamo) {
  const restantes = diasRestantes(prestamo)
  if (restantes == null) return 'var(--color-text-muted)'
  if (restantes < 0) return 'var(--color-danger)'
  if (restantes === 0) return 'var(--color-alert)'
  return 'var(--color-text-secondary)'
}
function estadoVisible(prestamo) {
  if (prestamo.estado === 'pagado') return { label: 'Pagado', severity: 'secondary' }
  if (diasRestantes(prestamo) < 0) return { label: 'Vencido', severity: 'danger' }
  return { label: 'Activo', severity: 'success' }
}

function progresoPct(p) {
  if (!p.total_deuda || p.total_deuda <= 0) return 100
  return Math.min(100, Math.round((p.total_pagado / p.total_deuda) * 100))
}

// ── Calendario ────────────────────────────────────────────
const DOW_LABELS = ['L','M','X','J','V','S','D']

const today = new Date(); today.setHours(0, 0, 0, 0)
const calYear  = ref(today.getFullYear())
const calMonth = ref(today.getMonth())

const MONTHS_ES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
const monthLabel = computed(() => `${MONTHS_ES[calMonth.value]} ${calYear.value}`)

function prevMonth() {
  selectedPaymentsDate.value = null
  if (calMonth.value === 0) { calYear.value--; calMonth.value = 11 }
  else calMonth.value--
}
function nextMonth() {
  selectedPaymentsDate.value = null
  if (calMonth.value === 11) { calYear.value++; calMonth.value = 0 }
  else calMonth.value++
}
function goToToday() {
  selectedPaymentsDate.value = null
  calYear.value = today.getFullYear()
  calMonth.value = today.getMonth()
}

function formatCurrencyCompact(centavos) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
  }).format(centavos / 100)
}

function titlePrestamoCalendario(loan) {
  if (loan.isStart) return `${loan.nombre} · Inicio`
  if (loan.isEnd) return `${loan.nombre} · Vence`
  return loan.nombre
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

const loansWithRange = computed(() =>
  store.prestamos
    .filter(p => p.estado === 'activo' && p.fecha_inicio && Number(p.dias_duracion) > 0)
    .map((p, i) => {
      const start = new Date(p.fecha_inicio + 'T00:00:00')
      const end   = new Date(start)
      end.setDate(end.getDate() + p.dias_duracion - 1)
      const colors = palette.value.calendarRanges
      return {
        ...p,
        color: colors[i % colors.length],
        rangeStart: start,
        rangeEnd: end,
      }
    })
)

const hasCalendarData = computed(() =>
  loansWithRange.value.length > 0 || store.prestamos.some(prestamo => prestamo.pagos?.length)
)

const calendarCells = computed(() => {
  const year  = calYear.value
  const month = calMonth.value

  let dow = new Date(year, month, 1).getDay()
  dow = (dow + 6) % 7

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []

  for (let i = 0; i < dow; i++) cells.push(null)

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d)
    const loans = loansWithRange.value
      .filter(p => date >= p.rangeStart && date <= p.rangeEnd)
      .map(p => ({
        id:      p.id,
        nombre:  p.deudor_nombre,
        color:   p.color,
        isStart: isSameDay(date, p.rangeStart),
        isEnd:   isSameDay(date, p.rangeEnd),
      }))
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const payments = store.prestamos.flatMap(loan =>
      (loan.pagos || [])
        .filter(payment => payment.fecha_pago === dateKey)
        .map(payment => {
          const nombre = loan.cliente?.nombre || loan.deudor_nombre
          const normalizedName = String(nombre || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-SV')
          return {
            id: `${loan.id}-${payment.id}`,
            loanId: loan.id,
            nombre,
            nota: payment.nota || '',
            amountCents: Math.round(Number(payment.monto) * 100),
            estado: loan.estado,
            abonoCount: (loan.pagos || []).length,
            payerKey: loan.cliente_id ? `cliente-${loan.cliente_id}` : `nombre-${normalizedName}`,
          }
        })
        .filter(payment => Number.isFinite(payment.amountCents) && payment.amountCents > 0)
    )
    const paymentTotalCents = payments.reduce((total, payment) => total + payment.amountCents, 0)
    const payerCount = new Set(payments.map(payment => payment.payerKey)).size
    cells.push({
      day: d,
      dateKey,
      isToday: isSameDay(date, today),
      loans,
      payments,
      paymentTotalCents,
      paymentCount: payments.length,
      payerCount,
    })
  }

  return cells
})

// ── Crear / Editar ────────────────────────────────────────
const showFormModal = ref(false)
const editTarget2   = ref(null)

function openEdit(p) { editTarget2.value = p; showFormModal.value = true }

watch(showFormModal, (open) => { if (!open) editTarget2.value = null })

async function onSaved(payload) {
  try {
    if (editTarget2.value) await store.updatePrestamo(editTarget2.value.id, payload)
    else                   await store.createPrestamo(payload)
    toast.success(editTarget2.value ? 'Préstamo actualizado' : 'Préstamo registrado')
  } catch (e) { toast.fromError(e, 'No se pudo guardar el préstamo') }
}

// ── Eliminar ──────────────────────────────────────────────
const deleteTarget   = ref(null)
const deleteErrorMsg = ref('')
const deleting       = ref(false)

function confirmDelete(p) { deleteTarget.value = p; deleteErrorMsg.value = '' }

async function doDelete() {
  deleting.value = true
  try {
    await store.deletePrestamo(deleteTarget.value.id)
    toast.success('Préstamo eliminado')
    deleteTarget.value = null
  } catch (e) {
    deleteErrorMsg.value = e.response?.data?.error || 'No se pudo eliminar'
  } finally {
    deleting.value = false
  }
}

function exportStatement(prestamos) {
  exportarEstadoCuentaPrestamosPDF(prestamos)
}

function exportSelectedStatement() {
  exportStatement(selectedPrestamos.value)
}
</script>

<style scoped>
/* ── Barras de préstamos en el calendario ──────────────── */
.loan-bar {
  height: 14px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  overflow: hidden;
  opacity: 0.88;
  transition: opacity 0.15s;
}
.loan-bar:hover { opacity: 1; }

.loan-bar--start {
  border-radius: 4px 2px 2px 4px;
  margin-left: 1px;
}
.loan-bar--end {
  border-radius: 2px 4px 4px 2px;
  margin-right: 1px;
}
.loan-bar--mid {
  border-radius: 0;
}

.modal-enter-active,
.modal-leave-active { transition: opacity 160ms ease; }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
</style>
