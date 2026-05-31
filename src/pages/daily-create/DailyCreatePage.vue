<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../../stores/useGameStore'
import {
  STAT_LIST,
  STAT_DEFINITIONS,
  DIFFICULTY_ORDER,
  DIFFICULTY_LABELS,
  XP_BY_DIFFICULTY,
  type StatType,
  type Difficulty,
} from '../../model'
import PageHeader from '../../shared/ui/PageHeader.vue'
import AppCard from '../../shared/ui-kit/AppCard.vue'
import AppField from '../../shared/ui-kit/AppField.vue'
import AppButton from '../../shared/ui-kit/AppButton.vue'

const game = useGameStore()
const router = useRouter()

const name = ref('')
const description = ref('')
const statType = ref<StatType>('strength')
const difficulty = ref<Difficulty>('normal')

const nameError = ref('')

const selectedXp = computed(() => XP_BY_DIFFICULTY[difficulty.value])

async function submit() {
  const trimmed = name.value.trim()
  if (!trimmed) {
    nameError.value = 'Введите название'
    return
  }
  await game.createHabit({
    name: trimmed,
    description: description.value.trim(),
    statType: statType.value,
    difficulty: difficulty.value,
  })
  router.replace('/dailies')
}
</script>

<template>
  <form @submit.prevent="submit">
    <PageHeader title="Новый дейлик" back />

    <AppCard class="block">
      <AppField
        v-model="name"
        label="Название"
        placeholder="Например: Отжимания"
        :maxlength="60"
        :error="nameError"
      />
      <AppField
        v-model="description"
        label="Описание"
        placeholder="Необязательно"
        :maxlength="200"
        multiline
      />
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
      <p class="xp-hint">Базовый XP: +{{ selectedXp }}</p>
    </AppCard>

    <AppButton type="submit" block>Создать</AppButton>
  </form>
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
  box-shadow: var(--glow) color-mix(in srgb, var(--c) 30%, transparent);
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
.xp-hint {
  font-size: var(--fs-sm);
  color: var(--accent-2);
}
</style>
