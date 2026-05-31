<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useGameStore } from '../../stores/useGameStore'
import PageHeader from '../../shared/ui/PageHeader.vue'
import AppCard from '../../shared/ui-kit/AppCard.vue'
import AppButton from '../../shared/ui-kit/AppButton.vue'
import DailyRow from './ui/DailyRow.vue'

const game = useGameStore()
const router = useRouter()
const { habits, todayDone, todayProgress } = storeToRefs(game)

const hasHabits = computed(() => habits.value.length > 0)

function toggle(habitId: string) {
  if (todayDone.value.has(habitId)) {
    void game.uncompleteHabit(habitId)
  } else {
    void game.completeHabit(habitId)
  }
}
</script>

<template>
  <div>
    <PageHeader title="Дейлики" />

    <AppCard v-if="hasHabits" class="summary" :glow="todayProgress.isPerfect">
      <div class="summary-row">
        <div>
          <div class="summary-count">
            {{ todayProgress.done }} / {{ todayProgress.total }}
          </div>
          <div class="summary-label">закрыто сегодня</div>
        </div>
        <div v-if="todayProgress.isPerfect" class="perfect">Идеальный день ✦</div>
      </div>
    </AppCard>

    <div v-if="hasHabits" class="list">
      <DailyRow
        v-for="habit in habits"
        :key="habit.id"
        :habit="habit"
        :done="todayDone.has(habit.id)"
        @toggle="toggle(habit.id)"
      />
    </div>

    <AppCard v-else class="empty" padding="lg">
      <p class="empty-title">Заданий пока нет</p>
      <p class="empty-text">Заведи первый дейлик и начни прокачку.</p>
      <AppButton block @click="router.push('/dailies/new')">Создать дейлик</AppButton>
    </AppCard>
  </div>
</template>

<style scoped>
.summary {
  margin-bottom: var(--space-4);
}
.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.summary-count {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
}
.summary-label {
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
.perfect {
  color: var(--accent-2);
  font-weight: var(--fw-medium);
}
.list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.empty {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.empty-title {
  font-size: var(--fs-lg);
  font-weight: var(--fw-medium);
}
.empty-text {
  color: var(--text-muted);
  font-size: var(--fs-sm);
}
</style>
