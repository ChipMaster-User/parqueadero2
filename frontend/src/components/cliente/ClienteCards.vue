<template>
  <div class="ticket-cards">
    <div class="ticket" :class="{ 'ticket-ready': !!tarifaResult }">
      <div class="header">
        <div class="logo">P</div>
        <div class="company">
          <strong>{{ companyName }}</strong>
          NIT: {{ nit }}<br />
          Direccion: {{ direccion }}<br />
          Telefono: {{ telefono }}<br />
          Email: {{ email }}
        </div>
      </div>

      <div class="title">CALCULAR TARIFA POR PLACA</div>
      <div class="rule"></div>

      <div class="row"><span>Placa</span><strong>{{ placa }}</strong></div>
      <div class="row"><span>Tipo vehiculo</span><strong>{{ tipoVehiculo }}</strong></div>
      <div class="row"><span>Tarifa hora</span><strong>{{ tarifaHora }}</strong></div>
      <div class="row"><span>Tiempo</span><strong>{{ tiempoTexto }}</strong></div>

      <div class="rule"></div>
      <div class="big">TOTAL: {{ total }}</div>
      <div v-if="mostrarDescuentoTarifa" class="row discount-row">
        <span>Descuento {{ descuentoPctTarifa }}%</span>
        <strong>-{{ descuentoMontoTarifa }}</strong>
      </div>
      <div v-if="mostrarDescuentoTarifa" class="note">
        Se aplico descuento del {{ descuentoPctTarifa }}%
      </div>
      <div class="row"><span>Estado</span><strong>{{ estado }}</strong></div>
      <div class="badge">Cliente preferencial: {{ preferencialTarifa }}</div>

      <div class="barcode"></div>
      <div class="footer">Gracias por su visita</div>
    </div>

    <div class="ticket" :class="{ 'ticket-ready': !!ticketResult }">
      <div class="header">
        <div class="logo">P</div>
        <div class="company">
          <strong>{{ companyName }}</strong>
          NIT: {{ nit }}<br />
          Direccion: {{ direccion }}<br />
          Telefono: {{ telefono }}<br />
          Email: {{ email }}
        </div>
      </div>

      <div class="title">TICKET DE PARQUEO</div>
      <div class="rule"></div>

      <div class="row"><span>Ticket</span><strong>{{ ticketNumero }}</strong></div>
      <div class="row"><span>Placa</span><strong>{{ ticketPlaca }}</strong></div>
      <div class="row"><span>Entrada</span><strong>{{ entrada }}</strong></div>
      <div class="row"><span>Salida</span><strong>{{ salida }}</strong></div>
      <div class="row"><span>Puesto</span><strong>{{ puesto }}</strong></div>

      <div class="rule"></div>
      <div class="big">PAGADO: {{ pagado }}</div>
      <div v-if="mostrarDescuentoTicket" class="row discount-row">
        <span>Descuento {{ descuentoPctTicket }}%</span>
        <strong>-{{ descuentoMontoTicket }}</strong>
      </div>
      <div v-if="mostrarDescuentoTicket" class="note">
        Se aplico descuento del {{ descuentoPctTicket }}%
      </div>
      <div class="badge">Cliente preferencial: {{ preferencialTicket }}</div>

      <div class="barcode"></div>
      <div class="footer">Conserve este ticket</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatCurrency } from '@/utils/format'
import type { Configuracion } from '@/stores/configuracion'

const props = defineProps<{
  config: Configuracion | null
  tarifaResult: any
  ticketResult: any
}>()

const companyName = computed(() => props.config?.nombre_parqueadero || 'Parqueadero')
const nit = computed(() => props.config?.nit || 'N/D')
const direccion = computed(() => props.config?.direccion || 'N/D')
const telefono = computed(() => props.config?.telefono || 'N/D')
const email = computed(() => props.config?.email || 'N/D')

const placa = computed(() => props.tarifaResult?.registro?.placa || '-')
const tipoVehiculo = computed(() => props.tarifaResult?.registro?.tipo_vehiculo || '-')
const tarifaHora = computed(() => {
  const v = props.tarifaResult?.tarifa?.por_hora
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && !Number.isNaN(n) ? formatCurrency(n) : '-'
})
const tiempoTexto = computed(() => props.tarifaResult?.tiempo?.texto || '-')
const total = computed(() => {
  const v = props.tarifaResult?.tarifa?.valor_total
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && !Number.isNaN(n) ? formatCurrency(n) : '-'
})
const estado = computed(() => {
  const v = props.tarifaResult?.estado
  if (v === 'ACTIVO') return 'ACTIVO'
  if (v === 'FINALIZADO') return 'FINALIZADO'
  return '-'
})

