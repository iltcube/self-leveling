import type { StatType } from '../stats/statType'
import type { DateKey } from '../time/dateKey'

// Сложность дейлика. От неё зависит базовый XP (см. leveling/XP_BY_DIFFICULTY).
export type Difficulty = 'trivial' | 'easy' | 'normal' | 'hard' | 'epic'

export const DIFFICULTY_ORDER: Difficulty[] = ['trivial', 'easy', 'normal', 'hard', 'epic']

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  trivial: 'Тривиально',
  easy: 'Легко',
  normal: 'Обычно',
  hard: 'Сложно',
  epic: 'Эпично',
}

// Активный дейлик — проекция из журнала событий (см. character/projection).
export interface Habit {
  id: string
  name: string
  description: string
  statType: StatType
  difficulty: Difficulty
  createdDateKey: DateKey
  archived: boolean
}
