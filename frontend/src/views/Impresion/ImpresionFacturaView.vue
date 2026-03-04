<template>
  <div class="pa-6">
    <v-card elevation="2" rounded="xl">
      <v-card-title class="d-flex justify-space-between align-center flex-wrap ga-3">
        <div>
          <h2 class="text-h5 font-weight-bold mb-1">Impresion de Facturas</h2>
          <p class="text-body-2 text-grey-darken-1 mb-0">
            Consulta el ticket y envialo a cualquier impresora instalada.
          </p>
        </div>
      </v-card-title>

      <v-card-text>
        <v-row class="mb-2">
          <v-col cols="12" md="3">
            <v-text-field
              v-model="ticketNumero"
              label="Numero de ticket"
              variant="outlined"
              prepend-inner-icon="mdi-ticket"
              density="comfortable"
              @keyup.enter="cargarFactura"
            />
          </v-col>

          <v-col cols="12" md="2">
            <v-btn
              block
              color="primary"
              class="h-100"
              :loading="loadingFactura"
              @click="cargarFactura"
            >
              Consultar
            </v-btn>
          </v-col>

          <v-col cols="12" md="3">
            <v-select
              v-model="impresoraSeleccionada"
              :items="impresoras"
              item-title="nombre"
              item-value="nombre"
              label="Impresora"
              variant="outlined"
              density="comfortable"
              clearable
              :hint="impresoras.length ? 'Si no seleccionas, usa la predeterminada' : 'No hay impresoras detectadas'"
              persistent-hint
            />
          </v-col>

          <v-col cols="12" md="2">
            <v-select
              v-model="perfilImpresion"
              :items="perfilesImpresion"
              item-title="label"
              item-value="value"
              label="Perfil"
              variant="outlined"
              density="comfortable"
            />
          </v-col>

          <v-col cols="12" md="2" class="d-flex ga-2">
            <v-btn
              icon="mdi-printer-search"
              variant="outlined"
              color="primary"
              :loading="loadingImpresoras"
              @click="cargarImpresoras"
            />
            <v-btn
              icon="mdi-eye"
              variant="outlined"
              color="info"
              :disabled="!factura"
              @click="previewDialog = true"
            />
            <v-btn
              block
              color="success"
              :disabled="!factura"
              :loading="printing"
              @click="imprimir"
            >
              Imprimir
            </v-btn>
          </v-col>

          <v-col cols="12">
            <v-switch
              v-model="impresionAutomatica"
              color="success"
              label="Impresion automatica al consultar ticket (sin confirmar)"
              hide-details
            />
          </v-col>
        </v-row>

        <v-alert
          v-if="!impresoras.length"
          type="warning"
          variant="tonal"
          class="mb-4"
        >
          No se detectaron impresoras automaticamente. Verifica que la impresora este instalada en el sistema.
        </v-alert>

        <v-divider class="my-4" />

        <v-row v-if="factura">
          <v-col cols="12" md="4">
            <v-card variant="tonal" class="pa-4">
              <p class="text-body-1 font-weight-bold mb-2">{{ factura.empresa.nombre }}</p>
              <p class="text-body-2 mb-1">Ticket: {{ factura.ticket.numero }}</p>
              <p class="text-body-2 mb-1">Placa: {{ factura.ticket.placa }}</p>
              <p class="text-body-2 mb-1">Entrada: {{ formatDate(factura.ticket.entrada) }}</p>
              <p class="text-body-2 mb-1">Salida: {{ formatDate(factura.ticket.salida) }}</p>
              <p class="text-body-2 mb-1">Tiempo: {{ factura.ticket.tiempo }}</p>
              <p class="text-body-2 mb-1">Total pagado: {{ formatCurrency(factura.cobro.total) }}</p>
              <p class="text-body-2 mb-1">IVA {{ factura.cobro.iva_pct }}%: {{ formatCurrency(factura.cobro.iva_monto) }}</p>
              <p class="text-body-2 mb-1">Total factura: {{ formatCurrency(factura.cobro.total_con_iva) }}</p>
              <p class="text-body-2 mb-0">
                Preferencial: {{ factura.cobro.preferencial ? 'SI' : 'NO' }}
              </p>
            </v-card>
          </v-col>

          <v-col cols="12" md="8">
            <div class="ticket-preview">
              <div class="ticket-head">
                <div class="logo">P</div>
                <div>
                  <div class="title">{{ factura.empresa.nombre }}</div>
                  <div class="meta">NIT: {{ factura.empresa.nit }}</div>
                  <div class="meta">Dir: {{ factura.empresa.direccion }}</div>
                  <div class="meta">Tel: {{ factura.empresa.telefono }}</div>
                  <div class="meta">Email: {{ factura.empresa.email }}</div>
                </div>
              </div>

              <div class="rule"></div>
              <div class="ticket-title">FACTURA DE PARQUEO</div>
              <div class="rule"></div>

              <div class="line"><span>Ticket</span><strong>{{ factura.ticket.numero }}</strong></div>
              <div class="line"><span>Placa</span><strong>{{ factura.ticket.placa }}</strong></div>
              <div class="line"><span>Tipo</span><strong>{{ factura.ticket.tipo_vehiculo }}</strong></div>
              <div class="line"><span>Puesto</span><strong>{{ factura.ticket.puesto }}</strong></div>
              <div class="line"><span>Entrada</span><strong>{{ formatDate(factura.ticket.entrada) }}</strong></div>
              <div class="line"><span>Salida</span><strong>{{ formatDate(factura.ticket.salida) }}</strong></div>
              <div class="line"><span>Tiempo</span><strong>{{ factura.ticket.tiempo }}</strong></div>

              <div class="rule"></div>
              <div class="line"><span>Tarifa hora</span><strong>{{ formatCurrency(factura.cobro.tarifa_hora) }}</strong></div>
              <div class="line"><span>Subtotal</span><strong>{{ formatCurrency(factura.cobro.subtotal) }}</strong></div>
              <div class="line"><span>Descuento {{ factura.cobro.descuento_pct }}%</span><strong>-{{ formatCurrency(factura.cobro.descuento_monto) }}</strong></div>
              <div class="line total"><span>TOTAL PAGADO</span><strong>{{ formatCurrency(factura.cobro.total) }}</strong></div>
              <div class="line"><span>IVA {{ factura.cobro.iva_pct }}%</span><strong>{{ formatCurrency(factura.cobro.iva_monto) }}</strong></div>
              <div class="line total-factura"><span>TOTAL FACTURA</span><strong>{{ formatCurrency(factura.cobro.total_con_iva) }}</strong></div>

              <div class="badge">
                Cliente preferencial: {{ factura.cobro.preferencial ? 'SI' : 'NO' }}
              </div>

              <div class="barcode">
                <svg :viewBox="`0 0 ${barcodeViewWidth} 60`" preserveAspectRatio="none">
                  <rect
                    v-for="bar in barcodeBars"
                    :key="bar.x"
                    :x="bar.x"
                    y="0"
                    width="1"
                    height="60"
                    :fill="bar.on ? '#111' : '#fff'"
                  />
                </svg>
              </div>

              <div class="legend">
                {{ mensajeTicket }}
              </div>
              <div class="footer">Gracias por su visita</div>
            </div>
          </v-col>
        </v-row>

        <v-alert v-else type="info" variant="tonal">
          Consulta un ticket para cargar la factura y habilitar la impresion.
        </v-alert>
      </v-card-text>
    </v-card>

    <v-dialog v-model="previewDialog" max-width="920">
      <v-card rounded="xl">
        <v-card-title class="d-flex justify-space-between align-center">
          <span class="text-h6 font-weight-bold">Vista Previa de Impresion</span>
          <v-btn icon="mdi-close" variant="text" @click="previewDialog = false" />
        </v-card-title>
        <v-card-text>
          <div v-if="factura" class="ticket-preview">
            <div class="ticket-head">
              <div class="logo">P</div>
              <div>
                <div class="title">{{ factura.empresa.nombre }}</div>
                <div class="meta">NIT: {{ factura.empresa.nit }}</div>
                <div class="meta">Dir: {{ factura.empresa.direccion }}</div>
                <div class="meta">Tel: {{ factura.empresa.telefono }}</div>
                <div class="meta">Email: {{ factura.empresa.email }}</div>
              </div>
            </div>

            <div class="rule"></div>
            <div class="ticket-title">FACTURA DE PARQUEO</div>
            <div class="rule"></div>

            <div class="line"><span>Ticket</span><strong>{{ factura.ticket.numero }}</strong></div>
            <div class="line"><span>Placa</span><strong>{{ factura.ticket.placa }}</strong></div>
            <div class="line"><span>Tipo</span><strong>{{ factura.ticket.tipo_vehiculo }}</strong></div>
            <div class="line"><span>Puesto</span><strong>{{ factura.ticket.puesto }}</strong></div>
            <div class="line"><span>Entrada</span><strong>{{ formatDate(factura.ticket.entrada) }}</strong></div>
            <div class="line"><span>Salida</span><strong>{{ formatDate(factura.ticket.salida) }}</strong></div>
            <div class="line"><span>Tiempo</span><strong>{{ factura.ticket.tiempo }}</strong></div>

            <div class="rule"></div>
            <div class="line"><span>Tarifa hora</span><strong>{{ formatCurrency(factura.cobro.tarifa_hora) }}</strong></div>
            <div class="line"><span>Subtotal</span><strong>{{ formatCurrency(factura.cobro.subtotal) }}</strong></div>
            <div class="line"><span>Descuento {{ factura.cobro.descuento_pct }}%</span><strong>-{{ formatCurrency(factura.cobro.descuento_monto) }}</strong></div>
            <div class="line total"><span>TOTAL PAGADO</span><strong>{{ formatCurrency(factura.cobro.total) }}</strong></div>
            <div class="line"><span>IVA {{ factura.cobro.iva_pct }}%</span><strong>{{ formatCurrency(factura.cobro.iva_monto) }}</strong></div>
            <div class="line total-factura"><span>TOTAL FACTURA</span><strong>{{ formatCurrency(factura.cobro.total_con_iva) }}</strong></div>

            <div class="badge">
              Cliente preferencial: {{ factura.cobro.preferencial ? 'SI' : 'NO' }}
            </div>

            <div class="barcode">
              <svg :viewBox="`0 0 ${barcodeViewWidth} 60`" preserveAspectRatio="none">
                <rect
                  v-for="bar in barcodeBars"
                  :key="bar.x"
                  :x="bar.x"
                  y="0"
                  width="1"
                  height="60"
                  :fill="bar.on ? '#111' : '#fff'"
                />
              </svg>
            </div>

            <div class="legend">
              {{ mensajeTicket }}
            </div>
            <div class="footer">Gracias por su visita</div>
          </div>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="previewDialog = false">Cerrar</v-btn>
          <v-btn color="success" :loading="printing" :disabled="!factura" @click="imprimir()">
            Imprimir ahora
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useToast } from 'vue-toastification'
import { formatCurrency } from '@/utils/format'
import { impresionService } from '@/services/impresion.service'

