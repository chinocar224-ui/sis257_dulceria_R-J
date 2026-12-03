<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { isAxiosError } from 'axios'
import http from '@/plugins/axios'
import { Button, Dialog, InputGroup, InputGroupAddon, InputText, Tag } from 'primevue'
import type { Promocion } from '@/models/promocion'

const ENDPOINT = 'promociones'
const promociones = ref<Promocion[]>([])
const busqueda = ref<string>('')
const promocionDelete = ref<Promocion | null>(null)
const mostrarConfirmDialog = ref<boolean>(false)
const emit = defineEmits(['edit'])

// Fecha de hoy en formato AAAA-MM-DD (hora local)
const h = new Date()
const hoy = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`

async function obtenerLista() {
  promociones.value = await http.get(ENDPOINT).then((response) => response.data)
}

const promocionesFiltradas = computed(() => {
  const texto = busqueda.value.toLowerCase()
  return promociones.value.filter(
    (p) =>
      p.nombre.toLowerCase().includes(texto) ||
      (p.producto?.nombre ?? '').toLowerCase().includes(texto) ||
      (p.producto?.codigo ?? '').toLowerCase().includes(texto),
  )
})

// Estado de la promoción según la fecha de hoy
function estado(p: Promocion): { texto: string; severidad: string } {
  if (!p.activa) return { texto: 'Desactivada', severidad: 'secondary' }
  if (p.fechaFin < hoy) return { texto: 'Terminada', severidad: 'danger' }
  if (p.fechaInicio > hoy) return { texto: 'Próxima', severidad: 'info' }
  return { texto: 'Vigente', severidad: 'success' }
}

function precioPromo(p: Promocion) {
  const precio = p.producto?.precio ?? 0
  return Math.round(precio * (100 - p.porcentaje)) / 100
}

function formatearFecha(fecha?: string) {
  if (!fecha) return '—'
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}/${mes}/${anio}`
}

function emitirEdicion(promocion: Promocion) {
  emit('edit', promocion)
}

function mostrarEliminarConfirm(promocion: Promocion) {
  promocionDelete.value = promocion
  mostrarConfirmDialog.value = true
}

async function eliminar() {
  try {
    await http.delete(`${ENDPOINT}/${promocionDelete.value?.id}`)
    await obtenerLista()
  } catch (e) {
    const mensaje = isAxiosError(e) ? e.response?.data?.message : undefined
    alert(mensaje || 'No se pudo eliminar la promoción')
  } finally {
    mostrarConfirmDialog.value = false
  }
}

onMounted(() => {
  obtenerLista()
})
defineExpose({ obtenerLista })
</script>

<template>
  <div>
    <InputGroup class="my-3">
      <InputGroupAddon><i class="pi pi-search"></i></InputGroupAddon>
      <InputText v-model="busqueda" type="text" placeholder="Buscar por promoción o producto" />
    </InputGroup>

    <div class="table-responsive">
      <table class="table table-hover align-middle">
        <thead class="table-light">
          <tr>
            <th>Nro.</th>
            <th>Promoción</th>
            <th>Producto</th>
            <th class="text-center">Descuento</th>
            <th class="text-end">Precio (Bs.)</th>
            <th>Vigencia</th>
            <th class="text-center">Estado</th>
            <th class="text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(promocion, index) in promocionesFiltradas" :key="promocion.id">
            <td>{{ index + 1 }}</td>
            <td>{{ promocion.nombre }}</td>
            <td>{{ promocion.producto?.nombre }}</td>
            <td class="text-center fw-bold">{{ promocion.porcentaje }} %</td>
            <td class="text-end text-nowrap">
              <s class="text-muted small">{{ promocion.producto?.precio.toFixed(2) }}</s>
              <b class="ms-1">{{ precioPromo(promocion).toFixed(2) }}</b>
            </td>
            <td class="text-nowrap">
              {{ formatearFecha(promocion.fechaInicio) }} — {{ formatearFecha(promocion.fechaFin) }}
            </td>
            <td class="text-center">
              <Tag :value="estado(promocion).texto" :severity="estado(promocion).severidad" />
            </td>
            <td class="text-center text-nowrap">
              <Button
                icon="pi pi-pencil"
                aria-label="Editar"
                text
                @click="emitirEdicion(promocion)"
              />
              <Button
                icon="pi pi-trash"
                aria-label="Eliminar"
                text
                severity="danger"
                @click="mostrarEliminarConfirm(promocion)"
              />
            </td>
          </tr>
          <tr v-if="promocionesFiltradas.length === 0">
            <td colspan="8" class="text-center">No se encontraron resultados</td>
          </tr>
        </tbody>
      </table>
    </div>

    <Dialog
      v-model:visible="mostrarConfirmDialog"
      header="Confirmar Eliminación"
      :style="{ width: '25rem' }"
    >
      <p>¿Estás seguro de eliminar la promoción "{{ promocionDelete?.nombre }}"?</p>
      <div class="flex justify-content-end gap-2">
        <Button
          type="button"
          label="Cancelar"
          severity="secondary"
          @click="mostrarConfirmDialog = false"
        />
        <Button type="button" label="Eliminar" severity="danger" @click="eliminar" />
      </div>
    </Dialog>
  </div>
</template>
