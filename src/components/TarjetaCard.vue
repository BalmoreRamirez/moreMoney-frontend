<template>
  <div
    class="group relative cursor-pointer overflow-hidden rounded-2xl shadow-card transition-all duration-200 hover:-translate-y-0.5 select-none"
    style="height:168px;width:100%"
    :style="cardStyle"
    @click="$emit('click')"
  >
    <!-- Shine overlay -->
    <div
      class="pointer-events-none absolute inset-0"
      style="background:radial-gradient(circle at 86% 8%,rgba(255,255,255,0.12),transparent 32%)"
    />
    <!-- Single subtle circle top-right -->
    <div
      class="pointer-events-none absolute rounded-full"
      style="width:200px;height:200px;top:-70px;right:-55px;background:rgba(255,255,255,0.06)"
    />

    <!-- Content -->
    <div class="absolute inset-0 flex flex-col justify-between p-5">

      <!-- Top: bank label + name + actions -->
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="text-[10px] font-bold uppercase tracking-[0.16em] truncate" style="color:rgba(255,255,255,0.82)">
            {{ tarjeta.banco }}
          </p>
          <p class="mt-0.5 text-[13px] font-bold text-white leading-snug truncate">
            {{ tarjeta.nombre }}
          </p>
        </div>

        <!-- Actions: appear on hover -->
        <div class="flex shrink-0 gap-1 opacity-100 transition-opacity duration-150 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
          <button
            class="flex h-6 w-6 items-center justify-center rounded-full"
            style="background:rgba(255,255,255,0.18)"
            title="Editar"
            aria-label="Editar tarjeta"
            @click.stop="$emit('edit', tarjeta)"
          >
            <span class="material-symbols-outlined text-[11px] text-white">edit</span>
          </button>
          <button
            class="flex h-6 w-6 items-center justify-center rounded-full"
            style="background:rgba(255,255,255,0.18)"
            title="Eliminar"
            aria-label="Eliminar tarjeta"
            @click.stop="$emit('delete', tarjeta)"
          >
            <span class="material-symbols-outlined text-[11px] text-white">delete</span>
          </button>
        </div>
      </div>

      <!-- Middle: chip + dots -->
      <div class="flex items-center gap-3">
        <!-- EMV chip -->
        <div
          class="relative shrink-0 overflow-hidden rounded"
          style="width:36px;height:26px;background:rgba(255,255,255,0.20);border:1px solid rgba(255,255,255,0.45)"
        >
          <div
            class="absolute inset-0"
            style="background-image:
              linear-gradient(90deg,transparent 48%,rgba(255,255,255,0.5) 49%,rgba(255,255,255,0.5) 51%,transparent 52%)"
          />
        </div>
        <span class="font-mono text-[10px] tracking-[0.16em]" style="color:rgba(255,255,255,0.78)">
          •••• •••• •••• ••••
        </span>
      </div>

      <!-- Bottom: amounts + usage bar -->
      <div>
        <div class="flex items-end justify-between mb-1.5">
          <div>
            <p class="mb-1 text-[9px] font-semibold uppercase tracking-[0.12em]" style="color:rgba(255,255,255,0.82)">
              Disponible
            </p>
            <p class="font-mono text-[15px] font-bold leading-none text-white">
              {{ formatCurrency(tarjeta.saldo_disponible) }}
            </p>
          </div>
          <div class="text-right">
            <p class="mb-1 text-[9px] font-semibold uppercase tracking-[0.12em]" style="color:rgba(255,255,255,0.82)">
              Límite
            </p>
            <p class="font-mono text-xs font-medium leading-none" style="color:rgba(255,255,255,0.82)">
              {{ formatCurrency(tarjeta.limite_credito) }}
            </p>
          </div>
        </div>

        <!-- Usage bar -->
        <div class="h-1 w-full overflow-hidden rounded-full" style="background:rgba(255,255,255,0.22)">
          <div
            class="h-full rounded-full transition-all duration-700"
            :style="{ width: usagePercent + '%', background: usageColor }"
          />
        </div>
        <p class="mt-1 text-[9px] tabular-nums" style="color:rgba(255,255,255,0.82)">
          {{ usagePercent }}% utilizado
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatCurrency } from '../utils/currency'

const props = defineProps({
  tarjeta: { type: Object, required: true },
})
defineEmits(['click', 'edit', 'delete'])

const cardStyle = computed(() => ({ background: 'var(--color-card-surface)' }))

const usagePercent = computed(() => {
  const lim = parseFloat(props.tarjeta.limite_credito)
  const gas = parseFloat(props.tarjeta.saldo_gastado)
  if (!lim) return 0
  return Math.min(100, Math.round((gas / lim) * 100))
})

const usageColor = computed(() => {
  if (usagePercent.value >= 90) return 'var(--color-danger)'
  if (usagePercent.value >= 70) return 'var(--color-alert)'
  return 'var(--color-success)'
})
</script>
