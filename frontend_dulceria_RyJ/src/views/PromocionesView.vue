<script setup lang="ts">
import PromocionList from '@/components/promocion/PromocionList.vue'
import PromocionSave from '@/components/promocion/PromocionSave.vue'
import { Button } from 'primevue'
import { ref } from 'vue'
import type { Promocion } from '@/models/promocion'

const mostrarDialog = ref<boolean>(false)
const promocionListRef = ref<typeof PromocionList | null>(null)
const promocionEdit = ref<Promocion | null>(null)

function handleCreate() {
  promocionEdit.value = null
  mostrarDialog.value = true
}

function handleEdit(promocion: Promocion) {
  promocionEdit.value = promocion
  mostrarDialog.value = true
}

function handleSave() {
  promocionListRef.value?.obtenerLista()
}

function handleCloseDialog() {
  mostrarDialog.value = false
}
</script>

<template>
  <div class="d-flex justify-content-between align-items-center">
    <h2>Promociones</h2>
    <Button label="Nueva promoción" icon="pi pi-plus" @click="handleCreate" />
  </div>
  <PromocionList ref="promocionListRef" @edit="handleEdit" />
  <PromocionSave
    :mostrar="mostrarDialog"
    :promocion="promocionEdit ?? undefined"
    :modoEdicion="!!promocionEdit"
    @guardar="handleSave"
    @close="handleCloseDialog"
  />
</template>
