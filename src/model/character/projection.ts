import type { DomainEvent } from '../events/domainEvent'
import type { Habit } from '../habit/habit'
import { emptyStatRecord, type StatType } from '../stats/statType'
import {
  levelProgressFromXp,
  rankFromLevel,
  type Rank,
} from '../leveling/leveling'
import { projectStreak, type StreakSnapshot } from '../streak/streak'
import {
  addDaysToKey,
  compareDateKeys,
  type DateKey,
} from '../time/dateKey'

// Бонус за идеальный день (см. ниже). Считается в проекции, не хранится событием.
const PERFECT_DAY_BONUS_RATE = 0.25
const PERFECT_DAY_MIN_HABITS = 2

export interface CharacterState {
  totalXp: number
  level: number
  xpIntoLevel: number
  xpForNextLevel: number
  rank: Rank
  stats: Record<StatType, number> // накопленный XP по каждой характеристике
  streak: StreakSnapshot
  perfectDaysByDateKey: Record<DateKey, boolean>
}

// --- Внутренняя развёртка журнала в промежуточные структуры ---

interface HabitFold {
  id: string
  name: string
  description: string
  statType: StatType
  difficulty: Habit['difficulty']
  createdDateKey: DateKey
  archived: boolean
  archivedDateKey: DateKey | null
}

interface CompletionFold {
  completionId: string
  habitId: string
  statType: StatType
  awardedXp: number
  dateKey: DateKey
}

interface JournalFold {
  habitOrder: string[]
  habits: Map<string, HabitFold>
  completions: Map<string, CompletionFold> // ключ — completionId (живые, не отменённые)
}

// Разворачивает журнал в карты привычек и живых выполнений.
function foldJournal(events: DomainEvent[]): JournalFold {
  const habitOrder: string[] = []
  const habits = new Map<string, HabitFold>()
  const completions = new Map<string, CompletionFold>()

  for (const ev of events) {
    switch (ev.type) {
      case 'HabitCreated': {
        habits.set(ev.habitId, {
          id: ev.habitId,
          name: ev.name,
          description: ev.description,
          statType: ev.statType,
          difficulty: ev.difficulty,
          createdDateKey: ev.dateKey,
          archived: false,
          archivedDateKey: null,
        })
        habitOrder.push(ev.habitId)
        break
      }
      case 'HabitUpdated': {
        const habit = habits.get(ev.habitId)
        if (habit) Object.assign(habit, ev.changes)
        break
      }
      case 'HabitArchived': {
        const habit = habits.get(ev.habitId)
        if (habit) {
          habit.archived = true
          habit.archivedDateKey = ev.dateKey
        }
        break
      }
      case 'HabitCompleted': {
        completions.set(ev.completionId, {
          completionId: ev.completionId,
          habitId: ev.habitId,
          statType: ev.statType,
          awardedXp: ev.awardedXp,
          dateKey: ev.dateKey,
        })
        break
      }
      case 'HabitUncompleted': {
        completions.delete(ev.completionId)
        break
      }
    }
  }

  return { habitOrder, habits, completions }
}

// Был ли дейлик активен в конце указанного дня (создан <= day и не архивирован к этому дню).
function isHabitActiveOnDay(habit: HabitFold, day: DateKey): boolean {
  if (compareDateKeys(habit.createdDateKey, day) > 0) return false
  if (habit.archived && habit.archivedDateKey && compareDateKeys(habit.archivedDateKey, day) <= 0) {
    return false
  }
  return true
}

// Идеальный день: закрыты ВСЕ активные на тот день дейлики и их было >= 2.
function computePerfectDays(fold: JournalFold): Record<DateKey, boolean> {
  // Дни, где было хоть одно выполнение — только их имеет смысл проверять.
  const completionsByDay = new Map<DateKey, Set<string>>()
  for (const c of fold.completions.values()) {
    let set = completionsByDay.get(c.dateKey)
    if (!set) {
      set = new Set()
      completionsByDay.set(c.dateKey, set)
    }
    set.add(c.habitId)
  }

  const perfect: Record<DateKey, boolean> = {}
  for (const [day, completedHabitIds] of completionsByDay) {
    const activeHabits = [...fold.habits.values()].filter((h) => isHabitActiveOnDay(h, day))
    if (activeHabits.length < PERFECT_DAY_MIN_HABITS) continue
    const allClosed = activeHabits.every((h) => completedHabitIds.has(h.id))
    if (allClosed) perfect[day] = true
  }
  return perfect
}

