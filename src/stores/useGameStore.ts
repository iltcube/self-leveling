import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useNow } from '@vueuse/core'
import {
  projectCharacter,
  projectHabits,
  projectHabitById,
  projectTodayCompletions,
  projectHabitCompletions,
  createHabitCreated,
  createHabitUpdated,
  createHabitArchived,
  createHabitCompleted,
  createHabitUncompleted,
  baseXpForDifficulty,
  toDateKey,
  STAT_DEFINITIONS,
  type DomainEvent,
  type CharacterState,
  type CreateHabitInput,
  type HabitUpdatedEvent,
} from '../model'
import { appendEvent, loadAllEvents } from '../api'
import { useSystemFeed } from './useSystemFeed'

// Pinia setup-store — императивная оболочка: дёргает api, прогоняет через model,
// держит реактивное состояние и запускает side-effects (системные сообщения).
export const useGameStore = defineStore('game', () => {
  const { pushSystemMessage } = useSystemFeed()

  const events = ref<DomainEvent[]>([])
  const ready = ref(false)

  // useNow раз в минуту — чтобы atRisk/perfect-day сами «протухали» со сменой дня.
  const now = useNow({ interval: 60_000 })
  const currentDateKey = computed(() => toDateKey(now.value))

  const character = computed<CharacterState>(() =>
    projectCharacter(events.value, currentDateKey.value),
  )
  const habits = computed(() => projectHabits(events.value))
  const todayDone = computed(() => projectTodayCompletions(events.value, currentDateKey.value))

  function habitById(habitId: string) {
    return projectHabitById(events.value, habitId)
  }

  function completionsOf(habitId: string) {
    return projectHabitCompletions(events.value, habitId)
  }

  // Прогресс дня: сколько активных дейликов закрыто сегодня.
  const todayProgress = computed(() => {
    const total = habits.value.length
    const done = habits.value.filter((h) => todayDone.value.has(h.id)).length
    return { done, total, isPerfect: total >= 2 && done === total }
  })

  async function init(): Promise<void> {
    events.value = await loadAllEvents()
    ready.value = true
  }

  async function commit(event: DomainEvent): Promise<void> {
    await appendEvent(event)
    events.value = [...events.value, event]
  }

  async function createHabit(input: CreateHabitInput): Promise<void> {
    await commit(createHabitCreated(input))
  }

  async function updateHabit(
    habitId: string,
    changes: HabitUpdatedEvent['changes'],
  ): Promise<void> {
    await commit(createHabitUpdated(habitId, changes))
  }

  async function archiveHabit(habitId: string): Promise<void> {
    await commit(createHabitArchived(habitId))
  }

  async function completeHabit(habitId: string): Promise<void> {
    const habit = habitById(habitId)
    if (!habit || todayDone.value.has(habitId)) return

    const before = character.value
    const awardedXp = baseXpForDifficulty(habit.difficulty)
    await commit(createHabitCompleted(habitId, habit.statType, awardedXp))
    reactToProgress(before, character.value)
  }

  async function uncompleteHabit(habitId: string): Promise<void> {
    // Отменяем только сегодняшнее выполнение (в пределах текущего дня).
    const todays = completionsOf(habitId).find((c) => c.dateKey === currentDateKey.value)
    if (!todays) return
    await commit(createHabitUncompleted(habitId, todays.completionId))
  }

  // Единственное место side-effects по итогам прогресса (это «оболочка»).
  function reactToProgress(before: CharacterState, after: CharacterState): void {
    if (after.level > before.level) {
      pushSystemMessage(`Уровень повышен: ${after.level}.`, 'level')
    }
    if (after.rank !== before.rank) {
      pushSystemMessage(`Ранг повышен: ${after.rank}.`, 'rank')
    }
    // Новый идеальный день сегодня.
    const wasPerfect = before.perfectDaysByDateKey[currentDateKey.value]
    const isPerfect = after.perfectDaysByDateKey[currentDateKey.value]
    if (isPerfect && !wasPerfect) {
      pushSystemMessage('Идеальный день. Все задания выполнены.', 'perfect')
    }
    if (after.streak.state === 'atRisk' && before.streak.state !== 'atRisk') {
      pushSystemMessage('Серия под угрозой. Заверши хотя бы одно задание.', 'streak')
    }
  }

  // Удобный геттер цвета характеристики для UI.
  function statColor(statKey: keyof typeof STAT_DEFINITIONS): string {
    return `var(${STAT_DEFINITIONS[statKey].colorVar})`
  }

  return {
    events,
    ready,
    currentDateKey,
    character,
    habits,
    todayDone,
    todayProgress,
    habitById,
    completionsOf,
    statColor,
    init,
    createHabit,
    updateHabit,
    archiveHabit,
    completeHabit,
    uncompleteHabit,
  }
})
