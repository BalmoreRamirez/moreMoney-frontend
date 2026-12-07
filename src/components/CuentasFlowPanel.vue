<template>
  <div class="fintech-card p-5">
    <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 class="text-sm font-semibold" style="color:var(--color-text-primary)">Flujo por cuenta</h3>
        <p class="text-[10px] mt-0.5" style="color:var(--color-text-muted)">{{ MESES[mesActual - 1] }} {{ anioActual }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px]" style="color:var(--color-text-muted)">
        <span class="flex items-center gap-1.5">
          <span class="inline-block h-2 w-2 rounded-full" style="background:var(--color-success)" />Ingresos
        </span>
        <span class="flex items-center gap-1.5">
          <span class="inline-block h-2 w-2 rounded-full" style="background:var(--color-danger)" />Egresos
        </span>
        <span class="flex items-center gap-1.5">
          <span class="inline-block h-2 w-2 rounded-full" :style="{ background: palette.purple }" />Saldo
        </span>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="h-5 w-5 animate-spin rounded-full border-2" style="border-color:var(--color-brand);border-top-color:transparent" />
    </div>

    <div v-else-if="!cuentas.length" class="flex flex-col items-center py-10 text-center">
      <span class="material-symbols-outlined text-4xl mb-2" style="color:var(--color-border)">account_balance</span>
      <p class="text-xs" style="color:var(--color-text-muted)">Sin cuentas registradas</p>
    </div>

    <template v-else>
      <apexchart
        type="bar"
        :height="chartHeight"
        :options="chartOptions"
        :series="chartSeries"
      />

    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useCuentasStore } from '../stores/cuentas'
import { formatCurrency }  from '../utils/currency'
import { useTheme }        from '../composables/useTheme'
import { getChartPalette } from '../utils/chartPalette'

const { isDark } = useTheme()
const apexTheme  = computed(() => isDark.value ? 'dark' : 'light')
const palette    = computed(() => getChartPalette(isDark.value))

defineProps({
  mesActual:  { type: Number, required: true },
  anioActual: { type: Number, required: true },
})

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

const cuentasStore = useCuentasStore()
const loading = computed(() => cuentasStore.loading)
const cuentas = computed(() => cuentasStore.flujoCuentas?.data ?? [])

const chartHeight = computed(() => Math.max(160, cuentas.value.length * 55))

const chartSeries = computed(() => [
  { name: 'Ingresos', data: cuentas.value.map(c => parseFloat(c.ingresos.toFixed(2)))      },
  { name: 'Egresos',  data: cuentas.value.map(c => parseFloat(c.egresos.toFixed(2)))       },
  { name: 'Saldo',    data: cuentas.value.map(c => parseFloat(c.saldo_actual.toFixed(2)))  },
])

const chartOptions = computed(() => ({
  chart: {
    type: 'bar',
    background: 'transparent',
    toolbar: { show: false },
    animations: { enabled: true, easing: 'easeinout', speed: 500 },
  },
  plotOptions: {
    bar: {
      horizontal:   false,
      columnWidth:  cuentas.value.length === 1 ? '30%' : '55%',
      borderRadius: 5,
      dataLabels: { position: 'top' },
    },
  },
  colors: [palette.value.success, palette.value.danger, palette.value.purple],
  dataLabels: { enabled: false },
  stroke: { show: true, width: 2, colors: ['transparent'] },
  xaxis: {
    categories: cuentas.value.map(c => c.nombre),
    labels: {
      style: { colors: palette.value.axis, fontSize: '11px', fontFamily: 'inherit' },
    },
    axisBorder: { show: false },
    axisTicks:  { show: false },
  },
  yaxis: {
    labels: {
      style: { colors: palette.value.axisMuted, fontSize: '10px', fontFamily: 'inherit' },
      formatter: (val) => {
        const abs = Math.abs(val)
        if (abs >= 1_000_000) return '$' + (val / 1_000_000).toFixed(1) + 'M'
        if (abs >= 1_000)     return '$' + (val / 1_000).toFixed(0)     + 'K'
        return '$' + val.toFixed(0)
      },
    },
  },
  grid: {
    borderColor: palette.value.grid,
    strokeDashArray: 3,
    xaxis: { lines: { show: false } },
    yaxis: { lines: { show: true  } },
    padding: { left: 0, right: 0, top: 0, bottom: 0 },
  },
  legend:      { show: false },
  theme:       { mode: apexTheme.value },
  tooltip: {
    theme: apexTheme.value,
    shared: true,
    intersect: false,
    style: { fontSize: '11px', fontFamily: 'inherit' },
    y: { formatter: (val) => formatCurrency(val) },
  },
}))
</script>
