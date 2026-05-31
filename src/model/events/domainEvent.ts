import type { StatType } from '../stats/statType'
import type { Difficulty } from '../habit/habit'
import { toDateKey, type DateKey } from '../time/dateKey'
import { uuid } from '../lib/uuid'

// Все события иммутабельны. id — уникальный, occurredAt — ISO-строка, dateKey — день локали.
export type DomainEvent =
  | HabitCreatedEvent
  | HabitUpdatedEvent
  | HabitArchivedEvent
  | HabitCompletedEvent
  | HabitUncompletedEvent

interface BaseEvent {
  id: string
  occurredAt: string // new Date().toISOString()
  dateKey: DateKey // 'YYYY-MM-DD' локального дня
}

export interface HabitCreatedEvent extends BaseEvent {
  type: 'HabitCreated'
  habitId: string
  name: string
  description: string
  statType: StatType
  difficulty: Difficulty
}

export interface HabitUpdatedEvent extends BaseEvent {
  type: 'HabitUpdated'
  habitId: string
  changes: Partial<Pick<HabitCreatedEvent, 'name' | 'description' | 'statType' | 'difficulty'>>
}

export interface HabitArchivedEvent extends BaseEvent {
  type: 'HabitArchived'
  habitId: string
}

export interface HabitCompletedEvent extends BaseEvent {
  type: 'HabitCompleted'
  completionId: string
  habitId: string
  statType: StatType // денормализуем для устойчивости проекции к будущим правкам
  awardedXp: number // зафиксированный XP на момент выполнения
}

export interface HabitUncompletedEvent extends BaseEvent {
  type: 'HabitUncompleted' // отмена выполнения (в пределах того же дня)
  completionId: string
  habitId: string
}

// --- Фабрики событий ---
// Генерируют id/occurredAt/dateKey. Принимают опциональный `now` для тестируемости.
// Это единственное «нечистое» место в model/ (создание идентификаторов/времени).

function newId(): string {
  return uuid()
}

function baseFields(now: Date): BaseEvent {
  return {
    id: newId(),
    occurredAt: now.toISOString(),
    dateKey: toDateKey(now),
  }
}

export interface CreateHabitInput {
  name: string
  description: string
  statType: StatType
  difficulty: Difficulty
}

export function createHabitCreated(input: CreateHabitInput, now: Date = new Date()): HabitCreatedEvent {
  return {
    ...baseFields(now),
    type: 'HabitCreated',
    habitId: newId(),
    name: input.name,
    description: input.description,
    statType: input.statType,
    difficulty: input.difficulty,
  }
}

export function createHabitUpdated(
  habitId: string,
  changes: HabitUpdatedEvent['changes'],
  now: Date = new Date(),
): HabitUpdatedEvent {
  return { ...baseFields(now), type: 'HabitUpdated', habitId, changes }
}

export function createHabitArchived(habitId: string, now: Date = new Date()): HabitArchivedEvent {
  return { ...baseFields(now), type: 'HabitArchived', habitId }
}

export function createHabitCompleted(
  habitId: string,
  statType: StatType,
  awardedXp: number,
  now: Date = new Date(),
): HabitCompletedEvent {
  return {
    ...baseFields(now),
    type: 'HabitCompleted',
    completionId: newId(),
    habitId,
    statType,
    awardedXp,
  }
}

export function createHabitUncompleted(
  habitId: string,
  completionId: string,
  now: Date = new Date(),
): HabitUncompletedEvent {
  return { ...baseFields(now), type: 'HabitUncompleted', habitId, completionId }
}
