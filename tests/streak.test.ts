import { describe, it, expect } from 'vitest'
import { projectStreak } from '../src/model/streak/streak'

const TODAY = '2026-05-31'

describe('projectStreak', () => {
  it('пустой ввод — broken и 0', () => {
    const s = projectStreak([], TODAY)
    expect(s.state).toBe('broken')
    expect(s.current).toBe(0)
    expect(s.longest).toBe(0)
    expect(s.lastActiveDateKey).toBeNull()
  })

  it('серия дней до сегодня включительно — active', () => {
    const s = projectStreak(['2026-05-29', '2026-05-30', '2026-05-31'], TODAY)
    expect(s.state).toBe('active')
    expect(s.current).toBe(3)
    expect(s.longest).toBe(3)
    expect(s.lastActiveDateKey).toBe('2026-05-31')
  })

  it('последний активный день вчера — atRisk (grace-окно)', () => {
    const s = projectStreak(['2026-05-29', '2026-05-30'], TODAY)
    expect(s.state).toBe('atRisk')
    expect(s.current).toBe(2)
  })

  it('разрыв больше дня — broken, current=0, longest сохранён', () => {
    const s = projectStreak(['2026-05-20', '2026-05-21', '2026-05-22'], TODAY)
    expect(s.state).toBe('broken')
    expect(s.current).toBe(0)
    expect(s.longest).toBe(3)
    expect(s.lastActiveDateKey).toBe('2026-05-22')
  })

  it('рекорд берётся из самой длинной серии, не из текущей', () => {
    // длинная серия в прошлом (4 дня), текущая короткая (2 дня, до сегодня)
    const s = projectStreak(
      ['2026-05-10', '2026-05-11', '2026-05-12', '2026-05-13', '2026-05-30', '2026-05-31'],
      TODAY,
    )
    expect(s.longest).toBe(4)
    expect(s.current).toBe(2)
    expect(s.state).toBe('active')
  })

  it('дубли дней не ломают подсчёт', () => {
    const s = projectStreak(['2026-05-30', '2026-05-30', '2026-05-31'], TODAY)
    expect(s.current).toBe(2)
    expect(s.state).toBe('active')
  })
})
