<script setup lang="ts">
import { computed } from 'vue'
import { RANK_COLOR_VAR, type Rank } from '../../model'

const props = defineProps<{ rank: Rank; size?: 'md' | 'lg' }>()
const color = computed(() => `var(${RANK_COLOR_VAR[props.rank]})`)
</script>

<template>
  <span class="rank" :data-size="size ?? 'md'" :style="{ '--c': color }">
    <span class="ring">{{ rank }}</span>
    <span class="caption">РАНГ</span>
  </span>
</template>

<style scoped>
.rank {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  color: var(--c);
}
.ring {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid var(--c);
  font-weight: var(--fw-bold);
  font-size: var(--fs-lg);
  box-shadow:
    var(--glow) color-mix(in srgb, var(--c) 45%, transparent),
    inset 0 0 12px color-mix(in srgb, var(--c) 25%, transparent);
}
.rank[data-size='lg'] .ring {
  width: 56px;
  height: 56px;
  font-size: var(--fs-xl);
}
.caption {
  font-size: 9px;
  letter-spacing: 0.18em;
  color: var(--text-faint);
}
</style>