const toast = useToast()

const ticketNumero = ref('')
const impresoras = ref<Array<{ nombre: string; predeterminada: boolean }>>([])
const impresoraSeleccionada = ref<string | null>(null)
const factura = ref<any>(null)
const perfilImpresion = ref('EPSON_TM_T20')
const impresionAutomatica = ref(false)
const previewDialog = ref(false)

const perfilesImpresion = [
  { label: 'Estandar', value: 'ESTANDAR' },
  { label: 'Epson TM-T20', value: 'EPSON_TM_T20' },
]

const loadingImpresoras = ref(false)
const loadingFactura = ref(false)
const printing = ref(false)

const barcodeValue = computed(() => {
  const raw = factura.value?.ticket?.codigo_barras || factura.value?.ticket?.placa || 'PLACA'
  return String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'PLACA'
})

const barcodeBars = computed(() => buildBarcodeBars(barcodeValue.value))
const barcodeViewWidth = computed(() => Math.max(1, barcodeBars.value.length))
const mensajeTicket = computed(() => {
  return (
    factura.value?.empresa?.mensaje_ticket ||
    'No deje objetos de valor dentro del vehiculo. Reporte cualquier novedad al personal antes de retirarse.'
  )
})

async function cargarImpresoras() {
  loadingImpresoras.value = true
  try {
    const { data } = await impresionService.getPrinters()
    impresoras.value = Array.isArray(data) ? data : []

    const epsonTm20 = impresoras.value.find((p) => /TM[-\s]?T20/i.test(p.nombre))
    if (epsonTm20) {
      impresoraSeleccionada.value = epsonTm20.nombre
      perfilImpresion.value = 'EPSON_TM_T20'
    } else if (!impresoraSeleccionada.value) {
      const predeterminada = impresoras.value.find((p) => p.predeterminada)
      impresoraSeleccionada.value = predeterminada?.nombre || null
    }
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'No se pudieron cargar las impresoras')
  } finally {
    loadingImpresoras.value = false
  }
}

