<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '../../stores/useGameStore'
import {
  STAT_LIST,
  STAT_DEFINITIONS,
  DIFFICULTY_ORDER,
  DIFFICULTY_LABELS,
  type StatType,
  type Difficulty,
} from '../../model'
import { formatDays } from '../../shared/lib/format'
import PageHeader from '../../shared/ui/PageHeader.vue'
import AppCard from '../../shared/ui-kit/AppCard.vue'
import AppField from '../../shared/ui-kit/AppField.vue'
import AppButton from '../../shared/ui-kit/AppButton.vue'
import AppModal from '../../shared/ui-kit/AppModal.vue'

const game = useGameStore()
const route = useRoute()
const router = useRouter()

const habitId = computed(() => String(route.params.id))
const habit = computed(() => game.habitById(habitId.value))
const completions = computed(() => game.completionsOf(habitId.value))

// Локальная форма редактирования — инициализируется, когда привычка появилась.
const name = ref('')
const description = ref('')
const statType = ref<StatType>('strength')
const difficulty = ref<Difficulty>('normal')
const initialized = ref(false)

watch(
  habit,
  (h) => {
    if (h && !initialized.value) {
      name.value = h.name
      description.value = h.description
      statType.value = h.statType
      difficulty.value = h.difficulty
      initialized.value = true
    }
  },
  { immediate: true },
)

const dirty = computed(() => {
  const h = habit.value
  if (!h) return false
  return (
    name.value.trim() !== h.name ||
    description.value.trim() !== h.description ||
    statType.value !== h.statType ||
    difficulty.value !== h.difficulty
  )
})

async function save() {
  if (!dirty.value || !name.value.trim()) return
  await game.updateHabit(habitId.value, {
    name: name.value.trim(),
    description: description.value.trim(),
    statType: statType.value,
    difficulty: difficulty.value,
  })
}

const showArchive = ref(false)
async function archive() {
  await game.archiveHabit(habitId.value)
  showArchive.value = false
  router.replace('/dailies')
}
</script>

<template>
  <div v-if="habit">
    <PageHeader title="Дейлик" back />

    <AppCard class="block">
      <AppField v-model="name" label="Название" :maxlength="60" />
      <AppField v-model="description" label="Описание" :maxlength="200" multiline />
    </AppCard>

    <AppCard class="block">
      <span class="label">Характеристика</span>
      <div class="stats-grid">
        <button
          v-for="def in STAT_LIST"
          :key="def.key"
          type="button"
          class="stat-opt"
          :data-active="statType === def.key ? '' : undefined"
          :style="{ '--c': `var(${def.colorVar})` }"
          @click="statType = def.key"
        >
          <span class="stat-icon">{{ def.icon }}</span>
          <span class="stat-name">{{ def.ruLabel }}</span>
        </button>
      </div>
      <p class="stat-hint">{{ STAT_DEFINITIONS[statType].hint }}</p>
    </AppCard>

    <AppCard class="block">
      <span class="label">Сложность</span>
      <div class="diff-row">
        <button
          v-for="d in DIFFICULTY_ORDER"
          :key="d"
          type="button"
          class="diff-opt"
          :data-active="difficulty === d ? '' : undefined"
          @click="difficulty = d"
        >
          {{ DIFFICULTY_LABELS[d] }}
        </button>
      </div>
    </AppCard>

    <AppButton v-if="dirty" block class="block" @click="save">Сохранить изменения</AppButton>

    <AppCard class="block">
      <span class="label">История выполнений</span>
      <p v-if="completions.length === 0" class="muted">Пока не выполнялось.</p>
      <ul v-else class="history">
        <li v-for="c in completions" :key="c.completionId">
          <span>{{ c.dateKey }}</span>
          <span class="xp">+{{ c.awardedXp }} XP</span>
        </li>
      </ul>
      <p class="muted total">Всего: {{ formatDays(completions.length) }}</p>
    </AppCard>

    <AppButton variant="danger" block @click="showArchive = true">Архивировать</AppButton>

    <AppModal v-if="showArchive" title="Архивировать дейлик?" @close="showArchive = false">
      <p class="muted">
        Дейлик уйдёт из активных, но история сохранится. Это не удаление.
      </p>
      <div class="modal-actions">
        <AppButton variant="ghost" block @click="showArchive = false">Отмена</AppButton>
        <AppButton variant="danger" block @click="archive">Архивировать</AppButton>
      </div>
    </AppModal>
  </div>

  <AppCard v-else-if="game.ready" padding="lg">
    <p class="muted">Дейлик не найден.</p>
  </AppCard>
</template>

<style scoped>
.block {
  margin-bottom: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
.label {
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
.muted {
  color: var(--text-muted);
  font-size: var(--fs-sm);
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
}
.stat-opt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-2);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  color: var(--text-muted);
}
.stat-opt[data-active] {
  border-color: var(--c);
  color: var(--c);
  background: color-mix(in srgb, var(--c) 14%, transparent);
}
.stat-icon {
  font-size: var(--fs-lg);
}
.stat-name {
  font-size: var(--fs-xs);
}
.stat-hint {
  margin-top: var(--space-1);
  font-size: var(--fs-sm);
  color: var(--text-muted);
  line-height: 1.4;
}
.diff-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.diff-opt {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid var(--border);
  background: var(--bg-elevated);
  color: var(--text-muted);
  font-size: var(--fs-sm);
}
.diff-opt[data-active] {
  border-color: var(--accent);
  color: var(--text);
  background: var(--accent-soft);
}
.history {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-height: 220px;
  overflow-y: auto;
}
.history li {
  display: flex;
  justify-content: space-between;
  font-size: var(--fs-sm);
  color: var(--text);
}
.history .xp {
  color: var(--accent-2);
}
.total {
  margin-top: var(--space-1);
}
.modal-actions {
  display: flex;
  gap: var(--space-2);
}
</style>
