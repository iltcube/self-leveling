import type { Difficulty } from '../habit/habit'

const XP_BASE = 100
const XP_EXPONENT = 1.5

// XP, нужный чтобы пройти ИМЕННО этот уровень (level >= 1).
export function xpForLevel(level: number): number {
  return Math.floor(XP_BASE * Math.pow(level, XP_EXPONENT))
}

export interface LevelProgress {
  level: number
  xpIntoLevel: number // сколько XP набрано внутри текущего уровня
  xpForNextLevel: number // сколько XP нужно на текущий уровень целиком
  totalXp: number
}

// Раскладывает суммарный XP на уровень + остаток внутри уровня.
// Кумулятивный поиск: вычитаем стоимость уровней, пока хватает XP.
export function levelProgressFromXp(totalXp: number): LevelProgress {
  let level = 1
  let remaining = Math.max(0, Math.floor(totalXp))

  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level)
    level += 1
  }

  return {
    level,
    xpIntoLevel: remaining,
    xpForNextLevel: xpForLevel(level),
    totalXp,
  }
}

// Базовый XP за выполнение по сложности.
export const XP_BY_DIFFICULTY: Record<Difficulty, number> = {
  trivial: 5,
  easy: 10,
  normal: 20,
  hard: 35,
  epic: 60,
}

export function baseXpForDifficulty(difficulty: Difficulty): number {
  return XP_BY_DIFFICULTY[difficulty]
}

// Ранги — нарастающие пороги по уровню.
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S'

export const RANK_ORDER: Rank[] = ['E', 'D', 'C', 'B', 'A', 'S']

export function rankFromLevel(level: number): Rank {
  if (level >= 41) return 'S'
  if (level >= 28) return 'A'
  if (level >= 18) return 'B'
  if (level >= 10) return 'C'
  if (level >= 5) return 'D'
  return 'E'
}

export const RANK_COLOR_VAR: Record<Rank, string> = {
  E: '--rank-e',
  D: '--rank-d',
  C: '--rank-c',
  B: '--rank-b',
  A: '--rank-a',
  S: '--rank-s',
}