async function cargarFactura() {
  const ticket = ticketNumero.value.trim()
  if (!ticket) {
    toast.warning('Ingresa un numero de ticket')
    return
  }

  loadingFactura.value = true
  try {
    const { data } = await impresionService.getFactura(ticket)
    factura.value = data
    ticketNumero.value = data.ticket?.numero || ticket
    toast.success('Factura cargada. Revisa la vista previa antes de imprimir.')

    if (impresionAutomatica.value) {
      await imprimir(true)
    } else {
      previewDialog.value = true
    }
  } catch (error: any) {
    factura.value = null
    toast.error(error.response?.data?.message || 'No se pudo cargar la factura')
  } finally {
    loadingFactura.value = false
  }
}

async function imprimir(auto = false) {
  if (!factura.value?.ticket?.numero) {
    if (!auto) toast.warning('Primero consulta una factura')
    return
  }

  printing.value = true
  try {
    const { data } = await impresionService.imprimirFactura(
      factura.value.ticket.numero,
      impresoraSeleccionada.value || undefined,
      perfilImpresion.value,
    )
    previewDialog.value = false
    toast.success(data.mensaje || (auto ? 'Impresion automatica enviada' : 'Factura enviada a impresion'))
  } catch (error: any) {
    toast.error(
      error.response?.data?.message ||
        (auto ? 'No se pudo imprimir automaticamente' : 'No se pudo imprimir la factura'),
    )
  } finally {
    printing.value = false
  }
}

