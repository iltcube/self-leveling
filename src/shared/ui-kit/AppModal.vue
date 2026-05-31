<script setup lang="ts">
import { ref } from 'vue'
import { onClickOutside } from '@vueuse/core'

defineProps<{ title?: string }>()
const emit = defineEmits<{ close: [] }>()

const panel = ref<HTMLElement | null>(null)
onClickOutside(panel, () => emit('close'))
</script>

<template>
  <Teleport to="body">
    <div class="overlay">
      <div ref="panel" class="panel">
        <h3 v-if="title" class="title">{{ title }}</h3>
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: grid;
  place-items: center;
  padding: var(--space-5);
  background: rgba(5, 5, 10, 0.7);
  backdrop-filter: blur(4px);
}
.panel {
  width: 100%;
  max-width: 360px;
  background: var(--surface-solid);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.title {
  font-size: var(--fs-lg);
}
</style>
