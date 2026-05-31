import { describe, it, expect } from 'vitest'
import {
  xpForLevel,
  levelProgressFromXp,
  rankFromLevel,
} from '../src/model/leveling/leveling'

describe('xpForLevel', () => {
  it('строго возрастает с уровнем', () => {
    for (let level = 1; level < 50; level++) {
      expect(xpForLevel(level + 1)).toBeGreaterThan(xpForLevel(level))
    }
  })

  it('первый уровень стоит XP_BASE', () => {
    expect(xpForLevel(1)).toBe(100)
  })
})

describe('levelProgressFromXp', () => {
  it('нулевой XP — уровень 1, прогресс 0', () => {
    const p = levelProgressFromXp(0)
    expect(p.level).toBe(1)
    expect(p.xpIntoLevel).toBe(0)
    expect(p.xpForNextLevel).toBe(xpForLevel(1))
  })

  it('XP ровно на первый уровень переводит на уровень 2', () => {
    const p = levelProgressFromXp(xpForLevel(1))
    expect(p.level).toBe(2)
    expect(p.xpIntoLevel).toBe(0)
  })

  it('остаток внутри уровня корректен', () => {
    const total = xpForLevel(1) + xpForLevel(2) + 42
    const p = levelProgressFromXp(total)
    expect(p.level).toBe(3)
    expect(p.xpIntoLevel).toBe(42)
    expect(p.xpForNextLevel).toBe(xpForLevel(3))
  })

  it('сумма уровней + остаток восстанавливает totalXp', () => {
    const total = 1234
    const p = levelProgressFromXp(total)
    let reconstructed = p.xpIntoLevel
    for (let level = 1; level < p.level; level++) {
      reconstructed += xpForLevel(level)
    }
    expect(reconstructed).toBe(total)
  })
})

describe('rankFromLevel', () => {
  it('на граничных уровнях', () => {
    expect(rankFromLevel(1)).toBe('E')
    expect(rankFromLevel(4)).toBe('E')
    expect(rankFromLevel(5)).toBe('D')
    expect(rankFromLevel(9)).toBe('D')
    expect(rankFromLevel(10)).toBe('C')
    expect(rankFromLevel(17)).toBe('C')
    expect(rankFromLevel(18)).toBe('B')
    expect(rankFromLevel(27)).toBe('B')
    expect(rankFromLevel(28)).toBe('A')
    expect(rankFromLevel(40)).toBe('A')
    expect(rankFromLevel(41)).toBe('S')
  })
})