function formatDate(fecha?: string) {
  if (!fecha) return '-'
  return new Date(fecha).toLocaleString('es-CO')
}

onMounted(() => {
  cargarImpresoras()
})

function buildBarcodeBars(value: string) {
  const safe = (value || 'PLACA').toUpperCase().replace(/[^A-Z0-9]/g, '')
  const bits = safe
    .split('')
    .map((char) => char.charCodeAt(0).toString(2).padStart(8, '0'))
    .join('0')

  return bits.split('').map((bit, index) => ({
    x: index,
    on: bit === '1',
  }))
}
</script>

<style scoped>
.ticket-preview {
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 16px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  font-family: 'Courier New', monospace;
  color: #0f172a;
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.12);
}

.ticket-head {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
}

.logo {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  background: #0f172a;
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 24px;
  font-weight: 700;
}

.title {
  font-weight: 700;
  font-size: 16px;
}

.meta {
  font-size: 12px;
  line-height: 1.25;
}

.ticket-title {
  text-align: center;
  font-weight: 700;
  letter-spacing: 1px;
  margin: 6px 0;
}

.rule {
  border-top: 1px dashed #94a3b8;
  margin: 8px 0;
}

.line {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  margin: 4px 0;
}

.line strong {
  text-align: right;
}

.total {
  margin-top: 8px;
  font-size: 15px;
  font-weight: 700;
}

.total-factura {
  font-size: 16px;
  font-weight: 700;
  color: #0b5ed7;
}

.badge {
  margin-top: 10px;
  display: inline-block;
  font-size: 12px;
  border: 1px solid #94a3b8;
  border-radius: 6px;
  padding: 2px 8px;
}

.barcode {
  margin-top: 12px;
}

.barcode svg {
  width: 100%;
  height: 70px;
  border: 1px solid #1e293b;
  background: #fff;
  border-radius: 4px;
}

.legend {
  margin-top: 10px;
  font-size: 11px;
  text-align: center;
  color: #334155;
  line-height: 1.35;
}

.footer {
  margin-top: 8px;
  text-align: center;
  font-size: 12px;
  color: #334155;
}
</style>
