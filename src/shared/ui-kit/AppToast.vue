<script setup lang="ts">
import { watch } from 'vue'
import { useSystemFeed } from '../../stores/useSystemFeed'

// Хост всплывающих «системных» сообщений. Каждый тост сам себя гасит через таймаут.
const { toasts, dismissToast } = useSystemFeed()

const SHOW_MS = 3200

watch(
  toasts,
  (list) => {
    for (const t of list) {
      // Планируем закрытие один раз на тост.
      window.setTimeout(() => dismissToast(t.id), SHOW_MS)
    }
  },
  { deep: true },
)
</script>

<template>
  <Teleport to="body">
    <div class="toasts">
      <TransitionGroup name="toast">
        <div v-for="t in toasts" :key="t.id" class="toast" :data-kind="t.kind">
          <span class="tag">СИСТЕМА</span>
          <span class="text">{{ t.text }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toasts {
  position: fixed;
  top: calc(var(--safe-top) + var(--space-3));
  left: var(--space-4);
  right: var(--space-4);
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  pointer-events: none;
}
.toast {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: var(--surface-solid);
  border: 1px solid var(--accent);
  box-shadow:
    var(--shadow-card),
    var(--glow) var(--accent-soft);
}
.toast[data-kind='rank'] {
  border-color: var(--rank-s);
  box-shadow:
    var(--shadow-card),
    var(--glow) color-mix(in srgb, var(--rank-s) 35%, transparent);
}
.toast[data-kind='perfect'] {
  border-color: var(--accent-2);
}
.toast[data-kind='streak'] {
  border-color: var(--warning);
}
.tag {
  font-size: 9px;
  letter-spacing: 0.22em;
  color: var(--accent-2);
}
.text {
  font-size: var(--fs-sm);
  color: var(--text);
}
.toast-enter-active,
.toast-leave-active {
  transition:
    transform 0.25s ease,
    opacity 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  transform: translateY(-12px);
  opacity: 0;
}
</style>
