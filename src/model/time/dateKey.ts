// Ключ дня в локальном времени пользователя: 'YYYY-MM-DD'.
// Всё доменное ядро оперирует строками-ключами, а не Date —
// так проекции остаются чистыми и независимыми от таймзоны рантайма.

export type DateKey = string

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

// Локальная дата -> 'YYYY-MM-DD'. Используем локальные геттеры, а не toISOString,
// чтобы день не «уезжал» из-за UTC-сдвига.
export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

// 'YYYY-MM-DD' -> Date (локальная полночь). Нужен для арифметики дней.
export function parseDateKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Сдвиг ключа на n дней (может быть отрицательным).
export function addDaysToKey(key: DateKey, days: number): DateKey {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

// Сравнение ключей как строк работает корректно для формата YYYY-MM-DD.
export function compareDateKeys(a: DateKey, b: DateKey): number {
  return a < b ? -1 : a > b ? 1 : 0
}

// Сколько дней от a до b (b - a). Положительно, если b позже a.
export function daysBetween(a: DateKey, b: DateKey): number {
  const ms = parseDateKey(b).getTime() - parseDateKey(a).getTime()
  return Math.round(ms / 86_400_000)
}
