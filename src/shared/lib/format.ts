// Чистые форматтеры для UI-текстов (русская локаль).

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(n))
}

// Русское склонение по числу: pluralizeRu(2, ['день','дня','дней']) -> 'дня'.
export function pluralizeRu(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100
  const tens = abs % 10
  if (abs > 10 && abs < 20) return forms[2]
  if (tens > 1 && tens < 5) return forms[1]
  if (tens === 1) return forms[0]
  return forms[2]
}

export function formatDays(n: number): string {
  return `${n} ${pluralizeRu(n, ['день', 'дня', 'дней'])}`
}

export function formatXp(n: number): string {
  return `${formatNumber(n)} XP`
}
