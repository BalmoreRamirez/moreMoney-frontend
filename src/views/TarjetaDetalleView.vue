<template>
  <section>
    <!-- Back + acciones -->
    <div class="mb-5 flex items-center justify-between gap-3">
      <button class="flex items-center gap-1 text-sm transition-colors shrink-0"
        style="color:var(--color-text-muted)"
        @click="router.back()">
        <span class="material-symbols-outlined text-[18px]">arrow_back</span>
        Volver a tarjetas
      </button>

      <!-- Botones nueva compra (solo cuando hay datos cargados) -->
      <div v-if="data" class="flex gap-2">
        <button class="add-btn" @click="openNormal">
          <span class="material-symbols-outlined text-[15px]">add</span>
          Compra normal
        </button>
        <button class="add-btn add-btn--outline" @click="openTasaCero">
          <span class="material-symbols-outlined text-[15px]">add</span>
          Tasa cero
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="store.loading" class="flex justify-center py-20">
      <div class="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" style="border-color:var(--color-success);border-top-color:transparent" />
    </div>

    <div v-else-if="store.error" class="rounded-xl px-5 py-4 text-sm"
      style="background:var(--color-danger-bg);color:var(--color-danger)">
      {{ store.error }}
    </div>

    <template v-else-if="data">

      <!-- ── Encabezado compacto ───────────────────────────────── -->
      <div class="fintech-card flex items-center gap-4 p-4">

        <!-- Plástico mini -->
        <div class="relative hidden sm:flex h-24 w-40 shrink-0 flex-col justify-between overflow-hidden rounded-xl p-3.5"
          :style="cardStyle">
          <div class="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full opacity-10" style="background:white" />
          <p class="text-[9px] font-bold uppercase tracking-widest text-white/60">{{ data.tarjeta.banco }}</p>
          <div>
            <p class="text-[8px] uppercase tracking-widest text-white/40">{{ data.tarjeta.nombre }}</p>
            <p class="font-mono text-sm font-bold text-white leading-tight">{{ formatCurrency(data.saldos.saldo_disponible) }}</p>
          </div>
        </div>

        <!-- Stats -->
        <div class="flex flex-1 flex-col gap-2.5">

          <!-- Fila 1: métricas + badge próximo pago -->
          <div class="flex flex-wrap items-end gap-x-5 gap-y-2">
            <div>
              <p class="kpi-label">Disponible</p>
              <p class="kpi-value font-mono" style="color:var(--color-success)">{{ formatCurrency(data.saldos.saldo_disponible) }}</p>
            </div>
            <div>
              <p class="kpi-label">Gastado</p>
              <p class="kpi-value font-mono" :style="{ color: usageColor }">{{ formatCurrency(data.saldos.saldo_gastado) }}</p>
            </div>
            <div>
              <p class="kpi-label">Corte</p>
              <p class="kpi-value" style="color:var(--color-text-primary)">día {{ data.tarjeta.dia_corte }}</p>
            </div>
            <div>
              <p class="kpi-label">Pago</p>
              <p class="kpi-value" style="color:var(--color-text-primary)">día {{ data.tarjeta.dia_pago }}</p>
            </div>

            <!-- Próximo pago badge — alineado al extremo derecho -->
            <div class="ml-auto flex items-center gap-2.5 rounded-lg px-3 py-2 next-pay-badge">
              <span class="material-symbols-outlined text-[14px]" style="color:var(--color-alert)">payment</span>
              <div>
                <p class="kpi-label" style="color:var(--color-alert)">Próximo pago · {{ labelProximoPago }}</p>
                <p class="font-mono text-base font-bold leading-tight" style="color:var(--color-alert)">
                  {{ formatCurrency(totalProximoPago) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Fila 2: barra de uso -->
          <div>
            <div class="mb-1 flex items-center justify-between">
              <p class="text-[10px]" style="color:var(--color-text-muted)">
                Límite <span class="font-mono">{{ formatCurrency(data.saldos.limite_credito) }}</span>
              </p>
              <p class="text-[10px] font-bold" :style="{ color: usageColor }">{{ usagePct }}%</p>
            </div>
            <div class="progress-bar-track">
              <div class="progress-bar-fill transition-all duration-700"
                :style="{ width: usagePct + '%', background: usageColor }" />
            </div>
          </div>

        </div>
      </div>

      <!-- ── Vencido ───────────────────────────────────────────── -->
      <div v-if="hayVencido" class="fintech-card mt-8 overflow-hidden" style="border:1px solid var(--color-danger-border)">
        <div class="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b" style="border-color:var(--color-border)">
          <div class="flex items-center gap-2.5">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg" style="background:var(--color-danger-bg)">
              <span class="material-symbols-outlined text-[16px]" style="color:var(--color-danger)">warning</span>
            </span>
            <div>
              <p class="text-sm font-semibold leading-tight" style="color:var(--color-text-primary)">Vencido</p>
              <p class="text-[11px]" style="color:var(--color-text-muted)">Pagos cuya fecha ya pasó; confírmalos en el calendario</p>
            </div>
          </div>
          <div class="text-right">
            <p class="font-mono text-lg font-bold leading-tight" style="color:var(--color-danger)">{{ formatCurrency(totalVencido) }}</p>
            <p class="text-[11px]" style="color:var(--color-text-muted)">{{ vencidoCompras.length + vencidoCuotas.length }} concepto{{ vencidoCompras.length + vencidoCuotas.length !== 1 ? 's' : '' }}</p>
          </div>
        </div>
        <div
          v-for="c in vencidoCompras"
          :key="'v-' + c.id"
          class="purchase-row group flex items-center justify-between px-5 py-3 gap-3"
        >
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium truncate" style="color:var(--color-text-primary)">{{ c.nombre }}</p>
            <p class="text-[11px]" style="color:var(--color-text-muted)">{{ formatDate(c.fecha_compra) }} · pago {{ formatoFecha(estimarPagoDeCompra(data.tarjeta, c.fecha_compra)) }}</p>
          </div>
          <div class="row-actions">
            <button class="row-btn" @click.stop="startEditNormal(c)" title="Editar">
              <span class="material-symbols-outlined text-[14px]">edit</span>
            </button>
            <button class="row-btn row-btn--danger" @click.stop="askDelete('normal', c)" title="Eliminar">
              <span class="material-symbols-outlined text-[14px]">delete</span>
            </button>
          </div>
          <span class="font-mono text-sm font-semibold shrink-0" style="color:var(--color-danger)">{{ formatCurrency(c.monto) }}</span>
        </div>
        <div
          v-for="q in vencidoCuotas"
          :key="'vq-' + q.cuotaId"
          class="purchase-row flex items-center justify-between px-5 py-3 gap-3"
          :style="{ background: q.tipo === 'credito' ? 'var(--color-brand-light)' : 'var(--color-success-bg)' }"
        >
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium truncate" style="color:var(--color-text-primary)">{{ q.nombre }}</p>
            <p class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]" style="color:var(--color-text-muted)">
              <span class="rounded-full px-1.5 py-0.5 font-semibold" :style="q.tipo === 'credito' ? 'background:var(--color-brand-light);color:var(--color-brand)' : 'background:var(--color-success-bg);color:var(--color-success)'">{{ q.tipo === 'credito' ? 'Crédito' : 'Tasa cero' }}</span>
              Cuota {{ q.numeroCuota }}/{{ q.totalCuotas }} · venció {{ formatDate(q.fecha) }}
            </p>
          </div>
          <span class="font-mono text-sm font-semibold shrink-0" style="color:var(--color-danger)">{{ formatCurrency(q.monto) }}</span>
        </div>
      </div>

      <!-- ── Cortes ────────────────────────────────────────────── -->
      <div class="grid gap-5 lg:grid-cols-2" :class="hayVencido ? 'mt-5' : 'mt-8'">

        <!-- CORTE A PAGAR -->
        <div class="fintech-card overflow-hidden">
          <div class="px-5 pt-4 pb-3 border-b" style="border-color:var(--color-border)">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="flex h-8 w-8 items-center justify-center rounded-lg" style="background:var(--color-alert-bg)">
                  <span class="material-symbols-outlined text-[16px]" style="color:var(--color-alert)">credit_card_clock</span>
                </span>
                <div>
                  <p class="text-sm font-semibold leading-tight" style="color:var(--color-text-primary)">Corte a pagar</p>
                  <p class="text-[11px]" style="color:var(--color-text-muted)">Compras hasta el último corte</p>
                </div>
              </div>
              <div class="text-right">
                <p class="font-mono text-lg font-bold leading-tight" style="color:var(--color-alert)">{{ formatCurrency(totalCorteAPagar + totalCuotasCorte) }}</p>
                <p class="text-[11px]" style="color:var(--color-text-muted)">{{ corteAPagar.length + cuotasCorteActual.length }} concepto{{ corteAPagar.length + cuotasCorteActual.length !== 1 ? 's' : '' }}</p>
              </div>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-2">
              <div class="flex items-center gap-2 rounded-lg px-3 py-2" style="background:var(--color-surface-mid)">
                <span class="material-symbols-outlined text-[16px]" style="color:var(--color-text-muted)">content_cut</span>
                <div>
                  <p class="text-[10px] uppercase tracking-wide" style="color:var(--color-text-muted)">Fecha de corte</p>
                  <p class="text-xs font-semibold" style="color:var(--color-text-primary)">{{ labelUltimoCorte }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2 rounded-lg px-3 py-2" style="background:var(--color-surface-mid)">
                <span class="material-symbols-outlined text-[16px]" style="color:var(--color-alert)">event</span>
                <div>
                  <p class="text-[10px] uppercase tracking-wide" style="color:var(--color-text-muted)">Fecha de pago</p>
                  <p class="text-xs font-semibold" style="color:var(--color-text-primary)">{{ labelPagoCorteActual }}</p>
                </div>
              </div>
            </div>
          </div>

          <div v-if="!corteAPagar.length && !cuotasCorteActual.length" class="flex items-center justify-center gap-2 py-8 text-sm" style="color:var(--color-text-muted)">
            <span class="material-symbols-outlined text-[18px]">check_circle</span>
            Sin compras pendientes en este corte
          </div>

          <div v-else>
            <div v-if="corteAPagar.length" class="flex items-center justify-between px-5 pt-3 pb-1.5">
              <p class="text-[10px] font-semibold uppercase tracking-wider" style="color:var(--color-text-muted)">Compras normales</p>
              <span class="text-[10px] font-medium" style="color:var(--color-text-muted)">{{ corteAPagar.length }}</span>
            </div>
            <div
              v-for="c in corteAPagar"
              :key="c.id"
              class="purchase-row group flex items-center justify-between px-5 py-3 gap-3"
            >
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium truncate" style="color:var(--color-text-primary)">{{ c.nombre }}</p>
                <p class="text-[11px]" style="color:var(--color-text-muted)">{{ formatDate(c.fecha_compra) }}</p>
              </div>
              <div class="row-actions">
                <button class="row-btn" @click.stop="startEditNormal(c)" title="Editar">
                  <span class="material-symbols-outlined text-[14px]">edit</span>
                </button>
                <button class="row-btn row-btn--danger" @click.stop="askDelete('normal', c)" title="Eliminar">
                  <span class="material-symbols-outlined text-[14px]">delete</span>
                </button>
              </div>
              <span class="font-mono text-sm font-semibold shrink-0" style="color:var(--color-alert)">{{ formatCurrency(c.monto) }}</span>
            </div>

            <div v-if="cuotasCorteActual.length" class="flex items-center justify-between px-5 pt-3 pb-1.5" :class="corteAPagar.length ? 'border-t mt-1' : ''" style="border-color:var(--color-border)">
              <p class="text-[10px] font-semibold uppercase tracking-wider" style="color:var(--color-text-muted)">Pagos de tasa cero y créditos</p>
              <span class="text-[10px] font-medium" style="color:var(--color-text-muted)">{{ cuotasCorteActual.length }}</span>
            </div>
            <div
              v-for="q in cuotasCorteActual"
              :key="'q-' + q.cuotaId"
              class="purchase-row flex items-center justify-between px-5 py-3 gap-3"
              :style="{ borderLeft: `3px solid var(${q.tipo === 'credito' ? '--color-brand' : '--color-success'})` }"
            >
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium truncate" style="color:var(--color-text-primary)">{{ q.nombre }}</p>
                <p class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]" style="color:var(--color-text-muted)">
                  <span class="rounded-full px-1.5 py-0.5 font-semibold" :style="q.tipo === 'credito' ? 'background:var(--color-brand-light);color:var(--color-brand)' : 'background:var(--color-success-bg);color:var(--color-success)'">{{ q.tipo === 'credito' ? 'Crédito' : 'Tasa cero' }}</span>
                  Cuota {{ q.numeroCuota }}/{{ q.totalCuotas }} · {{ formatDate(q.fecha) }}
                </p>
              </div>
              <span class="font-mono text-sm font-semibold shrink-0" style="color:var(--color-alert)">{{ formatCurrency(q.monto) }}</span>
            </div>

            <!-- Total -->
            <div class="flex items-center justify-between px-5 py-3" style="background:var(--color-surface-mid);border-top:1px solid var(--color-border)">
              <span class="text-xs font-semibold" style="color:var(--color-text-muted)">Total a pagar</span>
              <span class="font-mono font-bold" style="color:var(--color-alert)">{{ formatCurrency(totalCorteAPagar + totalCuotasCorte) }}</span>
            </div>
          </div>
        </div>

        <!-- CORTE EN PROCESO -->
        <div class="fintech-card overflow-hidden">
          <div class="px-5 pt-4 pb-3 border-b" style="border-color:var(--color-border)">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="flex h-8 w-8 items-center justify-center rounded-lg" style="background:var(--color-brand-light)">
                  <span class="material-symbols-outlined text-[16px]" style="color:var(--color-brand)">schedule</span>
                </span>
                <div>
                  <p class="text-sm font-semibold leading-tight" style="color:var(--color-text-primary)">Corte en proceso</p>
                  <p class="text-[11px]" style="color:var(--color-text-muted)">Compras acumulándose desde el corte</p>
                </div>
              </div>
              <div class="text-right">
                <p class="font-mono text-lg font-bold leading-tight" style="color:var(--color-brand)">{{ formatCurrency(totalCorteEnProceso + totalCuotasEnProceso) }}</p>
                <p class="text-[11px]" style="color:var(--color-text-muted)">{{ corteEnProceso.length + cuotasEnProceso.length }} concepto{{ corteEnProceso.length + cuotasEnProceso.length !== 1 ? 's' : '' }}</p>
              </div>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-2">
              <div class="flex items-center gap-2 rounded-lg px-3 py-2" style="background:var(--color-surface-mid)">
                <span class="material-symbols-outlined text-[16px]" style="color:var(--color-text-muted)">content_cut</span>
                <div>
                  <p class="text-[10px] uppercase tracking-wide" style="color:var(--color-text-muted)">Fecha de corte</p>
                  <p class="text-xs font-semibold" style="color:var(--color-text-primary)">{{ labelProximoCorte }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2 rounded-lg px-3 py-2" style="background:var(--color-surface-mid)">
                <span class="material-symbols-outlined text-[16px]" style="color:var(--color-brand)">event</span>
                <div>
                  <p class="text-[10px] uppercase tracking-wide" style="color:var(--color-text-muted)">Fecha de pago</p>
                  <p class="text-xs font-semibold" style="color:var(--color-text-primary)">{{ labelPagoCorteEnProceso }}</p>
                </div>
              </div>
            </div>
          </div>

          <div v-if="!corteEnProceso.length && !cuotasEnProceso.length" class="flex items-center justify-center gap-2 py-8 text-sm" style="color:var(--color-text-muted)">
            <span class="material-symbols-outlined text-[18px]">hourglass_empty</span>
            Sin compras en el siguiente corte
          </div>

          <div v-else>
            <div v-if="corteEnProceso.length" class="flex items-center justify-between px-5 pt-3 pb-1.5">
              <p class="text-[10px] font-semibold uppercase tracking-wider" style="color:var(--color-text-muted)">Compras normales</p>
              <span class="text-[10px] font-medium" style="color:var(--color-text-muted)">{{ corteEnProceso.length }}</span>
            </div>
            <div
              v-for="c in corteEnProceso"
              :key="c.id"
              class="purchase-row group flex items-center justify-between px-5 py-3 gap-3"
            >
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium truncate" style="color:var(--color-text-primary)">{{ c.nombre }}</p>
                <p class="text-[11px]" style="color:var(--color-text-muted)">{{ formatDate(c.fecha_compra) }}</p>
              </div>
              <div class="row-actions">
                <button class="row-btn" @click.stop="startEditNormal(c)" title="Editar">
                  <span class="material-symbols-outlined text-[14px]">edit</span>
                </button>
                <button class="row-btn row-btn--danger" @click.stop="askDelete('normal', c)" title="Eliminar">
                  <span class="material-symbols-outlined text-[14px]">delete</span>
                </button>
              </div>
              <span class="font-mono text-sm font-semibold shrink-0" style="color:var(--color-brand)">{{ formatCurrency(c.monto) }}</span>
            </div>
            <div v-if="cuotasEnProceso.length" class="flex items-center justify-between px-5 pt-3 pb-1.5" :class="corteEnProceso.length ? 'border-t mt-1' : ''" style="border-color:var(--color-border)">
              <p class="text-[10px] font-semibold uppercase tracking-wider" style="color:var(--color-text-muted)">Pagos de tasa cero y créditos</p>
              <span class="text-[10px] font-medium" style="color:var(--color-text-muted)">{{ cuotasEnProceso.length }}</span>
            </div>
            <div
              v-for="q in cuotasEnProceso"
              :key="'ep-' + q.cuotaId"
              class="purchase-row flex items-center justify-between px-5 py-3 gap-3"
              :style="{ borderLeft: `3px solid var(${q.tipo === 'credito' ? '--color-brand' : '--color-success'})` }"
            >
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium truncate" style="color:var(--color-text-primary)">{{ q.nombre }}</p>
                <p class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]" style="color:var(--color-text-muted)">
                  <span class="rounded-full px-1.5 py-0.5 font-semibold" :style="q.tipo === 'credito' ? 'background:var(--color-brand-light);color:var(--color-brand)' : 'background:var(--color-success-bg);color:var(--color-success)'">{{ q.tipo === 'credito' ? 'Crédito' : 'Tasa cero' }}</span>
                  Cuota {{ q.numeroCuota }}/{{ q.totalCuotas }} · {{ formatDate(q.fecha) }}
                </p>
              </div>
              <span class="font-mono text-sm font-semibold shrink-0" style="color:var(--color-brand)">{{ formatCurrency(q.monto) }}</span>
            </div>
            <div class="flex items-center justify-between px-5 py-3" style="background:var(--color-surface-mid);border-top:1px solid var(--color-border)">
              <span class="text-xs font-semibold" style="color:var(--color-text-muted)">Acumulado</span>
              <span class="font-mono font-bold" style="color:var(--color-brand)">{{ formatCurrency(totalCorteEnProceso + totalCuotasEnProceso) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Pestañas: Tasa cero / Créditos ─────────────────────── -->
      <div class="mt-6 flex gap-1 border-b" style="border-color:var(--color-border)">
        <button
          v-for="tab in tabsDetalle"
          :key="tab.key"
          class="flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors sm:gap-2 sm:px-4"
          :class="tabDetalle === tab.key ? 'border-b-2 border-success' : ''"
          :style="tabDetalle === tab.key ? 'color:var(--color-success)' : 'color:var(--color-text-secondary)'"
          @click="tabDetalle = tab.key"
        >
          <span class="material-symbols-outlined text-[16px]">{{ tab.icon }}</span>
          <span>{{ tab.label }}</span>
          <span class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
            :style="tabDetalle === tab.key
              ? 'background:var(--color-success-bg);color:var(--color-success)'
              : 'background:var(--color-surface-high);color:var(--color-text-muted)'"
          >{{ tab.key === 'tasa_cero' ? comprasTasaCero.length : creditosTarjeta.length }}</span>
        </button>
      </div>

      <!-- ── Tasa cero ──────────────────────────────────────────── -->
      <div v-if="tabDetalle === 'tasa_cero'" class="mt-4">
        <div v-if="!comprasTasaCero.length" class="fintech-card flex items-center justify-center gap-2 py-8 text-sm" style="color:var(--color-text-muted)">
          <span class="material-symbols-outlined text-[18px]">info</span>
          Sin compras a tasa cero registradas
        </div>

        <div v-else class="space-y-3">
          <div v-for="c in comprasTasaCero" :key="c.id" class="fintech-card p-4">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <p class="font-semibold truncate" style="color:var(--color-text-primary)">{{ c.nombre }}</p>
                <p class="mt-0.5 text-xs" style="color:var(--color-text-muted)">{{ formatDate(c.fecha_compra) }}</p>
              </div>
              <div class="flex items-start gap-2 shrink-0">
                <!-- Action buttons -->
                <div class="flex gap-1 pt-0.5">
                  <button class="row-btn" @click="startEditTasaCero(c)" title="Editar">
                    <span class="material-symbols-outlined text-[14px]">edit</span>
                  </button>
                  <button class="row-btn row-btn--danger" @click="askDelete('tasa-cero', c)"
                    :disabled="cuotasPagadas(c) > 0"
                    :title="cuotasPagadas(c) > 0 ? 'No se puede eliminar: tiene cuotas pagadas' : 'Eliminar'">
                    <span class="material-symbols-outlined text-[14px]">delete</span>
                  </button>
                </div>
                <div class="text-right">
                  <p class="font-mono text-base font-bold" style="color:var(--color-text-primary)">{{ formatCurrency(c.monto_total) }}</p>
                  <span class="text-[11px] rounded-full px-2 py-0.5"
                    :style="c.estado === 'activa'
                      ? 'background:var(--color-success-bg);color:var(--color-success)'
                      : 'background:var(--color-surface-high);color:var(--color-text-muted)'">
                    {{ c.estado }}
                  </span>
                </div>
              </div>
            </div>
            <div class="mt-4">
              <div class="mb-1.5 flex items-center justify-between text-xs">
                <span style="color:var(--color-text-muted)">Cuotas pagadas</span>
                <span class="font-mono font-semibold" style="color:var(--color-text-secondary)">{{ cuotasPagadas(c) }}/{{ c.total_cuotas }}</span>
              </div>
              <div class="progress-bar-track">
                <div class="progress-bar-fill" :style="{ width: cuotasPct(c) + '%' }" />
              </div>
              <p class="mt-1.5 text-[10px]" style="color:var(--color-text-muted)">
                Cuota mensual:
                <span class="font-mono" style="color:var(--color-text-secondary)">{{ formatCurrency(cuotaMonto(c)) }}</span>
                <template v-if="ultimaCuotaAjustada(c) !== null"> · última: <span class="font-mono" style="color:var(--color-text-secondary)">{{ formatCurrency(ultimaCuotaAjustada(c)) }}</span></template>
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Créditos sobre la tarjeta ──────────────────────────── -->
      <div v-if="tabDetalle === 'creditos'" class="mt-4">
        <div v-if="!creditosTarjeta.length" class="fintech-card flex items-center justify-center gap-2 py-8 text-sm" style="color:var(--color-text-muted)">
          <span class="material-symbols-outlined text-[18px]">info</span>
          Sin créditos sobre esta tarjeta
        </div>

        <div v-else class="space-y-3">
          <div v-for="cr in creditosTarjeta" :key="cr.id" class="fintech-card p-4">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <router-link :to="{ name: 'credito-detalle', params: { id: encodeUrlSegment(cr.id) } }"
                  class="font-semibold truncate block hover:underline" style="color:var(--color-text-primary)">{{ cr.nombre }}</router-link>
                <p class="mt-0.5 text-xs" style="color:var(--color-text-muted)">
                  {{ formatDate(cr.fecha_inicio) }}<template v-if="cr.cuenta"> · entró a {{ cr.cuenta.nombre }}</template>
                </p>
                <p class="mt-0.5 text-[11px]" style="color:var(--color-text-muted)">
                  {{ cr.tipo_interes === 'simple' ? 'Interés simple' : 'Interés compuesto' }} · {{ pctTasaCredito(cr.tasa_mensual) }}%/mes
                </p>
              </div>
              <div class="text-right shrink-0">
                <p class="font-mono text-base font-bold" style="color:var(--color-text-primary)">{{ formatCurrency(cr.capital) }}</p>
                <span class="text-[11px] rounded-full px-2 py-0.5"
                  :style="cr.estado === 'activo'
                    ? 'background:var(--color-success-bg);color:var(--color-success)'
                    : 'background:var(--color-surface-high);color:var(--color-text-muted)'">
                  {{ cr.estado === 'activo' ? 'activo' : 'pagado' }}
                </span>
              </div>
            </div>
            <div class="mt-4">
              <div class="mb-1.5 flex items-center justify-between text-xs">
                <span style="color:var(--color-text-muted)">Cuotas pagadas</span>
                <span class="font-mono font-semibold" style="color:var(--color-text-secondary)">{{ cuotasPagadas(cr) }}/{{ cr.num_cuotas }}</span>
              </div>
              <div class="progress-bar-track">
                <div class="progress-bar-fill" :style="{ width: (cr.num_cuotas ? Math.round(cuotasPagadas(cr) / cr.num_cuotas * 100) : 0) + '%' }" />
              </div>
              <p class="mt-1.5 text-[10px]" style="color:var(--color-text-muted)">
                Pendiente:
                <span class="font-mono" style="color:var(--color-text-secondary)">{{ formatCurrency(saldoPendienteCredito(cr)) }}</span>
                <template v-if="cr.num_cuotas === 1"> · un solo pago</template>
              </p>
              <p class="mt-1 text-[10px]" style="color:var(--color-text-muted)">
                Próximo pago:
                <span class="font-mono" style="color:var(--color-text-secondary)">{{ formatFechaCorta(fechaProximaCredito(cr)) }}</span>
                · Finaliza:
                <span class="font-mono" style="color:var(--color-text-secondary)">{{ formatFechaCorta(fechaFinCredito(cr)) }}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

    </template>

    <!-- Modales de compra -->
    <CompraNormalFormModal
      v-model="showNormal"
      :tarjetas="tarjetaComoArray"
      :default-tarjeta-id="tarjetaId"
      @saved="onNormalSaved"
    />
    <CompraTasaCeroFormModal
      v-model="showTasaCero"
      :tarjetas="tarjetaComoArray"
      :default-tarjeta-id="tarjetaId"
      @saved="onTasaCeroSaved"
    />

    <!-- Modales de edición -->
    <CompraNormalFormModal
      v-model="showEditNormal"
      :tarjetas="tarjetaComoArray"
      :default-tarjeta-id="tarjetaId"
      :edit-data="editNormal"
      @saved="onNormalSaved"
    />
    <CompraTasaCeroFormModal
      v-model="showEditTasaCero"
      :tarjetas="tarjetaComoArray"
      :default-tarjeta-id="tarjetaId"
      :edit-data="editTasaCero"
      @saved="onEditTasaCeroSaved"
    />

    <!-- Modal de confirmación de borrado -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showDeleteConfirm"
          class="fixed inset-0 z-50 flex items-center justify-center p-4"
          @mousedown.self="showDeleteConfirm = false"
          @keydown.esc="showDeleteConfirm = false">
          <div class="absolute inset-0" style="background:var(--color-overlay);backdrop-filter:blur(6px)" />
          <div class="relative w-full max-w-sm rounded-2xl p-6 shadow-card" style="background:var(--color-surface);border:1px solid var(--color-border)">
            <div class="mb-1 flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style="background:var(--color-danger-bg)">
                <span class="material-symbols-outlined text-[20px]" style="color:var(--color-danger)">delete</span>
              </span>
              <h3 class="text-base font-semibold" style="color:var(--color-text-primary)">Eliminar compra</h3>
            </div>
            <p class="mt-3 mb-5 text-sm" style="color:var(--color-text-muted)">
              ¿Eliminar <strong style="color:var(--color-text-primary)">{{ deleteTarget?.item?.nombre }}</strong>?
              Esta acción no se puede deshacer.
            </p>
            <div class="flex gap-3">
              <button class="btn-ghost flex-1" @click="showDeleteConfirm = false">Cancelar</button>
              <button class="btn-danger flex-1" :disabled="deleting" @click="executeDelete">
                {{ deleting ? 'Eliminando…' : 'Eliminar' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

  </section>
</template>

<script setup>
import { formatFechaCorta } from '../utils/fechasCredito'
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTarjetasStore } from '../stores/tarjetas'
import { useComprasStore }  from '../stores/compras'
import { formatCurrency } from '../utils/currency'
import { decodeUrlSegment, encodeUrlSegment } from '../utils/urlEncoding'
import { calcularCortesTarjeta, clasificarPendientesTarjeta, estimarPagoDeCompra } from '../utils/tarjetaRecomendacion'
import CompraNormalFormModal   from '../components/CompraNormalFormModal.vue'
import CompraTasaCeroFormModal from '../components/CompraTasaCeroFormModal.vue'
import { useToast } from '../composables/useToast'

const route        = useRoute()
const router       = useRouter()
const store        = useTarjetasStore()
const comprasStore = useComprasStore()
const toast        = useToast()

const tarjetaId = computed(() => Number(decodeUrlSegment(route.params.id)))

onMounted(() => store.fetchTarjeta(tarjetaId.value))

// ── Modales de compra ─────────────────────────────────────
// Listas seguras: si la API no las envía, se tratan como vacías.
const comprasTasaCero = computed(() => data.value?.compras_tasa_cero ?? [])
const creditosTarjeta = computed(() => data.value?.creditos ?? [])
const tabDetalle = ref('tasa_cero')
const tabsDetalle = [
  { key: 'tasa_cero', icon: 'payments',     label: 'Tasa cero' },
  { key: 'creditos',  icon: 'credit_score', label: 'Créditos' },
]
const showNormal   = ref(false)
const showTasaCero = ref(false)

const tarjetaComoArray = computed(() =>
  data.value?.tarjeta ? [{ ...data.value.tarjeta, ...data.value.saldos }] : []
)

function openNormal()   { showNormal.value   = true }
function openTasaCero() { showTasaCero.value = true }

// ── Edit / Delete ─────────────────────────────────────
const editNormal        = ref(null)
const showEditNormal    = ref(false)
const editTasaCero      = ref(null)
const showEditTasaCero  = ref(false)
const deleteTarget      = ref(null)
const showDeleteConfirm = ref(false)
const deleting          = ref(false)

function startEditNormal(c)   { editNormal.value  = c; showEditNormal.value   = true }
function startEditTasaCero(c) { editTasaCero.value = c; showEditTasaCero.value = true }
function askDelete(type, item) { deleteTarget.value = { type, item }; showDeleteConfirm.value = true }

async function onEditTasaCeroSaved(payload) {
  try {
    await comprasStore.updateTasaCero(editTasaCero.value.id, payload)
    toast.success('Compra tasa cero actualizada')
    showEditTasaCero.value = false
    editTasaCero.value = null
    await store.fetchTarjeta(tarjetaId.value)
  } catch (e) { toast.fromError(e, 'No se pudo actualizar la compra') }
}

async function executeDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    const { type, item } = deleteTarget.value
    if (type === 'normal') await comprasStore.deleteNormal(item.id)
    else                   await comprasStore.deleteTasaCero(item.id)
    toast.success('Compra eliminada')
    showDeleteConfirm.value = false
    deleteTarget.value = null
    await store.fetchTarjeta(tarjetaId.value)
  } catch (e) { toast.fromError(e, 'No se pudo eliminar') }
  finally { deleting.value = false }
}

async function onNormalSaved() {
  // El modal hizo el API call y mostró el toast; refrescamos el detalle
  await store.fetchTarjeta(tarjetaId.value)
}

async function onTasaCeroSaved(payload) {
  try {
    await comprasStore.createTasaCero(payload)
    await store.fetchTarjeta(tarjetaId.value)
    toast.success('Compra tasa cero registrada')
  } catch (e) { toast.fromError(e, 'No se pudo registrar la compra') }
}

const data = computed(() => store.tarjeta)

// ── Apariencia de tarjeta ──────────────────────────────────
const cardStyle = computed(() => ({ background: 'var(--color-card-surface)' }))

const usagePct = computed(() => {
  if (!data.value) return 0
  const { limite_credito, saldo_gastado } = data.value.saldos
  if (!limite_credito) return 0
  return Math.min(100, Math.round((saldo_gastado / limite_credito) * 100))
})
const usageColor = computed(() => {
  if (usagePct.value >= 80) return 'var(--color-danger)'
  if (usagePct.value >= 50) return 'var(--color-alert)'
  return 'var(--color-success)'
})

// ── Lógica de cortes ──────────────────────────────────────
// Último corte: si hoy >= dia_corte → corte de este mes; si no → corte del mes pasado
const cortes = computed(() => calcularCortesTarjeta(data.value?.tarjeta))

const formatoFecha = fecha => fecha ? fecha.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'

const labelUltimoCorte = computed(() => formatoFecha(cortes.value?.corteActual))
const labelProximoCorte = computed(() => formatoFecha(cortes.value?.corteEnProceso))
const labelPagoCorteActual = computed(() => formatoFecha(cortes.value?.pagoCorteActual))
const labelPagoCorteEnProceso = computed(() => formatoFecha(cortes.value?.pagoCorteEnProceso))
// El próximo pago es el del corte a pagar, el mismo que muestra su encabezado.
const labelProximoPago = computed(() => formatoFecha(pendientes.value?.proximoPago))

// Los pagos de tasa cero y créditos también entran en los cortes con una
// presentación diferenciada; sus pestañas inferiores conservan el detalle de cada plan.
const comprasPendientes = computed(() =>
  (data.value?.compras_normales ?? []).filter(c => c.estado === 'pendiente')
)

const cuotasPendientes = computed(() => {
  const result = []
  for (const c of (data.value?.compras_tasa_cero ?? [])) {
    if (c.estado !== 'activa') continue
    for (const q of (c.cuotas ?? [])) {
      if (q.estado !== 'pendiente') continue
      result.push({
        cuotaId: q.id, tipo: 'tasa_cero', nombre: c.nombre, numeroCuota: q.numero_cuota, totalCuotas: c.total_cuotas,
        fecha: q.fecha_estimada_pago, monto: parseFloat(q.monto_cuota),
      })
    }
  }
  for (const cr of (data.value?.creditos ?? [])) {
    if (cr.estado !== 'activo') continue
    for (const q of (cr.cuotas ?? [])) {
      if (q.estado !== 'pendiente') continue
      result.push({
        cuotaId: 'cr-' + q.id, tipo: 'credito', nombre: cr.nombre, numeroCuota: q.numero_cuota, totalCuotas: cr.num_cuotas,
        fecha: q.fecha_estimada, monto: parseFloat(q.monto_total_cuota),
      })
    }
  }
  return result.sort((x, y) => x.fecha.localeCompare(y.fecha) || x.numeroCuota - y.numeroCuota)
})

const pendientes = computed(() => clasificarPendientesTarjeta(data.value?.tarjeta, {
  compras: comprasPendientes.value,
  cuotas: cuotasPendientes.value,
}))

const sumar = (items, campo) => +items.reduce((s, i) => s + parseFloat(i[campo]), 0).toFixed(2)

const corteAPagar          = computed(() => pendientes.value?.aPagar.compras ?? [])
const corteEnProceso       = computed(() => pendientes.value?.enProceso.compras ?? [])
const cuotasCorteActual    = computed(() => pendientes.value?.aPagar.cuotas ?? [])
const cuotasEnProceso      = computed(() => pendientes.value?.enProceso.cuotas ?? [])
const vencidoCompras       = computed(() => pendientes.value?.vencido.compras ?? [])
const vencidoCuotas        = computed(() => pendientes.value?.vencido.cuotas ?? [])

const totalCorteAPagar     = computed(() => sumar(corteAPagar.value, 'monto'))
const totalCuotasCorte     = computed(() => sumar(cuotasCorteActual.value, 'monto'))
const totalCorteEnProceso  = computed(() => sumar(corteEnProceso.value, 'monto'))
const totalCuotasEnProceso = computed(() => sumar(cuotasEnProceso.value, 'monto'))
const totalVencido         = computed(() => +(sumar(vencidoCompras.value, 'monto') + sumar(vencidoCuotas.value, 'monto')).toFixed(2))
const hayVencido           = computed(() => vencidoCompras.value.length + vencidoCuotas.value.length > 0)

// «Próximo pago»: el primer pago pendiente (el del corte a pagar o, si ya se pagó, el del corte en proceso).
const totalProximoPago = computed(() => pendientes.value?.proximoEs === 'enProceso'
  ? +(totalCorteEnProceso.value + totalCuotasEnProceso.value).toFixed(2)
  : +(totalCorteAPagar.value + totalCuotasCorte.value).toFixed(2))

// ── Tasa cero helpers ─────────────────────────────────────
function pctTasaCredito(t) { return parseFloat((parseFloat(t) * 100).toFixed(2)) }
// Suma en centavos para evitar errores de punto flotante.
function fechaProximaCredito(cr) {
  const p = [...(cr.cuotas || [])].filter(q => q.estado === 'pendiente').sort((a, b) => a.numero_cuota - b.numero_cuota)[0]
  return p ? p.fecha_estimada : null
}
function fechaFinCredito(cr) {
  const u = [...(cr.cuotas || [])].sort((a, b) => b.numero_cuota - a.numero_cuota)[0]
  return u ? u.fecha_estimada : null
}
function saldoPendienteCredito(cr) {
  const cents = (cr.cuotas ?? []).filter(q => q.estado === 'pendiente')
    .reduce((s, q) => s + Math.round(parseFloat(q.monto_total_cuota) * 100), 0)
  return cents / 100
}
function cuotasPagadas(c) { return c.cuotas?.filter(q => q.estado === 'pagada').length ?? 0 }
function cuotasPct(c) {
  if (!c.total_cuotas) return 0
  return Math.round((cuotasPagadas(c) / c.total_cuotas) * 100)
}
function cuotasOrdenadas(c) {
  return [...(c.cuotas ?? [])].sort((a, b) => a.numero_cuota - b.numero_cuota)
}
// Cuota regular y, si el redondeo ajusta la última, su monto distinto.
function cuotaMonto(c) {
  const q = cuotasOrdenadas(c)
  return q.length ? parseFloat(q[0].monto_cuota) : (c.total_cuotas ? parseFloat(c.monto_total) / c.total_cuotas : 0)
}
function ultimaCuotaAjustada(c) {
  const q = cuotasOrdenadas(c)
  if (q.length < 2) return null
  const ultima = parseFloat(q[q.length - 1].monto_cuota)
  return ultima !== cuotaMonto(c) ? ultima : null
}
function formatDate(d) {
  if (!d) return '-'
  return new Date(d + 'T00:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>

<style scoped>
/* ── KPIs ──────────────────────────────────────── */
.kpi-label {
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-text-muted);
}
.kpi-value {
  font-size: 15px;
  font-weight: 800;
  margin-top: 2px;
  line-height: 1.15;
}

/* ── Badge próximo pago ────────────────────────── */
.next-pay-badge {
  background: var(--color-alert-bg);
  border: 1px solid var(--color-alert-border);
}

/* ── Filas de compras ──────────────────────────── */
.purchase-row + .purchase-row {
  border-top: 1px solid var(--color-border);
}

.add-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
  background: var(--color-button-primary);
  color: #FFFFFF;
  border: none;
}
.add-btn:hover { opacity: 0.88; transform: translateY(-1px); }

.add-btn--outline {
  background: transparent;
  color: var(--color-brand-strong);
  border: 1.5px solid var(--color-brand);
}
.add-btn--outline:hover { background: var(--color-brand-light); }

/* ── Row action buttons ────────────────────────────── */
.row-actions {
  display: flex;
  gap: 4px;
  opacity: 1;
  flex-shrink: 0;
}
@media (min-width: 1024px) {
  .row-actions { opacity: 0; transition: opacity 0.15s; }
  .group:hover .row-actions { opacity: 1; }
}

.row-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: none;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  background: var(--color-surface-mid);
  color: var(--color-text-muted);
}
.row-btn:hover { background: var(--color-brand-light); color: var(--color-brand-strong); }
.row-btn--danger:hover { background: rgba(220,38,38,0.1); color: var(--color-danger); }
.row-btn:disabled { opacity: 0.35; cursor: not-allowed; pointer-events: none; }

/* ── Danger button ─────────────────────────────────── */
.btn-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s;
  background: var(--color-danger);
  color: var(--color-on-danger);
  border: none;
}
.btn-danger:hover { opacity: 0.88; }
.btn-danger:disabled { opacity: 0.5; cursor: not-allowed; }

/* ── Modal transition ──────────────────────────────── */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to       { opacity: 0; }
</style>
