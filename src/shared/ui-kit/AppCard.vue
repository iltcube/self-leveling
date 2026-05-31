<script setup lang="ts">
withDefaults(defineProps<{ glow?: boolean; padding?: 'sm' | 'md' | 'lg' }>(), {
  glow: false,
  padding: 'md',
})
</script>

<template>
  <section :data-glow="glow ? '' : undefined" :data-pad="padding">
    <slot />
  </section>
</template>

<style scoped>
section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  backdrop-filter: blur(6px);
}
section[data-pad='sm'] {
  padding: var(--space-3);
}
section[data-pad='md'] {
  padding: var(--space-4);
}
section[data-pad='lg'] {
  padding: var(--space-5);
}
section[data-glow] {
  border-color: var(--border-strong);
  box-shadow:
    var(--shadow-card),
    var(--glow) var(--accent-soft);
}
</style>
