import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useClientesStore = defineStore('clientes', () => {
  const clientes = ref([])
  return { clientes }
})
