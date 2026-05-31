<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useGameStore } from '../../../stores/useGameStore'
import { projectStatHistory } from '../../../model'
import { formatXp } from '../../../shared/lib/format'

const game = useGameStore()
const { events, currentDateKey } = storeToRefs(game)

const DAYS = 7
const history = computed(() => projectStatHistory(events.value, DAYS, currentDateKey.value))

// XP за неделю — сумма дневных приростов в окне.
const weekGain = computed(() => history.value.reduce((sum, p) => sum + p.gainXp, 0))
const maxGain = computed(() => Math.max(1, ...history.value.map((p) => p.gainXp)))

function weekdayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', { weekday: 'short' })
}
</script>

<template>
  <div class="report">
    <div class="head">
      <span class="title">Отчёт Системы за неделю</span>
      <span class="gain">+{{ formatXp(weekGain) }}</span>
    </div>
    <div class="bars">
      <div v-for="p in history" :key="p.dateKey" class="col">
        <div class="bar-track">
          <div class="bar-fill" :style="{ height: Math.round((p.gainXp / maxGain) * 100) + '%' }" />
        </div>
        <span class="day">{{ weekdayLabel(p.dateKey) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.report {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}
.title {
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
.gain {
  font-weight: var(--fw-bold);
  color: var(--accent-2);
}
.bars {
  display: flex;
  align-items: flex-end;
  gap: var(--space-2);
  height: 110px;
}
.col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  height: 100%;
}
.bar-track {
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
}
.bar-fill {
  width: 100%;
  min-height: 2px;
  border-radius: var(--radius-sm);
  background: linear-gradient(180deg, var(--accent-2), var(--accent));
}
.day {
  font-size: 10px;
  color: var(--text-faint);
}
</style>