const ticketNumero = computed(() => props.ticketResult?.ticket_numero || '-')
const ticketPlaca = computed(() => props.ticketResult?.vehiculo?.placa || '-')
const entrada = computed(() => formatDateTime(props.ticketResult?.fecha_entrada))
const salida = computed(() => formatDateTime(props.ticketResult?.fecha_salida))
const puesto = computed(() => props.ticketResult?.puesto_numero || '-')
const pagado = computed(() => {
  const v = props.ticketResult?.valor_pagado
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && !Number.isNaN(n) ? formatCurrency(n) : '-'
})

const preferencialTarifa = computed(() => {
  const v = props.tarifaResult?.preferencial
  if (v === true) return 'SI'
  if (v === false) return 'NO'
  return 'N/D'
})

const preferencialTicket = computed(() => {
  const v = props.ticketResult?.preferencial
  if (v === true) return 'SI'
  if (v === false) return 'NO'
  return 'N/D'
})

const mostrarDescuentoTarifa = computed(() => {
  const pct = props.tarifaResult?.tarifa?.descuento_pct
  const n = typeof pct === 'string' ? Number(pct) : pct
  return typeof n === 'number' && n > 0
})

const mostrarDescuentoTicket = computed(() => {
  const pct = props.ticketResult?.tarifa?.descuento_pct
  const n = typeof pct === 'string' ? Number(pct) : pct
  return typeof n === 'number' && n > 0
})

const descuentoPctTarifa = computed(() => {
  const v = props.tarifaResult?.tarifa?.descuento_pct
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && !Number.isNaN(n) ? n : 0
})

const descuentoMontoTarifa = computed(() => {
  const v = props.tarifaResult?.tarifa?.descuento_monto
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && !Number.isNaN(n) ? formatCurrency(n) : formatCurrency(0)
})

const descuentoPctTicket = computed(() => {
  const v = props.ticketResult?.tarifa?.descuento_pct
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && !Number.isNaN(n) ? n : 0
})

const descuentoMontoTicket = computed(() => {
  const v = props.ticketResult?.tarifa?.descuento_monto
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && !Number.isNaN(n) ? formatCurrency(n) : formatCurrency(0)
})

function formatDateTime(fecha?: string) {
  if (!fecha) return '-'
  return new Date(fecha).toLocaleString('es-CO')
}
</script>

<style scoped>
.ticket-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(260px, 1fr));
  gap: 24px;
  margin-top: 20px;
}

.ticket {
  position: relative;
  overflow: hidden;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  padding: 18px 20px;
  font-family: 'Courier New', Courier, monospace;
  color: #1f2937;
  transform: translateY(10px);
  opacity: 0;
  animation: ticketIn 380ms ease-out forwards;
}

.ticket::after {
  content: '';
  position: absolute;
  top: 0;
  left: -120%;
  width: 120%;
  height: 100%;
  background: linear-gradient(110deg, transparent 25%, rgba(255, 255, 255, 0.55) 50%, transparent 75%);
  transition: left 520ms ease;
}

.ticket:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 28px rgba(15, 23, 42, 0.12);
}

.ticket:hover::after {
  left: 100%;
}

.ticket-ready {
  border-color: #93c5fd;
}

.header {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 12px;
  align-items: center;
  margin-bottom: 10px;
}

.logo {
  width: 56px;
  height: 56px;
  border-radius: 6px;
  background: #111827;
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 24px;
  font-weight: bold;
}

.company {
  font-size: 12px;
  line-height: 1.3;
}

.company strong {
  display: block;
  font-size: 13px;
  letter-spacing: 0.3px;
}

.title {
  text-align: center;
  font-size: 13px;
  font-weight: bold;
  letter-spacing: 1px;
  margin: 8px 0 6px;
}

.rule {
  border-top: 1px dashed #d1d5db;
  margin: 8px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin: 4px 0;
}

.row strong {
  font-weight: bold;
}

.big {
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  margin: 6px 0;
}

.discount-row strong {
  color: #dc2626;
}

.barcode {
  height: 44px;
  background: repeating-linear-gradient(
    90deg,
    #111 0,
    #111 2px,
    #fff 2px,
    #fff 4px
  );
  margin: 10px 0 4px;
}

.footer {
  text-align: center;
  font-size: 11px;
  color: #6b7280;
}

.badge {
  display: inline-block;
  font-size: 11px;
  border: 1px solid #d1d5db;
  padding: 2px 6px;
  border-radius: 4px;
  margin-top: 6px;
}

.note {
  font-size: 11px;
  color: #4b5563;
  margin-top: 4px;
}

@keyframes ticketIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 900px) {
  .ticket-cards {
    grid-template-columns: 1fr;
  }
}
</style>
