<script setup lang="ts">
import { computed } from 'vue'
import { STAT_LIST, type StatType } from '../../../model'
import { polygonVertices, radarPoints, pointsToPath } from '../../../shared/lib/hexagon'

const props = defineProps<{ stats: Record<StatType, number> }>()

const SIZE = 260
const CX = SIZE / 2
const CY = SIZE / 2
const R = 96

// Нормировка по мягкому потолку: максимум среди характеристик (минимум 100, чтобы старт не «прилипал»).
const softMax = computed(() => Math.max(100, ...STAT_LIST.map((d) => props.stats[d.key])))

const values = computed(() => STAT_LIST.map((d) => props.stats[d.key] / softMax.value))
const dataPath = computed(() => pointsToPath(radarPoints(values.value, R, CX, CY)))

// Сетка из 3 колец.
const rings = computed(() =>
  [0.33, 0.66, 1].map((k) => pointsToPath(polygonVertices(STAT_LIST.length, R * k, CX, CY))),
)
const axisEnds = computed(() => polygonVertices(STAT_LIST.length, R, CX, CY))
const labelPos = computed(() => polygonVertices(STAT_LIST.length, R + 22, CX, CY))
</script>

<template>
  <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="hex">
    <!-- кольца сетки -->
    <polygon
      v-for="(ring, i) in rings"
      :key="i"
      :points="ring"
      class="ring"
    />
    <!-- оси -->
    <line
      v-for="(p, i) in axisEnds"
      :key="'a' + i"
      :x1="CX"
      :y1="CY"
      :x2="p.x"
      :y2="p.y"
      class="axis"
    />
    <!-- заливка значений -->
    <polygon :points="dataPath" class="data" />

    <!-- подписи -->
    <text
      v-for="(p, i) in labelPos"
      :key="'l' + i"
      :x="p.x"
      :y="p.y"
      class="label"
      :style="{ fill: `var(${STAT_LIST[i].colorVar})` }"
      text-anchor="middle"
      dominant-baseline="middle"
    >
      {{ STAT_LIST[i].ruLabel }}
    </text>
  </svg>
</template>

<style scoped>
.hex {
  width: 100%;
  max-width: 320px;
  height: auto;
  display: block;
  margin: 0 auto;
}
.ring {
  fill: none;
  stroke: var(--border);
  stroke-width: 1;
}
.axis {
  stroke: var(--border);
  stroke-width: 1;
}
.data {
  fill: color-mix(in srgb, var(--accent) 32%, transparent);
  stroke: var(--accent);
  stroke-width: 2;
  filter: drop-shadow(0 0 6px var(--accent-soft));
}
.label {
  font-size: 11px;
  font-weight: 500;
}
</style>
