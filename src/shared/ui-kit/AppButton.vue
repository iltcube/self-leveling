<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'ghost' | 'danger'
    block?: boolean
    disabled?: boolean
    type?: 'button' | 'submit'
  }>(),
  { variant: 'primary', block: false, disabled: false, type: 'button' },
)
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :data-variant="variant"
    :data-block="block ? '' : undefined"
  >
    <slot />
  </button>
</template>

<style scoped>
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
  color: var(--text);
  background: var(--surface-2);
  transition:
    transform 0.12s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}
button:active {
  transform: scale(0.97);
}
button:disabled {
  opacity: 0.45;
  pointer-events: none;
}
button[data-block] {
  width: 100%;
}
button[data-variant='primary'] {
  background: linear-gradient(135deg, var(--accent), #6f54e0);
  border-color: var(--accent);
  box-shadow: var(--glow) var(--accent-soft);
}
button[data-variant='ghost'] {
  background: transparent;
  border-color: var(--border-strong);
  color: var(--text-muted);
}
button[data-variant='danger'] {
  background: transparent;
  border-color: var(--danger);
  color: var(--danger);
}
</style>
