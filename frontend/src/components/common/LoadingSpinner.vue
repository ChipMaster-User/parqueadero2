<template>
  <div class="text-center pa-4">
    <v-progress-circular
      indeterminate
      :color="color"
      :size="size"
    />
    <p v-if="text" class="mt-2 text-body-2 text-grey">{{ text }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  color?: string
  size?: number
  text?: string
}>()
</script>
