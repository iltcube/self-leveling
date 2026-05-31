<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useGameStore } from '../../stores/useGameStore'
import { STAT_LIST } from '../../model'
import { formatDays, formatXp } from '../../shared/lib/format'
import PageHeader from '../../shared/ui/PageHeader.vue'
import AppCard from '../../shared/ui-kit/AppCard.vue'
import StatHexagon from './ui/StatHexagon.vue'
import WeeklyReport from './ui/WeeklyReport.vue'

const game = useGameStore()
const { character } = storeToRefs(game)

const maxStat = computed(() =>
  Math.max(1, ...STAT_LIST.map((d) => character.value.stats[d.key])),
)
</script>

<template>
  <div>
    <PageHeader title="Прогресс" />

    <AppCard class="block" :glow="true">
      <StatHexagon :stats="character.stats" />
    </AppCard>

    <AppCard class="block">
      <span class="label">Характеристики</span>
      <div class="stat-rows">
        <div v-for="def in STAT_LIST" :key="def.key" class="stat-row">
          <span class="stat-name" :style="{ color: `var(${def.colorVar})` }">
            {{ def.icon }} {{ def.ruLabel }}
          </span>
          <div class="stat-bar">
            <div
              class="stat-fill"
              :style="{
                width: Math.round((character.stats[def.key] / maxStat) * 100) + '%',
                background: `var(${def.colorVar})`,
              }"
            />
          </div>
          <span class="stat-val">{{ formatXp(character.stats[def.key]) }}</span>
        </div>
      </div>
    </AppCard>

    <AppCard class="block">
      <span class="label">Серия</span>
      <div class="streak">
        <div>
          <div class="streak-num">{{ character.streak.current }}</div>
          <div class="streak-cap">текущая</div>
        </div>
        <div>
          <div class="streak-num record">{{ character.streak.longest }}</div>
          <div class="streak-cap">рекорд</div>
        </div>
        <div class="streak-state" :data-state="character.streak.state">
          {{
            character.streak.state === 'active'
              ? 'В строю'
              : character.streak.state === 'atRisk'
                ? 'Под угрозой'
                : 'Прервана'
          }}
        </div>
      </div>
      <p v-if="character.streak.state === 'broken' && character.streak.longest > 0" class="comeback">
        С возвращением. Рекорд: {{ formatDays(character.streak.longest) }}.
      </p>
    </AppCard>

    <AppCard class="block">
      <WeeklyReport />
    </AppCard>
  </div>
</template>

<style scoped>
.block {
  margin-bottom: var(--space-4);
}
.label {
  display: block;
  margin-bottom: var(--space-3);
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
.stat-rows {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.stat-row {
  display: grid;
  grid-template-columns: 110px 1fr auto;
  align-items: center;
  gap: var(--space-3);
}
.stat-name {
  font-size: var(--fs-sm);
}
.stat-bar {
  height: 8px;
  border-radius: var(--radius-pill);
  background: var(--bg-elevated);
  overflow: hidden;
}
.stat-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  transition: width 0.5s ease;
}
.stat-val {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  min-width: 56px;
  text-align: right;
}
.streak {
  display: flex;
  align-items: center;
  gap: var(--space-5);
}
.streak-num {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
}
.streak-num.record {
  color: var(--rank-s);
}
.streak-cap {
  font-size: var(--fs-xs);
  color: var(--text-faint);
}
.streak-state {
  margin-left: auto;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  font-size: var(--fs-xs);
  border: 1px solid var(--border-strong);
  color: var(--text-muted);
}
.streak-state[data-state='active'] {
  color: var(--success);
  border-color: var(--success);
}
.streak-state[data-state='atRisk'] {
  color: var(--warning);
  border-color: var(--warning);
}
.streak-state[data-state='broken'] {
  color: var(--danger);
  border-color: var(--danger);
}
.comeback {
  margin-top: var(--space-3);
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
</style>
