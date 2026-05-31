import { describe, it, expect } from 'vitest'
import {
  createHabitCreated,
  createHabitCompleted,
  createHabitUncompleted,
  createHabitArchived,
  type DomainEvent,
} from '../src/model/events/domainEvent'
import { projectCharacter, projectHabits } from '../src/model/character/projection'

const TODAY = '2026-05-31'
const dayCreate = new Date(2026, 4, 29) // 29 мая — создание привычек
const dayDo = new Date(2026, 4, 30) // 30 мая — выполнение

function makeHabit(statType: 'strength' | 'agility' | 'intellect') {
  return createHabitCreated(
    { name: `Habit ${statType}`, description: '', statType, difficulty: 'normal' },
    dayCreate,
  )
}

describe('projectCharacter', () => {
  it('начисляет XP за выполнение по характеристике', () => {
    const created = makeHabit('strength')
    const completed = createHabitCompleted(created.habitId, 'strength', 20, dayDo)
    const events: DomainEvent[] = [created, completed]

    const state = projectCharacter(events, TODAY)
    expect(state.totalXp).toBe(20)
    expect(state.stats.strength).toBe(20)
    expect(state.level).toBe(1)
  })

  it('HabitUncompleted снимает XP', () => {
    const created = makeHabit('strength')
    const completed = createHabitCompleted(created.habitId, 'strength', 20, dayDo)
    const uncompleted = createHabitUncompleted(created.habitId, completed.completionId, dayDo)
    const events: DomainEvent[] = [created, completed, uncompleted]

    const state = projectCharacter(events, TODAY)
    expect(state.totalXp).toBe(0)
    expect(state.stats.strength).toBe(0)
  })

  it('perfect day: бонус при закрытии всех активных дейликов (>=2)', () => {
    const a = makeHabit('strength')
    const b = makeHabit('agility')
    const doA = createHabitCompleted(a.habitId, 'strength', 20, dayDo)
    const doB = createHabitCompleted(b.habitId, 'agility', 10, dayDo)
    const events: DomainEvent[] = [a, b, doA, doB]

    const state = projectCharacter(events, TODAY)
    // base = 30, бонус = floor(30 * 0.25) = 7
    expect(state.totalXp).toBe(37)
    expect(state.perfectDaysByDateKey['2026-05-30']).toBe(true)
  })

  it('нет perfect day, если закрыт не весь набор активных', () => {
    const a = makeHabit('strength')
    const b = makeHabit('agility')
    const doA = createHabitCompleted(a.habitId, 'strength', 20, dayDo)
    const events: DomainEvent[] = [a, b, doA]

    const state = projectCharacter(events, TODAY)
    expect(state.totalXp).toBe(20)
    expect(state.perfectDaysByDateKey['2026-05-30']).toBeUndefined()
  })

  it('нет perfect day при единственном активном дейлике', () => {
    const a = makeHabit('strength')
    const doA = createHabitCompleted(a.habitId, 'strength', 20, dayDo)
    const events: DomainEvent[] = [a, doA]

    const state = projectCharacter(events, TODAY)
    expect(state.totalXp).toBe(20)
    expect(Object.keys(state.perfectDaysByDateKey)).toHaveLength(0)
  })

  it('streak учитывает дни с выполнениями', () => {
    const a = makeHabit('strength')
    const doA = createHabitCompleted(a.habitId, 'strength', 20, new Date(2026, 4, 31))
    const state = projectCharacter([a, doA], TODAY)
    expect(state.streak.state).toBe('active')
    expect(state.streak.current).toBe(1)
  })
})

describe('projectHabits', () => {
  it('возвращает только активные дейлики в порядке создания', () => {
    const a = makeHabit('strength')
    const b = makeHabit('agility')
    const archiveA = createHabitArchived(a.habitId, dayDo)
    const habits = projectHabits([a, b, archiveA])
    expect(habits).toHaveLength(1)
    expect(habits[0].id).toBe(b.habitId)
  })
})
