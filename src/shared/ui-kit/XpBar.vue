<script setup lang="ts">
import { computed } from 'vue'
import { formatNumber } from '../lib/format'

const props = defineProps<{ value: number; max: number; showLabel?: boolean }>()

const percent = computed(() => {
  if (props.max <= 0) return 0
  return Math.min(100, Math.round((props.value / props.max) * 100))
})
</script>

<template>
  <div class="xp">
    <div class="xp-track">
      <div class="xp-fill" :style="{ width: percent + '%' }" />
    </div>
    <span v-if="showLabel" class="xp-label">
      {{ formatNumber(value) }} / {{ formatNumber(max) }} XP
    </span>
  </div>
</template>

<style scoped>
.xp {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.xp-track {
  height: 10px;
  border-radius: var(--radius-pill);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  overflow: hidden;
}
.xp-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  box-shadow: var(--glow) var(--accent-soft);
  transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
.xp-label {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  text-align: right;
}
</style>
