import { compareDateKeys, daysBetween, type DateKey } from '../time/dateKey'

// Полный enum заложен сразу: frozen/recovering появятся в фазе 2 без переписывания.
export type StreakState = 'active' | 'atRisk' | 'broken' | 'frozen' | 'recovering'

export interface StreakSnapshot {
  current: number // длина текущей серии
  longest: number // рекорд (хранится всегда — мотивация)
  state: StreakState
  lastActiveDateKey: DateKey | null
}

// Чистый fold по множеству дней, в которые было >=1 выполнение, относительно todayKey.
// active   — последний активный день == сегодня
// atRisk   — последний активный день == вчера (grace-окно: вчера засчитывается до конца сегодня)
// broken   — последний активный день старше вчера (current = 0, longest сохранён)
export function projectStreak(completedDateKeys: DateKey[], todayKey: DateKey): StreakSnapshot {
  // Уникальные дни, по возрастанию.
  const days = Array.from(new Set(completedDateKeys)).sort(compareDateKeys)

  if (days.length === 0) {
    return { current: 0, longest: 0, state: 'broken', lastActiveDateKey: null }
  }

  // Длиннейшая серия подряд идущих дней (для рекорда).
  let longest = 1
  let run = 1
  for (let i = 1; i < days.length; i++) {
    if (daysBetween(days[i - 1], days[i]) === 1) {
      run += 1
    } else {
      run = 1
    }
    if (run > longest) longest = run
  }

  // Текущая серия: непрерывная цепочка, заканчивающаяся последним активным днём.
  let current = 1
  for (let i = days.length - 1; i > 0; i--) {
    if (daysBetween(days[i - 1], days[i]) === 1) {
      current += 1
    } else {
      break
    }
  }

  const lastActiveDateKey = days[days.length - 1]
  const gap = daysBetween(lastActiveDateKey, todayKey)

  let state: StreakState
  if (gap <= 0) {
    state = 'active' // последний активный день — сегодня (или будущее при сдвиге часов)
  } else if (gap === 1) {
    state = 'atRisk' // активность была вчера, сегодня ещё не закрыто
  } else {
    state = 'broken'
    current = 0
  }

  return { current, longest, state, lastActiveDateKey }
}
