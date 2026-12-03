<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { isAxiosError } from 'axios'
import http from '@/plugins/axios'
import { Button, Checkbox, Dialog, InputNumber, InputText, Select } from 'primevue'
import type { Promocion } from '@/models/promocion'
import type { Producto } from '@/models/producto'

const ENDPOINT = 'promociones'
const props = defineProps({
  mostrar: Boolean,
  promocion: {
    type: Object as () => Promocion,
    default: () => ({}) as Promocion,
  },
  modoEdicion: Boolean,
})
const emit = defineEmits(['guardar', 'close'])
const promocion = ref<Promocion>({ ...props.promocion })
const productos = ref<Producto[]>([])
// Fecha de hoy en formato AAAA-MM-DD (hora local)
const h = new Date()
const hoy = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`

// Si se edita una promoción que ya empezó, se deja su fecha original como mínimo
const minInicio = computed(() => {
  const original = props.modoEdicion ? props.promocion?.fechaInicio : undefined
  return original && original < hoy ? original : hoy
})
// La fecha de fin no puede ser antes de hoy ni antes del inicio
const minFin = computed(() => {
  const inicio = promocion.value.fechaInicio
  return inicio && inicio > hoy ? inicio : hoy
})

const dialogVisible = computed({
  get: () => props.mostrar,
  set: (value) => {
    if (!value) emit('close')
  },
})

// Solo productos vigentes (no vencidos) para crear promociones
async function obtenerProductos() {
  productos.value = await http.get('productos/vigentes').then((res) => res.data)
}

const opcionesProductos = computed(() =>
  productos.value.map((p) => ({
    id: p.id,
    etiqueta: `${p.codigo} - ${p.nombre} (Bs. ${p.precio.toFixed(2)})`,
  })),
)

// Vista previa del precio con descuento
const productoElegido = computed(() =>
  productos.value.find((p) => p.id === promocion.value.idProducto),
)
const precioConDescuento = computed(() => {
  const p = productoElegido.value
  const pct = promocion.value.porcentaje ?? 0
  return p ? Math.round(p.precio * (100 - pct)) / 100 : 0
})

watch(
  () => props.mostrar,
  (nuevoValor) => {
    if (nuevoValor) {
      obtenerProductos()
      promocion.value = props.promocion?.id
        ? { ...props.promocion }
        : ({ porcentaje: 10, activa: true } as Promocion)
    }
  },
)

async function handleSave() {
  const inicio = promocion.value.fechaInicio
  const cambioInicio = inicio !== props.promocion?.fechaInicio
  if (inicio && cambioInicio && inicio < hoy) {
    alert('La fecha de inicio no puede ser una fecha pasada')
    return
  }
  if (
    promocion.value.fechaInicio &&
    promocion.value.fechaFin &&
    promocion.value.fechaFin < promocion.value.fechaInicio
  ) {
    alert('La fecha de fin no puede ser anterior a la fecha de inicio')
    return
  }
  try {
    const body = {
      idProducto: promocion.value.idProducto,
      nombre: promocion.value.nombre,
      porcentaje: promocion.value.porcentaje,
      fechaInicio: promocion.value.fechaInicio,
      fechaFin: promocion.value.fechaFin,
      activa: promocion.value.activa,
    }
    if (props.modoEdicion) {
      await http.patch(`${ENDPOINT}/${promocion.value.id}`, body)
    } else {
      await http.post(ENDPOINT, body)
    }
    emit('guardar')
    promocion.value = {} as Promocion
    dialogVisible.value = false
  } catch (e) {
    const mensaje = isAxiosError(e) ? e.response?.data?.message : undefined
    alert(Array.isArray(mensaje) ? mensaje.join('\n') : mensaje || 'No se pudo guardar la promoción')
  }
}
</script>

<template>
  <Dialog
    v-model:visible="dialogVisible"
    :header="props.modoEdicion ? 'Editar Promoción' : 'Nueva Promoción'"
    style="width: 34rem"
  >
    <div class="flex align-items-center gap-3 mb-3">
      <label for="producto" class="font-semibold w-4">Producto <span class="obligatorio">*</span></label>
      <Select
        id="producto"
        v-model="promocion.idProducto"
        :options="opcionesProductos"
        optionLabel="etiqueta"
        optionValue="id"
        placeholder="Seleccione un producto"
        class="flex-auto"
        filter
      />
    </div>
    <div class="flex align-items-center gap-3 mb-3">
      <label for="nombre" class="font-semibold w-4">Nombre <span class="obligatorio">*</span></label>
      <InputText
        id="nombre"
        v-model="promocion.nombre"
        class="flex-auto"
        autocomplete="off"
        maxlength="60"
        placeholder="Ej: Promo fin de mes"
      />
    </div>
    <div class="flex align-items-center gap-3 mb-3">
      <label for="porcentaje" class="font-semibold w-4">Descuento <span class="obligatorio">*</span></label>
      <InputNumber
        v-model="promocion.porcentaje"
        inputId="porcentaje"
        suffix=" %"
        :min="1"
        :max="90"
        :maxFractionDigits="2"
        class="flex-auto"
      />
    </div>
    <p v-if="productoElegido" class="small text-muted mb-3 text-end">
      Precio normal Bs. {{ productoElegido.precio.toFixed(2) }} → con promoción
      <b class="text-success">Bs. {{ precioConDescuento.toFixed(2) }}</b>
    </p>
       <div class="flex align-items-center gap-3 mb-3">
      <label for="fechaInicio" class="font-semibold w-4">Desde <span class="obligatorio">*</span></label>
      <InputText
        id="fechaInicio"
        v-model="promocion.fechaInicio"
        type="date"
        :min="minInicio"
        class="flex-auto"
      />
    </div>
    <div class="flex align-items-center gap-3 mb-3">
      <label for="fechaFin" class="font-semibold w-4">Hasta <span class="obligatorio">*</span></label>
      <InputText
        id="fechaFin"
        v-model="promocion.fechaFin"
        type="date"
        :min="minFin"
        class="flex-auto"
      />
    </div>
    <div class="flex align-items-center gap-3 mb-3">
      <label for="activa" class="font-semibold w-4">Activa</label>
      <Checkbox v-model="promocion.activa" inputId="activa" binary />
    </div>
    <p class="small text-muted mb-4"><span class="obligatorio">*</span> Campos obligatorios</p>
    <div class="flex justify-content-end gap-2">
      <Button
        type="button"
        label="Cancelar"
        icon="pi pi-times"
        severity="secondary"
        @click="dialogVisible = false"
      />
      <Button type="button" label="Guardar" icon="pi pi-save" @click="handleSave" />
    </div>
  </Dialog>
</template>

<style scoped>
.obligatorio {
  color: #e74c3c;
}
</style>
