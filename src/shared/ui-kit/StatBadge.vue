<script setup lang="ts">
import { computed } from 'vue'
import { STAT_DEFINITIONS, type StatType } from '../../model'

const props = defineProps<{ stat: StatType; size?: 'sm' | 'md' }>()

const def = computed(() => STAT_DEFINITIONS[props.stat])
const color = computed(() => `var(${def.value.colorVar})`)
</script>

<template>
  <span
    class="badge"
    :data-size="size ?? 'md'"
    :style="{ '--c': color }"
  >
    <span class="icon">{{ def.icon }}</span>
    <span class="label">{{ def.ruLabel }}</span>
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 2px var(--space-2);
  border-radius: var(--radius-pill);
  border: 1px solid color-mix(in srgb, var(--c) 50%, transparent);
  background: color-mix(in srgb, var(--c) 14%, transparent);
  color: var(--c);
  font-size: var(--fs-xs);
  font-weight: var(--fw-medium);
  white-space: nowrap;
}
.badge[data-size='sm'] .label {
  display: none;
}
.icon {
  line-height: 1;
}
</style>
