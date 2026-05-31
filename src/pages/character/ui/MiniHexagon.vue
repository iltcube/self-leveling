<script setup lang="ts">
import { computed } from 'vue'
import { STAT_LIST, type StatType } from '../../../model'
import { polygonVertices, radarPoints, pointsToPath } from '../../../shared/lib/hexagon'

const props = defineProps<{ stats: Record<StatType, number> }>()

const SIZE = 120
const C = SIZE / 2
const R = 46

const softMax = computed(() => Math.max(100, ...STAT_LIST.map((d) => props.stats[d.key])))
const values = computed(() => STAT_LIST.map((d) => props.stats[d.key] / softMax.value))
const dataPath = computed(() => pointsToPath(radarPoints(values.value, R, C, C)))
const outline = computed(() => pointsToPath(polygonVertices(STAT_LIST.length, R, C, C)))
// Концы осей — чтобы покрасить спицы в цвет характеристики (мини-легенда прямо на графике).
const axisEnds = computed(() => polygonVertices(STAT_LIST.length, R, C, C))
</script>

<template>
  <div class="wrap">
    <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="mini">
      <polygon :points="outline" class="ring" />
      <!-- спицы в цвет характеристики -->
      <line
        v-for="(p, i) in axisEnds"
        :key="i"
        :x1="C"
        :y1="C"
        :x2="p.x"
        :y2="p.y"
        :style="{ stroke: `var(${STAT_LIST[i].colorVar})` }"
        class="axis"
      />
      <polygon :points="dataPath" class="data" />
    </svg>

    <ul class="legend">
      <li v-for="def in STAT_LIST" :key="def.key">
        <span class="dot" :style="{ background: `var(${def.colorVar})` }" />
        <span class="name">{{ def.ruLabel }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}
.mini {
  width: 120px;
  height: 120px;
}
.ring {
  fill: none;
  stroke: var(--border);
  stroke-width: 1;
}
.axis {
  stroke-width: 1;
  opacity: 0.5;
}
.data {
  fill: color-mix(in srgb, var(--accent) 34%, transparent);
  stroke: var(--accent);
  stroke-width: 1.5;
}
.legend {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px var(--space-3);
  width: 100%;
}
.legend li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--fs-xs);
  color: var(--text-muted);
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
</style>