// Единая чистая проекция: разворачивает журнал в состояние персонажа.
export function projectCharacter(events: DomainEvent[], todayKey: DateKey): CharacterState {
  const fold = foldJournal(events)

  const stats = emptyStatRecord()
  let baseXp = 0
  const xpByDay = new Map<DateKey, number>()
  const activeDays = new Set<DateKey>()

  for (const c of fold.completions.values()) {
    baseXp += c.awardedXp
    stats[c.statType] += c.awardedXp
    xpByDay.set(c.dateKey, (xpByDay.get(c.dateKey) ?? 0) + c.awardedXp)
    activeDays.add(c.dateKey)
  }

  // Бонус за идеальные дни начисляется в общий XP (не в отдельные характеристики).
  const perfectDaysByDateKey = computePerfectDays(fold)
  let bonusXp = 0
  for (const day of Object.keys(perfectDaysByDateKey)) {
    bonusXp += Math.floor((xpByDay.get(day) ?? 0) * PERFECT_DAY_BONUS_RATE)
  }

  const totalXp = baseXp + bonusXp
  const progress = levelProgressFromXp(totalXp)
  const streak = projectStreak([...activeDays], todayKey)

  return {
    totalXp,
    level: progress.level,
    xpIntoLevel: progress.xpIntoLevel,
    xpForNextLevel: progress.xpForNextLevel,
    rank: rankFromLevel(progress.level),
    stats,
    streak,
    perfectDaysByDateKey,
  }
}

// Активные (не архивированные) дейлики в порядке создания.
export function projectHabits(events: DomainEvent[]): Habit[] {
  const fold = foldJournal(events)
  const result: Habit[] = []
  for (const id of fold.habitOrder) {
    const h = fold.habits.get(id)
    if (h && !h.archived) {
      result.push({
        id: h.id,
        name: h.name,
        description: h.description,
        statType: h.statType,
        difficulty: h.difficulty,
        createdDateKey: h.createdDateKey,
        archived: h.archived,
      })
    }
  }
  return result
}

// Любой дейлик по id (включая архивированные) — для страницы детали.
export function projectHabitById(events: DomainEvent[], habitId: string): Habit | null {
  const fold = foldJournal(events)
  const h = fold.habits.get(habitId)
  if (!h) return null
  return {
    id: h.id,
    name: h.name,
    description: h.description,
    statType: h.statType,
    difficulty: h.difficulty,
    createdDateKey: h.createdDateKey,
    archived: h.archived,
  }
}

// Множество habitId, закрытых в указанный день (живые выполнения).
export function projectTodayCompletions(events: DomainEvent[], todayKey: DateKey): Set<string> {
  const fold = foldJournal(events)
  const done = new Set<string>()
  for (const c of fold.completions.values()) {
    if (c.dateKey === todayKey) done.add(c.habitId)
  }
  return done
}

// История выполнений конкретного дейлика (для страницы детали), от новых к старым.
export interface CompletionRecord {
  completionId: string
  dateKey: DateKey
  awardedXp: number
}

export function projectHabitCompletions(events: DomainEvent[], habitId: string): CompletionRecord[] {
  const fold = foldJournal(events)
  const records: CompletionRecord[] = []
  for (const c of fold.completions.values()) {
    if (c.habitId === habitId) {
      records.push({ completionId: c.completionId, dateKey: c.dateKey, awardedXp: c.awardedXp })
    }
  }
  records.sort((a, b) => compareDateKeys(b.dateKey, a.dateKey))
  return records
}

// Точка истории по дню: накопленный XP на конец дня + прирост именно за этот день.
export interface DailyStatPoint {
  dateKey: DateKey
  totalXp: number // кумулятивно на конец дня (без бонусов)
  gainXp: number // прирост XP за этот день (без бонусов)
  stats: Record<StatType, number>
}

// Кумулятивная история за последние `days` дней (для недельного отчёта/радара во времени).
export function projectStatHistory(
  events: DomainEvent[],
  days: number,
  todayKey: DateKey,
): DailyStatPoint[] {
  const fold = foldJournal(events)

  // XP по характеристикам в каждый день (без бонусов — для наглядной динамики).
  const perDay = new Map<DateKey, Record<StatType, number>>()
  for (const c of fold.completions.values()) {
    let rec = perDay.get(c.dateKey)
    if (!rec) {
      rec = emptyStatRecord()
      perDay.set(c.dateKey, rec)
    }
    rec[c.statType] += c.awardedXp
  }

  const points: DailyStatPoint[] = []
  const cumulative = emptyStatRecord()
  let cumulativeTotal = 0

  // Идём от старого края окна к сегодня, накапливая.
  const startKey = addDaysToKey(todayKey, -(days - 1))
  // Нужно учесть весь XP до начала окна, чтобы кумулятив был корректен.
  const allDaysSorted = [...perDay.keys()].sort(compareDateKeys)
  for (const day of allDaysSorted) {
    if (compareDateKeys(day, startKey) < 0) {
      const rec = perDay.get(day)!
      for (const k of Object.keys(rec) as StatType[]) {
        cumulative[k] += rec[k]
        cumulativeTotal += rec[k]
      }
    }
  }

  for (let i = 0; i < days; i++) {
    const day = addDaysToKey(startKey, i)
    const rec = perDay.get(day)
    let gainXp = 0
    if (rec) {
      for (const k of Object.keys(rec) as StatType[]) {
        cumulative[k] += rec[k]
        cumulativeTotal += rec[k]
        gainXp += rec[k]
      }
    }
    points.push({ dateKey: day, totalXp: cumulativeTotal, gainXp, stats: { ...cumulative } })
  }

  return points
}
